(()=>{'use strict';
const KEY='card-battle.v1',C=window.ENG_CONTENT,W=window.CBW,B=window.CBS;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const QS=new URLSearchParams(location.search);
const TS=Math.max(1,+QS.get('ts')||1),NORV=QS.has('norv');
window.ERRS=window.__err=window.__err||[];
window.onerror=(m,s,l)=>{document.title='ERR '+m+' @'+l;window.ERRS.push(m+'@'+l)};
const shuffle=B.shuffle,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const def=()=>({g:4,u:1,stars:{},mast:{},theme:0,sfx:true,voice:true,last:null,best:{},s2:{},cs:{},legacy:0,mig:0,inv:{peek:0,time:0},dex:{},endless:{},mirror:false});
let S=def();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object')S=Object.assign(def(),o)}catch(e){}
['stars','mast','best','s2','cs','dex','endless','inv'].forEach(k=>{if(!S[k]||typeof S[k]!=='object')S[k]=def()[k]});
if(!S.inv.peek)S.inv.peek=0;if(!S.inv.time)S.inv.time=0;
if(!S.mig){let lg=Object.values(S.stars).reduce((a,b)=>a+(+b||0),0);Object.keys(S.stars).forEach(k=>{const v=Math.min(3,+S.stars[k]||0);if(/^[46]-d+-0$/.test(k)&&v>0&&!S.s2[k]){S.s2[k]=v;lg-=(+S.stars[k]||0)}});S.legacy=Math.max(0,lg);S.mig=1}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
B.ctx.mast=S.mast;save();

/* ---------- 소리 ---------- */
let AC;
function tone(f,d,type,v,dl,f2){if(!S.sfx)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={
 flip:()=>tone(560,.07,'triangle',.1),
 ok:()=>{tone(660,.12,'sine',.14);tone(990,.18,'sine',.14,.1)},
 miss:()=>tone(240,.25,'sawtooth',.07,0,150),
 bomb:()=>{tone(120,.45,'sawtooth',.18,0,40);tone(60,.4,'square',.12)},
 shuf:()=>{tone(300,.4,'triangle',.12,0,900)},
 win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.14,i*.12)),
 lose:()=>[400,330,260].forEach((f,i)=>tone(f,.25,'sawtooth',.08,i*.15)),
 combo:()=>tone(880,.1,'square',.07,0,1320),
 gold:()=>[784,988,1319,1568].forEach((f,i)=>tone(f,.15,'sine',.13,i*.07)),
 pow:()=>tone(400,.3,'triangle',.12,0,1200),
 rv:()=>{tone(740,.09,'square',.08);tone(554,.13,'square',.08,.1)},
 sn:()=>[784,1047,1568].forEach((f,i)=>tone(f,.13,'triangle',.15,i*.06)),
 rvok:()=>tone(330,.2,'triangle',.1,0,210)
};
let noSnd=false;
const hasVoices=()=>{try{return speechSynthesis.getVoices().length>0}catch(e){return false}};
try{speechSynthesis.getVoices()}catch(e){}
const canSpeak=()=>S.voice&&!noSnd&&'speechSynthesis' in window;
function setNoSnd(){
 if(noSnd)return;noSnd=true;
 if(G&&G.cards){G.cards.forEach(c=>{if(c.k==='snd'&&c.el){c.el.querySelector('.t').textContent=c.t}});place()}
 const b=$('#bNoSnd');if(b)b.remove();
 toast('글자로 보여 줄게요');
}
let voice=null;
function say(t){if(!t||!canSpeak())return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=(G&&G.spec&&G.spec.g===6)?.92:.8;let st=false;u.onstart=()=>{st=true};setTimeout(()=>{if(!st&&!hasVoices()&&G&&!G.over&&G.spec&&(G.spec.kind==='lw'||G.spec.kind==='ls'))setNoSnd()},2800);if(!voice){const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}if(voice)u.voice=voice;speechSynthesis.speak(u)}catch(e){}}

/* ---------- 자료 ---------- */
const unitPairs=B.unitPairs;
const L4=g=>B.stageList(g);
const key2=(g,n,i)=>g+'-'+n+'-'+i;
const stars2=(g,n)=>L4(g).map((_,i)=>S.s2[key2(g,n,i)]||0);
const stCount=(g,n)=>{const p=g+'.'+n+'.';return Object.keys(S.mast).filter(k=>k.startsWith(p)).length};
const cleared=(g,n)=>stars2(g,n).every(x=>x>0);
const anyCleared=()=>[4,6].some(g=>C['g'+g].some(u=>cleared(g,u.n)));
function medalOf(g,n){
 const ss=stars2(g,n),L=ss.length,cl=ss.filter(x=>x>0).length,sum=ss.reduce((a,b)=>a+b,0);
 if(cl===L&&sum>=Math.round(L*2.6))return '🥇';if(cl===L)return '🥈';if(cl>=6)return '🥉';return '';
}

/* ---------- 카드 뒷면 ---------- */
const starP=(cx,cy,r)=>{const p=[];for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1))}return `<polygon points="${p.join(' ')}"/>`};
const THEMES=[
 {n:'별똥별',at:0,c:['#6a5cff','#a35bff'],m:()=>starP(20,24,10)+starP(78,40,7)+starP(28,100,7)+starP(76,110,11)+starP(52,12,4)},
 {n:'파도',at:5,c:['#2bb5ff','#2a62e8'],m:()=>[18,45,72,99,126].map(y=>`<path d="M0 ${y}q12.5-10 25 0t25 0t25 0t25 0" fill="none" stroke="#fff" stroke-width="5"/>`).join('')},
 {n:'체크 사탕',at:12,c:['#ff6ba8','#ff9a3c'],m:()=>{let s='';for(let x=0;x<5;x++)for(let y=0;y<7;y++)if((x+y)%2===0)s+=`<rect x="${x*20}" y="${y*19}" width="20" height="19"/>`;return s}},
 {n:'숲속',at:22,c:['#34d17a','#1d8a55'],m:()=>[[22,25,-30],[72,35,30],[30,88,20],[74,100,-25],[50,60,0]].map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="7" transform="rotate(${a} ${x} ${y})"/>`).join('')},
 {n:'번개',at:36,c:['#ffd23f','#ff8a00'],m:()=>`<polygon points="58,6 24,72 48,72 40,124 80,52 56,52"/>`},
 {n:'달밤',at:52,c:['#4b5bd8','#1f2a77'],m:()=>`<path d="M70 20a28 28 0 1 0 14 44a23 23 0 1 1-14-44z"/>`+starP(22,100,6)+starP(70,106,8)+starP(30,30,5)},
 {n:'무지개',at:72,c:['#ff5e7e','#ffb62e'],m:()=>[30,44,58,72].map((r,i)=>`<circle cx="50" cy="125" r="${r}" fill="none" stroke="#fff" stroke-width="8" stroke-opacity="${.9-i*.15}"/>`).join('')},
 {n:'황금 왕관',at:96,c:['#ffd23f','#e0902a'],m:()=>`<polygon points="14,98 20,42 38,70 50,32 62,70 80,42 86,98"/><circle cx="20" cy="40" r="5"/><circle cx="50" cy="30" r="5"/><circle cx="80" cy="40" r="5"/>`},
 {n:'도토리',g:4,at:110,c:['#c98a3c','#7a4a1c'],m:()=>[[26,30],[74,44],[34,96],[72,106]].map(([x,y])=>`<ellipse cx="${x}" cy="${y+4}" rx="10" ry="12"/><path d="M${x-13} ${y-2}Q${x} ${y-16} ${x+13} ${y-2}Z"/>`).join('')},
 {n:'버섯',g:4,at:160,c:['#ff6b6b','#b3224a'],m:()=>`<path d="M14 70Q50 6 86 70Z"/><rect x="40" y="70" width="20" height="40" rx="6"/>`+[[34,50],[60,40],[66,60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#000" fill-opacity=".3"/>`).join('')},
 {n:'행성',g:6,at:110,c:['#7a5cff','#2a8be8'],m:()=>`<circle cx="50" cy="65" r="26"/><ellipse cx="50" cy="65" rx="46" ry="10" fill="none" stroke="#fff" stroke-width="5" transform="rotate(-20 50 65)"/>`},
 {n:'로켓',g:6,at:160,c:['#3ac7c7','#1a5fb4'],m:()=>`<path d="M50 8C70 30 70 70 62 96H38C30 70 30 30 50 8Z"/><polygon points="38,80 20,104 38,98"/><polygon points="62,80 80,104 62,98"/><circle cx="50" cy="50" r="8" fill="#000" fill-opacity=".3"/>`}
];
const themesFor=g=>THEMES.map((T,i)=>({T,i})).filter(x=>!x.T.g||x.T.g===g);
const totalStars=()=>Object.values(S.s2).reduce((a,b)=>a+b,0)+Object.values(S.cs).reduce((a,b)=>a+b,0)+(S.legacy||0);
const unlocked=i=>totalStars()>=THEMES[i].at;
if(!THEMES[S.theme]||!unlocked(S.theme))S.theme=0;
const DEF={4:{c:['#3fd081','#14804f'],m:()=>[[20,24,-35],[78,30,30],[26,98,25],[74,104,-30],[50,12,0]].map(([x,y,a])=>`<path d="M${x} ${y-14}Q${x+13} ${y} ${x} ${y+14}Q${x-13} ${y} ${x} ${y-14}Z" transform="rotate(${a} ${x} ${y})"/>`).join('')+'<circle cx="50" cy="118" r="7"/>'},6:{c:['#3a2fb8','#0f1a52'],m:()=>starP(18,22,5)+starP(80,18,4)+starP(86,70,5)+starP(14,70,4)+starP(26,112,6)+starP(76,112,4)+'<ellipse cx="50" cy="65" rx="40" ry="9" fill="none" stroke="#fff" stroke-width="4" transform="rotate(-20 50 65)"/>'}};
const backT=(i,g)=>(i===0&&DEF[g])||THEMES[i];
function backSVG(i,g){const T=backT(i,g);return `<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><g fill="#fff" fill-opacity=".3">${T.m()}</g><circle cx="50" cy="65" r="17" fill="#fff" fill-opacity=".92"/><text x="50" y="75" text-anchor="middle" font-size="26" font-weight="900" fill="${T.c[1]}" font-family="sans-serif">?</text></svg>`}
const backCSS=(i,g)=>{const T=backT(i,g);return `linear-gradient(145deg,${T.c[0]},${T.c[1]})`};
function applyWorld(g,z){
 const p=W.palFor(g,z),a=$('#app');a.style.setProperty('--b2',p[0]);a.style.setProperty('--b1',p[1]);a.dataset.g=g;a.dataset.z=z;
 const key=g+'.'+z;if(applyWorld.k!==key){applyWorld.k=key;$('#scene').innerHTML=W.scene(g,z)}
}

