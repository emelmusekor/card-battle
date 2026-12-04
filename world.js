/* 학년별 세계: 그림(친구·상대·배경), 구간 색 */
window.CBW=(()=>{'use strict';
const OUT='stroke="#fff" stroke-width="4"';
const body=(c,shape)=>shape==='box'
 ?`<rect x="12" y="20" width="76" height="68" rx="20" fill="${c}" ${OUT}/>`
 :shape==='dome'
 ?`<path d="M12 88V54C12 28 30 12 50 12S88 28 88 54V88Z" fill="${c}" ${OUT} stroke-linejoin="round"/>`
 :`<path d="M50 12C78 12 92 36 90 60C88 82 72 90 50 90C28 90 12 82 10 60C8 36 22 12 50 12Z" fill="${c}" ${OUT}/>`;
const eyes=(m,dark)=>{
 const e=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+2}" cy="${y+2}" r="${r*.5}" fill="${dark||'#222'}"/>`;
 if(m==='one')return e(50,50,13);
 if(m==='three')return e(30,50,8)+e(70,50,8)+e(50,36,8);
 if(m==='visor')return `<rect x="20" y="38" width="60" height="24" rx="12" fill="#12345a" stroke="#fff" stroke-width="3"/><circle cx="38" cy="50" r="5" fill="#7fe8ff"/><circle cx="62" cy="50" r="5" fill="#7fe8ff"/>`;
 return e(36,50,9)+e(64,50,9);
};
const mouth=(y,m)=>m==='none'?'':`<path d="M38 ${y}Q50 ${y+11} 62 ${y}" stroke="#222" stroke-width="4" stroke-linecap="round" fill="none"/>`;
const ear=(x,y,r,c,c2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${OUT}/><circle cx="${x}" cy="${y}" r="${r*.5}" fill="${c2}"/>`;
/* 부품 */
const ACC={
 bear:c=>({b:ear(24,22,12,c,'#f6c7a0')+ear(76,22,12,c,'#f6c7a0'),f:'<ellipse cx="50" cy="68" rx="14" ry="10" fill="#f6dcc0"/><ellipse cx="50" cy="64" rx="5" ry="3.5" fill="#333"/>'}),
 fox:c=>({b:`<polygon points="14,34 24,2 46,18" fill="${c}" ${OUT} stroke-linejoin="round"/><polygon points="86,34 76,2 54,18" fill="${c}" ${OUT} stroke-linejoin="round"/>`,f:'<path d="M20 64Q50 96 80 64Q50 76 20 64Z" fill="#fff"/><ellipse cx="50" cy="62" rx="4" ry="3" fill="#333"/>'}),
 bunny:c=>({b:`<ellipse cx="34" cy="14" rx="8" ry="24" fill="${c}" ${OUT}/><ellipse cx="66" cy="14" rx="8" ry="24" fill="${c}" ${OUT}/><ellipse cx="34" cy="16" rx="3.5" ry="16" fill="#ffb3c8"/><ellipse cx="66" cy="16" rx="3.5" ry="16" fill="#ffb3c8"/>`,f:'<ellipse cx="50" cy="63" rx="5" ry="3.5" fill="#ff8fb0"/>'}),
 owl:c=>({b:`<polygon points="16,30 20,4 40,16" fill="${c}" ${OUT} stroke-linejoin="round"/><polygon points="84,30 80,4 60,16" fill="${c}" ${OUT} stroke-linejoin="round"/>`,f:'<polygon points="44,60 56,60 50,72" fill="#ff9a1c" stroke="#fff" stroke-width="2"/>',m:'none'}),
 hedge:c=>({b:[10,24,38,52,66,80].map((x,i)=>`<polygon points="${x},30 ${x+8},${i%2?2:8} ${x+16},30" fill="#5a3b22" ${OUT} stroke-linejoin="round"/>`).join(''),f:'<ellipse cx="50" cy="64" rx="5" ry="3.5" fill="#333"/>'}),
 deer:c=>({b:'<path d="M30 20L22 2M26 10L14 8M70 20L78 2M74 10L86 8" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round" fill="none"/>',f:'<ellipse cx="50" cy="64" rx="6" ry="4" fill="#5a3b22"/>'}),
 squirrel:c=>({b:`<path d="M80 80C110 70 104 20 78 26C96 34 92 62 76 66Z" fill="${c}" ${OUT}/>`+ear(26,18,9,c,'#f6c7a0')+ear(74,18,9,c,'#f6c7a0'),f:'<ellipse cx="50" cy="64" rx="4" ry="3" fill="#333"/>'}),
 frog:c=>({b:`<circle cx="30" cy="18" r="13" fill="${c}" ${OUT}/><circle cx="70" cy="18" r="13" fill="${c}" ${OUT}/>`,f:'',eyes:'frog'}),
 duck:c=>({b:'<path d="M44 12Q50 0 56 12" stroke="#fff" stroke-width="4" fill="none"/>',f:'<ellipse cx="50" cy="66" rx="14" ry="7" fill="#ff9a1c" stroke="#fff" stroke-width="3"/>',m:'none'}),
 turtle:c=>({b:`<ellipse cx="50" cy="26" rx="34" ry="20" fill="#8a6a32" ${OUT}/><path d="M30 24h40M50 8v32" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`,f:''}),
 mouse:c=>({b:ear(20,20,15,c,'#ffb3c8')+ear(80,20,15,c,'#ffb3c8'),f:'<ellipse cx="50" cy="64" rx="4" ry="3" fill="#ff8fb0"/><path d="M26 66H8M26 72L10 80M74 66H92M74 72L90 80" stroke="#fff" stroke-width="2"/>'}),
 panda:c=>({b:ear(24,22,12,'#222','#444')+ear(76,22,12,'#222','#444'),f:'<ellipse cx="34" cy="52" rx="11" ry="14" fill="#222" transform="rotate(-18 34 52)"/><ellipse cx="66" cy="52" rx="11" ry="14" fill="#222" transform="rotate(18 66 52)"/>',eyes:'panda'}),
 king:c=>({b:ear(24,22,12,c,'#f6c7a0')+ear(76,22,12,c,'#f6c7a0'),f:'<ellipse cx="50" cy="70" rx="15" ry="10" fill="#f6dcc0"/><ellipse cx="50" cy="66" rx="5" ry="3.5" fill="#333"/><polygon points="26,22 30,0 40,12 50,-4 60,12 70,0 74,22" fill="#ffd23f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'}),
 /* 우주 */
 robo:c=>({b:'<path d="M50 20V4" stroke="#fff" stroke-width="4"/><circle cx="50" cy="4" r="6" fill="#ff5e7e" stroke="#fff" stroke-width="3"/>',f:'<rect x="36" y="64" width="28" height="8" rx="3" fill="#12345a"/>',shape:'box'}),
 dish:c=>({b:'<path d="M26 24Q50 -6 74 24Z" fill="#dfe8f5" stroke="#fff" stroke-width="3"/><path d="M50 24V12" stroke="#fff" stroke-width="3"/>',f:mouth(66),shape:'box'}),
 helmet:c=>({b:'',f:'<path d="M14 54C14 20 86 20 86 54" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>',shape:'dome',eyes:'visor',m:'none'}),
 alien:c=>({b:'<path d="M34 22L28 4M66 22L72 4" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="4" r="5" fill="#ffe23f" stroke="#fff" stroke-width="2"/><circle cx="72" cy="4" r="5" fill="#ffe23f" stroke="#fff" stroke-width="2"/>',f:''}),
 cyclops:c=>({b:'',f:'',eyes:'one'}),
 jelly:c=>({b:'<path d="M20 80Q18 98 28 96T42 96T58 96T72 96T80 80Z" fill="'+c+'" stroke="#fff" stroke-width="3"/>',f:'',shape:'dome'}),
 three:c=>({b:'',f:'',eyes:'three'}),
 horn:c=>({b:'<polygon points="22,28 18,2 40,18" fill="#ffe23f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><polygon points="78,28 82,2 60,18" fill="#ffe23f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>',f:''}),
 wing:c=>({b:'<path d="M12 50L-6 34L2 64Z M88 50L106 34L98 64Z" fill="#cfe6ff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>',f:mouth(68),shape:'box'}),
 ring:c=>({b:'<ellipse cx="50" cy="52" rx="48" ry="12" fill="none" stroke="#ffe9a8" stroke-width="6" transform="rotate(-16 50 52)"/>',f:''}),
 flame:c=>({b:'<path d="M34 88Q50 120 66 88Z" fill="#ff9a1c"/><path d="M42 88Q50 108 58 88Z" fill="#ffe23f"/>',f:'<circle cx="50" cy="30" r="7" fill="#7fe8ff" stroke="#fff" stroke-width="2"/>',shape:'dome'}),
 captain:c=>({b:'<polygon points="22,22 78,22 70,2 30,2" fill="#12345a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="12" r="4" fill="#ffd23f"/>',f:mouth(68),shape:'box'}),
 zeta:c=>({b:'<path d="M30 20L24 2M70 20L76 2" stroke="#fff" stroke-width="4"/><circle cx="24" cy="2" r="5" fill="#ff3d2e" stroke="#fff" stroke-width="2"/><circle cx="76" cy="2" r="5" fill="#ff3d2e" stroke="#fff" stroke-width="2"/>',f:'<rect x="30" y="66" width="40" height="10" rx="3" fill="#12345a"/><path d="M36 66v10M44 66v10M52 66v10M60 66v10" stroke="#7fe8ff" stroke-width="2"/>',shape:'box',eyes:'visor'})
};
function critter(type,color,opt){
 opt=opt||{};const a=(ACC[type]||ACC.bear)(color),sh=a.shape||'blob',ey=a.eyes||opt.eyes||'two';
 let e=eyes(ey);
 if(ey==='frog')e=`<circle cx="30" cy="18" r="7" fill="#fff"/><circle cx="32" cy="20" r="3.5" fill="#222"/><circle cx="70" cy="18" r="7" fill="#fff"/><circle cx="68" cy="20" r="3.5" fill="#222"/>`;
 if(ey==='panda')e='<circle cx="34" cy="50" r="5" fill="#fff"/><circle cx="66" cy="50" r="5" fill="#fff"/>';
 const m=a.m==='none'?'':(ey==='visor'?'':mouth(sh==='box'?70:68));
 return `<svg viewBox="-8 -8 116 116"><ellipse cx="50" cy="94" rx="30" ry="5" fill="#0004"/>${a.b||''}${body(color,sh)}${a.f||''}${e}${a.m==='none'||ey==='visor'?'':m}</svg>`;
}
const DEX={
 4:[['bear','#b9763a','곰돌이'],['fox','#ff8a3c','여우'],['bunny','#f2f2f2','토끼'],['owl','#a07a52','부엉이'],['hedge','#caa07a','고슴도치'],['deer','#c58b4e','사슴'],['squirrel','#d97a3a','다람쥐'],['frog','#59c85a','개구리'],['duck','#ffe23f','오리'],['turtle','#6bc48a','거북이'],['mouse','#b9b9c9','쥐돌이'],['panda','#f5f5f5','판다']],
 6:[['robo','#8fb3d9','통통 로봇'],['alien','#7be07b','더듬이 외계인'],['cyclops','#c46bff','외눈 박사'],['helmet','#e8eef7','헬멧 우주인'],['dish','#ffb62e','접시 로봇'],['jelly','#ff7fb5','젤리 외계인'],['three','#3ac7c7','세눈이'],['horn','#ff6b5a','뿔 외계인'],['wing','#7a8cff','날개 로봇'],['ring','#ffcc5e','고리 행성이'],['flame','#ff7a3c','불꽃 로켓이'],['captain','#2f6fe0','별빛 선장']]
};
const WORLD={
 4:{name:'도토리 숲',tag:'도토리 숲 모험',boss:{n:'곰 대장',type:'king',c:'#a8602a'},me:['bunny','#fff5f0'],pal:[['#3aa86a','#0d4a32'],['#9a5ad0','#2d1a5e'],['#6a8ca8','#1c2e45'],['#c9772e','#3a1e0a']],zones:['도토리 길','버섯 숲','안개 계곡','곰 동굴'],coll:'숲 친구 도감'},
 6:{name:'우주 정거장',tag:'우주 정거장 임무',boss:{n:'제타 선장',type:'zeta',c:'#5a6f96'},me:['helmet','#e8eef7'],pal:[['#2a6fe8','#071a4c'],['#8b5a2b','#1d0f2e'],['#6a2bd6','#06031a'],['#1fb5a8','#06232a']],zones:['도킹 베이','소행성대','블랙홀 구역','사령부'],coll:'우주 대원 도감'}
};
/* 배경 장식 */
function scene(g,z){
 const rnd=(i)=>((Math.sin(i*91.7+z*13.3)*10000)%1+1)%1;
 if(g===4){
  let s='<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice"><path d="M0 200V150Q80 110 160 140T320 130T400 150V200Z" fill="#000" opacity=".22"/>';
  for(let i=0;i<9;i++){const x=i*46+rnd(i)*20,h=40+rnd(i+3)*40;
   if(z===1)s+=`<ellipse cx="${x}" cy="${190-h/2}" rx="${h*.5}" ry="${h*.32}" fill="#ff9acb" opacity=".35"/><rect x="${x-4}" y="${190-h/2}" width="8" height="${h/2}" fill="#fff" opacity=".25"/>`;
   else if(z===3)s+=`<polygon points="${x-14},0 ${x+14},0 ${x},${h*.8}" fill="#000" opacity=".28"/><polygon points="${x-18},200 ${x+18},200 ${x},${190-h}" fill="#000" opacity=".25"/>`;
   else s+=`<polygon points="${x-18},200 ${x+18},200 ${x},${185-h}" fill="${z===2?'#cfe6ff':'#0a3a22'}" opacity="${z===2?.18:.35}"/>`;
  }
  if(z===2)for(let i=0;i<4;i++)s+=`<ellipse cx="${60+i*100}" cy="${140+rnd(i)*40}" rx="90" ry="14" fill="#fff" opacity=".12"/>`;
  return s+'</svg>';
 }
 let s='<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice">';
 for(let i=0;i<40;i++)s+=`<circle cx="${rnd(i)*400}" cy="${rnd(i+50)*200}" r="${.6+rnd(i+9)*1.4}" fill="#fff" opacity="${.3+rnd(i+20)*.6}"/>`;
 if(z===0)s+='<circle cx="330" cy="150" r="60" fill="#3a7bff" opacity=".35"/><path d="M0 190H400M0 175H400" stroke="#9fc8ff" stroke-width="2" opacity=".25"/>';
 if(z===1)for(let i=0;i<7;i++)s+=`<ellipse cx="${rnd(i+5)*400}" cy="${100+rnd(i+7)*90}" rx="${10+rnd(i)*20}" ry="${7+rnd(i+2)*12}" fill="#a07a50" opacity=".4"/>`;
 if(z===2)s+='<circle cx="300" cy="140" r="46" fill="#000"/><ellipse cx="300" cy="140" rx="84" ry="16" fill="none" stroke="#b77bff" stroke-width="5" opacity=".6"/>';
 if(z===3)s+='<rect x="30" y="120" width="340" height="80" fill="#0c3a44" opacity=".5"/><circle cx="200" cy="170" r="36" fill="#3ac7c7" opacity=".4"/>';
 return s+'</svg>';
}
const palFor=(g,z)=>WORLD[g].pal[z%4];
return {critter,DEX,WORLD,scene,palFor};
})();
