(()=>{'use strict';
const KEY='card-battle.v1',C=window.ENG_CONTENT;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const QS=new URLSearchParams(location.search);
window.onerror=(m,s,l)=>{document.title='ERR '+m+' @'+l};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const def=()=>({g:4,u:1,stars:{},mast:{},theme:0,sfx:true,voice:true,last:null,best:{}});
let S=def();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S=Object.assign(def(),o)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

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
 combo:()=>tone(880,.1,'square',.07,0,1320)
};
let voice=null;
function say(t){if(!S.voice||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=(G&&G.spec.g===6)?.92:.8;if(!voice){const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}if(voice)u.voice=voice;speechSynthesis.speak(u)}catch(e){}}

/* ---------- 자료 ---------- */
const cache={};
function unitPairs(g,n){
 const k=g+'.'+n;if(cache[k])return cache[k];
 const U=C['g'+g][n-1],pre=k+'.';
 const word=U.words.map(w=>({pid:pre+'w.'+w.en,kind:'word',a:{t:w.en,k:'en'},b:{t:w.ko,k:'ko',e:w.emoji||''},grp:pre+'w.'+w.en,say:[w.en],ko:w.ko,tok:w.ko.split(/,\s*/)}));
 const seenS=new Set(),sent=[];
 U.sentences.forEach(s=>{if(seenS.has(s.en))return;seenS.add(s.en);sent.push({pid:pre+'s.'+s.en,kind:'sent',a:{t:s.en,k:'en'},b:{t:s.ko,k:'ko'},grp:pre+'s.'+s.en,say:[s.en],ko:s.ko})});
 const qa=[],seenQ=new Set();
 U.qa.forEach(x=>{const id=x.q+'|'+x.a;if(seenQ.has(id))return;seenQ.add(id);qa.push({pid:pre+'qa.'+id,kind:'qa',a:{t:x.q,k:'q'},b:{t:x.a,k:'a'},grp:pre+'q.'+x.q,say:[x.q,x.a],ko:x.ko.join(' → ')})});
 const half=[];
 sent.forEach(s=>{const t=s.a.t.split(' ');if(t.length<2)return;const m=Math.ceil(t.length/2);half.push({pid:s.pid,kind:'half',a:{t:t.slice(0,m).join(' '),k:'h1'},b:{t:t.slice(m).join(' '),k:'h2'},grp:s.pid,say:[s.a.t],ko:s.ko})});
 return cache[k]={word,sent,qa,half,total:word.length+sent.length+qa.length};
}
function gradePairs(g,kind){const out=[];C['g'+g].forEach(u=>out.push(...unitPairs(g,u.n)[kind]));return out}
function texts(p){return [p.a.t,p.b.t]}
function clash(p,q){
 if(p.pid===q.pid)return true;
 if(p.kind==='qa'&&q.kind==='qa'&&p.grp===q.grp)return p.b.t===q.b.t;
 const a=texts(p),b=texts(q);if(a.some(t=>b.includes(t)))return true;
 if(p.tok&&q.tok&&p.tok.some(t=>q.tok.includes(t)))return true;
 return false;
}
function pick(pool,n){
 const arr=shuffle(pool.slice()).sort((x,y)=>(!!S.mast[x.pid])-(!!S.mast[y.pid]));
 const out=[];for(const p of arr){if(out.length>=n)break;if(out.every(q=>!clash(p,q)))out.push(p)}return out;
}
function chunkWords(words,P){
 let rem=words.slice();const ch=[];
 while(rem.length){const c=[];for(const w of rem.slice()){if(c.length<P&&c.every(x=>!clash(w,x))){c.push(w);rem.splice(rem.indexOf(w),1)}}if(!c.length){c.push(rem.shift())}ch.push(c)}
 ch.forEach(c=>{if(c.length<P&&words.length>=P){const ex=words.filter(w=>!c.includes(w)).sort(()=>Math.random()-.5);for(const w of ex){if(c.length>=P)break;if(c.every(x=>!clash(w,x)))c.push(w)}}});
 return ch;
}
const PP=g=>g===4?6:10;
function stageList(g,n){
 const P=PP(g),D=unitPairs(g,n),ch=chunkWords(D.word,P),st=[];
 ch.forEach((c,i)=>{const last=i===ch.length-1;st.push({t:'word',hour:1,label:last?'낱말 도전':'낱말 '+(i+1),pool:c,hz:last?[1,1]:[0,0]})});
 st.push({t:'sent',hour:2,label:'문장 뜻',hz:g===6?[1,0]:[0,0]});
 st.push({t:'qa',hour:2,label:'질문·대답',hz:[0,0]});
 st.push({t:'half',hour:2,label:'앞뒤 짝 도전',hz:[1,1]});
 return st;
}
const PER={word:[7,9],sent:[10,12],qa:[11,13],half:[11,13]};
function makeSpec(g,u,idx,ch){
 const P=PP(g);let st,pool,label,hz,t,hour;
 if(ch!=null){
  t=ch===0?'word':'mix';label=ch===0?'낱말 섞기 도전':'문장 섞기 도전';hz=[1,1];hour=0;
  pool=ch===0?gradePairs(g,'word'):gradePairs(g,'sent').concat(gradePairs(g,'qa'));
 }else{
  st=stageList(g,u)[idx];t=st.t;label=st.label;hz=st.hz;hour=st.hour;
  pool=st.pool||unitPairs(g,u)[st.t];
 }
 const np=P-((hz[0]||hz[1])?1:0);
 let pairs=(t==='word'&&ch==null&&!hz[0])?pool.slice(0,np):pick(pool,np);
 if(pairs.length<np&&t!=='word')pairs=pairs.length?pairs:pick(pool,np);
 const per=PER[t==='mix'?'sent':t][g===4?1:0];
 const time=Math.round(pairs.length*per+(hz[0]||hz[1]?8:0));
 return {g,u,idx,ch,t,label,hour,pairs,hz,time,key:ch!=null?g+'-c'+ch:g+'-'+u+'-'+idx,P};
}

/* ---------- 카드 뒷면 ---------- */
const starP=(cx,cy,r)=>{const p=[];for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,rr=i%2?r*.45:r;p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1))}return `<polygon points="${p.join(' ')}"/>`};
const THEMES=[
 {n:'별똥별',c:['#6a5cff','#a35bff'],bg:['#4a2a8a','#1c1b5e'],m:()=>starP(20,24,10)+starP(78,40,7)+starP(28,100,7)+starP(76,110,11)+starP(52,12,4)},
 {n:'파도',c:['#2bb5ff','#2a62e8'],bg:['#145a9c','#0a2a66'],m:()=>[18,45,72,99,126].map(y=>`<path d="M0 ${y}q12.5-10 25 0t25 0t25 0t25 0" fill="none" stroke="#fff" stroke-width="5"/>`).join('')},
 {n:'체크 사탕',c:['#ff6ba8','#ff9a3c'],bg:['#9c2a62','#4a1040'],m:()=>{let s='';for(let x=0;x<5;x++)for(let y=0;y<7;y++)if((x+y)%2===0)s+=`<rect x="${x*20}" y="${y*19}" width="20" height="19"/>`;return s}},
 {n:'숲속',c:['#34d17a','#1d8a55'],bg:['#17673d','#0a2e22'],m:()=>[[22,25,-30],[72,35,30],[30,88,20],[74,100,-25],[50,60,0]].map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="7" transform="rotate(${a} ${x} ${y})"/>`).join('')},
 {n:'번개',c:['#ffd23f','#ff8a00'],bg:['#a85a00','#3a1a00'],m:()=>`<polygon points="58,6 24,72 48,72 40,124 80,52 56,52"/>`},
 {n:'달밤',c:['#4b5bd8','#1f2a77'],bg:['#202a82','#070b30'],m:()=>`<path d="M70 20a28 28 0 1 0 14 44a23 23 0 1 1-14-44z"/>`+starP(22,100,6)+starP(70,106,8)+starP(30,30,5)},
 {n:'무지개',c:['#ff5e7e','#ffb62e'],bg:['#8a2a70','#2a1a6e'],m:()=>[30,44,58,72].map((r,i)=>`<circle cx="50" cy="125" r="${r}" fill="none" stroke="#fff" stroke-width="8" stroke-opacity="${.9-i*.15}"/>`).join('')},
 {n:'황금 왕관',c:['#ffd23f','#e0902a'],bg:['#7a4a00','#2a1500'],m:()=>`<polygon points="14,98 20,42 38,70 50,32 62,70 80,42 86,98"/><circle cx="20" cy="40" r="5"/><circle cx="50" cy="30" r="5"/><circle cx="80" cy="40" r="5"/>`}
];
const TH_AT=[0,5,12,22,36,52,72,96];
function backSVG(i){const T=THEMES[i];return `<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice"><g fill="#fff" fill-opacity=".3">${T.m()}</g><circle cx="50" cy="65" r="17" fill="#fff" fill-opacity=".92"/><text x="50" y="75" text-anchor="middle" font-size="26" font-weight="900" fill="${T.c[1]}" font-family="sans-serif">?</text></svg>`}
const backCSS=i=>`linear-gradient(145deg,${THEMES[i].c[0]},${THEMES[i].c[1]})`;
const totalStars=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);
const unlocked=i=>totalStars()>=TH_AT[i];
function applyTheme(){const T=THEMES[S.theme];const a=$('#app').style;a.setProperty('--b2',T.bg[0]);a.setProperty('--b1',T.bg[1])}

/* ---------- 그림 ---------- */
function blob(c,c2,mood){return `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="92" rx="26" ry="5" fill="#0004"/><path d="M50 12C78 12 92 36 90 60C88 82 72 90 50 90C28 90 12 82 10 60C8 36 22 12 50 12Z" fill="${c}" stroke="#fff" stroke-width="4"/><path d="M26 30C32 20 42 17 50 17" stroke="${c2}" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="36" cy="50" r="9" fill="#fff"/><circle cx="64" cy="50" r="9" fill="#fff"/><circle cx="38" cy="52" r="4.5" fill="#222"/><circle cx="66" cy="52" r="4.5" fill="#222"/><path d="M38 68Q50 ${mood?80:74} 62 68" stroke="#222" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`}
const BOMB=`<svg viewBox="0 0 100 100"><circle cx="46" cy="60" r="30" fill="#222" stroke="#fff" stroke-width="4"/><ellipse cx="36" cy="48" rx="8" ry="5" fill="#fff" opacity=".5" transform="rotate(-30 36 48)"/><path d="M62 36Q74 22 80 22" stroke="#d9a35a" stroke-width="6" fill="none" stroke-linecap="round"/><polygon points="80,10 85,20 96,18 88,26 94,36 82,30 72,36 76,24 68,16 78,18" fill="#ffd23f"/></svg>`;
const SHUF=`<svg viewBox="0 0 100 100"><path d="M18 36H34Q48 36 56 52T76 68H84" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M18 68H34Q48 68 56 52T76 36H84" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".75"/><polygon points="82,24 98,36 82,48" fill="#fff"/><polygon points="82,56 98,68 82,80" fill="#fff"/></svg>`;
const ICON={sfx:on=>`<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 9v6h4l5 4V5L8 9z"/>${on?'<path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a9 9 0 0 1 0 13" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M16 9l5 6M21 9l-5 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'}</svg>`,
 voice:on=>`<svg viewBox="0 0 24 24"><text x="12" y="14" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" font-family="sans-serif">ABC</text>${on?'<path d="M5 18Q12 22 19 18" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M4 20L20 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'}</svg>`,
 pause:`<svg viewBox="0 0 24 24" fill="#fff"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`};

/* ---------- 화면 ---------- */
let G=null,curUnit=null;
function show(id){$$('.screen').forEach(s=>s.classList.toggle('show',s.id===id))}
function sndBtns(){$('#bSfx').innerHTML=ICON.sfx(S.sfx);$('#bSfx').classList.toggle('off',!S.sfx);$('#bVoice').innerHTML=ICON.voice(S.voice);$('#bVoice').classList.toggle('off',!S.voice)}
const stCount=(g,n)=>{const p=g+'.'+n+'.';return Object.keys(S.mast).filter(k=>k.startsWith(p)).length};
function medalOf(g,n){
 const L=stageList(g,n),ss=L.map((_,i)=>S.stars[g+'-'+n+'-'+i]||0),cl=ss.filter(x=>x>0).length,sum=ss.reduce((a,b)=>a+b,0);
 if(cl===L.length&&sum>=Math.round(L.length*2.6))return '🥇';if(cl===L.length)return '🥈';if(cl>=3)return '🥉';return '';
}
function renderTitle(){
 $$('#title .gb').forEach(b=>b.classList.toggle('on',+b.dataset.g===S.g));
 const g=S.g,grid=$('#unitGrid');grid.innerHTML='';
 C['g'+g].forEach(u=>{
  const b=document.createElement('button');b.className='ut';b.style.setProperty('--h',(u.n*30+200)%360);
  b.innerHTML=`<span class="n">${u.n}</span><div class="t">${u.titleKo}<small>${u.title}</small></div><div class="s"><span>🌟 ${stCount(g,u.n)}/${unitPairs(g,u.n).total}</span><span class="md">${medalOf(g,u.n)}</span></div>`;
  b.onclick=()=>openUnit(g,u.n);grid.appendChild(b);
 });
 const lu=S.last&&S.last.g===g?S.last.u:null;
 $('#contRow').innerHTML=lu?`<button class="big" id="bCont">이어서 하기 · ${lu}단원</button>`:'';
 if(lu)$('#bCont').onclick=()=>openUnit(g,lu);
 const cs=i=>S.stars[g+'-c'+i]||0;
 $('#chalRow').innerHTML=`<button class="chal" data-c="0">🌀 낱말 섞기 도전 <span class="st">${'★'.repeat(cs(0))||'-'}</span></button><button class="chal" data-c="1">🌀 문장 섞기 도전 <span class="st">${'★'.repeat(cs(1))||'-'}</span></button><button class="chal coll" id="bColl">🃏 모음집</button>`;
 $$('.chal[data-c]').forEach(b=>b.onclick=()=>play(g,0,0,+b.dataset.c));
 $('#bColl').onclick=openColl;
 sndBtns();
}
let mode='solo';
function openUnit(g,n){
 S.g=g;S.u=n;save();curUnit={g,n};show('unit');renderUnit();
 try{const L=stageList(g,n),ss=L.map((_,i)=>S.stars[g+'-'+n+'-'+i]||0);CL.open({grade:g,unit:n,done:ss.filter(x=>x>0).length,starSum:ss.reduce((a,b)=>a+b,0),learned:stCount(g,n),total:unitPairs(g,n).total})}catch(e){}
}
function renderUnit(){
 const {g,n}=curUnit,U=C['g'+g][n-1],L=stageList(g,n);
 $('#uTitle').innerHTML=`${n}단원 · ${U.titleKo}<br><small style="font-weight:600;opacity:.8;font-size:13px">${U.title}</small>`;
 const mk=(h,name,sub)=>{
  const items=L.map((s,i)=>({s,i})).filter(x=>x.s.hour===h);
  return `<div class="bundle"><h3><b>${name}</b><small>${sub}</small></h3><div class="stg">${items.map(({s,i})=>{const v=S.stars[g+'-'+n+'-'+i]||0;return `<button class="sb ${s.hz[0]||s.hz[1]?'hz':''}" data-i="${i}"><span>${s.label}</span><span class="st">${[1,2,3].map(k=>`<i class="${v>=k?'on':''}">★</i>`).join('')}</span><small>${s.hz[0]||s.hz[1]?'함정 카드!':''}</small></button>`}).join('')}</div></div>`;
 };
 $('#uBody').innerHTML=`<div class="modeRow"><button class="gb ${mode==='solo'?'on':''}" data-m="solo">혼자 하기</button><button class="gb ${mode==='duo'?'on':''}" data-m="duo">둘이 하기</button></div><div class="uinfo">🌟 ${stCount(g,n)}/${unitPairs(g,n).total} ${medalOf(g,n)}</div>${mk(1,'첫 번째 시간','낱말·기본')}${mk(2,'두 번째 시간','문장·도전')}`;
 $$('#uBody .modeRow .gb').forEach(b=>b.onclick=()=>{mode=b.dataset.m;renderUnit()});
 $$('#uBody .sb').forEach(b=>b.onclick=()=>play(g,n,+b.dataset.i,null));
}

/* ---------- 게임 ---------- */
const later=(fn,ms)=>{const g=G;setTimeout(()=>{if(G===g)fn()},ms)};
function play(g,u,idx,ch){
 const spec=makeSpec(g,u,idx,ch);
 try{CL.begin()}catch(e){}
 G={spec,mode:mode,cards:[],first:null,busy:true,over:false,paused:false,tries:0,score:0,combo:0,maxCombo:0,matched:0,missed:new Set(),seen:new Set(),newM:0,turn:0,scores:[0,0],time:spec.time,peeking:true,total:spec.pairs.length,t:null};
 if(spec.ch!=null||true){S.last=ch!=null?S.last:{g,u};save()}
 let cs=[];
 spec.pairs.forEach(p=>{cs.push({pair:p,side:'A',grp:p.grp,k:p.a.k,t:p.a.t,e:''});cs.push({pair:p,side:'B',grp:p.grp,k:p.b.k,t:p.b.t,e:p.b.e||''})});
 for(let i=0;i<spec.hz[0];i++)cs.push({hz:'bomb',k:'bomb'});
 for(let i=0;i<spec.hz[1];i++)cs.push({hz:'shuf',k:'shuf'});
 shuffle(cs);cs.forEach((c,i)=>{c.slot=i;c.up=false;c.done=false});
 G.cards=cs;
 show('game');applyTheme();
 ['#pauseBox','#readBox','#revBox','#result'].forEach(s=>$(s).classList.remove('show'));
 buildHud();buildBoard();
 cs.forEach(c=>{c.up=true;c.el.classList.add('up')});
 peek();
}
function buildHud(){
 if(G.mode==='solo'){
  $('#hud').innerHTML=`<div class="hbar" id="hbar"><i id="hfill"></i><b id="htime"></b></div><div class="hst"><small>뒤집기</small><span id="htries">0</span></div><div class="hst"><small>점수</small><span id="hscore">0</span></div><button id="bPause" class="ib">${ICON.pause}</button>`;
 }else{
  const nm=['파랑 친구','주황 친구'],cl=['#3aa0ff','#ff9a3c'];
  $('#hud').innerHTML=`<div class="pchip" id="pc0" style="--pc:${cl[0]}">${blob('#3aa0ff','#8fd0ff',1)}<span>${nm[0]}</span><b id="ps0">0</b></div><div class="pchip" id="pc1" style="--pc:${cl[1]}">${blob('#ff9a3c','#ffd09a',1)}<span>${nm[1]}</span><b id="ps1">0</b></div><button id="bPause" class="ib">${ICON.pause}</button>`;
 }
 $('#bPause').onclick=()=>{if(G.over||G.peeking)return;G.paused=true;$('#pauseBox').classList.add('show')};
 updHud();
}
function updHud(){
 if(G.mode==='solo'){
  const f=Math.max(0,G.time/G.spec.time);$('#hfill').style.width=f*100+'%';$('#htime').textContent=Math.ceil(Math.max(0,G.time))+'초';$('#hbar').classList.toggle('low',f<.25);
  $('#htries').textContent=G.tries;$('#hscore').textContent=G.score;
 }else{
  [0,1].forEach(i=>{$('#pc'+i).classList.toggle('on',G.turn===i);$('#ps'+i).textContent=G.scores[i]});
 }
}
function buildBoard(){
 const bd=$('#board');bd.innerHTML='';const bk=backSVG(S.theme);
 G.cards.forEach((c,i)=>{
  const d=document.createElement('div');d.className='cd';
  d.innerHTML=`<div class="in"><div class="bk" style="background:${backCSS(S.theme)}">${bk}</div><div class="fr k-${c.k}"></div></div>`;
  const fr=d.querySelector('.fr');
  if(c.hz)fr.innerHTML=c.hz==='bomb'?BOMB:SHUF;else{fr.innerHTML=(c.e?`<span class="e">${c.e}</span>`:'')+`<span class="t"></span>`;fr.querySelector('.t').textContent=c.t}
  d.addEventListener('pointerdown',e=>{e.preventDefault();flip(c)});
  c.el=d;bd.appendChild(d);
 });
 place();
}
function fitFont(t,w,h,emo){
 const pw=w-16,ph=h-12-(emo?h*.22:0),words=t.split(' ');
 for(let fs=Math.min(28,h*.3);fs>=9;fs--){
  const wd=s=>[...s].reduce((a,ch)=>a+(/[ㄱ-힣]/.test(ch)?1.02:.58),0)*fs,sp=fs*.3;
  if(Math.max(...words.map(wd))>pw)continue;
  let lines=1,cur=0;words.forEach(x=>{const l=wd(x);if(cur&&cur+sp+l>pw){lines++;cur=l}else cur=cur?cur+sp+l:l});
  if(lines*fs*1.25<=ph)return fs;
 }return 9;
}
function place(){
 const bw=$('#boardWrap'),W=bw.clientWidth,H=bw.clientHeight,n=G.cards.length,gap=8;
 let best=null;
 const cmax=W>H*1.1?5:4;for(let c=(n>=9?3:2);c<=cmax;c++){const r=Math.ceil(n/c);let w=(W-gap*(c-1))/c,h=(H-gap*(r-1))/r;w=Math.min(w,h*1.0);h=Math.min(h,w*1.5);const a=w*h;if(!best||a>best.a)best={c,r,w,h,a}}
 const {c,r,w,h}=best,ox=(W-(c*w+gap*(c-1)))/2,oy=(H-(r*h+gap*(r-1)))/2;G.lay=best;
 G.cards.forEach(cd=>{
  const x=cd.slot%c,y=Math.floor(cd.slot/c),el=cd.el;
  el.style.left=(ox+x*(w+gap))+'px';el.style.top=(oy+y*(h+gap))+'px';el.style.width=w+'px';el.style.height=h+'px';
  if(!cd.hz){const t=el.querySelector('.t');t.style.fontSize=fitFont(cd.t,w,h,!!cd.e)+'px';const e=el.querySelector('.e');if(e)e.style.fontSize=Math.min(h*.26,34)+'px'}
 });
}
window.addEventListener('resize',()=>{if(G&&$('#game').classList.contains('show'))place()});
function banner(t,ms){const b=$('#banner');b.classList.remove('pk');b.textContent=t;b.classList.remove('show');void b.offsetWidth;b.classList.add('show');if(ms)setTimeout(()=>b.classList.remove('show'),ms)}
function toast(t){const e=$('#toast');e.innerHTML='<span></span>';e.firstChild.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2200)}
function peek(){
 const sec=G.mode==='duo'?3+G.total*.25:2+G.total*.45;let left=Math.ceil(sec);
 const gg=G,tick=()=>{if(!G||G.over)return;if(G.skipPeek)left=-1;if(left>=0){const b=$('#banner');b.className='pk show';b.innerHTML='외워요! '+left+' <button id="skipPk">준비 끝!</button>';$('#skipPk').onclick=()=>{gg.skipPeek=true;tick()}}left--;if(left<0){if(G.pkDone)return;G.pkDone=true;$('#banner').classList.remove('show','pk');$('#banner').innerHTML='';G.cards.forEach((c,i)=>setTimeout(()=>{c.up=false;c.el.classList.remove('up')},i*40));later(()=>{G.peeking=false;G.busy=false;G.t=setInterval(timer,100);if(G.mode==='duo')banner('파랑 친구 먼저!',900)},G.cards.length*40+400)}else later(tick,1000)};
 tick();
}
function timer(){
 if(!G||G.over||G.paused||G.mode!=='solo')return;
 G.time-=.1;updHud();if(G.time<=0){G.time=0;updHud();fail()}
}
function flip(c){
 if(G&&G.busy&&G.mm&&G.mode==='solo'&&!G.over&&!G.paused&&!c.up&&!c.done){const f=G.mm;G.mm=null;f()}
 if(!G||G.busy||G.over||G.paused||G.peeking||c.up||c.done)return;
 c.up=true;c.el.classList.add('up');sfx.flip();
 if(c.hz)return hazard(c);
 c.known=G.cards.some(x=>G.seen.has(x)&&x.grp===c.grp&&x.side!==c.side&&!x.hz);
 G.seen.add(c);say(c.t);
 if(!G.first){G.first=c;return}
 const a=G.first,b=c;G.first=null;G.tries++;G.busy=true;updHud();
 if(a.grp===b.grp&&a.side!==b.side)later(()=>matchOK(a,b),500);else{const job={d:0},go=()=>{if(!job.d){job.d=1;miss(a,b)}};G.mm=go;later(go,1000)}
}
function down(c){c.up=false;c.el.classList.remove('up')}
function hazard(c){
 G.busy=true;const f=G.first;G.first=null;G.combo=0;
 if(c.hz==='bomb'){
  sfx.bomb();c.el.classList.add('shake');banner('펑! '+(G.mode==='solo'?'-5초':'-1점'),900);
  if(G.mode==='solo'){G.time=Math.max(0,G.time-5);G.score=Math.max(0,G.score-50)}else G.scores[G.turn]=Math.max(0,G.scores[G.turn]-1);
  updHud();
  later(()=>{c.el.classList.remove('shake');down(c);if(f)down(f);if(G.mode==='duo'){G.turn=1-G.turn;updHud();banner(G.turn?'주황 친구 차례!':'파랑 친구 차례!',900)}G.busy=false;if(G.mode==='solo'&&G.time<=0)fail()},1000);
 }else{
  sfx.shuf();banner('섞여요!',900);
  later(()=>{if(f)down(f);down(c);later(()=>{doShuffle();later(()=>{G.busy=false},700)},400)},700);
 }
}
function doShuffle(){const fr=G.cards.filter(c=>!c.done);const sl=shuffle(fr.map(c=>c.slot));fr.forEach((c,i)=>c.slot=sl[i]);place()}
function matchOK(a,b){
 a.done=b.done=true;[a,b].forEach(c=>{c.el.classList.add('ok');setTimeout(()=>{c.el.classList.remove('ok');c.el.classList.add('done')},600)});
 G.matched++;G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo);sfx.ok();
 const full=a.pair===b.pair?a.pair:null;
 [a.pair,b.pair].filter((p,i,ar)=>ar.indexOf(p)===i).forEach(p=>{if(!G.missed.has(p.pid)&&!S.mast[p.pid]){S.mast[p.pid]=1;G.newM++}});
 save();
 const pr=a.pair,say2=(a.pair.say.length>1||true)?(a.grp===b.grp?[...new Set([...a.pair.say,...b.pair.say])]:pr.say):pr.say;
 const readT=a.k==='q'||b.k==='q'?(a.k==='q'?[a.t,b.t]:[b.t,a.t]):null;
 const sp=readT?readT.join(' '):pr.say[0];
 if(G.mode==='solo'){
  G.score+=100+40*(G.combo-1);if(G.combo>=3){G.time=Math.min(G.spec.time,G.time+2);}
  if(G.combo>=2){const cb=$('#combo');cb.textContent=G.combo+' 콤보!';cb.classList.remove('show');void cb.offsetWidth;cb.classList.add('show');sfx.combo()}
  say(sp);toast(readT?readT.join('  /  '):pr.say[0]);updHud();
  if(G.matched>=G.total)return win();
  G.busy=false;
 }else{
  G.scores[G.turn]++;updHud();
  const done=G.matched>=G.total;
  showRead(a,b,readT,sp,done);
 }
}
function showRead(a,b,readT,sp,done){
 const who=G.turn?'주황 친구':'파랑 친구',pr=a.pair,en=readT?readT.join('<br>'):pr.say[0].replace(/</g,'&lt;');
 const ko=readT?'':a.k==='ko'?a.t:b.k==='ko'?b.t:'';
 let enHtml=readT?readT.map(x=>`<div>${x.replace(/</g,'&lt;')}</div>`).join(''):`<div>${(a.k==='h1'||a.k==='h2')?pr.say[0]:pr.say[0]}</div>`;
 const kor=pr.kind==='word'?pr.b.t:pr.ko;
 $('#readBox').innerHTML=`<div class="card"><h2>${who}, 소리 내어 읽어요!</h2><div class="rd"><div class="en">${enHtml}</div><div class="ko">${kor.replace(/</g,'&lt;')}</div></div><div class="btns"><button class="pill" id="rdHear">🔊 다시 듣기</button><button class="big" id="rdOk">읽었어요!</button></div></div>`;
 $('#readBox').classList.add('show');say(sp);
 $('#rdHear').onclick=()=>say(sp);
 $('#rdOk').onclick=()=>{$('#readBox').classList.remove('show');if(done)return win();G.busy=false};
}
function miss(a,b){
 G.mm=null;sfx.miss();[a,b].forEach(c=>{c.el.classList.add('shake')});
 setTimeout(()=>[a,b].forEach(c=>c.el.classList.remove('shake')),400);
 [a,b].forEach(c=>{if(c.known)G.missed.add(c.pair.pid)});
 down(a);down(b);G.combo=0;
 if(G.mode==='duo'){G.turn=1-G.turn;updHud();banner(G.turn?'주황 친구 차례!':'파랑 친구 차례!',900)}
 G.busy=false;
}
function finish(){clearInterval(G.t);G.over=true;G.busy=true}
function win(){
 finish();sfx.win();
 const sp=G.spec,p=G.total;let stars=0,newBack=null;
 if(G.mode==='solo'){
  const t3=Math.ceil(p*(sp.g===4?1.7:1.5)),t2=Math.ceil(p*2.4);
  stars=G.tries<=t3?3:G.tries<=t2?2:1;if(stars<3&&G.time/sp.time>=.4)stars++;
  G.score+=Math.round(G.time)*5;
  {const bk=sp.key,pb=(S.best&&S.best[bk])||0;G.prevBest=pb;if(!S.best)S.best={};if(G.score>pb){S.best[bk]=G.score;G.newRec=pb>0}}
  const before=totalStars(),old=S.stars[sp.key]||0;if(stars>old)S.stars[sp.key]=stars;
  const after=totalStars();TH_AT.forEach((t,i)=>{if(before<t&&after>=t)newBack=i});save();
 }
 confetti();banner('',1);
 later(()=>review(()=>resultCard(true,stars,newBack)),900);
}
function fail(){
 finish();sfx.lose();banner('시간 끝!',1400);
 G.cards.forEach(c=>{if(!c.done){c.up=true;c.el.classList.add('up')}});
 later(()=>review(()=>resultCard(false,0,null)),2200);
}
function confetti(){const cl=['#ff6b6b','#ffd23f','#59e08a','#3aa0ff','#c46bff'];for(let i=0;i<36;i++){const s=document.createElement('i');s.className='cf';s.style.left=Math.random()*100+'%';s.style.background=cl[i%5];s.style.animationDuration=(1.4+Math.random()*1.6)+'s';s.style.animationDelay=Math.random()*.5+'s';$('#game').appendChild(s);setTimeout(()=>s.remove(),3500)}}