/* ---------- 그림 ---------- */
const BOMB=`<svg viewBox="0 0 100 100"><circle cx="46" cy="60" r="30" fill="#222" stroke="#fff" stroke-width="4"/><ellipse cx="36" cy="48" rx="8" ry="5" fill="#fff" opacity=".5" transform="rotate(-30 36 48)"/><path d="M62 36Q74 22 80 22" stroke="#d9a35a" stroke-width="6" fill="none" stroke-linecap="round"/><polygon points="80,10 85,20 96,18 88,26 94,36 82,30 72,36 76,24 68,16 78,18" fill="#ffd23f"/></svg>`;
const SHUF=`<svg viewBox="0 0 100 100"><path d="M18 36H34Q48 36 56 52T76 68H84" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M18 68H34Q48 68 56 52T76 36H84" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".75"/><polygon points="82,24 98,36 82,48" fill="#fff"/><polygon points="82,56 98,68 82,80" fill="#fff"/></svg>`;
const CLOCK=`<svg viewBox="0 0 100 100"><circle cx="50" cy="54" r="34" fill="#fff" stroke="#2a8be8" stroke-width="7"/><path d="M50 54V32M50 54L66 62" stroke="#222" stroke-width="6" stroke-linecap="round"/><rect x="42" y="8" width="16" height="10" rx="3" fill="#2a8be8"/></svg>`;
const EYE=`<svg viewBox="0 0 100 100"><path d="M6 50Q50 4 94 50Q50 96 6 50Z" fill="#fff" stroke="#6b2fd6" stroke-width="6"/><circle cx="50" cy="50" r="18" fill="#6b2fd6"/><circle cx="50" cy="50" r="8" fill="#111"/><circle cx="43" cy="43" r="4" fill="#fff"/></svg>`;
const STAR=`<svg viewBox="0 0 100 100">${starP(50,54,42).replace('<polygon','<polygon fill="#ffd23f" stroke="#fff" stroke-width="5" stroke-linejoin="round"')}</svg>`;
const SPSVG={bomb:BOMB,shuf:SHUF,clock:CLOCK,eye:EYE,star:STAR};
const ICON={sfx:on=>`<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 9v6h4l5 4V5L8 9z"/>${on?'<path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a9 9 0 0 1 0 13" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M16 9l5 6M21 9l-5 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'}</svg>`,
 voice:on=>`<svg viewBox="0 0 24 24"><text x="12" y="14" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="sans-serif">ABC</text>${on?'<path d="M5 18Q12 22 19 18" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M4 20L20 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'}</svg>`,
 pause:`<svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`};
const meArt=g=>{const m=W.WORLD[g].me;return W.critter(m[0],m[1])};
const bossArt=g=>{const b=W.WORLD[g].boss;return W.critter(b.type,b.c)};
const dexArt=(g,n)=>{const d=W.DEX[g][n-1];return W.critter(d[0],d[1])};
const dexGold=(g,n)=>stars2(g,n).every(x=>x>=3);

/* ---------- 화면 ---------- */
let G=null,curUnit=null,mode='solo';
function show(id){$$('.screen').forEach(s=>s.classList.toggle('show',s.id===id))}
function sndBtns(){$('#bSfx').innerHTML=ICON.sfx(S.sfx);$('#bSfx').classList.toggle('off',!S.sfx);$('#bVoice').innerHTML=ICON.voice(S.voice);$('#bVoice').classList.toggle('off',!S.voice)}
function renderTitle(){
 const g=S.g;applyWorld(g,0);
 $$('#title .gb').forEach(b=>b.classList.toggle('on',+b.dataset.g===g));
 $('#mas').innerHTML=meArt(g)+bossArt(g);$('#tag').textContent=W.WORLD[g].tag;
 const grid=$('#unitGrid');grid.innerHTML='';
 C['g'+g].forEach(u=>{
  const b=document.createElement('button');b.className='ut';b.style.setProperty('--h',(u.n*30+200)%360);
  const cl=stars2(g,u.n).filter(x=>x>0).length;
  b.innerHTML=`<span class="n">${u.n}</span><div class="t">${u.titleKo}<small>${u.title}</small></div><div class="s"><span>🌟 ${stCount(g,u.n)}/${unitPairs(g,u.n).total}</span><span class="md">${medalOf(g,u.n)||`<small>판 ${cl}/${L4(g).length}</small>`}</span></div>`;
  b.onclick=()=>openUnit(g,u.n);grid.appendChild(b);
 });
 const lu=S.last&&S.last.g===g?S.last.u:null;
 $('#contRow').innerHTML=lu?`<button class="big" id="bCont">이어서 하기 · ${lu}단원</button>`:'';
 if(lu)$('#bCont').onclick=()=>openUnit(g,lu);
 const cs=i=>S.cs[g+'-c'+i]||0;
 $('#chalRow').innerHTML=`<button class="chal" data-c="0">🌀 낱말 섞기 도전 <span class="st">${'★'.repeat(cs(0))||'-'}</span></button><button class="chal" data-c="1">🌀 문장 섞기 도전 <span class="st">${'★'.repeat(cs(1))||'-'}</span></button><button class="chal coll" id="bColl">🃏 모음집</button>`;
 $$('.chal[data-c]').forEach(b=>b.onclick=()=>play(g,0,0,+b.dataset.c));
 $('#bColl').onclick=openColl;
 sndBtns();
}
function clOpen(g,n){try{const ss=stars2(g,n);CL.open({grade:g,unit:n,done:ss.filter(x=>x>0).length,starSum:ss.reduce((a,b)=>a+b,0),learned:stCount(g,n),total:unitPairs(g,n).total})}catch(e){}}
function openUnit(g,n){S.g=g;S.u=n;save();curUnit={g,n};show('unit');renderUnit();clOpen(g,n)}
const invHtml=()=>`<span class="inv">👁 ${S.inv.peek} · ⏱ ${S.inv.time}</span>`;
function renderUnit(){
 const {g,n}=curUnit,U=C['g'+g][n-1],L=L4(g),ss=stars2(g,n),WD=W.WORLD[g];
 applyWorld(g,0);
 $('#uTitle').innerHTML=`${n}단원 · ${U.titleKo}<br><small style="font-weight:600;opacity:.8;font-size:13px">${U.title}</small>`;
 const first=ss.findIndex(x=>!x),lim=first<0?L.length:first+1,duo=mode==='duo';
 let h=`<div class="modeRow"><button class="gb ${mode==='solo'?'on':''}" data-m="solo">혼자 하기</button><button class="gb ${duo?'on':''}" data-m="duo">둘이 하기</button></div><div class="uinfo">🌟 ${stCount(g,n)}/${unitPairs(g,n).total} ${medalOf(g,n)} ${invHtml()}</div>`;
 for(let z=0;z<4;z++){
  const items=L.map((s,i)=>({s,i})).filter(x=>x.s.z===z);
  h+=`<div class="bundle z${z}"><h3><b>${z+1}구간</b>${WD.zones[z]}</h3><div class="stg">${items.map(({s,i})=>{
   const v=ss[i],lock=!duo&&i>lim,na=duo&&s.solo;
   return `<button class="sb ${lock||na?'lock':''} ${s.k==='boss'?'boss':''}" data-i="${i}"><span class="ic">${lock?'🔒':na?'👤':B.IC[s.k]}</span><span>${s.l}</span><span class="st">${[1,2,3].map(k=>`<i class="${v>=k?'on':''}">★</i>`).join('')}</span></button>`}).join('')}</div></div>`;
 }
 if(cleared(g,n)){
  h+=`<div class="bundle z4"><h3><b>다 깼어요!</b>끝없는 도전</h3><div class="stg"><button class="sb" id="bEnd"><span class="ic">♾️</span><span>끝없는 스피드</span><small>기록 ${S.endless[g+'-'+n]||0}개</small></button><button class="sb" id="bMir"><span class="ic">🪞</span><span>거울 모드 ${S.mirror?'켬':'끔'}</span><small>모든 판 좌우 반전</small></button></div><div class="uinfo">★ ${ss.reduce((a,b)=>a+b,0)}/${L.length*3} · 별 3개로 도감 금테</div></div>`;
 }
 $('#uBody').innerHTML=h;
 $$('#uBody .modeRow .gb').forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderUnit()});
 $$('#uBody .sb[data-i]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.i;if(b.classList.contains('lock')){toast(duo?'혼자 하는 판이에요':'앞 판을 먼저 깨요');return}play(g,n,i,null)});
 if($('#bEnd'))$('#bEnd').onclick=()=>play(g,n,0,null,true);
 if($('#bMir'))$('#bMir').onclick=()=>{S.mirror=!S.mirror;save();renderUnit()};
}

