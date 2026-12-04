/* 자료 -> 카드 짝, 판 목록, 판 만들기 (화면과 무관) */
window.CBS=(()=>{'use strict';
const C=window.ENG_CONTENT;
const ctx={mast:{}};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const cache={};
const strip=t=>t.replace(/[^A-Za-z']/g,'');
/* 순서 힌트 가리기: 문장 첫 낱말 대문자·끝 구두점은 카드에서 숨김(이름·I 는 그대로) */
const PROPER=(()=>{const s=new Set();['g4','g6'].forEach(g=>C[g].forEach(u=>u.sentences.forEach(x=>{const t=x.en.split(' ');t.forEach((w,i)=>{if(i>0&&!/[.?!]$/.test(t[i-1])&&/^[A-Z]/.test(w))s.add(strip(w))})})));return s})();
const lowTok=t=>{const w=strip(t);if(/^I($|')/.test(w)||PROPER.has(w))return t;return t.replace(/^[A-Z]/,m=>m.toLowerCase())};
const seqShow=toks=>toks.map((t,i)=>{const st=i===0||/[.?!]$/.test(toks[i-1]);const x=t.replace(/[.,?!]+$/,'');return st?lowTok(x):x});
const lowSent=t=>t.split(' ').map((w,i,a)=>(i===0||/[.?!]$/.test(a[i-1]))?lowTok(w):w).join(' ');
const dropEnd=t=>t.replace(/[.?!]+$/,'');
function unitPairs(g,n){
 const k=g+'.'+n;if(cache[k])return cache[k];
 const U=C['g'+g][n-1],pre=k+'.';
 const word=U.words.map(w=>{const pid=pre+'w.'+w.en;return {pid,base:'word',kind:'word',cards:[{k:'en',t:w.en},{k:'ko',t:w.ko,e:w.emoji||''}],grp:pid,say:[w.en],ko:w.ko,tok:w.ko.split(/,\s*/),keys:[w.en,w.ko],rv:{p:w.en,a:w.ko},w}});
 const seenS=new Set(),sent=[];
 U.sentences.forEach(s=>{if(seenS.has(s.en))return;seenS.add(s.en);const pid=pre+'s.'+s.en;sent.push({pid,base:'sent',kind:'sent',cards:[{k:'en',t:s.en},{k:'ko',t:s.ko}],grp:pid,say:[s.en],ko:s.ko,keys:[s.en,s.ko],rv:{p:s.en,a:s.ko},s})});
 const qa=[],seenQ=new Set(),qc={};
 U.qa.forEach(x=>{qc[x.q]=(qc[x.q]||0)+1});
 U.qa.forEach(x=>{const id=x.q+'|'+x.a;if(seenQ.has(id))return;seenQ.add(id);const pid=pre+'qa.'+id,sub=qc[x.q]>1?x.ko[1]:'';qa.push({pid,base:'qa',kind:'qa',cards:[{k:'q',t:x.q,sub},{k:'a',t:x.a}],grp:pid,say:[x.q,x.a],ko:x.ko.join(' → '),keys:[x.a],rv:{p:x.q+(sub?'  ('+sub+')':''),a:x.a}})});
 const half=[];
 sent.forEach(s=>{const t=s.s.en.split(' ');if(t.length<2)return;const m=Math.ceil(t.length/2),h1=t.slice(0,m).join(' '),h2=t.slice(m).join(' ');half.push({pid:s.pid,base:'sent',kind:'half',cards:[{k:'h1',t:lowSent(h1),full:h1},{k:'h2',t:dropEnd(h2),full:h2}],grp:s.pid,say:[s.s.en],ko:s.ko,keys:[h1,h2,s.s.en],rv:{p:h1,a:h2}})});
 /* 파생 */
 const emo=[],tri=[],lw0=[],lw1=[],ls=[],spell=[],blank=[],tri6=[];
 word.forEach(p=>{
  const w=p.w,e=w.emoji;
  lw0.push(Object.assign({},p,{kind:'lw',cards:[{k:'snd',t:w.en,say:w.en},{k:'en',t:w.en}]}));
  lw1.push(Object.assign({},p,{kind:'lw',cards:[{k:'snd',t:w.en,say:w.en},{k:'ko',t:w.ko}]}));
  if(e){
   emo.push(Object.assign({},p,{kind:'emo',cards:[{k:'emo',t:'',e},{k:'en',t:w.en}],keys:[w.en,w.ko,e],rv:{p:e,a:w.en}}));
   tri.push(Object.assign({},p,{kind:'tri',cards:[{k:'emo',t:'',e},{k:'en',t:w.en},{k:'ko',t:w.ko}],keys:[w.en,w.ko,e],rv:{p:e,a:w.en}}));
  }
  if(/^[A-Za-z]{3,}$/.test(w.en)){
   const L=w.en.length,m=Math.max(1,Math.floor(L/2)),f1=w.en.slice(0,m),f2=w.en.slice(m);
   spell.push(Object.assign({},p,{kind:'spell',cards:[{k:'h1',t:f1+'…',sub:w.ko},{k:'h2',t:'…'+f2}],keys:[w.en,w.ko,f1,f2],f1,f2,rv:{p:w.ko,a:w.en}}));
  }
 });
 sent.forEach(p=>{
  const s=p.s;
  ls.push(Object.assign({},p,{kind:'ls',cards:[{k:'snd',t:s.en,say:s.en},{k:'ko',t:s.ko}]}));
  const toks=s.en.split(' ');let bi=-1,bl=0;
  toks.forEach((t,i)=>{const w=strip(t);if(w.length>bl){bl=w.length;bi=i}});
  if(bi>=0&&bl>=2){
   const word=strip(toks[bi]),shown=toks.map((t,i)=>i===bi?t.replace(word,'＿＿＿'):t).join(' ');
   blank.push(Object.assign({},p,{kind:'blank',cards:[{k:'en',t:shown,sub:s.ko},{k:'a',t:lowTok(word),full:word}],keys:[word.toLowerCase(),s.en,shown],word,shown,rv:{p:shown,a:word}}));
   tri6.push(Object.assign({},p,{kind:'tri6',cards:[{k:'en',t:s.en},{k:'ko',t:s.ko},{k:'a',t:lowTok(word),full:word}],keys:[word.toLowerCase(),s.en,s.ko],word,rv:{p:s.en,a:s.ko}}));
  }
 });
 const seq=sent.map(p=>({pid:p.pid,base:'sent',kind:'seq',tokens:p.s.en.split(' '),show:seqShow(p.s.en.split(' ')),ko:p.ko,en:p.s.en,say:[p.s.en]}));
 return cache[k]={word,sent,qa,half,emo,tri,lw:[lw0,lw1],ls,spell,blank,tri6,seq,total:word.length+sent.length+qa.length,U};
}
const gradeWords=g=>[].concat(...C['g'+g].map(u=>unitPairs(g,u.n).word));
const gradeOf=(g,kind)=>[].concat(...C['g'+g].map(u=>unitPairs(g,u.n)[kind]));
function clash(p,q){
 if(p.pid===q.pid)return true;
 if(p.keys&&q.keys&&p.keys.some(t=>q.keys.includes(t)))return true;
 if(p.tok&&q.tok&&p.tok.some(t=>q.tok.includes(t)))return true;
 return false;
}
function pick(pool,n,used){
 used=used||new Set();
 const sc=x=>(used.has(x.pid)?2:0)+(ctx.mast[x.pid]?1:0);
 const arr=shuffle(pool.slice()).sort((x,y)=>sc(x)-sc(y));
 const out=[];for(const p of arr){if(out.length>=n)break;if(out.every(q=>!clash(p,q)))out.push(p)}return out;
}
const PP=(g,kind)=>kind==='tri'||kind==='tri6'?4:(g===4?6:8);
const PER={word:[9,7],sent:[12,10],qa:[13,11],half:[13,11],emo:[9,7],tri:[13,12],tri6:[14,12],lw:[11,9],ls:[13,11],spell:[12,10],blank:[13,11]};

/* ---- 판 목록 ---- */
const IC={word:'🃏',emoji:'🖼️',listenW:'👂',triple:'3️⃣',spell:'🔤',swap:'🔄',fog:'🌫️',ability:'✨',speed:'⚡',bonus:'🎁',shuffle:'🌀',listenS:'🎧',review:'📚',boss:'👑',sent:'📖',half:'🧩',qa:'💬',blank:'📝',seq:'🔢',mirror:'🪞',seq2:'🏗️'};
const STAGES={
4:[
 {k:'word',l:'낱말 짝',z:0},{k:'emoji',l:'그림 짝',z:0},{k:'listenW',l:'귀 쫑긋 듣기',z:0},{k:'word',l:'폭탄 숲',z:0,x:{bomb:2},gold:1},
 {k:'spell',l:'철자 조각',z:1},{k:'swap',l:'자리 바꾸기',z:1},{k:'triple',l:'세 장 짝',z:1},{k:'sent',l:'문장 짝',z:1},
 {k:'fog',l:'안개 숲',z:2},{k:'emoji',l:'그림 안개',z:2,fog:1},{k:'ability',l:'능력 카드',z:2},{k:'speed',l:'스피드 짝',z:2,solo:1},{k:'bonus',l:'황금 도토리',z:2,solo:1},
 {k:'shuffle',l:'뒤죽박죽',z:3},{k:'spell',l:'철자 뒤죽박죽',z:3,shuf:1},{k:'listenS',l:'문장 듣기',z:3},{k:'review',l:'지난 단원 섞기',z:3},{k:'boss',l:'곰 대장 대결',z:3,solo:1}],
6:[
 {k:'word',l:'낱말 도킹',z:0},{k:'sent',l:'문장 뜻 짝',z:0},{k:'blank',l:'빈칸 채우기',z:0},{k:'qa',l:'질문↔대답',z:0,x:{bomb:1,shuf:1},gold:1},
 {k:'swap',l:'소행성 자리 바꿈',z:1},{k:'seq',l:'문장 조립',z:1},{k:'half',l:'문장 앞뒤 짝',z:1},{k:'mirror',l:'거울 은하',z:1},{k:'blank',l:'거울 빈칸',z:1,mir:1},
 {k:'fog',l:'먼지 구름',z:2},{k:'ability',l:'장비 카드',z:2},{k:'speed',l:'스피드 짝',z:2,solo:1},{k:'triple',l:'세 장 짝',z:2},
 {k:'shuffle',l:'중력 뒤죽박죽',z:3},{k:'half',l:'앞뒤 뒤죽박죽',z:3,shuf:1},{k:'review',l:'지난 단원 섞기',z:3},{k:'seq2',l:'긴 문장 조립',z:3},{k:'boss',l:'제타 선장 대결',z:3,solo:1}]
};
const stageList=(g)=>STAGES[g];
const prevUnit=n=>n>1?n-1:2;
/* 판 라운드별 재료 */
function poolFor(g,k,u,ri){
 const D=unitPairs(g,u),V=unitPairs(g,prevUnit(u));
 if(g===4)switch(k){
  case'word':case'swap':case'fog':case'shuffle':return D.word;
  case'emoji':return D.emo;case'listenW':return D.lw[ri%2];case'triple':return D.tri;case'spell':return D.spell;
  case'sent':return D.sent;case'listenS':return D.ls;case'ability':return ri?D.sent:D.word;
  case'review':return ri?V.sent.concat(D.sent):V.word.concat(D.word.filter(()=>Math.random()<.4));
  case'boss':return ri?D.sent:D.word;
  case'speed':return D.word;case'bonus':return D.emo.length>=8?D.emo:D.word;
 }
 switch(k){
  case'word':case'shuffle':return D.word;case'sent':case'swap':case'fog':return D.sent;case'blank':return D.blank;case'qa':return D.qa;
  case'half':return D.half;case'mirror':return ri?D.qa.concat(D.half):D.sent;case'triple':return D.tri6;
  case'ability':return ri?D.sent:D.word;case'review':return ri?V.qa.concat(V.half):V.sent.concat(D.sent.filter(()=>Math.random()<.4));
  case'boss':return ri?D.qa.concat(D.half):D.sent;case'speed':return D.sent.concat(D.qa);
 }
 return D.word;
}
const TM={triple:1.4,swap:1.3,fog:1.3,shuffle:1.2,mirror:1.25,ability:1.15,lw:1.2,ls:1.2,qa:1.1,review:1.15};
function makeSpec(g,u,idx,ch,endless){
 const P=PP(g);let st,k,label,zone=0,x={},opts={},boards=[],rounds=2;
 if(endless){
  k='speed';label='끝없는 스피드';zone=3;opts={endless:1};
 }else if(ch!=null){
  k=ch===0?'word':'sent';label=ch===0?'낱말 섞기 도전':'문장 섞기 도전';zone=2;x={bomb:1,shuf:1};rounds=1;
  const pool=ch===0?gradeWords(g):gradeOf(g,'sent').concat(gradeOf(g,'qa'));
  boards=[pick(pool,P-2)];
 }else{
  st=STAGES[g][idx];k=st.k;label=st.l;zone=st.z;x=st.x||{};opts=st;
 }
 const KM={triple:g===4?'tri':'tri6',emoji:'emo',listenW:'lw',listenS:'ls',bonus:'emo',swap:g===4?'word':'sent',fog:g===4?'word':'sent',shuffle:'word',ability:'word',mirror:'sent',review:'sent',boss:'word'};
 const kind=KM[k]||k;
 const spec={g,u,idx,ch,endless:!!endless,k,label,zone,x,gold:opts.gold?1:(['boss','seq','seq2','speed','bonus'].includes(k)?0:.4),swap:(opts.swap||k==='swap')?2:0,fogOn:!!opts.fog||k==='fog',shuf:(opts.shuf||k==='shuffle')?(g===4?22:18):0,mir:!!opts.mir||k==='mirror',m:(k==='triple')?3:2,key:endless?g+'-'+u+'-E':ch!=null?g+'-c'+ch:g+'-'+u+'-'+idx,P,solo:!!opts.solo,fam:'board'};
 if(k==='seq'||k==='seq2'){
  spec.fam='seq';const D=unitPairs(g,u);
  let L=D.seq.filter(s=>s.tokens.length>=3);if(L.length<4)L=D.seq.filter(s=>s.tokens.length>=2);
  if(k==='seq2'){L=L.slice().sort((a,b)=>b.tokens.length-a.tokens.length).slice(0,Math.max(4,Math.min(5,L.length)));}
  const n=k==='seq2'?4:5;
  const used=new Set(),sel=[];
  shuffle(L.slice()).sort((a,b)=>(ctx.mast[a.pid]?1:0)-(ctx.mast[b.pid]?1:0)).forEach(s=>{if(sel.length<n)sel.push(s)});
  if(k==='seq2')sel.sort((a,b)=>a.tokens.length-b.tokens.length);
  spec.boards=sel.map(s=>[s]);
  spec.total=sel.reduce((a,s)=>a+s.tokens.length,0);
  spec.time=Math.round(spec.total*(g===6?4.2:4.5)+10);
  spec.m=1;return spec;
 }
 if(k==='speed'||k==='bonus'){
  spec.fam='speed';
  const pools=poolFor(g,k,u,0);
  spec.pool=pools;spec.np=g===4?5:6;
  spec.endless=!!endless;spec.gold=k==='bonus'?3:0;
  spec.goal=endless?0:(g===4?8:10);spec.time=endless?40:(k==='bonus'?62:72);
  spec.boards=[[]];return spec;
 }
 if(ch==null){
  const used=new Set();
  const np0=k==='ability'?(g===4?5:6):k==='boss'?(g===4?6:7):PP(g,kind||k)-(spec.shuf?2:0);
  const nB=k==='boss'?3:(poolFor(g,k,u,0).length>=Math.round(np0*1.5)?3:2);
  boards=[];
  for(let ri=0;ri<nB;ri++){
   const pool=poolFor(g,k,u,ri);
   const np=Math.min(np0,Math.max(3,pool.length));
   let b=pick(pool,np,used);
   if(b.length<3)b=pick(pool,np,new Set());
   b.forEach(p=>used.add(p.pid));
   boards.push(b);
  }
 }

 spec.boards=boards;spec.kind=kind;
 const per=(PER[kind||'sent']||PER.sent)[g===4?0:1]||10;
 const mult=(TM[k]||TM[kind]||1)*(spec.shuf?1.2:1);
 const sp=Object.values(x).reduce((a,b)=>a+b,0);
 spec.times=boards.map(b=>Math.round(b.length*per*mult*1.3+(sp||k==='ability'?8:0)));
 spec.time=spec.times[0];
 spec.total=boards.reduce((a,b)=>a+b.length,0);
 if(k==='boss'){spec.skill=g===4?.35:.5;spec.turn=g===4?9:7}
 return spec;
}
return {ctx,unitPairs,gradeWords,gradeOf,STAGES,stageList,IC,makeSpec,pick,clash,shuffle,PP,prevUnit,poolFor};
})();
