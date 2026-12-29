// Joga muitas partidas sozinho e confere as regras.
// Uso: node testes/simula.js [partidas] [normal|completa]
const {Partida,sorteador,REGRAS,planeja,pior,MODOS}=require('../motor.js');
const {explica}=require('../explica.js');
const D=new Function(require('fs').readFileSync(__dirname+'/../dados.js','utf8')+';return COMIDAS')();
const N=+process.argv[2]||3000, modo=process.argv[3]||'normal';
const g=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
// quem joga: cada comida tem uma "impressão" fixa por jogador = nota real + erro
function impressao(sig){return (r)=>{const m={};D.forEach(c=>m[c.id]=c.s+sig*g(r));return m}}
const bots={
 acaso:()=>(p,r)=>{const o=p.opcoes;return o[Math.floor(r()*o.length)].id},
 'sempre a que ficou':()=>(p,r)=>(p.rodada.suspeita||p.opcoes[Math.floor(r()*4)]).id,
 'nunca a que ficou':()=>(p,r)=>{const o=p.rodada.convocadas;return o[Math.floor(r()*o.length)].id},
 'mais calorias':()=>(p)=>p.opcoes.slice().sort((a,b)=>b.kcal-a.kcal)[0].id,
};
for(const s of [8,16,24,32]) bots['impressão ±'+s]=(r)=>{const m=impressao(s)(r);return p=>{const sp=p.rodada.suspeita;return p.opcoes.slice().sort((a,b)=>((b===sp?b.s:m[b.id])-(a===sp?a.s:m[a.id])))[0].id}};
let dist=[],tam=[],fica=0,tot=0,marg=1e9,culp={},menus=[];
for(let i=0;i<N;i++){const pl=planeja(D,{rng:sorteador(i+1),modo});tam.push(pl.rodadas.length);culp[pl.culpada.nome]=(culp[pl.culpada.nome]||0)+1;menus.push(pl.cardapio.length);
 pl.rodadas.forEach((r,j)=>{const o=(r.suspeita?[r.suspeita]:[]).concat(r.convocadas).sort((a,b)=>b.s-a.s);if(o[0]!==r.certa)throw 'certa errada';
  o.slice(1).forEach(x=>{if(!pior(r.certa,x,REGRAS.margem))throw 'a certa não é pior nas duas contas: '+r.certa.id+' x '+x.id;const f=explica(r.certa,x);if(/NaN|undefined|Infinity/.test(f)||f.length>170)throw 'frase: '+f});
  (dist[j]=dist[j]||[]).push(o[0].s-o[1].s);marg=Math.min(marg,o[0].s-o[1].s);if(j){tot++;if(!r.mudou)fica++}
  if(new Set(o.map(c=>c.id)).size!==o.length)throw 'repetida';if(j&&o.length!==5||!j&&o.length!==4)throw 'qtd '+j+' '+o.length});
 const ids=pl.rodadas.flatMap(r=>r.convocadas.map(c=>c.id));if(!MODOS[modo].volta&&new Set(ids).size!==ids.length)throw 'comida repetida';
 if(pl.cardapio[0]!==pl.culpada)throw 'há pior que a culpada'}
const med=v=>v.slice().sort((a,b)=>a-b)[v.length>>1],mean=v=>v.reduce((a,b)=>a+b,0)/v.length;
console.log(modo,'rodadas planejadas: min',Math.min(...tam),'med',med(tam),'max',Math.max(...tam),'| cardápio',Math.min(...menus),med(menus),Math.max(...menus),'| suspeita fica',(100*fica/tot).toFixed(0)+'%','| margem mín',marg.toFixed(1));
console.log('distância entre a certa e a segunda, rodada a rodada:',dist.map(v=>med(v).toFixed(0)).join(' '));
console.log(culp);
for(const [n,f] of Object.entries(bots)){let v=0,j=[],jv=[],ac=0,jt=0;for(let i=0;i<N/3;i++){const r=sorteador(90000+i);const b=f(r);const p=new Partida(D,{rng:sorteador(i+1),modo});while(true){p.marca(b(p,r));if(p.estado!=='revelado')break;p.proxima()}
 j.push(p.jogadas);if(p.estado==='venceu'){v++;jv.push(p.jogadas)}ac+=p.acertos;jt+=p.jogadas}
 console.log(n.padEnd(20),'vence',(100*v/(N/3)).toFixed(0).padStart(3)+'%','acerta',(100*ac/jt).toFixed(0)+'%','rodadas jogadas: med',med(j),'média',mean(j).toFixed(1),'min',Math.min(...j),'max',Math.max(...j),'| nas vitórias',jv.length?med(jv):'-')}