/* ---------- 게임 ---------- */
const later=(fn,ms)=>{const g=G;setTimeout(function w(){if(G!==g)return;if(g.paused){setTimeout(w,200);return}fn()},ms/TS)};
const FAM=()=>G.spec.fam;
const FAILS={};
function play(g,u,idx,ch,endless){
 if(G)clearInterval(G.t);
 const spec=B.makeSpec(g,u,idx,ch,endless);
 const fl=Math.min(2,FAILS[spec.key]||0);
 if(fl&&!endless&&mode!=='duo'){
  if(spec.times)spec.times=spec.times.map(t=>Math.round(t*(1+.2*fl)));
  if(spec.time)spec.time=Math.round(spec.time*(1+.2*fl));
  if(spec.k==='boss'){spec.turn+=3*fl;spec.skill=spec.skill*(1-.12*fl)}
  setTimeout(()=>toast(spec.k==='boss'?'이번엔 조금 더 여유가 있어요':'시간이 조금 늘었어요'),600);
 }
 try{CL.begin()}catch(e){}
 const bossM=spec.k==='boss';
 G={spec,mode:bossM?'boss':(spec.solo||spec.fam==='speed'?'solo':mode),cards:[],fl:[],busy:true,over:false,paused:false,tries:0,score:0,combo:0,maxCombo:0,matched:0,totalM:0,missed:new Set(),seen:new Set(),newM:0,turn:0,scores:[0,0],time:spec.time,timeMax:spec.time,peeking:true,total:0,ri:0,t:null,tl:0,tsum:0,allPairs:[],gotGold:0,hearts:3,skipPeek:QS.has('auto'),m:spec.m};
 if(spec.fam==='speed'||spec.fam==='seq'||bossM)G.mode=bossM?'boss':(mode==='duo'&&spec.fam==='seq'?'duo':'solo');
 if(ch==null&&!endless){S.last={g,u};save()}
 show('game');applyWorld(g,spec.zone);
 ['#pauseBox','#readBox','#revBox','#result'].forEach(s=>$(s).classList.remove('show'));
 $('#board').className=(spec.mir||S.mirror)?'mir':'';
 const fg=$('#fog');fg.classList.remove('on');
 buildHud();setInfo('');{const rc=$('#race');if(rc)rc.classList.remove('on')}
 G.totalAll=spec.fam==='seq'?spec.total:spec.boards.reduce((a,b)=>a+b.length,0);
 if(spec.fam==='speed')speedStart();else startRound(0);
 clearInterval(G.t);G.t=setInterval(tick,100);
}
function buildHud(){
 const sp=G.spec,fam=sp.fam;let h='';
 if(G.mode==='solo'){
  const tk=fam==='board'?`<button class="tk" id="tkPeek" aria-label="엿보기">👁<b id="tkp">0</b></button><button class="tk" id="tkTime" aria-label="시계">⏱<b id="tkt">0</b></button>`:'';
  const mid=fam==='speed'?`<div class="hst"><small>${sp.endless?'맞힌 짝':'목표'}</small><span id="hgoal">0</span></div>`:fam==='seq'?`<div class="hst"><small>문장</small><span id="hrd">1/${sp.boards.length}</span></div>`:`<div class="hst"><small>판</small><span id="hrd">1/${sp.boards.length}</span></div><div class="hst"><small>뒤집기</small><span id="htries">0</span></div>`;
  h=`<div class="hbar" id="hbar"><i id="hfill"></i><b id="htime"></b></div>${mid}<div class="hst"><small>점수</small><span id="hscore">0</span></div>${tk}<button id="bPause" class="ib">${ICON.pause}</button>`;
 }else if(G.mode==='boss'){
  h=`<div class="pchip" id="pc0" style="--pc:#3aa0ff">${meArt(sp.g)}<span>나</span><b id="ps0">0</b></div><div class="pchip" id="pc1" style="--pc:#ff6b5a">${bossArt(sp.g)}<span>${W.WORLD[sp.g].boss.n}</span><b id="ps1">0</b></div><button id="bPause" class="ib">${ICON.pause}</button>`;
 }else{
  const nm=['파랑 친구','주황 친구'],cl=['#3aa0ff','#ff9a3c'];
  const m0=W.WORLD[sp.g].me;
  h=`<div class="pchip" id="pc0" style="--pc:${cl[0]}">${W.critter(m0[0],'#8fd0ff')}<span>${nm[0]}</span><b id="ps0">0</b></div><div class="pchip" id="pc1" style="--pc:${cl[1]}">${W.critter(m0[0],'#ffd09a')}<span>${nm[1]}</span><b id="ps1">0</b></div><button id="bPause" class="ib">${ICON.pause}</button>`;
 }
 $('#hud').innerHTML=h;
 $('#bPause').onclick=()=>{if(G.over||G.peeking)return;G.paused=true;$('#pauseBox').classList.add('show')};
 if($('#tkPeek')){$('#tkPeek').onclick=()=>useTok('peek');$('#tkTime').onclick=()=>useTok('time')}
 updHud();
}
function setInfo(h){const e=$('#info');e.innerHTML=h;e.classList.toggle('on',!!h)}
function updHud(){
 if(!G)return;const sp=G.spec;
 if(G.mode==='solo'){
  raceDraw();
  const f=Math.max(0,Math.min(1,G.time/G.timeMax));$('#hfill').style.width=f*100+'%';$('#htime').textContent=Math.ceil(Math.max(0,G.time))+'초';$('#hbar').classList.toggle('low',f<.25);
  $('#hscore').textContent=G.score;
  if($('#htries'))$('#htries').textContent=G.tries;
  if($('#hrd'))$('#hrd').textContent=(G.ri+1)+'/'+sp.boards.length;
  if($('#hgoal'))$('#hgoal').textContent=sp.endless?G.matched:G.matched+'/'+sp.goal;
  if($('#tkPeek')){$('#tkp').textContent=S.inv.peek;$('#tkt').textContent=S.inv.time;$('#tkPeek').classList.toggle('zero',!S.inv.peek);$('#tkTime').classList.toggle('zero',!S.inv.time)}
 }else{
  [0,1].forEach(i=>{$('#pc'+i).classList.toggle('on',G.turn===i);$('#ps'+i).textContent=G.scores[i]});
 }
}
/* 판(보드) 시작 */
function startRound(ri){
 const sp=G.spec;G.ri=ri;G.fl=[];G.seen.clear();G.busy=true;G.peeking=true;G.first=null;
 if(sp.fam==='seq')return seqRound(ri);
 const pairs=sp.boards[ri];G.pairs=pairs;G.matched=0;G.total=pairs.length;G.m=sp.m;G.pkAll=false;raceInit(pairs.length);
 pairs.forEach(p=>{if(!G.allPairs.includes(p))G.allPairs.push(p)});
 if(sp.times){G.time=G.timeMax=sp.times[ri]||sp.times[0]}
 const cs=[];
 pairs.forEach(p=>p.cards.forEach((c,i)=>cs.push({pair:p,side:i,grp:p.grp,k:c.k,t:c.t,e:c.e||'',sub:c.sub||'',say:c.say||(['en','q','a','h1','h2'].includes(c.k)?c.t:''),sp:null})));
 if(sp.gold&&G.mode!=='boss'&&Math.random()<sp.gold){const p=pairs[Math.random()*pairs.length|0];cs.forEach(c=>{if(c.pair===p)c.gold=true})}
 const xs=Object.assign({},sp.x);
 if(sp.k==='ability'){Object.assign(xs,sp.g===4?{bomb:1,clock:1,eye:1,star:1}:{bomb:1,shuf:1,clock:1,eye:1,star:1})}
 Object.keys(xs).forEach(k=>{for(let i=0;i<xs[k];i++)cs.push({sp:k,k:'sp'+k,grp:'sp'+k+i,side:0})});
 if(ri>0&&sp.x&&sp.k!=='ability'){}
 shuffle(cs);cs.forEach((c,i)=>{c.slot=i;c.up=false;c.done=false});
 G.cards=cs;G.nslots=cs.length;
 buildBoard();
 const noPeek=sp.kind==='lw'||sp.kind==='ls';
 if(noPeek){G.peeking=false;place();G.busy=false;banner(ri?'다음 판!':'귀 기울여요!',900);if(!G.listenUI)G.listenUI=1;setInfo(`<div class="hearRow"><button class="pill" id="bHear">🔊 다시 듣기</button>${canSpeak()?'<button class="pill" id="bNoSnd">소리가 안 나요</button>':''}</div>`);$('#bHear').onclick=()=>say(G.lastSay);if($('#bNoSnd'))$('#bNoSnd').onclick=setNoSnd;if(G.mode==='boss'||G.mode==='duo')turnStart();return}
 cs.forEach(c=>{c.up=true;c.el.classList.add('up')});
 peek();
}
function mkCard(c){
 const d=document.createElement('div');d.className='cd'+(c.gold?' gold':'');
 d.innerHTML=`<div class="in"><div class="bk" style="background:${backCSS(S.theme,G.spec.g)}">${backSVG(S.theme,G.spec.g)}</div><div class="fr k-${c.k}"></div></div>`;
 const fr=d.querySelector('.fr');
 if(c.sp)fr.innerHTML=SPSVG[c.sp];
 else{
  fr.innerHTML=`<div class="ct">${c.e?`<span class="e">${c.e}</span>`:''}${c.k==='snd'?'<span class="snd">🔊</span>':''}<span class="t"></span>${c.sub?'<small class="sb2"></small>':''}</div>`;
  const showT=c.k!=='snd'||!canSpeak();
  fr.querySelector('.t').textContent=showT?c.t:'';if(c.sub)fr.querySelector('.sb2').textContent=c.sub;
 }
 d.addEventListener('pointerdown',e=>{e.preventDefault();onTap(c)});
 c.el=d;return d;
}
function buildBoard(){
 const bd=$('#board');bd.innerHTML='';
 G.cards.forEach(c=>bd.appendChild(mkCard(c)));place();
}
function fitFont(t,w,h,emo,sub){
 const pw=w-16,ph=h-12-(emo?h*.22:0)-(sub?h*.22:0),words=(t||'').split(' ');
 for(let fs=Math.min(28,h*.3);fs>=9;fs--){
  const wd=s=>[...s].reduce((a,ch)=>a+(/[ㄱ-힣＿]/.test(ch)?1.02:.58),0)*fs,sp=fs*.3;
  if(Math.max(...words.map(wd))>pw)continue;
  let lines=1,cur=0;words.forEach(x=>{const l=wd(x);if(cur&&cur+sp+l>pw){lines++;cur=l}else cur=cur?cur+sp+l:l});
  if(lines*fs*1.25<=ph)return fs;
 }return 9;
}
function place(){
 const bw=$('#boardWrap'),W0=bw.clientWidth,H=bw.clientHeight-((G.peeking&&G.spec.fam!=='speed')?50:0),n=G.nslots||G.cards.length,gap=8;
 let best=null;
 const cmax=W0>H*1.1?5:4;for(let c=(n>=9?3:2);c<=cmax;c++){const r=Math.ceil(n/c);let w=(W0-gap*(c-1))/c,h=(H-gap*(r-1))/r;w=Math.min(w,h*1.0,230);h=Math.min(h,w*1.5);const a=w*h;if(!best||a>best.a)best={c,r,w,h,a}}
 const {c,r,w,h}=best,ox=(W0-(c*w+gap*(c-1)))/2,oy=(H-(r*h+gap*(r-1)))/2;G.lay=best;
 G.cards.forEach(cd=>{
  const x=cd.slot%c,y=Math.floor(cd.slot/c),el=cd.el;if(!el)return;
  el.style.left=(ox+x*(w+gap))+'px';el.style.top=(oy+y*(h+gap))+'px';el.style.width=w+'px';el.style.height=h+'px';
  if(!cd.sp){const t=el.querySelector('.t');t.style.fontSize=fitFont(cd.t,w,h,!!cd.e&&cd.k!=='emo',!!cd.sub)+'px';const e=el.querySelector('.e');if(e)e.style.fontSize=Math.min(h*(cd.k==='emo'?.5:.26),cd.k==='emo'?64:34)+'px';const sb=el.querySelector('.sb2');if(sb)sb.style.fontSize=Math.max(9,Math.min(15,h*.14))+'px';const sn=el.querySelector('.snd');if(sn)sn.style.fontSize=Math.min(h*.4,52)+'px'}
 });
}
window.addEventListener('resize',()=>{if(G&&$('#game').classList.contains('show'))place()});
try{new ResizeObserver(()=>{if(G&&G.cards&&G.cards.length&&$('#game').classList.contains('show'))place()}).observe($('#boardWrap'))}catch(e){}
function banner(t,ms){const b=$('#banner');b.classList.remove('pk');b.textContent=t;b.classList.remove('show');void b.offsetWidth;b.classList.add('show');if(ms)setTimeout(()=>b.classList.remove('show'),ms/TS)}
function toast(t){const e=$('#toast');e.innerHTML='<span></span>';e.firstChild.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2200)}
function peek(){
 const sp=G.spec,n=G.cards.length/2;
 const sec=G.mode!=='solo'?3+n*.25:2+n*.45;let left=Math.ceil(sec);
 const gg=G,tick=()=>{if(!G||G!==gg||G.over)return;if(G.skipPeek)left=-1;if(left>=0){const b=$('#banner');b.className='pk show';b.innerHTML='외워요! '+left+' <button id="skipPk">준비 끝!</button>';$('#skipPk').onclick=()=>{gg.skipPeek=true;tick()}}left--;if(left<0){if(G.pkDone===G.ri+'.'+G.spec.key)return;G.pkDone=G.ri+'.'+G.spec.key;$('#banner').classList.remove('show','pk');$('#banner').innerHTML='';G.cards.forEach((c,i)=>setTimeout(()=>{c.up=false;c.el.classList.remove('up')},i*40/TS));later(()=>{G.peeking=false;G.pkAll=true;place();G.busy=false;G.skipPeek=QS.has('auto');if(sp.fogOn)fogMove();if(sp.shuf)G.shT=sp.shuf;if(G.mode==='boss'||G.mode==='duo')turnStart()},G.cards.length*40+400)}else later(tick,1000)};
 tick();
}
function turnStart(){
 if(G.mode==='boss'){G.turn=0;G.tt=G.spec.turn;updHud();showTurnBar();banner('내 차례!',800)}
 else{G.turn=G.turn||0;updHud();banner((G.turn?'주황':'파랑')+' 친구 먼저!',900)}
}
function showTurnBar(){setInfo(`<div class="tbar"><i id="tfill"></i></div><div class="hearts" id="hearts">${'❤️'.repeat(Math.max(0,G.hearts))}${'🖤'.repeat(Math.min(3,3-Math.max(0,G.hearts)))}</div>`)}
/* 시계: 시간·안개·섞기·보스 */
function tick(){
 if(!G||G.over||G.paused)return;const dt=.1*TS,sp=G.spec;
 if(G.mode==='solo'&&!G.peeking){
  if(!G.busy&&!G.rvC)G.idleT=(G.idleT||0)+dt;let k=1;
  if(G.idleT>6){k=Math.max(2.5,G.timeMax/15);if(!G.rush){G.rush=1;banner('서둘러요!',900);$('#hbar').classList.add('rush')}}
  G.time-=dt*k;if(G.time<=0){G.time=0;updHud();return sp.endless&&G.matched>=3?endWin():fail()}updHud()}
 if(G.peeking)return;
 if(G.race)raceTick(dt);
 if(sp.shuf&&sp.fam==='board'){G.shT-=dt;if(G.shT<=3&&G.shT>0&&!G.busy&&Math.ceil(G.shT)!==G.shN){G.shN=Math.ceil(G.shT);banner('섞기 '+G.shN,700)}if(G.shT<=0){if(!G.busy&&!G.rvC){G.shT=sp.shuf;shuffleAll()}else G.shT=.2}}
 if(sp.fogOn){G.fgT=(G.fgT||0)-dt;if(G.fgT<=0&&!G.rvC)fogMove()}
 if(G.mode==='boss'&&G.turn===0&&!G.busy&&G.tt!=null){G.tt-=dt;const f=$('#tfill');if(f)f.style.width=Math.max(0,G.tt/sp.turn)*100+'%';if(G.tt<=0)bossTimeout()}
}
/* 라이벌 가로채기: 라이벌이 카드 한 장을 뒤집어요. 막대가 다 줄기 전에 짝을 찾으면 내가 가로채고(빠를수록 점수), 못 찾으면 라이벌이 한 칸 가요. 라이벌이 먼저 닿으면 시간 -3초 */
let RVH=0;
function raceInit(n){
 const sp=G.spec;G.race=G.mode==='solo'&&sp.fam==='board'&&sp.ch==null&&!sp.endless;
 G.rv=0;G.rvDone=0;G.rvEnd=0;G.rvAcc=0;G.rvN=n;G.rvK=NORV?n:Math.max(2,Math.ceil(n/2));G.rvC=null;G.rvDue=0;G.lastDown=null;
 const r=$('#race');if(!r)return;r.classList.toggle('on',!!G.race);r.classList.remove('duel');
 if(!G.race){r.innerHTML='';return}
 if(!r.firstChild)r.innerHTML=`<i class="rt a"><b></b></i><i class="rt b"><b></b></i><span class="rf">🏁</span><span class="rn rv">${bossArt(sp.g)}</span><span class="rn me">${meArt(sp.g)}</span><span class="rh"></span>`;
 G.rvBud=(sp.times?G.timeMax:G.timeMax/sp.boards.length)*0.86/n;G.rvGap=sp.g===4?6:5.5;
 G.rvNext=NORV?G.rvBud*1.2:(sp.kind==='lw'||sp.kind==='ls')?8:3.5;raceDraw();
}
const rvGap=()=>{const lead=G.rv/G.rvK-G.matched/G.rvN;return G.rvGap*(.85+Math.random()*.3)*(lead>=.3?1.5:lead>=.1?1.2:lead<=-.3?.7:1)};
function raceTick(dt){
 if(G.rvEnd||G.rvDone)return;
 if(NORV){G.rvAcc+=dt;if(G.rvAcc<G.rvNext)return;G.rvAcc=0;G.rv++;const lead=G.rv-G.matched;G.rvNext=G.rvBud*(.8+Math.random()*.4)*(lead>=1?1.3:lead<=-2?.85:1);if(G.rv>=G.rvN){G.rvDone=1;G.time=Math.max(1,G.time-3);sfx.miss();banner('라이벌이 먼저! -3초',1000)}raceDraw();return}
 const rc=G.rvC;
 if(rc){if(G.busy)return;rc.g-=dt;rc.t-=dt;const b=rc.c.el.querySelector('.rvr b');if(b)b.style.width=Math.max(0,rc.t/rc.d*100)+'%';if(rc.t<=1.5)rc.c.el.classList.add('hurry');if(rc.t<=0)rvcOut();return}
 G.rvAcc+=dt;if(G.rvAcc>=G.rvNext)G.rvDue=1;
 if(G.rvDue&&(G.idleT||0)>=1)rvcTry();
}
function rvcPick(){
 const live=G.cards.filter(c=>!c.done&&!c.sp);if(new Set(live.map(c=>c.grp)).size<2)return null;
 let fogR=null;if(G.spec.fogOn){const f=$('#fog');if(f.classList.contains('on')){const bw=$('#boardWrap'),W0=bw.clientWidth,H0=bw.clientHeight;fogR=[parseFloat(f.style.left)/100*W0-20,parseFloat(f.style.top)/100*H0-20,W0*.48+40,H0*.52+40,W0]}}
 const mir=$('#board').classList.contains('mir');
 const inFog=c=>{if(!fogR)return false;let x=c.el.offsetLeft+c.el.offsetWidth/2;const y=c.el.offsetTop+c.el.offsetHeight/2;if(mir)x=fogR[4]-x;return x>fogR[0]&&x<fogR[0]+fogR[2]&&y>fogR[1]&&y<fogR[1]+fogR[3]};
 const pool=live.filter(c=>!c.up&&!(G.lastDown&&G.lastDown.includes(c))&&(G.pkAll||live.every(x=>x===c||x.grp!==c.grp||G.seen.has(x)))&&!inFog(c));
 /* 라이벌이 앞서면 내가 뒤집어 본 짝 위주로(쉽게), 뒤지면 외우기 때만 본 짝 위주로 */
 const seenP=c=>live.some(x=>x!==c&&x.grp===c.grp&&G.seen.has(x)),lead=G.rv/G.rvK-G.matched/G.rvN;
 const pre=pool.filter(c=>lead>0?seenP(c):!seenP(c)),pl=pre.length&&Math.random()<.7?pre:pool;
 return pl.length?pl[Math.random()*pl.length|0]:null;
}
function rvcTry(){
 if(!G||NORV||G.over||!G.race||!G.rvDue||G.rvC||G.rvEnd||G.rvDone||G.busy||G.paused||G.peeking||G.fl.length)return;
 if(G.spec.shuf&&G.shT<3.5)return;
 const c=rvcPick();if(c)rvcStart(c);
}
function rvcStart(c){
 const sp=G.spec,long=c.pair.cards.some(x=>(x.t||'').length>12);
 const d=(sp.g===4?5:4.5)+(long?1.5:0)+(c.k==='snd'?1:0)+(G.m===3?2.5:0);
 G.rvDue=0;G.rvAcc=0;
 c.known=G.cards.some(x=>G.seen.has(x)&&x.grp===c.grp&&x.side!==c.side&&!x.sp);
 c.up=true;c.el.classList.add('up','rvc');G.seen.add(c);G.fl=[c];G.rvC={c,t:d,d,g:.5};
 const bd=document.createElement('span');bd.className='rvb';bd.innerHTML=bossArt(sp.g);c.el.appendChild(bd);
 const br=document.createElement('i');br.className='rvr';br.innerHTML='<b></b>';c.el.appendChild(br);
 sfx.rv();speakCard(c);
 const r=$('#race');r.classList.add('duel');const h=r.querySelector('.rh');if(h){h.textContent='빨간 카드의 짝을 먼저 찾아요!';h.classList.toggle('on',RVH<2)}RVH++;
}
const rvbOff=c=>c.el.querySelectorAll('.rvb').forEach(e=>e.remove());
function rvcClear(c,keep){
 c.el.classList.remove('rvc','hurry');c.el.querySelectorAll(keep?'.rvr':'.rvb,.rvr').forEach(e=>e.remove());
 const r=$('#race');if(r){r.classList.remove('duel');const h=r.querySelector('.rh');if(h)h.classList.remove('on')}
}
function rvcOut(){
 const rc=G.rvC,c=rc.c;G.rvC=null;G.busy=true;rvcClear(c,1);
 G.fl.forEach(x=>{if(x!==c)down(x)});G.fl=[];
 const all=[c].concat(G.cards.filter(x=>x!==c&&x.grp===c.grp&&!x.done&&!x.sp));
 all.forEach(x=>{x.up=true;x.el.classList.add('up','rvx');G.seen.add(x)});
 speakCard({say:c.pair.say.join(' ')});fxt(c.el,'라이벌 +1','#ffb0a0');rvStep();
 later(()=>{rvbOff(c);if(G.over)return;all.forEach(x=>{x.el.classList.remove('rvx');down(x)});G.busy=false},1000);
}
function rvStep(){
 G.rv++;G.rvAcc=0;G.rvDue=0;G.rvNext=rvGap();sfx.rvok();
 const b=$('#race .rv');if(b){b.classList.remove('hop','hit');void b.offsetWidth;b.classList.add('hop')}
 if(G.rv>=G.rvK){G.rvDone=1;G.time=Math.max(1,G.time-3);sfx.miss();banner('라이벌이 먼저! -3초',1000)}
 raceDraw();
}
function raceDraw(){
 const r=$('#race');if(!r||!G||!G.race||!G.rvN)return;
 const a=r.querySelector('.me'),b=r.querySelector('.rv');if(!a||!b)return;
 const fa=Math.min(1,G.matched/G.rvN),fb=Math.min(1,G.rv/G.rvK);
 const f=x=>'calc((100% - 50px) * '+x.toFixed(3)+')',w=x=>x?'calc((100% - 12px) * '+x.toFixed(3)+' + 14px)':'0';
 a.style.left=f(fa);b.style.left=f(fb);r.querySelector('.rt.a b').style.width=w(fa);r.querySelector('.rt.b b').style.width=w(fb);
 r.classList.toggle('near',G.rvN-G.matched<=1||(G.rv>0&&G.rvK-G.rv<=1));b.classList.toggle('lead',fb>fa);
}
function fogMove(){
 const f=$('#fog');G.fgT=6;f.classList.add('on');
 f.style.left=(Math.random()*55)+'%';f.style.top=(Math.random()*55)+'%';
}
function shuffleAll(){
 G.busy=true;banner('섞여요!',800);sfx.shuf();
 G.fl.forEach(down);G.fl=[];
 G.cards.forEach(c=>{if(!c.done&&c.up)down(c)});
 later(()=>{doShuffle();later(()=>{G.busy=false;G.seen.clear()},700)},350);
}
function useTok(k){
 if(!G||G.over||G.paused||G.peeking||G.busy||G.mode!=='solo'||G.spec.fam!=='board')return;
 if(!(S.inv[k]>0))return;calm();S.inv[k]--;save();sfx.pow();
 if(k==='time'){G.time+=8;G.timeMax=Math.max(G.timeMax,G.time);banner('+8초',700);updHud();return}
 const rcc=G.rvC&&G.rvC.c;G.busy=true;G.fl.forEach(x=>{if(x!==rcc)down(x)});G.fl=rcc?[rcc]:[];
 G.cards.forEach(c=>{if(!c.done){c.up=true;c.el.classList.add('up')}});
 later(()=>{G.cards.forEach(c=>{if(!c.done&&c!==rcc)down(c)});G.pkAll=true;G.busy=false},1400);updHud();
}
function earnTok(){const k=Math.random()<.5?'peek':'time';S.inv[k]=Math.min(9,S.inv[k]+1);save();return k==='peek'?'엿보기 카드 👁':'시계 카드 ⏱'}
/* ---- 누르기 ---- */
function calm(){G.idleT=0;if(G.rush){G.rush=0;const h=$('#hbar');if(h)h.classList.remove('rush')}}
function onTap(c){
 if(!G)return;calm();const f=G.spec.fam;
 if(f==='speed')return tapSpeed(c);if(f==='seq')return tapSeq(c);flip(c);
}
function speakCard(c){const t=c.say;if(t){G.lastSay=t;say(t)}}
function flip(c){
 if(G)calm();
 if(G&&G.busy&&G.mm&&G.mode==='solo'&&!G.over&&!G.paused&&!c.up&&!c.done){const f=G.mm;G.mm=null;f()}
 if(!G||G.busy||G.over||G.paused||G.peeking||c.up||c.done)return;
 if(G.rvC&&G.rvC.g>0)return;
 if(G.mode==='boss'&&G.turn!==0)return;
 G.lastDown=null;doFlip(c);
}
function doFlip(c){
 G.idleBoss=0;c.up=true;c.el.classList.add('up');sfx.flip();
 if(c.sp)return special(c);
 c.known=G.cards.some(x=>G.seen.has(x)&&x.grp===c.grp&&x.side!==c.side&&!x.sp);
 G.seen.add(c);speakCard(c);
 G.fl.push(c);
 if(G.fl.length<G.m)return;
 const set=G.fl;G.fl=[];G.tries++;G.busy=true;updHud();
 const ok=set.every(x=>x.grp===set[0].grp)&&new Set(set.map(x=>x.side)).size===set.length;
 if(ok)later(()=>matchOK(set),500);else{const job={d:0},go=()=>{if(!job.d){job.d=1;miss(set)}};G.mm=go;later(go,1000)}
}
function down(c){c.up=false;c.el.classList.remove('up')}
function special(c){
 G.busy=true;const f=G.fl;G.fl=[];const duo=G.mode!=='solo';
 if(G.rvC){rvcClear(G.rvC.c);G.rvC=null;G.rvAcc=0}
 const rel=(ms)=>later(()=>{f.forEach(down);G.busy=false},ms);
 if(c.sp==='bomb'){
  G.combo=0;sfx.bomb();c.el.classList.add('shake');banner('펑! '+(duo?'-1점':'-5초'),900);
  if(!duo){G.time=Math.max(0,G.time-5);G.score=Math.max(0,G.score-50)}else G.scores[G.turn]=Math.max(0,G.scores[G.turn]-1);
  updHud();
  later(()=>{c.el.classList.remove('shake');down(c);f.forEach(down);if(duo&&G.mode==='duo'){G.turn=1-G.turn;updHud();banner(G.turn?'주황 친구 차례!':'파랑 친구 차례!',900)}G.busy=false;if(G.mode==='solo'&&G.time<=0)fail()},1000);
 }else if(c.sp==='shuf'){
  sfx.shuf();banner('섞여요!',900);
  later(()=>{f.forEach(down);down(c);later(()=>{doShuffle();later(()=>{G.busy=false},700)},400)},700);
 }else if(c.sp==='clock'){
  sfx.pow();c.done=true;c.el.classList.add('done');
  if(!duo){G.time+=7;G.timeMax=Math.max(G.timeMax,G.time);banner('+7초',900)}else{G.scores[G.turn]++;banner('+1점',900)}
  updHud();rel(500);
 }else if(c.sp==='eye'){
  sfx.pow();c.done=true;c.el.classList.add('done');banner('엿보기!',900);
  later(()=>{f.forEach(down);G.cards.forEach(x=>{if(!x.done){x.up=true;x.el.classList.add('up')}});later(()=>{G.cards.forEach(x=>{if(!x.done)down(x)});G.pkAll=true;G.busy=false},1500)},400);
 }else if(c.sp==='star'){
  sfx.pow();c.done=true;c.el.classList.add('done');banner('별 카드! 짝 하나가 나와요',1100);
  later(()=>{f.forEach(down);const un=G.cards.filter(x=>!x.done&&!x.sp);if(!un.length){G.busy=false;return}const grp=un[Math.random()*un.length|0].grp,set=un.filter(x=>x.grp===grp);set.forEach(x=>{x.up=true;x.el.classList.add('up')});later(()=>matchOK(set,true),700)},700);
 }
}
function doShuffle(){G.pkAll=false;const fr=G.cards.filter(c=>!c.done);const sl=shuffle(fr.map(c=>c.slot));fr.forEach((c,i)=>c.slot=sl[i]);place()}
function swapTwo(){
 const un=G.cards.filter(c=>!c.done&&!c.up);if(un.length<4)return;
 const s=shuffle(un.slice());const a=s[0],b=s[1],c2=s[2],d=s[3];
 [[a,b],[c2,d]].forEach(([x,y])=>{const t=x.slot;x.slot=y.slot;y.slot=t});
 banner('자리 바꿈!',800);sfx.shuf();place();
}
function matchOK(set,free){
 set.forEach(c=>{c.done=true;c.el.classList.add('ok');setTimeout(()=>{c.el.classList.remove('ok');c.el.classList.add('done')},600/TS)});
 G.matched++;G.totalM++;G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo);sfx.ok();
 const rc=G.rvC,sn=!!(rc&&set.includes(rc.c));let snB=0;
 if(sn){G.rvC=null;rvcClear(rc.c);snB=50+Math.round(15*Math.max(0,rc.t)/rc.d)*10;G.snN=(G.snN||0)+1;G.rvAcc=0;G.rvDue=0;G.rvNext=rvGap();sfx.sn();const b=$('#race .rv');if(b){b.classList.remove('hop','hit');void b.offsetWidth;b.classList.add('hit')}}
 const prs=[...new Set(set.map(c=>c.pair))];
 prs.forEach(p=>{if(!G.missed.has(p.pid)&&!S.mast[p.pid]){S.mast[p.pid]=1;G.newM++}});save();
 const pr=set[0].pair,gold=set.some(c=>c.gold);
 const rd=pr.say.join('  /  ');
 if(gold){sfx.gold();G.gotGold++;if(G.mode==='solo'){G.score+=300;toast('황금 카드! '+earnTok()+' +1')}else if(G.mode==='duo'){G.scores[G.turn]++;toast('황금 카드! +1점')}else{toast('황금 카드!')}}
 if(G.mode==='solo'){
  G.score+=100+40*(G.combo-1)+snB;fx(set,(sn?'가로채기! +':'+')+(100+40*(G.combo-1)+snB),sn?'#ff8a3c':G.combo>=3?'#ff9a2e':'#ffe23f',sn);{const m=$('#race .me');if(m){m.classList.remove('hop');void m.offsetWidth;m.classList.add('hop')}}if(G.combo>=3){G.time=Math.min(G.timeMax,G.time+2)}
  if(G.combo>=2){const cb=$('#combo');cb.textContent=G.combo+' 콤보!';cb.classList.remove('show');void cb.offsetWidth;cb.classList.add('show');sfx.combo()}
  speakCard({say:pr.say[pr.say.length-1]===pr.say[0]?pr.say[0]:pr.say.join(' ')});if(!gold)toast(rd);updHud();
  if(G.matched>=G.total){if(G.race&&!G.rvEnd){G.rvEnd=1;if(!G.rvDone){G.raceW=(G.raceW||0)+1;G.score+=200;toast('내가 먼저! +200')}}return later(boardDone,700)}
  G.busy=false;rvcTry();
 }else if(G.mode==='duo'){
  G.scores[G.turn]++;updHud();showRead(pr,G.matched>=G.total);
 }else{
  G.scores[G.turn]++;updHud();if(!gold)toast(rd);
  const n=G.totalAll,sc=G.scores;
  if(sc[1]*2>n||G.totalM>=n)return later(()=>sc[0]>=sc[1]&&sc[0]*2>=n?win():fail(),900);
  if(G.matched>=G.total)return later(boardDone,900);
  if(G.turn===0){G.tt=G.spec.turn;G.busy=false}else later(aiStep,900);
 }
}
function boardDone(){
 if(G.over)return;G.tl+=Math.max(0,G.time);G.tsum+=G.timeMax;
 if(G.ri+1<G.spec.boards.length){banner('다음 판!',900);confetti(14);later(()=>startRound(G.ri+1),1000)}else win();
}
function showRead(pr,done){
 const who=G.turn?'주황 친구':'파랑 친구';
 const en=pr.say.map(x=>`<div>${esc(x)}</div>`).join('');
 $('#readBox').innerHTML=`<div class="card"><h2>${who}, 소리 내어 읽어요!</h2><div class="rd"><div class="en">${en}</div><div class="ko">${esc(pr.ko)}</div></div><div class="btns"><button class="pill" id="rdHear">🔊 다시 듣기</button><button class="big" id="rdOk">읽었어요!</button></div></div>`;
 $('#readBox').classList.add('show');const sp=pr.say.join(' ');say(sp);
 $('#rdHear').onclick=()=>say(sp);
 $('#rdOk').onclick=()=>{$('#readBox').classList.remove('show');if(done)return G.spec.fam==='seq'?seqNext():boardDone2();G.busy=false};
}
function boardDone2(){if(G.ri+1<G.spec.boards.length){banner('다음 판!',900);later(()=>startRound(G.ri+1),1000)}else win()}
function miss(set){
 const rc=G.rvC,sn=!!(rc&&set.includes(rc.c));let par=[];
 G.mm=null;sfx.miss();set.forEach(c=>{if(!sn||c!==rc.c)c.el.classList.add('shake',sn?'snx':'bad')});
 set.forEach(c=>{if(c.known)G.missed.add(c.pair.pid)});G.combo=0;G.lastDown=set;
 if(sn){G.rvC=null;rvcClear(rc.c,1);par=[rc.c].concat(G.cards.filter(x=>!set.includes(x)&&x.grp===rc.c.grp&&!x.done&&!x.sp));par.forEach(x=>{x.up=true;x.el.classList.add('up','rvx');G.seen.add(x)});fxt(rc.c.el,'라이벌 +1','#ffb0a0');rvStep()}
 later(()=>{set.forEach(c=>c.el.classList.remove('shake','bad','snx'));set.forEach(down);par.forEach(x=>{x.el.classList.remove('rvx');down(x)});if(sn)rvbOff(rc.c);miss2(set)},sn?950:520);
}
function miss2(set){
 if(G.spec.swap)swapTwo();
 if(G.mode==='duo'){G.turn=1-G.turn;updHud();banner(G.turn?'주황 친구 차례!':'파랑 친구 차례!',900)}
 if(G.mode==='boss'){G.busy=true;later(aiTurn,500);return}
 G.busy=false;rvcTry();
}
/* ---- 보스 ---- */
function bossTimeout(){
 G.hearts-=G.idleBoss?2:1;G.idleBoss=1;G.tt=null;G.fl.forEach(down);G.fl=[];G.combo=0;sfx.miss();showTurnBar();
 if(G.hearts<=0){G.busy=true;return fail()}
 G.busy=true;banner('시간 끝!',800);later(aiTurn,900);
}
function aiTurn(){
 if(!G||G.over)return;G.turn=1;G.busy=true;G.tt=null;updHud();
 const bn=W.WORLD[G.spec.g].boss.n;
 if(Math.random()<.18&&G.cards.filter(c=>!c.done).length>6){banner(bn+'의 섞기 마법!',1100);sfx.shuf();later(()=>{doShuffle();G.seen.clear();later(aiStep,800)},1000);return}
 banner(bn+' 차례!',800);later(aiStep,1100);
}
function aiStep(){
 if(!G||G.over)return;G.turn=1;
 const un=G.cards.filter(c=>!c.done&&!c.up&&!c.sp);if(un.length<2)return;
 const sk=G.spec.skill;let a=null,b=null;
 if(Math.random()<sk){const seen=[...G.seen].filter(c=>!c.done);for(const x of seen){const y=seen.find(z=>z!==x&&z.grp===x.grp&&z.side!==x.side);if(y){a=x;b=y;break}}}
 if(!a){const uns=un.filter(c=>!G.seen.has(c));a=(uns.length?uns:un)[Math.random()*(uns.length||un.length)|0]}
 aiFlip(a);
 later(()=>{
  if(!b){
   const par=[...G.seen].find(z=>z!==a&&!z.done&&z.grp===a.grp&&z.side!==a.side);
   if(par&&Math.random()<sk)b=par;else{const rest=G.cards.filter(c=>!c.done&&!c.up&&!c.sp&&c!==a);const uns=rest.filter(c=>!G.seen.has(c));const pool=uns.length?uns:rest;b=pool[Math.random()*pool.length|0]}
  }
  aiFlip(b);
  later(()=>{
   if(a.grp===b.grp&&a.side!==b.side)matchOK([a,b]);
   else{sfx.miss();down(a);down(b);later(()=>{G.turn=0;G.busy=false;G.tt=G.spec.turn;G.combo=0;updHud();showTurnBar();banner('내 차례!',700)},500)}
  },800);
 },800);
}
function aiFlip(c){c.up=true;c.el.classList.add('up');sfx.flip();G.seen.add(c)}
/* ---- 스피드 ---- */
function speedStart(){
 const sp=G.spec;G.m=2;G.sel=null;G.cards=[];G.queue=[];G.nslots=sp.np*2;G.newN=0;G.total=sp.goal||999;G.peeking=false;G.busy=false;G.curPairs=[];
 const free=[];for(let i=0;i<G.nslots;i++)free.push(i);shuffle(free);
 for(let i=0;i<sp.np;i++)addSpeedPair(free.pop(),free.pop());
 $('#board').innerHTML='';G.cards.forEach(c=>$('#board').appendChild(mkCard(c)));place();
 G.cards.forEach(c=>{c.up=true;c.el.classList.add('up')});
 banner('시작!',700);
}
function nextSpeedPair(){
 const sp=G.spec;if(G.queue.length<4)G.queue=G.queue.concat(shuffle(sp.pool.slice()).sort((x,y)=>(S.mast[x.pid]?1:0)-(S.mast[y.pid]?1:0)));
 for(let i=0;i<G.queue.length;i++){const p=G.queue[i];if(G.curPairs.every(q=>!B.clash(p,q))){G.queue.splice(i,1);return p}}
 return G.queue.shift();
}
function addSpeedPair(s1,s2){
 const sp=G.spec,p=nextSpeedPair();G.curPairs.push(p);G.newN++;G.allPairs.push(p);
 const gold=sp.gold&&G.newN>sp.np&&G.newN%sp.gold===0;
 const cs=p.cards.map((c,i)=>({pair:p,side:i,grp:p.grp,k:c.k,t:c.t,e:c.e||'',sub:c.sub||'',say:c.say||(['en','q','a','h1','h2'].includes(c.k)?c.t:''),sp:null,up:true,done:false,gold}));
 const sl=shuffle([s1,s2]);cs.forEach((c,i)=>c.slot=sl[i]);
 G.cards.push(...cs);return cs;
}
function tapSpeed(c){
 if(G)calm();
 if(!G||G.over||G.paused||c.done)return;
 if(!G.sel){G.sel=c;c.el.classList.add('sel');speakCard(c);sfx.flip();return}
 if(G.sel===c){c.el.classList.remove('sel');G.sel=null;return}
 const a=G.sel;G.sel=null;a.el.classList.remove('sel');G.tries++;
 if(a.grp===c.grp&&a.side!==c.side)speedMatch(a,c);else speedMiss(a,c);
}
function speedMiss(a,c){
 sfx.miss();[a,c].forEach(x=>x.el.classList.add('shake'));setTimeout(()=>[a,c].forEach(x=>x.el.classList.remove('shake')),400/TS);
 G.missed.add(a.pair.pid);G.missed.add(c.pair.pid);G.combo=0;const pen=G.spec.endless?4:2;G.time-=pen;banner('-'+pen+'초',600);updHud();
 if(G.time<=0){G.time=0;G.spec.endless&&G.matched>=3?endWin():fail()}
}
function speedMatch(a,c){
 const sp=G.spec,set=[a,c];set.forEach(x=>{x.done=true;x.el.classList.add('ok')});sfx.ok();
 G.matched++;G.totalM++;G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo);
 const p=a.pair;if(!G.missed.has(p.pid)&&!S.mast[p.pid]){S.mast[p.pid]=1;G.newM++;save()}
 G.score+=100+30*(G.combo-1);if(sp.endless)G.time+=2.5;
 if(a.gold||c.gold){sfx.gold();G.gotGold++;G.score+=300;G.time+=4;toast('황금! +4초 · '+earnTok()+' +1')}else speakCard({say:p.say.join(' ')});
 if(G.combo>=2){const cb=$('#combo');cb.textContent=G.combo+' 콤보!';cb.classList.remove('show');void cb.offsetWidth;cb.classList.add('show')}
 G.timeMax=Math.max(G.timeMax,G.time);updHud();
 const s1=a.slot,s2=c.slot;
 if(!sp.endless&&G.matched>=sp.goal){G.tl=Math.max(0,G.time);G.tsum=sp.time;return later(win,500)}
 later(()=>{
  const gi=G.curPairs.indexOf(p);G.curPairs.splice(gi,1);
  G.cards=G.cards.filter(x=>!set.includes(x));set.forEach(x=>x.el.remove());
  const ns=addSpeedPair(s1,s2);ns.forEach(x=>{$('#board').appendChild(mkCard(x));x.el.classList.add('up')});place();
 },420);
}
/* ---- 문장 조립 ---- */
function seqRound(ri){
 const sp=G.spec,it=sp.boards[ri][0];G.item=it;G.nextIdx=0;G.total=it.tokens.length;G.matched=0;G.seqWrong=G.seqWrong||0;G.itemWrong=0;G.m=1;
 if(ri===0&&!G.timeSet){G.timeSet=1;G.time=G.timeMax=sp.time}
 G.allPairs.push({pid:it.pid,base:'sent',rv:{p:it.en,a:it.ko},say:it.say,ko:it.ko,cards:[]});
 const cs=it.tokens.map((t,i)=>({idx:i,k:'tok',t:it.show[i],e:'',sub:'',grp:'x',side:i,pair:{pid:it.pid},say:'',slot:0,up:true,done:false}));
 for(let tr=0;tr<60;tr++){shuffle(cs);let fx=0,run=0;cs.forEach((c,i)=>{if(c.idx===i)fx++;if(i&&cs[i-1].idx+1===c.idx)run++});if(cs.length<3?fx===0:fx<=(cs.length>=5?1:0)&&run<=(cs.length>=6?2:1))break}
 cs.forEach((c,i)=>c.slot=i);G.cards=cs;G.nslots=cs.length;
 buildBoard();cs.forEach(c=>c.el.classList.add('up'));
 seqInfo();
 const gg=G;let left=Math.ceil(1.6+cs.length*.5);
 const tk=()=>{if(G!==gg||G.over)return;if(G.skipPeek)left=-1;if(left>=0){const b=$('#banner');b.className='pk show';b.innerHTML='외워요! '+left+' <button id="skipPk">준비 끝!</button>';$('#skipPk').onclick=()=>{gg.skipPeek=true;tk()}}left--;if(left<0){$('#banner').classList.remove('show','pk');$('#banner').innerHTML='';G.cards.forEach(c=>down(c));later(()=>{G.peeking=false;place();G.busy=false;G.skipPeek=QS.has('auto');if(G.mode==='duo')turnStart()},500)}else later(tk,1000)};
 G.peeking=true;tk();
}
function seqInfo(){
 const it=G.item,done=it.tokens.slice(0,G.nextIdx).join(' ');
 setInfo(`<div class="sq"><div class="sk">${esc(it.ko)}</div><div class="sd">${esc(done)} ${it.tokens.slice(G.nextIdx).map(()=>'<u>　　</u>').join(' ')}</div></div>`);
}
function tapSeq(c){
 if(G)calm();
 if(!G||G.over||G.paused||G.peeking||G.busy||c.up||c.done)return;
 if(G.mode==='duo'&&false)return;
 const it=G.item;c.up=true;c.el.classList.add('up');sfx.flip();say(c.t);
 if(c.t===it.show[G.nextIdx]){
  c.done=true;G.nextIdx++;G.matched++;G.totalM++;sfx.ok();c.el.classList.add('ok');
  if(G.mode==='duo'){G.scores[G.turn]++;updHud()}else{G.score+=60+30*G.combo;G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo)}
  seqInfo();updHud();
  if(G.nextIdx>=it.tokens.length){
   G.busy=true;if(!G.itemWrong&&!S.mast[it.pid]){S.mast[it.pid]=1;G.newM++;save()}else if(G.itemWrong)G.missed.add(it.pid);
   say(it.en);G.cards.forEach(x=>x.el.classList.add('okall'));
   if(G.mode==='duo'){return later(()=>showRead({say:[it.en],ko:it.ko},true),700)}
   G.score+=150;later(seqNext,1300);
  }
 }else{
  G.seqWrong++;G.itemWrong++;G.combo=0;sfx.miss();c.el.classList.add('shake');
  if(G.mode==='duo'){G.busy=true;later(()=>{down(c);c.el.classList.remove('shake');G.turn=1-G.turn;updHud();banner(G.turn?'주황 친구 차례!':'파랑 친구 차례!',800);G.busy=false},600)}
  else{G.time-=3;banner('-3초',600);updHud();later(()=>{down(c);c.el.classList.remove('shake')},500);if(G.time<=0){G.time=0;fail()}}
 }
}
function seqNext(){
 if(G.over)return;
 if(G.ri+1<G.spec.boards.length){confetti(10);startRound(G.ri+1)}else{G.tl=Math.max(0,G.time);G.tsum=G.timeMax;win()}
}
/* ---- 끝내기 ---- */
function finish(){clearInterval(G.t);if(G.rvC){rvcClear(G.rvC.c);G.rvC=null}G.over=true;G.busy=true;$('#fog').classList.remove('on');setInfo('')}
function calcStars(){
 const sp=G.spec,fam=sp.fam;let stars=1;const ratio=G.tsum?G.tl/G.tsum:0;
 if(fam==='speed'){stars=ratio>=.5?3:ratio>=.25?2:1;return stars}
 if(fam==='seq'){const n=sp.boards.length;stars=G.seqWrong<=n*.8?3:G.seqWrong<=n*2?2:1;if(stars<3&&ratio>=.4)stars++;return Math.min(3,stars)}
 if(G.mode==='boss'){const sh=G.scores[0]/G.totalAll;return sh>=.75?3:sh>=.6?2:1}
 const p=G.totalAll,t3=Math.ceil(p*(sp.g===4?1.7:1.5)),t2=Math.ceil(p*2.4);
 stars=G.tries<=t3?3:G.tries<=t2?2:1;if(stars<3&&ratio>=.4)stars++;return Math.min(3,stars);
}
function win(){
 if(G.over)return;delete FAILS[G.spec.key];finish();sfx.win();
 const sp=G.spec;let stars=0,newBack=null,tok='',dexNew=false;
 if(G.mode==='solo'||G.mode==='boss'){
  stars=calcStars();G.score+=Math.round(Math.max(0,G.time)*5);
  const bk='n'+sp.key,pb=(S.best&&S.best[bk])||0;G.prevBest=pb;if(G.score>pb){S.best[bk]=G.score;G.newRec=pb>0}
  const before=totalStars();
  if(sp.ch!=null){const old=S.cs[sp.key]||0;if(stars>old)S.cs[sp.key]=stars}
  else if(!sp.endless){const old=S.s2[sp.key]||0;if(stars>old)S.s2[sp.key]=stars;if(stars===3&&old<3)tok=earnTok();if(G.race&&!tok&&G.raceW>=sp.boards.length)tok=earnTok();if(sp.k==='boss'){if(!S.dex[sp.g+'.'+sp.u]){S.dex[sp.g+'.'+sp.u]=1;dexNew=true}S.inv.peek=Math.min(9,S.inv.peek+1);S.inv.time=Math.min(9,S.inv.time+1);tok=tok||'능력 카드 👁⏱'}}
  const after=totalStars();THEMES.forEach((T,i)=>{if((!T.g||T.g===sp.g)&&before<T.at&&after>=T.at)newBack=i});save();
  if(sp.endless){endWin(true);return}
 }
 G.tok=tok;G.dexNew=dexNew;
 confetti();banner('',1);
 later(()=>review(()=>resultCard(true,stars,newBack)),900);
}
function endWin(direct){
 if(!direct){finish();sfx.win()}
 const sp=G.spec,k=sp.g+'-'+sp.u,old=S.endless[k]||0;G.newRec=G.matched>old;if(G.matched>old)S.endless[k]=G.matched;save();
 confetti();banner('',1);later(()=>review(()=>resultCard(true,0,null)),900);
}
function fail(){
 if(G.over)return;if(G.mode!=='duo'&&G.spec.ch==null)FAILS[G.spec.key]=(FAILS[G.spec.key]||0)+1;finish();sfx.lose();banner(G.mode==='boss'?(G.hearts<=0?'시간 끝!':'졌어요!'):'시간 끝!',1400);
 G.cards.forEach(c=>{if(!c.done&&c.el){c.up=true;c.el.classList.add('up')}});
 later(()=>review(()=>resultCard(false,0,null)),2200);
}
function fxt(el,txt,col,big){try{const g=$('#game').getBoundingClientRect(),l=el.getBoundingClientRect(),e=document.createElement('b');e.className='fxp'+(big?' fxb':'');e.textContent=txt;const pad=Math.min(g.width/2,big?(g.width<=520?130:150):92);e.style.left=Math.max(pad,Math.min(g.width-pad,l.left+l.width/2-g.left))+'px';e.style.top=(l.top+l.height*.16-g.top)+'px';if(col)e.style.color=col;$('#game').appendChild(e);setTimeout(()=>e.remove(),1000)}catch(e){}}
function fx(set,txt,col,big){try{const g=$('#game').getBoundingClientRect();let x=0,y=0;set.forEach(c=>{const r=c.el.getBoundingClientRect();x+=r.left+r.width/2-g.left;y+=r.top+r.height/2-g.top});x/=set.length;y/=set.length;
 if(txt)fxt(set[set.length-1].el,txt,col,big);
 set.forEach(c=>{const r=c.el.getBoundingClientRect(),cx=r.left+r.width/2-g.left,cy=r.top+r.height/2-g.top;for(let i=0;i<7;i++){const s=document.createElement('i');s.className='fxs';const a=i/7*6.283+Math.random()*.6,d=40+Math.random()*40;s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=['#ffe23f','#fff','#59e08a','#ff9ad5'][i%4];$('#game').appendChild(s);setTimeout(()=>s.remove(),700)}})}catch(e){}}
