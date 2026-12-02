// Authentication boundary. Only api* functions are callable by the browser.
// All helpers end in "_" and must remain private to google.script.run.
const AUTH = Object.freeze({
  roles: ['ADMIN','RESEARCHER','REVIEWER','READER'],
  otpMs: 10 * 60 * 1000, sessionMs: 8 * 60 * 60 * 1000,
  cooldownMs: 60 * 1000, hourMs: 60 * 60 * 1000,
  maxAttempts: 5, maxPerHour: 4, maxPerDay: 60, maxUsers: 50
});
function authProps_() { return PropertiesService.getScriptProperties(); }
function canonicalEmail_(input) {
  if (typeof input !== 'string' || input.length > 254) return null;
  const email = input.trim().toLowerCase();
  return /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,63}$/.test(email) ? email : null;
}
function authSecret_(p) {
  const secret = p.getProperty('AUTH_SECRET');
  if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) throw new Error('Autenticação não configurada.');
  return secret;
}
function mac_(secret, value) {
  return Utilities.computeHmacSha256Signature(value,secret,Utilities.Charset.UTF_8)
    .map(b => ((b + 256) % 256).toString(16).padStart(2,'0')).join('');
}
function sameSecret_(a,b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let delta=0; for(let i=0;i<a.length;i++) delta |= a.charCodeAt(i)^b.charCodeAt(i);
  return delta===0;
}
function readJson_(p,key,fallback) {
  const raw=p.getProperty(key); return raw===null ? fallback : JSON.parse(raw);
}
function roster_(p) {
  const raw=readJson_(p,'AUTH_USERS_JSON',null);
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) throw new Error('Autenticação não configurada.');
  const users=Object.create(null);
  for (const [email,user] of Object.entries(raw)) {
    if (email!==canonicalEmail_(email) || !user || !AUTH.roles.includes(user.role) || typeof user.active!=='boolean') throw new Error('Cadastro de acesso inválido.');
    users[email]={role:user.role,active:user.active};
  }
  if (Object.keys(users).length>AUTH.maxUsers || !Object.values(users).some(u=>u.active&&u.role==='ADMIN')) throw new Error('Cadastro de acesso inválido.');
  return users;
}
function lockedAuth_(fn) {
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(5000)) throw new Error('Serviço ocupado; tente novamente.');
  try { return fn(); } finally { lock.releaseLock(); }
}
function authKey_(secret,email) {return mac_(secret,'email:'+email);}
function otpHash_(secret,key,nonce,code) {return mac_(secret,'otp:'+key+':'+nonce+':'+code);}
function sessionHash_(secret,token) {return mac_(secret,'session:'+token);}
function invalidSession_() {throw new Error('SESSAO_INVALIDA: entre novamente.');}
function authenticated_(token,p) {
  if(typeof token!=='string'||!/^([a-f0-9]{64})\.([a-f0-9]{64})$/.test(token)) invalidSession_();
  p=p||authProps_(); const secret=authSecret_(p), key=token.split('.')[0];
  const stored=readJson_(p,'AUTH_SESSION_'+key,null);
  if(!stored||stored.expires<=Date.now()||!sameSecret_(stored.hash,sessionHash_(secret,token))) invalidSession_();
  const user=roster_(p)[stored.email];
  if(!user||!user.active||user.role!==stored.role||authKey_(secret,stored.email)!==key) invalidSession_();
  return {email:stored.email,role:user.role,key};
}
function requireAdmin_(token,p) {
  const user=authenticated_(token,p);
  if(user.role!=='ADMIN') throw new Error('Acesso administrativo não autorizado.');
  return user;
}
// Generic reply avoids directly exposing membership. Only approved emails receive mail.
function apiAuthRequest(input) {
  const response={message:'Se o acesso estiver liberado, você receberá um código no e-mail cadastrado.'};
  const email=canonicalEmail_(input);
  if(!email) return response;
  let delivery=null;
  try {
    delivery=lockedAuth_(()=>{
      const p=authProps_(),secret=authSecret_(p),user=roster_(p)[email];
      if(!user||!user.active) return null;
      const now=Date.now(),key=authKey_(secret,email),prop='AUTH_OTP_'+key;
      const prior=readJson_(p,prop,null);
      const windowStart=prior&&now-prior.windowStart<AUTH.hourMs?prior.windowStart:now;
      const count=prior&&windowStart===prior.windowStart?prior.count:0;
      if((prior&&now-prior.sentAt<AUTH.cooldownMs)||count>=AUTH.maxPerHour) return null;
      const day=new Date(now).toISOString().slice(0,10);
      const global=readJson_(p,'AUTH_DAILY',null);
      const total=global&&global.day===day?global.count:0;
      if(total>=AUTH.maxPerDay||MailApp.getRemainingDailyQuota()<1) return null;
      const nonce=Utilities.getUuid();
      const code=String(parseInt(mac_(secret,'code:'+key+':'+nonce).slice(0,12),16)%100000000).padStart(8,'0');
      p.setProperty('AUTH_DAILY',JSON.stringify({day,count:total+1}));
      p.setProperty(prop,JSON.stringify({nonce,hash:otpHash_(secret,key,nonce,code),expires:now+AUTH.otpMs,attempts:0,sentAt:now,windowStart,count:count+1}));
      return {email,code};
    });
    if(delivery) MailApp.sendEmail({to:delivery.email,subject:'Observatório de Ingresso | Código de acesso',body:'Seu código temporário é: '+delivery.code+'\n\nVálido por 10 minutos. Não compartilhe. Se não solicitou, ignore esta mensagem.'});
  } catch (_) {console.warn('Solicitação de acesso não concluída.');}
  return response;
}
function apiAuthVerify(input,code) {
  const email=canonicalEmail_(input);
  const invalid=()=>{throw new Error('Código inválido ou expirado. Solicite outro se necessário.');};
  if(!email||typeof code!=='string'||!/^\d{8}$/.test(code)) return invalid();
  return lockedAuth_(()=>{
    const p=authProps_(),secret=authSecret_(p),user=roster_(p)[email],now=Date.now();
    if(!user||!user.active) return invalid();
    const key=authKey_(secret,email),prop='AUTH_OTP_'+key,otp=readJson_(p,prop,null);
    if(!otp||!otp.hash||otp.expires<=now||otp.attempts>=AUTH.maxAttempts) return invalid();
    otp.attempts++;
    if(!sameSecret_(otp.hash,otpHash_(secret,key,otp.nonce,code))) {
      if(otp.attempts>=AUTH.maxAttempts) otp.hash=null;
      p.setProperty(prop,JSON.stringify(otp)); return invalid();
    }
    // Consume the challenge before issuing the session; preserve send limits.
    otp.hash=null; p.setProperty(prop,JSON.stringify(otp));
    const token=key+'.'+mac_(secret,'token:'+key+':'+Utilities.getUuid()+':'+Utilities.getUuid());
    p.setProperty('AUTH_SESSION_'+key,JSON.stringify({email,role:user.role,hash:sessionHash_(secret,token),expires:now+AUTH.sessionMs}));
    return {session:token,email,role:user.role,expires:now+AUTH.sessionMs,serverNow:now};
  });
}
function apiAuthLogout(token) {
  return lockedAuth_(()=>{
    const p=authProps_(); let u;
    try {u=authenticated_(token,p);}catch(_){return {ok:true};}
    p.deleteProperty('AUTH_SESSION_'+u.key); return {ok:true};
  });
}
function apiAdminUsers(token) {
  const p=authProps_();requireAdmin_(token,p);
  return Object.entries(roster_(p)).map(([email,u])=>({email,role:u.role,active:u.active})).sort((a,b)=>a.email.localeCompare(b.email));
}
function apiAdminSetUser(token,input) {
  if(!input||typeof input!=='object'||Array.isArray(input)) throw new Error('Cadastro inválido.');
  const email=canonicalEmail_(input.email),role=input.role,active=input.active;
  if(!email||!AUTH.roles.includes(role)||typeof active!=='boolean') throw new Error('Cadastro inválido.');
  return lockedAuth_(()=>{
    const p=authProps_(),actor=requireAdmin_(token,p),secret=authSecret_(p),users=roster_(p);
    if(email===actor.email) throw new Error('Seu próprio acesso não pode ser alterado por esta tela.');
    if(!users[email]&&Object.keys(users).length>=AUTH.maxUsers) throw new Error('Limite de usuários do piloto atingido.');
    users[email]={role,active};
    if(!Object.values(users).some(u=>u.active&&u.role==='ADMIN')) throw new Error('Mantenha ao menos um administrador ativo.');
    const encoded=JSON.stringify(users);
    if(encoded.length>8000) throw new Error('Limite de armazenamento do cadastro atingido.');
    const key=authKey_(secret,email);
    // Invalidate old access first, including any outstanding challenge.
    p.deleteProperty('AUTH_SESSION_'+key);
    p.deleteProperty('AUTH_OTP_'+key);
    p.setProperty('AUTH_USERS_JSON',encoded);
    console.info('Alteração de acesso: '+actor.key+' -> '+key+' '+role+' '+active);
    return {ok:true};
  });
}
