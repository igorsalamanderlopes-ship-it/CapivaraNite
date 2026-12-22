/* Arte original do CapivaraNite, toda desenhada em código */
const T='#1d2b3a',n=x=>+x.toFixed(1);
const el=(x,y,a,b,f,e='')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${e}/>`;
const pa=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const li=(d,w,c=T,e='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const O=`stroke="${T}" stroke-width="6" stroke-linejoin="round"`;
const gota=(x,y,r,f='#d9f7ff')=>pa(`M${n(x)},${n(y-r*1.5)}C${n(x+r*1.1)},${n(y-r*.2)} ${n(x+r)},${n(y+r)} ${n(x)},${n(y+r)}C${n(x-r)},${n(y+r)} ${n(x-r*1.1)},${n(y-r*.2)} ${n(x)},${n(y-r*1.5)}Z`,f);
const PELO={mel:['#b9773f','#d99a5c','#8d5528'],cafe:['#7d4c2e','#a36b43','#5b3520'],areia:['#d3a468','#ecc994','#a87b45'],azul:['#4d7fb0','#86b1d6','#345c86'],cinza:['#8b8f96','#b7bbc2','#63676f']};
const laranja=(x,y,r)=>el(x,y,r,r*.92,'#ff8a1f',O)+li(`M${x-r*.45},${y-r*.4}q${r*.3},${-r*.28} ${r*.6},${-r*.2}`,4,'#ffc27a')+pa(`M${x},${y-r*.85}q${r*.2},${-r*.75} ${r*.95},${-r*.6}q${-r*.1},${r*.6} ${-r*.95},${r*.6}Z`,'#5aa845',O);
const CHAPEU={
 laranja:()=>laranja(150,42,25),
 palha:()=>el(150,66,104,20,'#edc35e',O)+pa('M98,64Q100,8 150,8Q200,8 202,64Q150,78 98,64Z','#edc35e',O)+pa('M97,58Q150,76 203,58L202,44Q150,60 99,44Z','#e2574a',O),
 capuz:()=>pa('M66,150C44,60 96,18 150,18C204,18 256,60 234,150C226,96 196,66 150,66C104,66 74,96 66,150Z','#ffd02e',O)+li('M150,20V62',4,'#d9a400'),
 sorvete:()=>pa('M108,66Q96,20 128,22Q138,-6 164,10Q196,4 190,34Q210,48 194,68Z','#ff9fc0',O)+el(158,2,10,10,'#e2362f',O)+li('M124,40l6,8M150,30l-5,9M174,44l7,-6',5,'#fff'),
 mergulho:()=>`<rect x="74" y="88" width="152" height="50" rx="24" fill="#9fe6f2" fill-opacity=".62" stroke="${T}" stroke-width="6"/>`+li('M94,102l18,0',6,'#fff')+li('M236,170V44q0,-18 -16,-18',13,T)+li('M236,168V46q0,-14 -14,-14',6,'#ff6a4d'),
 festa:()=>pa('M110,68L150,-6L190,68Q150,82 110,68Z','#8fd14f',O)+[[138,48],[162,54],[150,26]].map(p=>el(p[0],p[1],6,6,'#fff')).join('')+el(150,-6,11,11,'#ff6a4d',O),
 bone:()=>pa('M92,72Q92,20 150,20Q208,20 208,72Q150,84 92,72Z','#ff6a4d',O)+pa('M150,74Q214,70 258,84Q226,102 150,88Z','#e2472c',O)+gota(132,54,11,'#fff'),
 astro:()=>`<path d="M150,6C226,6 262,66 258,128C254,190 214,216 150,216C86,216 46,190 42,128C38,66 74,6 150,6Z" fill="#cdf3ff" fill-opacity=".34" stroke="#f3f7fa" stroke-width="13"/>`+li('M150,6C226,6 262,66 258,128C254,190 214,216 150,216C86,216 46,190 42,128C38,66 74,6 150,6Z',4)+li('M80,64q14,-24 38,-32',8,'#fff')};
const BOIAS=[['#ff6a4d','#fff'],['#2f9e6b','#ffe9b0'],['#1f93c9','#fff'],['#f77fa8','#fff3d6'],['#ffd02e','#1d2b3a'],['#8a63d2','#ffd02e'],['#ffd02e','#2f9e6b'],['#f3f7fa','#ff6a4d']];
const NCH={laranja:'Laranja',palha:'Palha',capuz:'Capuz',sorvete:'Sorvete',mergulho:'Mergulho',festa:'Festa',bone:'Boné',astro:'Lunar'},NPELO={mel:'Mel',cafe:'Café',areia:'Areia',azul:'Azul',cinza:'Cinza'};
const VISUAIS=[
 {id:'laranjinha',nome:'Laranjinha',pelo:'mel',ch:'laranja',boia:['#ff6a4d','#fff']},
 {id:'pantaneira',nome:'Pantaneira',pelo:'cafe',ch:'palha',boia:['#2f9e6b','#ffe9b0']},
 {id:'chuvosa',nome:'Chuvosa',pelo:'mel',ch:'capuz',boia:['#1f93c9','#fff']},
 {id:'casquinha',nome:'Casquinha',pelo:'areia',ch:'sorvete',boia:['#f77fa8','#fff3d6']},
 {id:'mergulho',nome:'Mergulhona',pelo:'cinza',ch:'mergulho',boia:['#ffd02e','#1d2b3a']},
 {id:'festeira',nome:'Festeira',pelo:'mel',ch:'festa',boia:['#8a63d2','#ffd02e']},
 {id:'craque',nome:'Craque',pelo:'cafe',ch:'bone',boia:['#ffd02e','#2f9e6b']},
 {id:'lunar',nome:'Lunar',pelo:'azul',ch:'astro',boia:['#f3f7fa','#ff6a4d']}];
/* capivara de frente. o: {mangueira, soCabeca} */
function capi(v,o={}){const [p,c,e]=PELO[v.pelo],B=v.boia;let s='';
 const orelha=x=>el(x,66,17,20,e,O)+el(x,69,8,10,p);
 const cab=orelha(94)+orelha(206)+pa('M92,76Q150,46 208,76Q236,118 232,164Q228,208 150,208Q72,208 68,164Q64,118 92,76Z',p,O)+
  pa('M88,142Q150,104 212,142Q224,170 216,186Q196,204 150,204Q104,204 84,186Q76,170 88,142Z',c)+
  pa('M116,130Q150,116 184,130Q188,152 170,160Q150,166 130,160Q112,152 116,130Z',e,`stroke="${T}" stroke-width="5"`)+el(134,143,6,8,T)+el(166,143,6,8,T)+
  li('M150,164V178M126,180Q138,192 150,180Q162,192 174,180',5)+pa('M140,187h20v11q-10,5 -20,0Z','#fff',`stroke="${T}" stroke-width="3.5"`)+
  [100,200].map(x=>el(x,112,12,12,T)+el(x+4,109,3.6,3.6,'#fff')+pa(`M${x-17},110Q${x},90 ${x+17},108L${x+15},106Q${x},106 ${x-15},112Z`,e)+li(`M${x-16},109Q${x},101 ${x+16},108`,5)).join('')+
  el(84,154,11,7,'#f08a6a','opacity=".55"')+el(216,154,11,7,'#f08a6a','opacity=".55"');
 const ch=CHAPEU[v.ch]();
 if(o.soCabeca)return cab+ch;
 s+=el(150,348,96,13,T,'opacity=".18"')+[112,188].map(x=>el(x,336,30,15,e,O)).join('')+pa('M64,250C60,196 100,176 150,176C200,176 240,196 236,250C236,312 208,338 150,338C92,338 64,312 64,250Z',p,O)+el(150,292,54,40,c);
 s+=li('M44,256Q150,328 256,256',50)+li('M44,256Q150,328 256,256',38,B[0])+[[62,267],[104,287],[150,294],[196,287],[238,267]].filter((_,i)=>i%2==0).map(q=>`<g transform="translate(${q[0]},${q[1]}) rotate(${(150-q[0])*-.22*-1*-1})"><rect x="-11" y="-19" width="22" height="38" fill="${B[1]}"/></g>`).join('')+li('M60,250Q104,276 140,280',5,'#fff','opacity=".55"');
 if(v.ch=='astro'){}
 s+=cab+ch;
 // patas
 s+=li('M76,222Q48,232 56,254',31)+li('M76,222Q48,232 56,254',20,p);
 if(o.mangueira){s+=li('M330,330C250,352 236,312 262,282C276,262 262,246 246,240',19)+li('M330,330C250,352 236,312 262,282C276,262 262,246 246,240',10,'#35b36b')+li('M222,222Q250,216 262,232',31)+li('M222,222Q250,216 262,232',20,p)+
   `<g transform="translate(262,226) rotate(-24)"><rect x="-8" y="-14" width="42" height="28" rx="8" fill="#ffd02e" ${O}/><rect x="32" y="-10" width="22" height="20" rx="4" fill="#ff6a4d" ${O}/></g>`}
 else s+=li('M224,222Q252,232 244,254',31)+li('M224,222Q252,232 244,254',20,p);
 return s}
const jato=(x,y,x2,y2,w)=>{const mx=(x+x2)/2,my=Math.min(y,y2)-Math.abs(x2-x)*.1;const d=`M${x},${y}Q${mx},${my} ${x2},${y2}`;return li(d,w+9,'#0e86a8')+li(d,w,'#4fd3ea')+li(d,w*.36,'#e6fbff')};
const mudaVis=(v)=>({pelo:PELO[v&&v.pelo]?v.pelo:'mel',ch:CHAPEU[v&&v.ch]?v.ch:'laranja',boia:BOIAS[v&&v.b]||BOIAS[0]});
const KT=`stroke="${T}" stroke-width="4" stroke-linejoin="round"`;
const brinqTopo=(b,k=KT)=>(({mangueira:`<rect x="38" y="13" width="34" height="11" rx="4" fill="#ffd02e" ${k}/><rect x="68" y="12" width="12" height="13" rx="3" fill="#ff6a4d" ${k}/>`,balde:pa('M46,8L72,3V33L46,28Z','#3f8fd6',k)+el(72,18,5,15,'#9fe6f2',k),regador:el(56,20,14,12,'#35b36b',k)+li('M68,20L84,14',7)+el(87,13,5,9,'#ffd02e',k),bexiga:el(56,20,13,11,'#f77fa8',k),canudo:`<rect x="36" y="15" width="62" height="8" rx="4" fill="#fff" ${k}/>`+li('M50,16v6M64,16v6M78,16v6',4,'#ff6a4d'),caneca:`<rect x="46" y="10" width="20" height="20" rx="5" fill="#fff4d8" ${k}/>`+el(56,20,5,5,'#4fd3ea'),irrigador:el(56,20,12,12,'#8a63d2',k),toalha:`<rect x="44" y="6" width="16" height="28" rx="3" fill="#fff" ${k}/>`})[b]||'');
/* capivara vista de cima, olhando para a direita */
function topo(v,brinq='mangueira'){const [p,c,e]=PELO[v.pelo],B=v.boia,k=`stroke="${T}" stroke-width="4" stroke-linejoin="round"`;
 const cor={laranja:'#ff8a1f',palha:'#edc35e',capuz:'#ffd02e',sorvete:'#ff9fc0',mergulho:'#9fe6f2',festa:'#8fd14f',bone:'#ff6a4d',astro:'#e9f7fc'}[v.ch];
 let s=el(-2,8,46,34,T,'opacity=".2"')+[[-26,-24],[-26,24],[14,-25],[14,25]].map(q=>el(q[0],q[1],11,8,e,k)).join('')+el(-6,0,42,28,p,k)+
  `<ellipse cx="-6" cy="0" rx="30" ry="33" fill="none" stroke="${T}" stroke-width="17"/><ellipse cx="-6" cy="0" rx="30" ry="33" fill="none" stroke="${B[0]}" stroke-width="10"/><ellipse cx="-6" cy="0" rx="30" ry="33" fill="none" stroke="${B[1]}" stroke-width="10" stroke-dasharray="15 18.4"/>`;
 s+=brinqTopo(brinq,k);
 s+=el(24,-19,8,7,e,k)+el(24,19,8,7,e,k)+pa('M10,-20Q34,-24 52,-17Q62,-10 62,0Q62,10 52,17Q34,24 10,20Q2,0 10,-20Z',p,k)+pa('M46,-13Q60,-9 60,0Q60,9 46,13Q40,0 46,-13Z',e)+el(55,-5,2.4,2.4,T)+el(55,5,2.4,2.4,T)+el(38,-15,3.4,3,T)+el(38,15,3.4,3,T)+el(18,0,v.ch=='palha'?25:15,v.ch=='palha'?25:15,cor,k);
 if(v.ch=='palha')s+=el(18,0,13,13,'#e2574a',k)+el(18,0,10,10,'#edc35e');if(v.ch=='laranja')s+=pa('M18,-2q8,-9 15,-3q-6,8 -15,3Z','#5aa845');
 return s}
const ICO={
 caneca:'<path d="M10 12h22v26H10z" fill="#fff4d8" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M32 18q10 0 9 8t-9 7" fill="none" stroke="#1d2b3a" stroke-width="4"/><path d="M11.5 17h19v5h-19z" fill="#4fd3ea"/>',
 canudo:'<path d="M8 40L40 8" stroke="#1d2b3a" stroke-width="12" stroke-linecap="round"/><path d="M8 40L40 8" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><path d="M14 34l1 0M24 24l1 0M34 14l1 0" stroke="#ff6a4d" stroke-width="7"/>',
 irrigador:'<circle cx="24" cy="30" r="11" fill="#8a63d2" stroke="#1d2b3a" stroke-width="3"/><path d="M24 19v-6M10 16q-4-6 2-9M38 16q4-6-2-9M17 10q-1-5 3-6M31 10q1-5-3-6" fill="none" stroke="#29b7c8" stroke-width="3.6" stroke-linecap="round"/>',
 capa:'<path d="M24 6Q12 8 12 20L7 40h34l-5-20Q36 8 24 6z" fill="#ffd02e" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M24 22v18" stroke="#1d2b3a" stroke-width="3"/><ellipse cx="24" cy="16" rx="7" ry="6" fill="#b9773f" stroke="#1d2b3a" stroke-width="2.6"/>',
 mangueira:'<rect x="6" y="19" width="24" height="12" rx="3" fill="#ffd02e" stroke="#1d2b3a" stroke-width="3"/><rect x="29" y="17" width="9" height="16" rx="2" fill="#ff6a4d" stroke="#1d2b3a" stroke-width="3"/><path d="M8 31q-4 12 8 10t14 2" fill="none" stroke="#35b36b" stroke-width="4" stroke-linecap="round"/>',
 regador:'<path d="M12 18h20v20H12z" fill="#35b36b" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M32 32L43 18" stroke="#1d2b3a" stroke-width="5" stroke-linecap="round"/><path d="M38 14l9 7" stroke="#ffd02e" stroke-width="5" stroke-linecap="round"/><path d="M13 20Q4 28 13 35" fill="none" stroke="#1d2b3a" stroke-width="3.4"/>',
 bexiga:'<path d="M24 8c12 0 15 10 13 18S29 38 24 38 13 34 11 26 12 8 24 8z" fill="#f77fa8" stroke="#1d2b3a" stroke-width="3"/><path d="M20 43l4-5 4 5z" fill="#f77fa8" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M17 18q2-5 7-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
 balde:'<path d="M9 17h30l-4 25H13z" fill="#3f8fd6" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="24" cy="17" rx="15" ry="5" fill="#9fe6f2" stroke="#1d2b3a" stroke-width="3"/><path d="M10 16Q24-4 38 16" fill="none" stroke="#1d2b3a" stroke-width="3"/>',
 toalha:'<path d="M10 9h28v30l-5-3-5 3-4-3-5 3-4-3-5 3z" fill="#fff" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M10 17h28M10 23h28" stroke="#ff6a4d" stroke-width="4"/>',
 gota:'<path d="M24 5C36 20 38 26 38 30a14 14 0 0 1-28 0C10 26 12 20 24 5z" fill="#4fd3ea" stroke="#1d2b3a" stroke-width="3"/><path d="M17 30q0 7 6 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
 rolar:'<path d="M38 24a14 14 0 1 1-5-11" fill="none" stroke="#1d2b3a" stroke-width="5" stroke-linecap="round"/><path d="M27 13h9V4" fill="none" stroke="#1d2b3a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
 moita:'<path d="M6 40Q2 28 12 26 12 12 24 14 36 10 37 25 47 28 42 40z" fill="#5aa845" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M17 33l3-8M26 34l1-11M34 34l-2-7" stroke="#2f7a3a" stroke-width="3" stroke-linecap="round"/>',
 mochila:'<path d="M11 20Q11 9 24 9t13 11v21H11z" fill="#d98b4a" stroke="#1d2b3a" stroke-width="3"/><path d="M16 28h16v8H16z" fill="#edc35e" stroke="#1d2b3a" stroke-width="3"/>',
 mapa:'<path d="M6 12l12-4 12 4 12-4v28l-12 4-12-4-12 4z" fill="#ffe9b0" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M18 8v28M30 12v28" stroke="#1d2b3a" stroke-width="2.4"/>',
 bau:'<path d="M6 22Q6 10 18 10h12q12 0 12 12z" fill="#d98b4a" stroke="#1d2b3a" stroke-width="3"/><path d="M6 22h36v18H6z" fill="#b9693a" stroke="#1d2b3a" stroke-width="3"/><path d="M19 18h10v11H19z" fill="#ffd02e" stroke="#1d2b3a" stroke-width="3"/>',
 virar:'<rect x="15" y="6" width="18" height="30" rx="4" fill="#fff" stroke="#1d2b3a" stroke-width="3"/><path d="M8 34q5 10 18 9M22 38l5 5-6 4" fill="none" stroke="#1d2b3a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
 chat:'<path d="M6 9h36v24H22l-9 8v-8H6z" fill="#fff" stroke="#1d2b3a" stroke-width="3" stroke-linejoin="round"/><path d="M14 18h20M14 25h13" stroke="#1d2b3a" stroke-width="3.4" stroke-linecap="round"/>'};
const ic=(k,t=48)=>`<svg viewBox="0 0 48 48" width="${t}" height="${t}">${ICO[k]}</svg>`;
/* lagoa da tela de acesso */
function lagoa(){let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647;let s='<rect width="1600" height="900" fill="#ffd98a"/>'+el(1130,330,210,210,'#fff0c0')+el(1130,330,150,150,'#fff8e2');
 s+=pa('M0,470Q180,380 380,440T800,410T1240,440T1600,390V620H0Z','#9ccf7a')+pa('M0,520Q260,450 520,500T1040,480T1600,500V640H0Z','#6fb55d');
 for(let i=0;i<9;i++){const x=40+i*190+R()*60,y=440+R()*40;s+=li(`M${x},${y+50}V${y-30}`,12,'#8d5528')+[-60,-25,10,45].map(a=>pa(`M${x},${y-34}q${n(Math.cos((a-60)*Math.PI/180)*70)},${n(Math.sin((a-60)*Math.PI/180)*60)} ${n(Math.cos((a-40)*Math.PI/180)*96)},${n(Math.sin((a-30)*Math.PI/180)*60)}q-40,-4 ${n(-Math.cos((a-40)*Math.PI/180)*96)},${n(-Math.sin((a-30)*Math.PI/180)*60)}Z`,'#3f8f4c')).join('')}
 s+='<rect y="575" width="1600" height="330" fill="#29b7c8"/>'+pa('M0,575H1600V592Q1200,606 800,594T0,598Z','#c9f3ee');
 for(let i=0;i<46;i++){const x=R()*1600,y=615+R()*270,w=30+R()*90;s+=li(`M${n(x)},${n(y)}q${n(w/2)},-7 ${n(w)},0`,5,i%3?'#6fdde4':'#1495ab')}
 for(const [x,y,z] of[[90,640,1.2],[420,860,1],[1480,650,1.1],[700,640,.8]])s+=`<g transform="translate(${x},${y}) scale(${z})">`+laranja(0,0,26)+li('M-44,18q44,14 88,0',5,'#c9f3ee')+'</g>';
 for(const x of[-10,30,64,1530,1566,1600])s+=li(`M${x},910Q${x+14},760 ${x+(x<800?34:-34)},${640+R()*60}`,9,'#2f7a3a')+`<rect x="${x+(x<800?26:-42)}" y="${620+R()*40}" width="17" height="62" rx="8" fill="#8d5528"/>`;
 return s}

if(typeof module!=='undefined')module.exports={};