function confetti(n){const cl=['#ff6b6b','#ffd23f','#59e08a','#3aa0ff','#c46bff'];for(let i=0;i<(n||36);i++){const s=document.createElement('i');s.className='cf';s.style.left=Math.random()*100+'%';s.style.background=cl[i%5];s.style.animationDuration=(1.4+Math.random()*1.6)+'s';s.style.animationDelay=Math.random()*.5+'s';$('#game').appendChild(s);setTimeout(()=>s.remove(),3500)}}
/* 틀린 짝 한 번 더 */
function review(next){
 const list=[...G.missed].map(pid=>G.allPairs.find(p=>p.pid===pid&&p.rv)).filter(p=>p&&!S.mast[p.pid]);
 shuffle(list);const L=list.slice(0,4);if(!L.length)return next();
 let i=0;const box=$('#revBox');
 const step=()=>{
  if(i>=L.length){box.classList.remove('show');return next()}
  const p=L[i];
  let dis=G.allPairs.filter(q=>q.rv&&q.base===p.base&&q.kind===p.kind&&q.pid!==p.pid&&q.rv.a!==p.rv.a&&!(p.tok&&q.tok&&p.tok.some(t=>q.tok.includes(t)))).map(q=>q.rv.a);
  if(dis.length<2)dis=dis.concat(B.gradeOf(G.spec.g,p.base==='qa'?'qa':p.base).filter(q=>q.rv.a!==p.rv.a&&!(p.tok&&q.tok&&p.tok.some(t=>q.tok.includes(t)))).map(q=>q.rv.a));
  dis=shuffle([...new Set(dis)]).slice(0,2);
  const opts=shuffle(dis.map(t=>({t,ok:false})).concat([{t:p.rv.a,ok:true}]));
  box.innerHTML=`<div class="card"><h2>다시 한 번!</h2><div class="sub">${i+1} / ${L.length} · 짝을 찾아요</div><div class="pmt">${esc(p.rv.p)} <button class="pill" id="rvHear" style="color:#222;background:#e6e0ff;padding:4px 10px">🔊</button></div>${opts.map((o,k)=>`<button class="opt" data-k="${k}" data-ok="${o.ok?1:0}"></button>`).join('')}</div>`;
  $$('#revBox .opt').forEach((b,k)=>{b.textContent=opts[k].t});
  box.classList.add('show');const sy=p.say&&p.say.join(' ');say(sy);
  $('#rvHear').onclick=()=>say(sy);
  let got=false;
  $$('#revBox .opt').forEach(b=>b.onclick=()=>{
   if(got)return;
   if(b.dataset.ok==='1'){got=true;b.classList.add('good');sfx.ok();S.mast[p.pid]=1;G.newM++;save();toast('좋아요! 이제 익혔어요 🌟');i++;setTimeout(step,900/TS)}
   else{b.classList.add('bad');b.disabled=true;sfx.miss()}
  });
 };
 step();
}
function resultCard(win,stars,newBack){
 const sp=G.spec,r=$('#result'),duo=G.mode==='duo',boss=G.mode==='boss';
 const unitStage=sp.ch==null&&!sp.endless;
 if(win&&!duo&&unitStage){try{const ss=stars2(sp.g,sp.u);CL.round({grade:sp.g,unit:sp.u,round:Math.min(20,sp.idx+1),stars:stars,done:ss.filter(x=>x>0).length,starSum:ss.reduce((a,b)=>a+b,0),learned:stCount(sp.g,sp.u),total:unitPairs(sp.g,sp.u).total,redo:G.newM})}catch(e){}}
 let html='';const L=unitStage?L4(sp.g):[];
 let ni=unitStage?sp.idx+1:-1;
 const hasNext=unitStage&&ni<L.length&&!(duo&&L[ni].solo&&ni+1>=L.length);
 if(duo){
  const [a,b]=G.scores,w=a>b?'파랑 친구':b>a?'주황 친구':'';
  html=`<h2>${w?w+' 승리!':'무승부!'}</h2><div class="sub">파랑 ${a} : ${b} 주황</div><div class="sub">서로 읽은 말을 한 번 더 말해 봐요!</div>`;
 }else if(sp.endless){
  html=`<h2>${G.newRec?'새 기록!':'끝!'}</h2><div class="sub">맞힌 짝 ${G.matched}개 · 점수 ${G.score}</div><div class="sub">내 기록 ${S.endless[sp.g+'-'+sp.u]||0}개</div>`;
 }else if(win&&boss){
  html=`<h2>${W.WORLD[sp.g].boss.n} 대결 승리!</h2><div class="stars">${[1,2,3].map(k=>`<i class="${stars>=k?'on':''}">★</i>`).join('')}</div><div class="sub">나 ${G.scores[0]} : ${G.scores[1]} 상대</div>`;
  if(G.dexNew)html+=`<div class="dexnew">${dexArt(sp.g,sp.u)}<div>도감에 새 친구! 「${W.DEX[sp.g][sp.u-1][2]}」</div></div>`;
 }else if(win){
  html=`<h2>${stars===3?'대단해요!':stars===2?'잘했어요!':'성공!'}</h2><div class="stars">${[1,2,3].map(k=>`<i class="${stars>=k?'on':''}">★</i>`).join('')}</div><div class="sub">점수 ${G.score}${G.maxCombo>=2?' · 최고 '+G.maxCombo+' 콤보':''}${G.newRec?' <span class="newrec">새 기록!</span>':G.prevBest?' · 내 기록 '+G.prevBest:''}</div>`;
 }else if(boss){
  html=`<h2>대결에서 졌어요!</h2><div class="sub">나 ${G.scores[0]} : ${G.scores[1]} 상대 · 다시 붙어요!</div>`;
 }else{
  html=`<h2>아쉬워요!</h2><div class="sub">${sp.fam==='speed'?(sp.goal?'목표 '+sp.goal+'개 중 '+G.totalM+'개':'짝 '+G.totalM+'개')+'를 찾았어요':'짝 '+G.totalM+'/'+G.totalAll+'개를 찾았어요'}. 한 번 더 도전해요!</div>`;
 }
 if(G.newM)html+=`<div class="sub">🌟 새로 익힌 것 +${G.newM}</div>`;
 if(G.tok)html+=`<div class="sub" style="color:#ffe23f">${G.tok} +1</div>`;
 if(G.race&&G.raceW)html+=`<div class="sub" style="color:#ffe23f">라이벌을 ${G.raceW}번 이겼어요!</div>`;
 if(G.snN)html+=`<div class="sub" style="color:#ffb36b">가로채기 ${G.snN}번!</div>`;
 if(G.gotGold)html+=`<div class="sub" style="color:#ffe23f">황금 카드 ${G.gotGold}장!</div>`;
 if(newBack!=null)html+=`<div class="sub" style="color:#ffe23f">새 카드 뒷면! 「${THEMES[newBack].n}」</div>`;
 const wn=win||duo;
 html+=`<div class="btns"><button class="big" id="rAgain">${wn?'다시 하기':'다시 도전'}</button>${wn&&hasNext?'<button class="big" id="rNext" style="background:linear-gradient(#59e08a,#2cb86a);color:#073;box-shadow:0 5px 0 #168a4a">다음 판</button>':''}<button class="pill" id="rBack">${unitStage||sp.endless?'단원으로':'처음으로'}</button></div>`;
 r.innerHTML=`<div class="card">${html}</div>`;r.classList.add('show');
 $('#rAgain').onclick=()=>play(sp.g,sp.u,sp.idx,sp.ch,sp.endless);
 if($('#rNext'))$('#rNext').onclick=()=>{let j=sp.idx+1;if(duo)while(j<L.length&&L[j].solo)j++;play(sp.g,sp.u,j,null)};
 $('#rBack').onclick=()=>{r.classList.remove('show');quit()};
 document.title='END '+(win?'win':'lose')+' '+sp.key+' '+sp.k+' stars='+stars+' tries='+G.tries+' t='+Math.round(performance.now()/1000);
 window.AUTOLOG=(window.AUTOLOG||[]);window.AUTOLOG.push({key:sp.key,k:sp.k,win,stars,sec:Math.round(performance.now()/1000)});
}
function quit(){if(G){clearInterval(G.t);G.over=true}const g=G&&G.spec;G=null;$('#fog').classList.remove('on');setInfo('');if(g&&g.ch==null){curUnit={g:g.g,n:g.u};renderUnit();show('unit')}else{renderTitle();show('title')}}
$('#pResume').onclick=()=>{G.paused=false;$('#pauseBox').classList.remove('show')};
$('#pQuit').onclick=()=>{$('#pauseBox').classList.remove('show');quit()};