/* 틀린 짝 한 번 더 */
function review(next){
 const list=[...G.missed].map(pid=>G.spec.pairs.find(p=>p.pid===pid)).filter(p=>p&&!S.mast[p.pid]);
 shuffle(list);const L=list.slice(0,4);if(!L.length)return next();
 let i=0;const box=$('#revBox');
 const step=()=>{
  if(i>=L.length){box.classList.remove('show');return next()}
  const p=L[i],pool=gradePairs(G.spec.g,p.kind==='qa'?'qa':p.kind==='half'?'half':p.kind).filter(q=>q.grp!==p.grp&&q.b.t!==p.b.t&&!(p.tok&&q.tok&&p.tok.some(t=>q.tok.includes(t))));
  const opts=shuffle(shuffle(pool).filter((q,ix,ar)=>ar.findIndex(z=>z.b.t===q.b.t)===ix).slice(0,2).map(q=>({t:q.b.t,ok:false})).concat([{t:p.b.t,ok:true}]));
  box.innerHTML=`<div class="card"><h2>다시 한 번!</h2><div class="sub">${i+1} / ${L.length} · 짝을 찾아요</div><div class="pmt">${p.a.t.replace(/</g,'&lt;')} <button class="pill" id="rvHear" style="color:#222;background:#e6e0ff;padding:4px 10px">🔊</button></div>${opts.map((o,k)=>`<button class="opt" data-k="${k}" data-ok="${o.ok?1:0}"></button>`).join('')}</div>`;
  $$('#revBox .opt').forEach((b,k)=>{b.textContent=opts[k].t});
  box.classList.add('show');say(p.a.t);
  $('#rvHear').onclick=()=>say(p.a.t);
  let got=false;
  $$('#revBox .opt').forEach(b=>b.onclick=()=>{
   if(got)return;
   if(b.dataset.ok==='1'){got=true;b.classList.add('good');sfx.ok();S.mast[p.pid]=1;if(p.kind==='half'){}G.newM++;save();toast('좋아요! 이제 익혔어요 🌟');i++;setTimeout(step,900)}
   else{b.classList.add('bad');b.disabled=true;sfx.miss()}
  });
 };
 step();
}
function resultCard(win,stars,newBack){
 const sp=G.spec,r=$('#result'),duo=G.mode==='duo';
 if(win&&!duo&&sp.ch==null){try{const L0=stageList(sp.g,sp.u),ss=L0.map((_,i)=>S.stars[sp.g+'-'+sp.u+'-'+i]||0);CL.round({grade:sp.g,unit:sp.u,round:sp.idx+1,stars:stars,done:ss.filter(x=>x>0).length,starSum:ss.reduce((a,b)=>a+b,0),learned:stCount(sp.g,sp.u),total:unitPairs(sp.g,sp.u).total,redo:G.newM})}catch(e){}}
 let html='';
 const unitDone=sp.ch==null,L=unitDone?stageList(sp.g,sp.u):[],hasNext=unitDone&&sp.idx+1<L.length;
 if(duo){
  const [a,b]=G.scores,w=a>b?'파랑 친구':b>a?'주황 친구':'';
  html=`<h2>${w?w+' 승리!':'무승부!'}</h2><div class="sub">파랑 ${a} : ${b} 주황</div><div class="sub">서로 읽은 말을 한 번 더 말해 봐요!</div>`;
 }else if(win){
  html=`<h2>${stars===3?'대단해요!':stars===2?'잘했어요!':'성공!'}</h2><div class="stars">${[1,2,3].map(k=>`<i class="${stars>=k?'on':''}">★</i>`).join('')}</div><div class="sub">점수 ${G.score}${G.maxCombo>=2?' · 최고 '+G.maxCombo+' 콤보':''}${G.newRec?' <span class="newrec">새 기록!</span>':G.prevBest?' · 내 기록 '+G.prevBest:''}</div>`;
 }else{
  html=`<h2>아쉬워요!</h2><div class="sub">짝 ${G.matched}/${G.total}개를 찾았어요. 한 번 더 도전해요!</div>`;
 }
 if(G.newM)html+=`<div class="sub">🌟 새로 익힌 것 +${G.newM}</div>`;
 if(newBack!=null)html+=`<div class="sub" style="color:#ffe23f">새 카드 뒷면! 「${THEMES[newBack].n}」</div>`;
 html+=`<div class="btns"><button class="big" id="rAgain">${win||duo?'다시 하기':'다시 도전'}</button>${(win||duo)&&hasNext?'<button class="big" id="rNext" style="background:linear-gradient(#59e08a,#2cb86a);color:#073;box-shadow:0 5px 0 #168a4a">다음 판</button>':''}<button class="pill" id="rBack">${unitDone?'단원으로':'처음으로'}</button></div>`;
 r.innerHTML=`<div class="card">${html}</div>`;r.classList.add('show');
 $('#rAgain').onclick=()=>play(sp.g,sp.u,sp.idx,sp.ch);
 if($('#rNext'))$('#rNext').onclick=()=>play(sp.g,sp.u,sp.idx+1,null);
 $('#rBack').onclick=()=>{r.classList.remove('show');quit()};
 renderTitle();
}
function quit(){if(G){clearInterval(G.t);G.over=true}const g=G&&G.spec;G=null;if(g&&g.ch==null){curUnit={g:g.g,n:g.u};renderUnit();show('unit')}else{renderTitle();show('title')}}
$('#pResume').onclick=()=>{G.paused=false;$('#pauseBox').classList.remove('show')};
$('#pQuit').onclick=()=>{$('#pauseBox').classList.remove('show');quit()};

