'use strict';
// Simulação de Sheets.Spreadsheets.Values.batchGet sobre a matriz sintética.
// Conta chamadas, ranges, células e caracteres entregues, e o tempo do próprio mock,
// para que a medição possa descontá-lo do tempo do aplicativo. Não simula latência nem quota.
const col=s=>[...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;

function createMock(matrices,spreadsheetId){
  const stats={calls:0,ranges:0,cells:0,chars:0,byTable:{},mockMs:0};
  const reset=()=>{Object.assign(stats,{calls:0,ranges:0,cells:0,chars:0,byTable:{},mockMs:0});};
  function slice(data,spec){
    if(!spec)return data;
    if(spec==='1:1')return [data[0]];
    let m=/^([A-Z]+)2:\1$/.exec(spec);
    if(m){const i=col(m[1]),rows=data.slice(1).map(r=>r[i]===undefined||r[i]===''?[]:[r[i]]);while(rows.length&&!rows[rows.length-1].length)rows.pop();return rows;}
    m=/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/.exec(spec);
    if(!m)throw new Error('Range simulado não suportado: '+spec);
    const a=col(m[1]),b=col(m[3]);
    return data.slice(Number(m[2])-1,Number(m[4])).map(r=>r.slice(a,b+1));
  }
  const api={Spreadsheets:{Values:{batchGet(id,q){
    if(id!==spreadsheetId)throw new Error('ID de planilha inesperado.');
    const t0=process.hrtime.bigint();
    stats.calls++;
    const valueRanges=q.ranges.map(a=>{
      const m=/^'([^']+)'(?:!(.+))?$/.exec(a);
      if(!m||!matrices[m[1]])throw new Error('Aba ou range simulado inexistente: '+a);
      const values=slice(matrices[m[1]],m[2]);
      let cells=0,chars=0;
      for(const r of values){cells+=r.length;for(const c of r)chars+=c==null?0:String(c).length;}
      stats.ranges++;stats.cells+=cells;stats.chars+=chars;
      const b=stats.byTable[m[1]]||(stats.byTable[m[1]]={ranges:0,cells:0});b.ranges++;b.cells+=cells;
      return {range:a,majorDimension:q.majorDimension||'ROWS',values};
    });
    stats.mockMs+=Number(process.hrtime.bigint()-t0)/1e6;
    return {spreadsheetId:id,valueRanges};
  }}}};
  return {api,stats,reset};
}
module.exports={createMock};