/* ---------- 모음집 ---------- */
let ctab='b';
function openColl(){show('coll');renderColl()}
function renderColl(){
 $$('#coll .gb').forEach(b=>b.classList.toggle('on',b.dataset.t===ctab));
 const body=$('#collBody'),g=S.g;applyWorld(g,0);
 if(ctab==='b'){
  const th=themesFor(g);
  body.innerHTML=`<div class="mrow"><span>모은 별 ★ ${totalStars()}</span><span>카드 뒷면 ${th.filter(x=>unlocked(x.i)).length}/${th.length}</span></div>`+th.map(({T,i})=>`<div class="bkc ${unlocked(i)?'':'lock'} ${S.theme===i?'sel':''}" data-i="${i}"><div class="pv" style="background:${backCSS(i)}">${backSVG(i)}</div>${T.n}<small>${unlocked(i)?(S.theme===i?'사용 중':'고르기'):'★ '+T.at+'개'}</small></div>`).join('');
  $$('.bkc').forEach(e=>e.onclick=()=>{const i=+e.dataset.i;if(!unlocked(i))return;S.theme=i;save();renderColl()});
 }else if(ctab==='d'){
  const n=C['g'+g].filter(u=>S.dex[g+'.'+u.n]).length;
  body.innerHTML=`<div class="mrow"><span>${W.WORLD[g].coll}</span><span>${n}/12</span></div><div class="mrow"><span>능력 카드</span><span>👁 ${S.inv.peek} · ⏱ ${S.inv.time}</span></div>`+C['g'+g].map(u=>{const has=S.dex[g+'.'+u.n],gd=has&&dexGold(g,u.n);return `<div class="dx ${has?'':'lock'} ${gd?'gold':''}"><div class="pv">${dexArt(g,u.n)}</div>${has?W.DEX[g][u.n-1][2]:u.n+'단원 보스'}<small>${has?(gd?'금테!':'별 3개로 금테'):'보스를 이겨요'}</small></div>`}).join('');
 }else{
  body.innerHTML=[4,6].map(gg=>`<div class="mrow"><span>${gg}학년</span><span></span></div>`+C['g'+gg].map(u=>`<div class="mrow"><span>${u.n}. ${u.titleKo}</span><span>${medalOf(gg,u.n)||'-'}</span></div>`).join('')).join('');
 }
}
$$('#coll .gb').forEach(b=>b.onclick=()=>{ctab=b.dataset.t;renderColl()});
$('#cBack').onclick=()=>{show('title');renderTitle()};
$('#uBack').onclick=()=>{show('title');renderTitle()};
$('#uColl').onclick=openColl;
$$('#title .gb').forEach(b=>b.onclick=()=>{S.g=+b.dataset.g;save();renderTitle()});
$('#bSfx').onclick=()=>{S.sfx=!S.sfx;save();sndBtns()};
$('#bVoice').onclick=()=>{S.voice=!S.voice;save();sndBtns();if(S.voice)say('Hello!')};