/* ---------- 모음집 ---------- */
let ctab='b';
function openColl(){show('coll');renderColl()}
function renderColl(){
 $$('#coll .gb').forEach(b=>b.classList.toggle('on',b.dataset.t===ctab));
 const body=$('#collBody');
 if(ctab==='b'){
  body.innerHTML=`<div class="mrow"><span>모은 별 ★ ${totalStars()}</span><span>카드 뒷면 ${THEMES.filter((_,i)=>unlocked(i)).length}/${THEMES.length}</span></div>`+THEMES.map((T,i)=>`<div class="bkc ${unlocked(i)?'':'lock'} ${S.theme===i?'sel':''}" data-i="${i}"><div class="pv" style="background:${backCSS(i)}">${backSVG(i)}</div>${T.n}<small>${unlocked(i)?(S.theme===i?'사용 중':'고르기'):'★ '+TH_AT[i]+'개'}</small></div>`).join('');
  $$('.bkc').forEach(e=>e.onclick=()=>{const i=+e.dataset.i;if(!unlocked(i))return;S.theme=i;save();applyTheme();renderColl()});
 }else{
  body.innerHTML=[4,6].map(g=>`<div class="mrow"><span>${g}학년</span><span></span></div>`+C['g'+g].map(u=>`<div class="mrow"><span>${u.n}. ${u.titleKo}</span><span>${medalOf(g,u.n)||'-'}</span></div>`).join('')).join('');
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
$('#mas').innerHTML=blob('#3aa0ff','#8fd0ff',1)+blob('#ff9a3c','#ffd09a',1);
(()=>{const d=$('#decor');const cl=['#ff6b6b','#ffb62e','#37c871','#3aa0ff','#c46bff'];for(let i=0;i<12;i++){const e=document.createElement('i');e.style.left=(Math.random()*95)+'%';e.style.top=(Math.random()*90)+'%';e.style.background=cl[i%5];e.style.setProperty('--r',(Math.random()*40-20)+'deg');e.style.animationDelay=(-Math.random()*7)+'s';d.appendChild(e)}})();
applyTheme();
if(QS.get('g'))S.g=QS.get('g')==='6'?6:4;
if(QS.get('p')==='2')mode='duo';
renderTitle();
try{CL.mount($('#clHost'));CL.ready(i=>{if(i.grade&&!QS.get('g')){S.g=i.grade;save();if($('#title').classList.contains('show'))renderTitle()}})}catch(e){}
const qu=+QS.get('u');
if(qu>=1&&qu<=12){openUnit(S.g,qu);if(QS.get('stage')!=null)play(S.g,qu,+QS.get('stage'),null)}
else if(QS.get('c')!=null)play(S.g,0,0,+QS.get('c'));
if(QS.has('auto')){
 const am=QS.get('auto');
 setInterval(()=>{
  if(!G)return;
  const ob=$('#revBox.show .opt[data-ok="1"]');if(ob){ob.click();return}
  const rd=$('#readBox.show #rdOk');if(rd){rd.click();return}
  if(G.busy||G.over||G.paused||G.peeking||am==='idle')return;
  if(am==='hz'){const h=G.cards.find(c=>c.hz&&!c.up);if(h&&!G.hzDone){G.hzDone=(G.hzDone||0)+1;flip(h);return}}
  if(am==='miss'&&(G.missDone||0)<2&&!G.first){const x=G.cards.filter(c=>!c.hz&&!c.done);const a=x[0];
   if(!G.missDone){const b=x.find(c=>c.grp!==a.grp);G.missDone=1;flip(a);setTimeout(()=>flip(b),200);return}
   const pa=x.find(c=>c.grp===a.grp&&c.side!==a.side),c2=x.find(c=>c.grp!==a.grp);G.missDone=2;flip(pa);setTimeout(()=>flip(c2),200);return}
  const f=G.first;if(f){const m=G.cards.find(c=>!c.done&&!c.up&&!c.hz&&c.grp===f.grp&&c.side!==f.side);if(m)flip(m);return}
  const a=G.cards.find(c=>!c.done&&!c.up&&!c.hz);if(!a)return;flip(a);
 },350);
}
window.CB={makeSpec,stageList,unitPairs,gradePairs,chunkWords};
})();