/* ---------- 시작 ---------- */
(()=>{const d=$('#decor');const cl=['#ff6b6b','#ffb62e','#37c871','#3aa0ff','#c46bff'];for(let i=0;i<12;i++){const e=document.createElement('i');e.style.left=(Math.random()*95)+'%';e.style.top=(Math.random()*90)+'%';e.style.background=cl[i%5];e.style.setProperty('--r',(Math.random()*40-20)+'deg');e.style.animationDelay=(-Math.random()*7)+'s';d.appendChild(e)}})();
if(QS.get('g'))S.g=QS.get('g')==='6'?6:4;
if(QS.get('p')==='2')mode='duo';
renderTitle();
try{CL.mount($('#clHost'));CL.ready(i=>{if(i.grade&&!QS.get('g')){S.g=i.grade;save();if($('#title').classList.contains('show'))renderTitle()}})}catch(e){}
const qu=+QS.get('u');
if(qu>=1&&qu<=12){openUnit(S.g,qu);if(QS.get('stage')!=null)play(S.g,qu,+QS.get('stage'),null);else if(QS.get('endless')!=null)play(S.g,qu,0,null,true)}
else if(QS.get('c')!=null)play(S.g,0,0,+QS.get('c'));

/* ---------- 자동 시험 (?auto=1|bad|miss|hz|idle, &all, &ts=3) ---------- */
if(QS.has('auto')){
 const am=QS.get('auto');
 setInterval(()=>{
  if(!G)return;
  const ob=$('#revBox.show .opt[data-ok="1"]');if(ob){ob.click();return}
  const rd=$('#readBox.show #rdOk');if(rd){rd.click();return}
  if(G.over){const nx=$('#result.show #rNext');if(QS.has('all')&&$('#result.show')&&!G.autoNext){G.autoNext=1;const sp=G.spec;setTimeout(()=>{if(nx&&sp.idx+1<B.stageList(sp.g).length)nx.click();else document.title='ALLEND '+(window.AUTOLOG||[]).map(x=>x.k+':'+(x.win?'W':'L')).join(',')},300)}return}
  if(G.busy||G.paused||G.peeking||am==='idle')return;
  const fam=G.spec.fam;
  if(am==='mid'){
   if(Math.random()>Math.min(1,TS/15))return;
   const ok=Math.random()<.75;
   if(fam==='speed'){const un=G.cards.filter(c=>!c.done);if(!G.sel){tapSpeed(un[Math.random()*un.length|0]);return}const mt=un.find(c=>c!==G.sel&&c.grp===G.sel.grp&&c.side!==G.sel.side),ot=un.filter(c=>c!==G.sel&&c!==mt);tapSpeed(ok||!ot.length?mt:ot[Math.random()*ot.length|0]);return}
   if(fam==='seq'){const it=G.item,un=G.cards.filter(c=>!c.up&&!c.done);if(!un.length)return;const m=un.find(c=>c.t===it.show[G.nextIdx]),ot=un.filter(c=>c!==m);tapSeq(ok||!ot.length?m:ot[Math.random()*ot.length|0]);return}
   if(G.mode==='boss'&&G.turn!==0)return;
   const un=G.cards.filter(c=>!c.done&&!c.up&&!c.sp);if(!un.length)return;
   const know=G.cards.filter(c=>G.seen.has(c)&&!c.done&&!c.up&&!c.sp);
   const pairOf=x=>know.find(y=>y!==x&&y.grp===x.grp&&y.side!==x.side&&!G.fl.some(f=>f.side===y.side));
   if(G.rvC){const rc=G.rvC,rest=un.filter(c=>!G.fl.includes(c)),tp=rest.find(c=>c.grp===rc.c.grp),ot=rest.filter(c=>c.grp!==rc.c.grp);
    if(rc.bot==null){const kn=!!know.find(y=>y.grp===rc.c.grp&&y.side!==rc.c.side)||(G.pkAll&&Math.random()<.4);rc.bot=kn?(Math.random()<.8?'go':'guess'):(Math.random()<.5?'guess':'pass')}
    if(rc.bot==='pass')return;flip(rc.bot==='go'&&tp?tp:(ot.length?ot:rest)[Math.random()*(ot.length||rest.length)|0]);return}
   if(G.fl.length){const f=G.fl[0],pr=know.find(y=>y.grp===f.grp&&y.side!==f.side);const rest=un.filter(c=>!G.fl.includes(c)&&!G.fl.some(x=>x.side===c.side&&G.m===2));const pool=rest.filter(c=>!G.seen.has(c));flip(pr&&Math.random()<.6?pr:(pool.length?pool:rest)[Math.random()*(pool.length||rest.length)|0]);return}
   const kp=know.find(x=>pairOf(x));if(kp&&Math.random()<.6){flip(kp);return}
   const fresh=un.filter(c=>!G.seen.has(c));flip((fresh.length?fresh:un)[Math.random()*(fresh.length||un.length)|0]);return;
  }
  if(fam==='speed'){
   const un=G.cards.filter(c=>!c.done);
   if(am==='bad'){const a=un[0],b=un.find(c=>c.grp!==a.grp);tapSpeed(a);tapSpeed(b);return}
   if(G.sel){const m=un.find(c=>c!==G.sel&&c.grp===G.sel.grp&&c.side!==G.sel.side);if(m)tapSpeed(m);return}
   const a=un[0];if(a)tapSpeed(a);return;
  }
  if(fam==='seq'){
   const it=G.item,un=G.cards.filter(c=>!c.up&&!c.done);if(!un.length)return;
   if(am==='bad'){const w=un.find(c=>c.t!==it.show[G.nextIdx]);tapSeq(w||un[0]);return}
   const m=un.find(c=>c.t===it.show[G.nextIdx]);if(m)tapSeq(m);return;
  }
  if(G.mode==='boss'&&G.turn!==0)return;
  if(am==='hz'){const h=G.cards.find(c=>c.sp&&!c.up&&!c.done);if(h&&G.hzDone!==G.ri+'x'){G.hzDone=G.ri+'x';flip(h);return}}
  const un=G.cards.filter(c=>!c.done&&!c.up&&!c.sp);if(!un.length)return;
  if(am==='bad'){
   const set=[un[0]];for(const c of un){if(set.length>=G.m)break;if(set.every(x=>x.grp!==c.grp))set.push(c)}
   if(G.fl.length){const f=G.fl[0];const o=un.find(c=>c.grp!==f.grp);if(o)flip(o);return}
   flip(set[0]);return;
  }
  if(am==='miss'&&(G.missDone||0)<2&&!G.fl.length){
   const a=un[0];if(!G.missDone){const b=un.find(c=>c.grp!==a.grp);G.missDone=1;flip(a);setTimeout(()=>flip(b),200);return}
   const pa=un.find(c=>c.grp===a.grp&&c.side!==a.side),c2=un.find(c=>c.grp!==a.grp);G.missDone=2;flip(pa);setTimeout(()=>flip(c2),200);return;
  }
  if(G.fl.length){const f=G.fl[0];const m=un.find(c=>c.grp===f.grp&&!G.fl.includes(c)&&!G.fl.some(x=>x.side===c.side));if(m)flip(m);return}
  flip(un[0]);
 },120);
}
window.CB={makeSpec:B.makeSpec,unitPairs,S:()=>S,G:()=>G};
})();
