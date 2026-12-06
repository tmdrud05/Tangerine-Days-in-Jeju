const FONT="'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',system-ui,sans-serif";
const MAIN=20,N=24,TOWER=24,HQ=[6,10,14,18],EQ=a=>a<MAIN?a:a>=N?8:HQ[a-MAIN];
const found=a=>M[a].pool.filter(p=>S.dex[p[0]]).length;
const HID=[{t:'7지역 개방 · 보스 6종',ok:()=>S.open>=7&&S.badge.filter(b=>b>0).length>=6},{t:'11지역 개방 · 도감 40종',ok:()=>S.open>=11&&Object.keys(S.dex).length>=40},{t:'15지역 개방 · 환생 1회',ok:()=>S.open>=15&&S.re>0},{t:'19지역 개방 · 도감 100종',ok:()=>S.open>=19&&Object.keys(S.dex).length>=100}];
const unlocked=a=>a==TOWER?S.open>=5:a<MAIN?a<S.open:HID[a-MAIN].ok();
const GR=[{n:'일반',m:1,c:'#b9b2a4'},{n:'고급',m:1.2,c:'#6fbf5a'},{n:'희귀',m:1.5,c:'#4fa3e8'},{n:'영웅',m:2.1,c:'#b36ae0'},{n:'전설',m:3.2,c:'#ffc21d'}];
const OPT={money:'판매값',speed:'속도',rare:'귀한 품종'};
/* m: damage multiplier, rx/ry: reach (fraction of view), wave: sea-wave effect, stun: seconds the boss freezes, acc: extra look */
const COS=[{n:'갈옷',cost:0,body:'#b8682c',hat:'#f2cf6a',ult:'큰 휘두르기',d:'주변 공격',m:1,rx:.34,ry:.2},
 {n:'해녀복',cost:80,body:'#26303e',hat:'#e8442a',mask:1,ult:'파도 부르기',d:'화면 전체',m:.8,rx:.5,ry:.35,wave:1},
 {n:'돌하르방 탈',cost:200,body:'#6a6a72',hat:'#8a8a94',mask:2,ult:'하르방 호령',d:'강타 · 정지 2초',m:1.3,rx:.25,ry:.15,stun:2},
 {n:'한라산 등반복',cost:320,body:'#3a6a8a',hat:'#ffd23a',acc:'pack',ult:'정상 돌파',d:'좁게 · 최강',m:1.7,rx:.16,ry:.1},
 {n:'조랑말 기수',cost:480,body:'#8a5a34',hat:'#3a2a20',acc:'rider',ult:'말발굽 질주',d:'가로 일직선',m:.9,rx:.55,ry:.1},
 {n:'유채꽃 한복',cost:650,body:'#f2c81c',hat:'#7ab84a',acc:'flower',ult:'꽃바람',d:'넓게 · 정지 1초',m:.8,rx:.45,ry:.3,stun:1},
 {n:'용왕 갑옷',cost:850,body:'#2a4aa8',hat:'#ffd830',acc:'horn',ult:'용의 포효',d:'넓게 · 정지 2초',m:1.1,rx:.38,ry:.24,wave:1,stun:2},
 {n:'귤 요정',cost:1100,body:'#ff8a1f',hat:'#7ac850',acc:'wing',ult:'귤 폭죽',d:'최대 범위',m:1.3,rx:.5,ry:.35},
 {n:'억새 바람막이',cost:0,re:1,body:'#c9a86a',hat:'#8a6a3a',acc:'scarf',ult:'억새 바람',d:'세로로 · 정지 1초',m:1,rx:.2,ry:.4,stun:1},
 {n:'한라 눈옷',cost:0,re:2,body:'#dcecff',hat:'#6aa8e0',acc:'frost',ult:'눈보라',d:'넓게 · 정지 1.5초',m:.7,rx:.5,ry:.3,stun:1.5},
 {n:'노을 선장복',cost:0,re:3,body:'#b8402a',hat:'#f2c24a',acc:'captain',ult:'노을 일격',d:'좁게 · 강타',m:1.4,rx:.22,ry:.14,wave:1}];
const PET=[{k:'sam',o:2,n:'삼춘',max:20,base:30000,g:1.85,d:l=>`수확 보조 ${l*3+7}%`},
 {k:'dog',o:10,n:'누렁이',max:10,base:4000000,g:1.9,d:l=>`콤보 유지 +${(l*.25).toFixed(2)}초`},
 {k:'gull',o:13,n:'갈매기',max:10,base:20000000,g:1.9,d:l=>`필살기 재사용 −${l*4}%`},
 {k:'hare',o:16,n:'꼬마 하르방',max:10,base:80000000,g:1.9,d:l=>`보스 피해 −${l*4}%`},
 {k:'horse',o:4,n:'조랑말',max:10,base:150000,g:1.9,d:l=>`걷는 속도 +${l*8}%`},
 {k:'pig',o:7,n:'흑돼지',max:10,base:800000,g:1.9,d:l=>`보물상자↑ · 판매 +${l*3}%`}];
let wx=0;
const ST=[
 {k:'pow',n:'힘',d:()=>`데미지 ${fmt(dmg())}`},
 {k:'spd',n:'속도',d:()=>`초당 ${(1/swing()).toFixed(1)}회`},
 {k:'skl',n:'기술',d:()=>`얻는 돈 ×${skillMul().toFixed(2)}`}];
const SHOP=[
 {k:'boot',n:'장화',max:10,base:300,g:2,d:l=>`걷는 속도 ${50+l*8}`},
 {k:'glove',n:'장갑',max:10,base:800,g:2,d:l=>`희귀 확률 ×${(1+l*.25).toFixed(2)}`},
 {k:'safe',n:'돌하르방 금고',max:30,base:1500,g:1.45,d:l=>`초당 ${fmt(income(l))}원`},
 {k:'ulv',n:'삼춘의 비법',max:10,base:2000,g:2.1,d:l=>`필살기 위력 ×${(1.2+l*.3).toFixed(1)}`}];
const fmt=n=>{n=Math.floor(n);return n>=1e16?(n/1e16).toFixed(2)+'경':n>=1e12?(n/1e12).toFixed(2)+'조':n>=1e8?(n/1e8).toFixed(2)+'억':n>=1e5?(n/1e4).toFixed(1)+'만':n.toLocaleString()};
const fresh=()=>({vol:{bgm:100,sfx:100},money:0,st:{pow:1,spd:1,skl:1},it:{boot:0,glove:0,safe:0,ulv:0},dex:{},open:1,badge:Array(24).fill(0),bk:[],ver:2,aV:1,tut:0,tabs:{map:1},news:{},cut:0,cutm:0,lift:Array(24).fill(0),soul:0,re:0,seed:10,shears:[],eq:-1,cos:[1,0,0],wear:0,pet:{sam:0,horse:0,pig:0,dog:0,gull:0,hare:0},raw:0,mat:0,jars:[],stat:{h:0,jack:0,gold:0,rare:0,combo:0,ult:0,proc:0,m:0},ach:{},fac:{slot:0,spd:0},day:'',streak:0,q:null,best:0,mute:false,seen:0});
let S=fresh();
let HAS_SAVE=false;try{HAS_SAVE=!!(localStorage.getItem('gyul2')||localStorage.getItem('gyul1'))}catch(e){}
try{const o=JSON.parse(localStorage.getItem('gyul2'));
 if(o&&o.st){if(o.ver!=2){const b=Array(16).fill(0);(o.badge||[]).forEach((c,i)=>b[[0,1,2,11,12,13,14][i]]=c);o.badge=b;o.open=Math.min(4,o.open||1);o.ver=2}S=Object.assign(fresh(),o);if(!o.aV){const rm=a=>{a=a||[];const r=Array(24).fill(null);for(let i=0;i<12;i++)r[i]=a[i];for(let i=12;i<16;i++)r[i+8]=a[i];return r};S.badge=rm(o.badge).map(x=>x||0);S.lift=rm(o.lift).map(x=>x||0);S.bk=rm(o.bk);S.aV=1}}
 else{const p=JSON.parse(localStorage.getItem('gyul1'));if(p&&p.lv){S.money=p.money||0;S.dex=p.dex||{};S.open=p.open||1;S.it.glove=Math.min(10,p.lv.glove||0);S.it.boot=Math.min(10,p.lv.boot||0);S.st.pow=1+2*(p.lv.shear||0)}}}catch(e){}
S.vol=Object.assign({bgm:100,sfx:100},S.vol);S.badge=Array.from({length:24},(_,i)=>S.badge[i]||0);S.bk=Array.from({length:24},(_,i)=>Object.assign({k:0,t:0,n:0,tr:0},(S.bk||[])[i]));S.pet=Object.assign({sam:0,horse:0,pig:0,dog:0,gull:0,hare:0},S.pet);S.mat=typeof S.mat=='number'?S.mat:Object.keys(S.mat||{}).reduce((a,i)=>a+S.mat[i]*Math.max(1,Math.ceil(V[i].p/100)),0);S.jars=S.jars||[];S.stat=Object.assign({h:0,jack:0,gold:0,rare:0,combo:0,ult:0,proc:0,m:0},S.stat);S.ach=S.ach||{};S.conAt=S.conAt||0;S.fac=Object.assign({slot:0,spd:0},S.fac);if(S.jar){S.jars.push(S.jar);S.jar=null}if(S.raw>0){S.money+=Math.round(S.raw*2);S.raw=0}
const MATP=.2,matQty=i=>Math.max(1,Math.ceil(V[i].p/100)),matUnit=()=>22.5*skillMul(),CAP=()=>Math.ceil(50*Math.pow(1.5,Math.min(S.open,MAIN)-1));
const REC=[{n:'귤 말랭이',s:30,m:2,o:3},{n:'귤청',s:60,m:3,o:3},{n:'귤 주스',s:120,m:4,o:3},{n:'귤 초콜릿',s:300,m:6,o:3},{n:'귤 케이크',s:900,m:10,o:6},{n:'귤 와인',s:1800,m:16,o:9}];
/* processing upgrades */
const SPD_MAX=10,spdCost=l=>Math.round(3000*Math.pow(1.9,l)/100)*100;
const SLOTS=()=>4,procTime=s=>Math.max(5,Math.round(s*(1-.06*S.fac.spd)*(evId()==4?.7:1)));
const fmtSec=s=>s>=60?`${Math.floor(s/60)}분${s%60?' '+s%60+'초':''}`:`${s}초`;
/* village neighbours: one more joins every 4 opened fields; each gives challenges (3 tiers) paid in 귤씨 */
const NPCS=[
 {n:'해녀 할망',say:'오늘도 귤 따러 왔구나',body:'#26303e',hat:'#e8442a',mask:1,x:204,y:70,ch:[{k:'h',n:'귤나무 수확',t:[100,500,2000],r:[10,25,60]},{k:'rare',n:'희귀한 귤 수확',t:[5,25,100],r:[10,25,60]},{k:'gold',n:'황금 나무',t:[3,10,30],r:[10,25,60]},{k:'combo',n:'콤보 달성',t:[10,25,50],r:[10,25,60]}]},
 {n:'감귤 농부',say:'실력 좀 보자',body:'#5a86cc',hat:'#f27a56',x:36,y:70,ch:[{k:'jack',n:'대박 당도',t:[3,10,30],r:[15,30,70]},{k:'ult',n:'필살기 사용',t:[5,20,60],r:[15,30,70]},{k:'boss',n:'보스 격파',t:[3,8,14],r:[20,40,90]},{k:'proc',n:'가공 완성',t:[5,20,60],r:[15,30,70]}]},
 {n:'돌하르방 지킴이',say:'모으는 자에게 복이 있나니',body:'#6a6a72',hat:'#8a8a94',mask:2,x:204,y:116,ch:[{k:'dex',n:'도감 발견',t:[30,80,130],r:[20,40,90]},{k:'cos',n:'코스튬 모으기',t:[3,5,8],r:[20,40,90]},{k:'m',n:'번 돈',t:[1e6,1e8,1e10],r:[25,50,100]},{k:'boss',n:'보스 격파',t:[16,20,24],r:[30,60,120]}]},
 {n:'용궁 사자',say:'바다 밑까지 소문이 났소',body:'#2a4aa8',hat:'#ffd830',acc:'horn',x:36,y:116,ch:[{k:'dex',n:'도감 완성',t:[130,140,144],r:[40,80,150]},{k:'re',n:'환생',t:[1,3,5],r:[40,80,150]},{k:'h',n:'귤나무 수확',t:[5000,20000,100000],r:[40,80,150]},{k:'ult',n:'필살기 사용',t:[150,400,1000],r:[40,80,150]}]}];
const statVal=k=>k=='boss'?S.badge.filter(b=>b>0).length:k=='dex'?Object.keys(S.dex).length:k=='cos'?S.cos.filter(Boolean).length:k=='re'?S.re:S.stat[k]||0;
const openedCount=()=>{let n=0;for(let i=0;i<N;i++)if(unlocked(i))n++;return n};
const npcOpen=i=>openedCount()>=5*(i+1);
const achTier=(i,c)=>S.ach[i+'_'+c]||0;
const npcReady=i=>NPCS[i].ch.filter((ch,c)=>achTier(i,c)<3&&statVal(ch.k)>=ch.t[achTier(i,c)]).length;
const achReady=()=>NPCS.reduce((a,_,i)=>a+(npcOpen(i)?npcReady(i):0),0);
const doneJobs=()=>S.jars.filter(j=>Date.now()>=j.end).length;
let achPrev=-1;
function jobsTick(){if(performance.now()<3200)return;const now=Date.now(),f=S.jars.filter(j=>now>=j.end&&!j.nt);
 if(f.length){f.forEach(j=>j.nt=1);S.news.proc=1;toast(f.length>1?`가공 ${f.length}개 완성!`:`${f[0].n} 완성!`);sfx.gold();tabs()}
 const r=achReady();if(achPrev<0)achPrev=r;if(r>achPrev){S.news.ach=1;tabs()}achPrev=r}
function singerDraw(o){const x=o.x,y=o.y,t=performance.now(),on=CON.on;shadow(x,y+1,10);
 if(on){const a=.35+Math.sin(t/220)*.1,g=X.createRadialGradient(x,y-12,2,x,y-12,40);g.addColorStop(0,`rgba(255,230,120,${a})`);g.addColorStop(1,'rgba(255,230,120,0)');X.fillStyle=g;X.beginPath();X.arc(x,y-12,40,0,7);X.fill()}
 inked(x,y,()=>chibi(x,y+3,{k:1,body:'#3a5aa0',hat:'#2b2b33',face:me.x>=x?1:-1,moving:false,swing:0,blade:0,tool:false}));
 if(on)for(let k=0;k<3;k++){const ph=((t/25+k*26)%78)/78;X.globalAlpha=1-ph;X.font=`900 12px ${FONT}`;X.textAlign='center';X.fillStyle='#ffe23d';X.strokeStyle=INK;X.lineWidth=2.6;X.strokeText(k%2?'♫':'♪',x+(k-1)*13+Math.sin(t/300+k)*4,y-34-ph*26);X.fillText(k%2?'♫':'♪',x+(k-1)*13+Math.sin(t/300+k)*4,y-34-ph*26);X.globalAlpha=1}
 const el=on&&TE.event.duration?Math.max(0,TE.event.duration-TE.event.currentTime)|0:0;
 text('가수 이건희',x,y-40,'#fff',8.2);if(on)text(`공연 중 ${Math.floor(el/60)}:${String(el%60).padStart(2,'0')}`,x,y-50,'#ffe23d',7.6)}
function npcDraw(o){if(o.singer){singerDraw(o);return}const N=NPCS[o.i],x=o.x,y=o.y,r=npcReady(o.i);shadow(x,y+1,9);inked(x,y,()=>chibi(x,y+3,{k:.95,body:N.body,hat:N.hat,mask:N.mask,acc:N.acc,face:me.x>=x?1:-1,moving:false,swing:0,blade:0,tool:false}));const gf=giftReady();text(N.n.replace('돌하르방 ','')+(r?' !':'')+(gf?' · 선물':''),x,y-38,r||gf?'#ffe23d':'#fff',8.2)}

const save=()=>{if(!HAS_SAVE&&!$('splash').classList.contains('off'))return;try{S.seen=Date.now();localStorage.setItem('gyul2',JSON.stringify(S))}catch(e){}};
const bonus=()=>S.badge.reduce((a,c,i)=>a+c*(1+Math.floor(i/5)),0);
const eff=k=>S.st[k]+bonus(),soulMul=()=>1+S.soul*.1;
const gear=()=>null;
const CUT=[['녹슨 가위',1,0,0],['무쇠 가위',1.3,37000,0],['강철 가위',1.7,63000,0],['구리 가위',2.2,110000,0],['은빛 가위',2.9,180000,0],['금빛 가위',3.8,300000,0],['옥빛 가위',4.9,510000,0],['흑요석 가위',6.3,860000,0],['산호 가위',8.2,1500000,0],['진주 가위',10.6,2500000,0],['용린 가위',13.8,4200000,0],['별빛 가위',17.9,7000000,0],['설문대 가위',23.3,12000000,0],['비자 가위',30,20000000,0],['용암 가위',39,34000000,0],['현무암 가위',51,57000000,0],['청보리 가위',66,97000000,0],['구름 가위',86,160000000,0],['오백장군 가위',112,280000000,0],['백록 가위',146,470000000,0],['한라 신수 가위',190,790000000,0]].map(([n,m,c,s])=>({n,m,c,s}));
const opt=k=>{const g=gear();return g&&g.o==k?g.v:0};
const dexMul=()=>1+Object.values(S.dex).reduce((a,d)=>a+.01+Math.min(5,Math.floor(d.c/50))*.005,0);
const dmg=()=>(eff('pow')+2)*Math.pow(1.012,eff('pow'))*soulMul()*CUT[S.cut].m;
const swing=()=>Math.max(.1,.65/(1+(eff('spd')-1)*.025)/(1+opt('speed')/100));
const skillMul=()=>(1+(eff('skl')-1)*.045)*soulMul()*dexMul()*(1+opt('money')/100+S.pet.pig*.03)*(S.conDay===dayNo()?1.2:1)*(evId()==0?1.15:1);
const income=l=>l*l*10;
const stCost=k=>Math.round(40*Math.pow(1.27,Math.min(S.st[k]-1,22))*Math.pow(1.08,Math.max(0,S.st[k]-23))),STK=['pow','spd','skl'],evenCost=k=>S.even?STK.reduce((a,x)=>a+stCost(x),0):stCost(k),stBuy=k=>{const c=evenCost(k);if(S.money<c)return false;S.money-=c;for(const x of S.even?STK:[k])S.st[x]++;return true};
const total=()=>S.st.pow+S.st.spd+S.st.skl;
/* rebirth tiers: each run needs more, pays more (감귤정 ×1/1.6/2.2.., 귤씨 70/170/300..) and makes the next run harder (trees +15% HP, boss damage +6% per rebirth) */
const reT=()=>Math.min(S.re,3),reNeed=()=>[200,300,380,450,500,540][Math.min(S.re,5)],reSoul=()=>Math.floor(total()/40*(1+.5*reT())),reSeed=()=>[70,170,300,440][reT()],reHard=()=>1+S.re*.15;
const level=()=>total()+bonus()*3;
if(!S.cutm){S.cut=Math.max(S.cut,...(S.shears||[]).map(x=>x.g*2),0);S.shears=[];S.eq=-1;S.it={boot:0,glove:0,safe:0,ulv:0};S.cutm=1}
S.lift=Array.from({length:24},(_,i)=>(S.lift||[])[i]||(S.badge[i]?5:0));
if(S.tut==0&&(total()>3||S.re>0||S.badge.some(b=>b)))S.tut=3;
let AC;
const sfx={};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function daily(){const t=today();if(S.day==t)return null;const y=new Date(Date.now()-864e5);S.streak=S.day==`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`?S.streak+1:1;S.day=t;const n=5+Math.min(7,S.streak)*2;S.seed+=n;return`${S.streak}일째 접속! 귤씨 +${n}`}
const quest=()=>{};
const $=id=>document.getElementById(id),cv=$('cv'),X=cv.getContext('2d');
const MG=140;let W=240;let H=330;let VW=180,VH=220;
const me={x:120,y:260,tx:120,ty:260,target:null,cd:0,swing:0,face:1,walk:0};
let area=-1,floor=0,objs=[],got=0,boss=null,pops=[],bits=[],ult=0,drag=false,combo=0,comboT=0,quake=0,flash=0,chestT=20,wave=0;
const sam={x:100,y:280,cd:0,t:null};
/* horse / pig: trail the player instead of standing at a fixed offset */
const hurtK=()=>(1-S.pet.hare*.04)*(1+S.re*.06),FOL=['horse','pig','dog','hare','gull'],FOFF={horse:2,pig:7,dog:5,hare:11,gull:-2},FPL={horse:[-26,2],pig:[30,9],dog:[-44,7],hare:[46,13],gull:[14,-2]};
const PETPOS={horse:{x:100,y:280,f:1,m:false,R:25},pig:{x:100,y:290,f:1,m:false,R:34},dog:{x:100,y:290,f:1,m:false,R:44},hare:{x:100,y:290,f:1,m:false,R:52},gull:{x:100,y:290,f:1,m:false,R:30}};
function petsPlace(){for(const k of FOL){const p=PETPOS[k],o=FPL[k];p.x=me.x+o[0];p.y=me.y+o[1];p.m=false}}
function petsUpdate(dt){if(area<0)return;const on=FOL.filter(k=>S.pet[k]);for(const k of on){const p=PETPOS[k],dx=me.x-p.x,dy=me.y+FOFF[k]-p.y,d=Math.hypot(dx,dy)||1;
  if(d>p.R){const m=Math.min(d-p.R+2,Math.max(60,d*3.2)*dt);p.x+=dx/d*m;p.y+=dy/d*m;p.m=true;if(Math.abs(dx)>3)p.f=dx>0?1:-1}else p.m=false}
 for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const a=PETPOS[on[i]],b=PETPOS[on[j]],ax=b.x-a.x,ay=b.y-a.y,ad=Math.hypot(ax,ay);if(ad<16){const u=(16-ad)/2,nx=ad?ax/ad:1,ny=ad?ay/ad:0;a.x-=nx*u;a.y-=ny*u;b.x+=nx*u;b.y+=ny*u}}}
const fm=f=>area==TOWER?Math.pow(1.1,f):1+.3*Math.min(f,4),pm=f=>area==TOWER?Math.pow(1.07,f):fm(f);
function roll(){if(area==TOWER){const ds=Object.keys(S.dex).map(Number).filter(i=>V[i]);if(ds.length){const w=ds.map(i=>1/Math.sqrt(V[i].p||1));let r=Math.random()*w.reduce((a,b)=>a+b);for(let k=0;k<ds.length;k++){r-=w[k];if(r<=0)return ds[k]}return ds[0]}}const P=M[area].pool,m=(1+S.it.glove*.25)*(1+opt('rare')/100),pr=[.05,.1,.15,.2,.25][Math.min(floor,4)],ids=Math.random()<pr?[4,5]:[0,1,2,3],w=ids.map(i=>P[i][1]*(i?m:1));let r=Math.random()*w.reduce((a,b)=>a+b);for(let k=0;k<ids.length;k++){r-=w[k];if(r<=0)return P[ids[k]][0]}return P[ids[0]][0]}
let lastArea=-1;const VX=120,INK='#4a2f22',vis=()=>{const a=[];let nx=false;for(let i=0;i<N;i++){if(unlocked(i))a.push(i);else if(i<MAIN&&!nx){a.push(i);nx=true}}if(S.open>=5)a.push(TOWER);return a},gatePos=i=>{const q=vis().filter(a=>a!=TOWER);if(i==TOWER)return[VX,122+Math.ceil(q.length/2)*56+8];const k=Math.max(0,q.indexOf(i));return[k%2?156:84,122+Math.floor(k/2)*56]},villageH=()=>{const q=vis(),last=gatePos(q[q.length-1])[1];return Math.max((typeof VH=='number'&&VH||470)-44,last+(q.length>6?200:96))};
function crop(o){const v=roll();o.v=v;o.gold=Math.random()<(wx==3?.075:.025)*(evId()==1?2:1);o.max=o.hp=Math.ceil(Math.pow(V[v].p/100,1.5)*(area==0?4.6:6.4)*fm(floor)*reHard()*(wx==2?1.4:1)*(o.gold?4:1));o.dead=0;return o}
let tt;function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)}
const pop=(s,x,y,c)=>pops.push({s,x,y,c,a:.9});
function burst(x,y,n,f,c){for(let i=0;i<n;i++)bits.push({x,y,vx:Math.random()*130-65,vy:-40-Math.random()*80,a:.5+Math.random()*.4,f,c})}
function hitBase(o,d,quiet){if(o.type=='crop'){if(o.dead)return;o.hp-=d;o.shake=.15;burst(o.x,o.y-16,quiet?1:3,null,'#3f9a48');if(!quiet)sfx.chop();if(o.hp<=0)harvest(o)}
 else if(o.type=='chest'){openChest(o)}
 else if(o.type=='boss'&&boss){o.hp-=d;o.shake=.12;burst(o.x,o.y-6,2,null,'#ffe23d');pop(fmt(d),o.x+Math.random()*40-20,o.y-26,'#fff');if(!quiet)sfx.chop();if(o.hp<=0)win()}}
/* boss-gimmick targets (minions, orbs, shield, counter) -> true if the hit was consumed */
function hitGimmick(o,d,quiet){
 if(o.type=='orb'||o.type=='mob'){o.n-=1;if(o.type=='mob'){o.daze=.8;const dx=o.x-me.x,dy=o.y-me.y,d=Math.hypot(dx,dy)||1;o.x=clampX(o.x+dx/d*10);o.y=clampY(o.y+dy/d*10)}sfx.chop();sparks(o.x,o.y-8,7,o.type=='orb'?'#a8f0ff':'#ffd0a0',80);o.shake=.15;if(o.n<=0){const i=objs.indexOf(o);if(i>=0)objs.splice(i,1);if(me.target==o)me.target=null;ring(o.x,o.y,24,'#fff');sfx.boom();if(o.type=='orb'&&!shielded())pop('보호막 해제!',me.x,me.y-44,'#a8f0ff')}return true}
 if(o.type=='boss'&&boss&&boss.g){if(shielded()){if(!quiet){pop('막힘',o.x,o.y-30,'#a8f0ff');sfx.deny();me.target=null}return true}
  if(!quiet&&boss.g.ct>0&&boss.g.cw<=0){hurtMe(22);pop('반격!',o.x,o.y-34,'#ff8a70');me.target=null;me.tx=me.x;me.ty=me.y;ring(me.x,me.y,34,'#ff4a3a');return true}}
 return false}
function hitFx(o,d,quiet){if(o.type=='crop'&&!o.dead){addW({k:'slash',x:o.x+rnd(-6,6),y:o.y-24+rnd(-6,6),a:rnd(-2.6,-.6),life:.2});leaves(o.x,o.y-30,quiet?1:3)}else if(o.type=='boss'&&boss){addW({k:'slash',x:o.x+rnd(-14,14),y:o.y-10+rnd(-14,10),a:rnd(-2.6,-.6),life:.2});sparks(o.x+rnd(-12,12),o.y-8+rnd(-12,8),quiet?2:5,'#fff2a0',80)}}
function hit(o,d,quiet){if(hitGimmick(o,d,quiet))return;hitFx(o,d,quiet);hitBase(o,d,quiet)}
function openChest(o){objs.splice(objs.indexOf(o),1);if(me.target==o)me.target=null;const seed=3+Math.floor(Math.random()*6),m=Math.round(V[M[area].pool[0][0]].p*3*skillMul());S.seed+=seed;S.money+=m;quest('g');pop(`귤씨 +${seed}`,o.x,o.y-20,'#b8ff8a');pop(`+${fmt(m)}`,o.x,o.y-6,'#ffe23d');burst(o.x,o.y-8,14,null,'#ffd21d');sfx.gold();head();save()}
function win(){const a=area,A=AREA[a],pay=Math.round(A.reward*skillMul()*.3*1.15),seed=Math.round((8+Math.min(EQ(a),19)*1.5)*(evId()==5?1.5:1));boss=null;objs=[];me.target=null;S.money+=pay;S.seed+=seed;quest('b');
 let msg=`${A.boss} 격파! +${fmt(pay)}원 · 귤씨 +${seed}`;
 if(S.badge[a]<5){S.badge[a]++;msg+=` · ${A.badge}`}
 if(a<MAIN-1&&S.open==a+1){S.open++;msg+=` · ${M[a+1].n} 개방`}
 save();go(-1,0);quake=.5;flash=.4;sfx.gold();burst(120,130,40,M[a].pool[0][0]);toast(msg);render()}
let cam={x:0,y:0};

function stone(x,y){R('#2e2e33',x,y,13,9);R('#5a5a62',x+1,y+1,11,6);R('#7b7b84',x+3,y+2,3,2)}
const later_=[];
let last=performance.now(),gt=0;
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;update(dt);gt-=dt;if(gt<=0){gt=.25;guide()}render2();requestAnimationFrame(loop)}
setInterval(()=>{if(S.it.safe)S.money+=income(S.it.safe);head();refresh();save()},1000);
function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*VW/r.width+cam.x,(e.clientY-r.top)*VH/r.height+cam.y]}
function walk(x,y){me.target=null;me.tx=Math.max(12,Math.min(W-12,x));me.ty=Math.max(24,Math.min(H-12,y))}
cv.addEventListener('pointerdown',e=>{const [x,y]=pt(e); let best=null,bd=28;for(const o of objs){if(o.dead)continue;const d=Math.hypot(o.x-x,o.y-(o.type=='crop'?22:o.type=='boss'?12:o.type=='chest'?5:0)-y)-(o.type=='boss'?18:o.type=='gate'?6:o.type=='store'||o.type=='npc'?22:0);if(d<bd){bd=d;best=o}}
 if(best)me.target=best;else{drag=true;walk(x,y);cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(drag)walk(...pt(e))});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>drag=false));
$('home').onclick=()=>{if(area>=0)go(-1,0)};$('opt').onclick=()=>setModal();
$('ult').onclick=()=>{if(ult>0||area<0)return;ult=90*(1-S.pet.gull*.04);S.stat.ult++;const C=COS[S.wear],d=ult1();me.swing=.3;sfx.boom();quake=.4;if(C.wave)wave=.8;else flash=.2;
 if(C.stun&&boss)boss.stun=C.stun;
 for(const o of [...objs])if((o.type=='crop'||o.type=='boss')&&Math.abs(o.x-me.x)<VW*C.rx&&Math.abs(o.y-me.y)<VH*C.ry)hit(o,d,true)};
let tab='map',arm=false,dsub=0;
const row=(l,t,s,btn)=>`<div class="row">${l}<div class="t">${t}<small>${s}</small></div>${btn||''}</div>`;
const btn=(a,label,cost)=>`<button data-a="${a}"${cost!=null?` data-c="${cost}"`:''}${cost!=null&&S.money<cost?' disabled':''}>${label}</button>`;
function render(){document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab==tab));let h='';
 const buy=(a,i,l)=>l>=i.max?'<button disabled>최고</button>':btn(a+':'+i.k,fmt(itCost2(i,l))+'원',itCost2(i,l));
 const note=s=>`<p class="note">${s}</p>`,sb=(a,label,n)=>`<button data-a="${a}"${S.seed<n?' disabled':''}>${label}</button>`;
 if(tab=='map')h=note(`지역 ${M.slice(0,N).filter((m,i)=>unlocked(i)).length}/${N} 열림`)+'<div class="g2">'+M.slice(0,N).map((m,i)=>{const ok=unlocked(i),secret=!ok&&i>=MAIN;return row(secret?`<span class="dot" style="background:#8d8478"></span>`:ico(m.pool[0][0],ok),secret?'??? 숨은 밭':m.n,ok?`품종 ${found(i)}/6 · ${AREA[i].boss}`:secret?HID[i-MAIN].t:'이전 보스 격파시',`<span class="bt"><button data-a="go:${i}"${ok?'':' disabled'}>${ok?'1층':'잠김'}</button>${ok&&S.lift[i]>=FLOORS?`<button data-a="boss:${i}">보스</button>`:''}</span>`)}).join('')+(S.open>=5?row(ico(M[TOWER].pool[0][0],true),'무한 오름',`최고 ${S.best}층`,'<span class="bt"><button data-a="go:16">입장</button></span>'):'')+'</div>';
 if(tab=='up'){h=cutRow()+(S.even?'<div class="evenlink">':'')+ST.map(s=>row('',`${s.n} Lv.${S.st[s.k]}${bonus()?` (+${bonus()})`:''}`,s.d(),btn('s:'+s.k,fmt(evenCost(s.k))+'원',evenCost(s.k)))).join('')+(S.even?'</div>':'')+note(`징표: ${AREA.map((a,i)=>S.badge[i]?`${a.badge} ${S.badge[i]}/5`:'').filter(Boolean).join(', ')||'아직 없음'}`)}
 if(tab=='inv')h=invHtml();
 if(tab=='gear'){const can=[0,1,2,3].find(g=>S.shears.filter(x=>x.g==g).length>=3);
  h=''+'<div class="g2">'+COS.map((c,i)=>row(cosIco(i),c.n,`${c.ult} · ${c.d}`,S.wear==i?'<button disabled>입는 중</button>':!S.cos[i]&&c.re&&S.re<c.re?`<button disabled>환생 ${c.re}회 필요</button>`:S.cos[i]?`<button data-a="wear:${i}">입기</button>`:sb('cos:'+i,c.cost?c.cost+'귤씨':'받기',c.cost))).join('')+'</div>'}
 if(tab=='pet')h='<div class="g2">'+PET.slice().sort((a,b)=>a.o-b.o).map(i=>{const lock=S.open<i.o&&!S.pet[i.k];return row(icoSG('pet_'+i.k,PETICO[i.k]),`${i.n}${S.pet[i.k]?' Lv.'+S.pet[i.k]:''}`,lock?`${i.o}지역 개방시`:i.d(Math.max(1,S.pet[i.k])),lock?'<button disabled>잠김</button>':buy('p',i,S.pet[i.k]))}).join('')+'</div>';
 if(tab=='proc'){const now=Date.now(),slots=SLOTS(),full=S.jars.length>=slots,sp=S.fac.spd,n=Math.min(S.mat,CAP()),fin=S.jars.filter(j=>now>=j.end).length;
  const cells=Array.from({length:slots},(_,i)=>{const j=S.jars[i];if(!j)return '<div class="slot"><small>빈 칸</small></div>';
   if(now>=j.end)return `<button class="slot fin" data-a="take:${j.id}"><b>${j.n}</b><small>받기 · ${fmt(j.pay)}원</small></button>`;
   const tot=Math.max(1,j.end-(j.st||j.end-60000)),k=Math.min(1,Math.max(0,1-(j.end-now)/tot));return `<div class="slot run"><b>${j.n}</b><small>${fmtSec(Math.ceil((j.end-now)/1000))}</small><div class="pg"><i style="width:${(k*100).toFixed(1)}%"></i></div></div>`}).join('');
  h=`<div class="slots">${cells}</div><div class="mline"><span>재료 <b>${fmt(S.mat)}</b> · 1회 최대 ${fmt(CAP())}</span>${fin>1?'<button data-a="takeall">모두 받기</button>':''}</div>`
  +REC.map((r,i)=>{const lock=S.open<r.o;return row('',r.n,lock?`${r.o}지역 개방시`:`${fmtSec(procTime(r.s))} · ${fmt(n*matUnit()*r.m)}원`,`<button data-a="jar:${i}"${lock||full||n<1?' disabled':''}>${lock?'잠김':'만들기'}</button>`)}).join('')
  +row('',`가공 속도 Lv.${sp}`,`시간 −${sp*6}%`+(sp<SPD_MAX?` → −${(sp+1)*6}%`:''),sp<SPD_MAX?btn('fac:spd',fmt(spdCost(sp))+'원',spdCost(sp)):'<button disabled>최대</button>')}
 if(tab=='ach')h=NPCS.map((N,i)=>npcOpen(i)?`<h3>${N.n}</h3>`+note(`“${npcSay(i)}”`)+'<div class="g2">'+N.ch.map((ch,c)=>{const tr=achTier(i,c),v=statVal(ch.k);return tr>=3?row('',`${ch.n} 완료`,`${fmt(ch.t[2])} 달성`,'<button disabled>완료</button>'):row('',`${ch.n} ${tr+1}/3`,`${fmt(Math.min(v,ch.t[tr]))}/${fmt(ch.t[tr])} · 귤씨 ${ch.r[tr]}`,`<button data-a="ach:${i}-${c}"${v>=ch.t[tr]?'':' disabled'}>받기</button>`)}).join('')+'</div>':'').join('')+(NPCS.some((_,i)=>!npcOpen(i))?note(`${4*(NPCS.findIndex((_,i)=>!npcOpen(i))+1)}지역 개방시 이웃 등장`):'')
 if(tab=='dex')h=note(`발견 ${Object.keys(S.dex).length}/${V.length} · 판매 +${Math.round((dexMul()-1)*100)}% · ★ 50개 수확마다 1개`)+M.slice(0,N).map((m,k)=>{const secret=k>=MAIN&&!unlocked(k);return `<h3>${secret?'??? 숨은 밭':m.n} ${found(k)}/6</h3><div class="grid">`+m.pool.map(([i])=>{const v=V[i],d=S.dex[i];return `<div>${ico(i,!!d)}<span>${d?v.n:'???'}<small>${d?`${d.c}개 ${'★'.repeat(Math.min(5,Math.floor(d.c/50)))}<br>${d.b}Brix`:'미발견'}</small></span></div>`}).join('')+'</div>'}).join('');
 if(tab=='dex')h=`<div class="dseg"><button data-a="dsub:0"${dsub?'':' class="on"'}>귤</button><button data-a="dsub:1"${dsub?' class="on"':''}>보스</button></div>`+(dsub?bossHtml():h);
 if(tab=='help')h=helpHtml();
 if(tab=='re'){const need=reNeed(),ok=total()>=need;h=row('',`환생 ${S.re+1}회`,`능력치 합 ${total()}/${need}<br>감귤정 +${reSoul()} · 귤씨 +${reSeed()}<br>다음 회차 나무 +${(S.re+1)*15}% · 보스 +${(S.re+1)*6}%`,`<button data-a="re" ${ok?'':'disabled'}>${arm?'한 번 더':ok?'환생':'부족'}</button>`)+note(`감귤정 ${S.soul}개 (개당 +10%)`)+`<p style="margin-top:8px"><button id="wipe" data-a="wipe" style="background:none;border:0;text-decoration:underline;font-size:11px">${wipeArm?'정말 모두 지우기':'저장 기록 지우기'}</button></p>`}
 const y=$('panel').scrollTop;$('panel').innerHTML=h;$('panel').scrollTop=y}
const itCost2=(i,l)=>Math.round(i.base*Math.pow(i.g,l)/10)*10;
let wipeArm=false;
function pull(min){const r=Math.random()*100,g=min!=null?min:r<.5?4:r<3?3:r<13?2:r<40?1:0,o=Object.keys(OPT)[Math.random()*3|0];return{g,o,v:Math.round((5+Math.random()*10)*(g+1))}}
function bestEq(){let b=-1,sc=-1;S.shears.forEach((x,i)=>{const k=x.g*1000+x.v;if(k>sc){sc=k;b=i}});return b}
function refresh(){$('panel').querySelectorAll('[data-c]').forEach(b=>b.disabled=S.money<+b.dataset.c);if(tab=='job'||tab=='proc'||(tab=='re'&&!arm&&!wipeArm)){const k=$('panel').innerHTML;if(!held)render()}}
let held=false;$('panel').addEventListener('pointerdown',()=>held=true);['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>setTimeout(()=>held=false,50)));
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.tab;arm=wipeArm=false;$('panel').scrollTop=0;render()}};
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const [t,k]=b.dataset.a.split(':');
 if(t=='s'){if(!stBuy(k))return;if(S.tut==1)S.tut=2;sfx.buy()}
 if(t=='i'||t=='p'){const i=(t=='i'?SHOP:PET).find(i=>i.k==k),box=t=='i'?S.it:S.pet,c=itCost2(i,box[k]);if(S.money<c||box[k]>=i.max||(t=='p'&&S.open<i.o&&!box[k]))return;S.money-=c;box[k]++;sfx.buy()}
 if(t=='pull'){if(S.seed<10)return;if(S.shears.length>=40){toast('가위 가득 · 합성 필요');return}S.seed-=10;const x=pull();S.shears.push(x);S.eq=bestEq();toast(`${GR[x.g].n} 가위! ${OPT[x.o]} +${x.v}%`);if(x.g>=2){flash=.3;sfx.gold()}else sfx.buy()}
 if(t=='mix'){const g=[0,1,2,3].find(g=>S.shears.filter(x=>x.g==g).length>=3);if(g==null)return;const use=S.shears.filter(x=>x.g==g).sort((a,b)=>a.v-b.v).slice(0,3);S.shears=S.shears.filter(x=>!use.includes(x));const x=pull(g+1);S.shears.push(x);S.eq=bestEq();toast(`합성 성공! ${GR[x.g].n} 가위`);sfx.gold()}
 if(t=='cut'){const n=CUT[S.cut+1];if(!n||S.open<S.cut+1||S.money<n.c)return;S.money-=n.c;S.seed-=n.s;S.cut++;if(S.tut==1)S.tut=2;toast(`${n.n} 장착! 배율 ×${n.m}`);flash=.2;sfx.gold()}
 if(t=='dsub'){dsub=+k}
 if(t=='boss'){if(S.lift[+k]>=FLOORS)go(+k,FLOORS)}
 if(t=='go'){if(unlocked(+k))go(+k,0)}
 if(t=='eq')S.eq=+k;
 if(t=='cos'){const c=COS[k];if(S.seed<c.cost||c.re&&S.re<c.re)return;S.seed-=c.cost;S.cos[k]=1;S.wear=+k;sfx.buy()}
 if(t=='wear')S.wear=+k;

 if(t=='fac'){if(true){const c=spdCost(S.fac.spd);if(S.fac.spd>=SPD_MAX||S.money<c)return;S.money-=c;S.fac.spd++}sfx.buy()}
 if(t=='ach'){const [i,c]=k.split('-').map(Number),ch=NPCS[i].ch[c],tr=achTier(i,c);if(tr>=3||statVal(ch.k)<ch.t[tr])return;S.seed+=ch.r[tr];S.ach[i+'_'+c]=tr+1;toast(`${ch.n} 달성! 귤씨 +${ch.r[tr]}`);sfx.gold()}
 if(t=='jar'){const r=REC[+k],n=Math.min(S.mat,CAP());if(!r||S.open<r.o||n<1||S.jars.length>=SLOTS())return;S.jars.push({id:Date.now()+Math.random(),st:Date.now(),n:`${r.n} · ${fmt(n)}`,pay:Math.round(n*matUnit()*r.m),end:Date.now()+procTime(r.s)*1000});S.mat-=n;sfx.buy()}
 if(t=='take'||t=='takeall'){const now=Date.now(),ok=S.jars.filter(j=>now>=j.end&&(t=='takeall'||String(j.id)==k));if(!ok.length)return;const sum=ok.reduce((a,j)=>a+j.pay,0);S.money+=sum;S.stat.proc+=ok.length;S.jars=S.jars.filter(j=>!ok.includes(j));toast(ok.length>1?`${ok.length}개 판매! +${fmt(sum)}원`:`${ok[0].n} 판매! +${fmt(sum)}원`);sfx.coin()}
 if(t=='tower'){go(TOWER,0)}
 if(t=='re'){if(total()<reNeed())return;const gained=reSoul();if(!arm){arm=true;render();return}arm=false;const keep={dex:S.dex,badge:S.badge,bk:S.bk,seed:S.seed+reSeed(),shears:S.shears,eq:S.eq,cos:S.cos,wear:S.wear,day:S.day,streak:S.streak,q:S.q,best:S.best,mute:S.mute,vol:S.vol,noshake:S.noshake,even:S.even,nobgm:S.nobgm,t0:S.t0,conDay:S.conDay,cutm:1,tut:3,tabs:S.tabs,news:S.news,ach:S.ach,conAt:S.conAt,stat:S.stat,fac:S.fac,soul:S.soul+reSoul(),re:S.re+1};S=Object.assign(fresh(),keep);ult=0;go(-1,0);toast(`환생 ${S.re}회 완료 · 감귤정 +${gained}`);sfx.win()}
 if(t=='wipe'){if(!wipeArm){wipeArm=true;render();return}wipeArm=false;S=fresh();tab='map';daily();go(-1,0)}
 save();head();render();guide()});
/* ===== graphics v3: smooth soft-shaded vector art ===== */
const SC=3,CACHE=new Map(),BG={};
/* one outline for everything: OLPX screen pixels, colour INK. OLU = that thickness in world units (follows the canvas scale) */
const OLPX=1.2,ICOK=Math.min(30/40,33/46)/3,BOSSK=.768;let OLU=.74;/* ICOK: css px per icon source px (icon 40×46 units at 3px/unit shown in a 30×33 box); BOSSK: boss sheet is drawn at 76.8% */
const rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const hex=c=>{if(c.length==4)c='#'+[...c.slice(1)].map(x=>x+x).join('');return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))};
const mix=(a,b,k)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const lite=(c,k)=>mix(c,'#fff8e0',k),dim=(c,k)=>mix(c,'#33224e',k);
function sheet(key,w,h,fn,q=SC){let c=CACHE.get(key);if(c)return c;c=document.createElement('canvas');c.width=w*q;c.height=h*q;c.wu=w;c.hu=h;const g=c.getContext('2d');g.scale(q,q);g.lineCap=g.lineJoin='round';fn(g);if(/^(boss|chest|house|har|t\d|stump|rk|pine|gate|st\d|bu|f\d)/.test(key))ink(c,q*OLU/(/^boss/.test(key)?BOSSK:1));CACHE.set(key,c);return c}
function ink(c,d){const s=document.createElement('canvas');s.width=c.width;s.height=c.height;const a=s.getContext('2d');a.drawImage(c,0,0);a.globalCompositeOperation='source-in';a.fillStyle='#4a2f22';a.fillRect(0,0,s.width,s.height);const g=c.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='destination-over';for(let i=0;i<8;i++)g.drawImage(s,Math.cos(i*.785)*d,Math.sin(i*.785)*d);g.restore()}
const el=(g,x,y,rx,ry,c,rot=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,7);g.fill()};
function orb(g,x,y,rx,ry,c,k=1){const r=Math.max(rx,ry),f=g.createRadialGradient(x-rx*.4,y-ry*.45,r*.08,x,y,r*1.15);f.addColorStop(0,lite(c,.42*k));f.addColorStop(.52,c);f.addColorStop(1,dim(c,.32*k));el(g,x,y,rx,ry,f)}
const rr=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
const poly=(g,c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const ln=(g,c,w,p)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);if(p.length==4)g.lineTo(p[2],p[3]);else g.quadraticCurveTo(p[2],p[3],p[4],p[5]);g.stroke()};
const vg=(g,y0,y1,a,b)=>{const f=g.createLinearGradient(0,y0,0,y1);f.addColorStop(0,a);f.addColorStop(1,b);return f};
function blit(c,x,y,flip,k=1){const w=c.wu*k,h=c.hu*k;X.save();X.translate(x,y);if(flip)X.scale(-1,1);X.drawImage(c,-w/2,-h,w,h);X.restore()}
const R=(c,x,y,w,h)=>{X.fillStyle=c;X.fillRect(x,y,w,h)};
function disc(c,x,y,r){el(X,x,y,r,r,c)}
const shadow=(x,y,rx,ry=rx*.34)=>el(X,x,y,rx,ry,'rgba(40,36,50,.16)');
function star5(x,y,r){X.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*.6283,l=i%2?r*.45:r;X[i?'lineTo':'moveTo'](x+Math.cos(a)*l,y+Math.sin(a)*l)}X.closePath();X.lineJoin='round';X.lineWidth=OLU*1.6;X.strokeStyle=INK;X.stroke();X.fillStyle='#ffc21d';X.fill()}
function spark(x,y,s,c='#fff'){if(s<=0)return;X.fillStyle=c;X.beginPath();X.moveTo(x,y-s*1.5);X.quadraticCurveTo(x,y,x+s*1.5,y);X.quadraticCurveTo(x,y,x,y+s*1.5);X.quadraticCurveTo(x,y,x-s*1.5,y);X.quadraticCurveTo(x,y,x,y-s*1.5);X.fill()}

/* fruit */
/* ===== 144 hand-assigned fruit looks: shape skin top color color2 ===== */
const FL=`
r dots leaf #ff9220
f dots leaf #ffb81c #ffd95a
k dots stem #ff5a2a
o gloss 2leaf #ff6a1a
k bumps leaf #ffa01e
s star crown #ffd21c #fff6b0
r half leaf #4fbf3a #a6e04a
f none sprout #ff7a14 #fff0d8
e str leaf #ff8c28 #ffc46a
o dots 2leaf #ff8420 #e0421a
f wrinkle leaf #ff8a1c
g dots 2leaf #ffd23a
g wrinkle big #ffe46a #c8d848
y none leaf #ffae24
g spots stem #d8d832 #7ea028
o frost snow #8fd0f6 #ffffff
r face horns #5ed43a #2a8a2a
q net leaf #d9a45c #a8703a
r pearl bubble #ffc4e4 #c8e8ff
r gloss house #ff9c30 #fff2c0
r half sprout #b8dc30 #ffc428
l bumps leaf #ffe42a
t gloss leaf #ffbe1e
p bumps big #ffc830 #f09a18
r moss moss #e8603a #5c9a34
f grad flower #ff3a24 #ff9a40
s none leaf #f4c81c
o str grass #b4d83c #fff2a8
e grad cloud #ff7a2a #8a4ac8
y str leaf #ffa828 #ffd870
g dots flower #fff04a
d spk drop #a8d84a #ffffff
f grad sun #ff8a28 #e0487a
r wave moon #3a5ab8 #ffe27a
l str 2leaf #d8e840 #ffffff
r pearl gem #2ccf8a #b8ffe0
n rays leaf #ffb48a #fff0dc
r band bird #f2d048 #58b8d0
s spk sprout #f6dc9a #c89a54
h dots leaf #ff4a3a
p spots stem #e8a028 #7a5a24
r print flower #ffe81c #ffffff
c crack horns #9ccc3a #5a7a28
r grad none #5ce0d8 #fff6c0
g bumps 2leaf #ffb020 #ff7a10
d wave drop #7ad8f0 #eaffff
r rainbow leaf #ff5a4a
e glow antenna #5a6a3a #f8ff6a
t star flower #ff7ac8 #ffe0f4
k str 2leaf #ffc81c #e88a10
r frost leaf #d4ec58 #ffffff
f wave cloud #ff8a6a #e8f4ff
y band flag #c8884a #f6dca8
k pearl gem #5ad8b0 #e0fff0
p scale horns #8a3ae8 #50e0c8
t dots 2leaf #c4f038
r rays sun #ff5a1a #ffd840
y crack smoke #c87a3a #ff5a20
f band wave #d8e050 #70c8e0
s galaxy star #3c3478 #ffe86a
r rays sun #ff3a9a #ffe040
c spk gem #ff8a60 #fff0e0
y gloss gem #2a5ae0 #7ab8ff
o band palm #b8e030 #8a6a30
r stripes umbrella #ff5040 #fff4e0
d half fin #5aa8e8 #e8f6ff
c rainbow flower #ff4a70
r str tree #b8642a #6a8a3a
r mist cloud #b8c8a0 #ffffff
f print leaf #e0d048 #7a5a28
e glow fairy #8ae860 #f4ffb0
g frost tree #e8c830 #3a7a5a
i frost snow #a8e0ff #ffffff
s galaxy star #243080 #ffffff
r face bun #ffa860 #ffffff
l spots fern #a8c820 #3a8a3a
t wave vine #8ad830 #4a9a30
c spots smoke #8a8a90 #ff8a30
e spots mushroom #ff5a30 #fff4e0
y moss fern #2ab870 #8ae04a
r crack cloud #2a2a34 #e83a30
n spots flower #ff8ab0 #fff4f8
i stripes sun #fff4e8 #e84038
h scale drop #7aa868 #d8f0b0
q face horns #3ac0e8 #ffe0c0
o wave vine #4a7a30 #a8c850
s dots none #ff6a50 #ffd0b0
d glow tentacle #c890f8 #f8e0ff
r swirl glow #ff8a20 #8af8ff
y scale crown #2838d8 #ffd830
p band flag #e89a30 #4a6ab0
i glow star #ffe860 #ff9a20
f wave bird #ff6040 #4a90d8
c swirl smoke #5a6a8a #ffe040
k frost star #b0e8f8 #4a6ac0
s galaxy crown #a028e0 #ffe040
r dots grass #f0a030
f str leaf #e8c040 #fff0a0
o spots flower #f0602a #ffd080
k band grass #d8a040 #8a6a30
y wave sprout #b8d848 #f0f8a0
s rays sun #ff8a50 #ffe8a0
r moss leaf #9ad050 #3a7a3a
e dots 2leaf #7ab048
g str tree #5ab868 #2a6a3a
p spots mushroom #e8a838 #fff0d0
l glow fairy #c8f060 #fffff0
s galaxy tree #58e0a0 #d0ffe8
f dots flower #f8b830 #fff0b0
r wave flower #f8e030 #70b830
k band house #f0d060 #e04830
o rays sun #f07a38 #ffe090
i stripes flag #f04838 #fff4e0
y glow sun #ff5a28 #ffd050
t crack stem #d09040 #6a4a28
c crack smoke #e8582a #ffb040
d frost bubble #90d8f0 #e8fbff
n spots antenna #7a5a98 #d8c0f0
p frost moon #e8d8b0 #ffffff
s glow gem #ff4a20 #ffe060
r str grass #e8c860 #8a6a30
f wave sprout #a8d860 #e8f8a0
o stripes leaf #c0e078 #70a838
k print palm #d8b858 #6a8a38
h wave drop #78c8a8 #e0fff0
c rays crown #ffd838 #fff6b0
g crack none #c07840 #7a4a28
y net leaf #e89850 #b86830
d wave fin #68b8d8 #e8f8ff
q crack horns #6a6a78 #c8c8d8
t scale bubble #58a0c0 #d8f4ff
e spk gem #e8683a #ffd8a0
o half flower #d8b058 #fff0c0
f dots flower #f06898 #ffe0ec
k pearl horns #c89050 #f0d8b0
l mist cloud #e8f0f8 #ffffff
i wrinkle tree #a89880 #6a5a48
s swirl crown #f8c850 #fff0b0
r frost snow #e8a050 #ffffff
h glow drop #58b8e8 #d8f4ff
n pearl moon #f8f0d8 #ffffff
d frost snow #b8e8ff #ffffff
y galaxy star #3a6ad8 #bfe0ff
s galaxy crown #fff0a0 #ffffff`.trim().split('\n').map(s=>s.split(' '));
function fpath(g,k,x,y,r){g.beginPath();const E=(cx,cy,rx,ry)=>{g.moveTo(cx+rx,cy);g.ellipse(cx,cy,rx,ry,0,0,7)},M_=(a,b)=>g.moveTo(x+a*r,y+b*r),C=(a,b,c,d,e,f)=>g.bezierCurveTo(x+a*r,y+b*r,c*r+x,d*r+y,e*r+x,f*r+y),L=(a,b)=>g.lineTo(x+a*r,y+b*r);
 const radial=(n,fn)=>{for(let i=0;i<=n;i++){const a=i/n*6.2832-1.5708,k=fn(i,a);i?L(Math.cos(a)*k,Math.sin(a)*k):M_(Math.cos(a)*k,Math.sin(a)*k)}};
 if(k=='f')E(x,y+r*.12,r*1.17,r*.8);
 else if(k=='o')E(x,y,r*.84,r*1.07);
 else if(k=='e'){M_(0,-1);C(.62,-1,1.06,-.2,1.04,.3);C(1,1.15,-1,1.15,-1.04,.3);C(-1.06,-.2,-.62,-1,0,-1)}
 else if(k=='k'){M_(-.34,-1.2);C(0,-1.38,.34,-1.2,.4,-.78);C(1.35,-.55,1.25,1,0,.98);C(-1.25,1,-1.35,-.55,-.4,-.78);C(-.42,-1,-.4,-1.1,-.34,-1.2)}
 else if(k=='p'){M_(0,-1.2);C(.65,-1.2,.42,-.5,.8,-.25);C(1.45,.3,1,1.08,0,1.06);C(-1,1.08,-1.45,.3,-.8,-.25);C(-.42,-.5,-.65,-1.2,0,-1.2)}
 else if(k=='l'){M_(0,-1.22);C(.2,-.98,1,-.8,1,.02);C(1,.75,.4,.95,0,1.16);C(-.4,.95,-1,.75,-1,.02);C(-1,-.8,-.2,-.98,0,-1.22)}
 else if(k=='h'){M_(0,-.62);C(.5,-1.3,1.35,-.7,1.12,.08);C(.95,.65,.35,.82,0,1.15);C(-.35,.82,-.95,.65,-1.12,.08);C(-1.35,-.7,-.5,-1.3,0,-.62)}
 else if(k=='d'){M_(0,-1.35);C(.2,-.75,1.02,-.25,1,.28);C(.96,1.22,-.96,1.22,-1,.28);C(-1.02,-.25,-.2,-.75,0,-1.35)}
 else if(k=='i'){M_(-.72,-.78);C(-.3,-1.12,.3,-1.12,.72,-.78);C(1,-.2,.4,.4,.06,1.3);L(-.06,1.3);C(-.4,.4,-1,-.2,-.72,-.78)}
 else if(k=='s')radial(10,i=>i%2?.76:1.27);
 else if(k=='g')radial(36,(i)=>1.04+Math.sin(i*2.1)*.08+Math.sin(i*.9)*.05);
 else if(k=='c'){M_(0,-.96);C(.85,-.98,1.04,-.8,1.03,0);C(1.04,.82,.85,.99,0,.97);C(-.85,.99,-1.04,.82,-1.03,0);C(-1.04,-.8,-.85,-.98,0,-.96)}
 else if(k=='y'){for(const [a,rx] of [[-.62,.54],[.62,.54],[-.3,.62],[.3,.62],[0,.6]])E(x+a*r,y+Math.abs(a)*r*.08,rx*r,(.98-Math.abs(a)*.18)*r)}
 else if(k=='q'){E(x,y-r*.52,r*.7,r*.66);E(x,y+r*.46,r*.86,r*.74)}
 else if(k=='n'){M_(0,1.05);L(-1.15,-.1);for(let i=0;i<5;i++){const a=-1.15+i*.46,b=a+.46,m=(a+b)/2,yy=v=>-.1-(1-v*v/1.33)*.62;g.quadraticCurveTo(x+m*1.06*r,y+(yy(m)-.42)*r,x+b*r,y+yy(b)*r)}L(0,1.05)}
 else if(k=='t'){for(const [a,b] of [[-.62,.3],[.62,.3],[0,-.42]])E(x+a*r,y+b*r,r*.6,r*.68)}
 else E(x,y,r,r*.93);}
function skin(g,s,x,y,r,c,c2){const R_=rng(Math.round(r*10)+s.length*97+s.charCodeAt(0)*13+7),P=(a,b)=>[x+a*r,y+b*r],dot=(a,b,rx,ry,col,rot=0)=>el(g,x+a*r,y+b*r,rx*r,ry*r,col,rot),line=(col,w,a,b,cx,cy,d,e)=>ln(g,col,w*r,[...P(a,b),...P(cx,cy),...P(d,e)]),rnd=()=>R_()*2-1;
 if(s=='dots')for(let i=0;i<16;i++)dot(rnd()*.85,rnd()*.85,.055,.055,dim(c,.28));
 if(s=='bumps')for(let i=0;i<13;i++){const a=rnd()*.85,b=rnd()*.85;dot(a,b+.05,.14,.12,dim(c,.2));dot(a-.03,b-.02,.1,.09,lite(c,.25))}
 if(s=='spk')for(let i=0;i<26;i++)dot(rnd(),rnd(),.07,.07,i%3?c2:dim(c,.4));
 if(s=='spots')for(const [a,b,k] of [[-.45,-.2,.27],[.5,.05,.22],[0,.55,.2],[.2,-.55,.17],[-.6,.5,.14]])dot(a,b,k,k*.85,c2);
 if(s=='str')for(const a of [-.62,0,.62])line(c2,.19,a*.5,-1.1,a*1.7,0,a*.5,1.1);
 if(s=='stripes')for(let a=-3;a<=3;a+=2)poly(g,c2,[P(0,-1.5),P(a*.32-.17,1.4),P(a*.32+.17,1.4)]);
 if(s=='band'){for(const b of [-.18,.42])line(c2,.25,-1.3,b-.14,0,b+.28,1.3,b-.14)}
 if(s=='half'){g.fillStyle=c2;g.beginPath();g.moveTo(...P(-1.4,.15));g.bezierCurveTo(...P(-.4,-.4),...P(.4,.6),...P(1.4,-.15));g.lineTo(...P(1.4,1.5));g.lineTo(...P(-1.4,1.5));g.fill()}
 if(s=='grad'){g.fillStyle=vg(g,y-r*.3,y+r,c2+'00',c2);g.fillRect(x-r*1.5,y-r*1.5,r*3,r*3)}
 if(s=='wave')for(const b of [-.42,.12,.66])ln(g,c2,.13*r,[...P(-1.3,b),...P(-.65,b-.4),...P(0,b)]),ln(g,c2,.13*r,[...P(0,b),...P(.65,b+.4),...P(1.3,b)]);
 if(s=='swirl'){g.strokeStyle=c2;g.lineWidth=r*.17;g.beginPath();for(let i=0;i<40;i++){const a=i*.33,k=.05+i*.027;g.lineTo(x+Math.cos(a)*k*r,y+Math.sin(a)*k*r)}g.stroke()}
 if(s=='rainbow')['#ff4a5a','#ff9a2a','#ffe23a','#52cc5a','#3aa8f0','#8a62e8'].forEach((col,i)=>{g.fillStyle=col;g.fillRect(x-r*1.5,y+(-1.1+i*.37)*r,r*3,r*.4)});
 if(s=='rays'){for(let i=0;i<8;i++){const a=i*.785;poly(g,c2,[P(0,.15),P(Math.cos(a-.14)*1.6,.15+Math.sin(a-.14)*1.6),P(Math.cos(a+.14)*1.6,.15+Math.sin(a+.14)*1.6)])}dot(0,.15,.36,.36,c2)}
 if(s=='net'){for(let k=-2;k<=2;k++){line(c2,.08,k*.5-.7,-1.2,k*.5,0,k*.5+.7,1.2);line(c2,.08,k*.5+.7,-1.2,k*.5,0,k*.5-.7,1.2)}}
 if(s=='scale')for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){g.strokeStyle=c2;g.lineWidth=r*.09;g.beginPath();g.arc(x+(i*.5+(j%2)*.25)*r,y+(-.62+j*.42)*r,r*.25,.15,3);g.stroke()}
 if(s=='crack'){const w=[[-.9,-.5],[-.3,-.1],[-.5,.35],[.05,.45],[0,1]];for(const p of [w,[[-.3,-.1],[.3,-.35],[.45,-.9]],[[.05,.45],[.55,.25],[1,.45]]]){g.strokeStyle=c2;g.lineWidth=r*.14;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...P(...q)):g.moveTo(...P(...q)));g.stroke()}}
 if(s=='wrinkle')for(const [a,b] of [[-.5,-.35],[.3,-.45],[-.1,.05],[.55,.2],[-.55,.4],[.1,.6]])line(dim(c2||c,.2),.09,a-.25,b,a,b+.22,a+.25,b-.05);
 if(s=='print')for(const [a,b] of [[-.45,-.15],[.45,.25],[-.1,.55]]){for(let i=0;i<5;i++)dot(a+Math.cos(i*1.257)*.19,b+Math.sin(i*1.257)*.19,.14,.14,c2);dot(a,b,.1,.1,'#ff8a20')}
 if(s=='star'||s=='galaxy'){if(s=='galaxy'){dot(-.2,.2,.9,.34,'rgba(190,120,255,.55)',-.5);for(let i=0;i<14;i++)dot(rnd()*.9,rnd()*.9,.05,.05,'#fff')}
  for(const [a,b,k] of [[-.12,.12,.34],[.5,-.3,.18],[.35,.55,.15]]){const p=[];for(let i=0;i<10;i++){const q=i*.628-1.571,l=i%2?k*.45:k;p.push(P(a+Math.cos(q)*l,b+Math.sin(q)*l))}poly(g,c2||'#fff6c0',p)}}
 if(s=='frost'){g.fillStyle=c2;g.beginPath();g.moveTo(...P(-1.4,-1.5));g.lineTo(...P(1.4,-1.5));g.lineTo(...P(1.4,-.2));for(let i=4;i>=-4;i--)g.quadraticCurveTo(...P(i*.33+.17,i%2?.2:-.5),...P(i*.33,-.22));g.fill();for(let i=0;i<7;i++)dot(rnd()*.8,.1+R_()*.8,.06,.06,'#fff')}
 if(s=='moss'){for(let i=0;i<22;i++)dot(rnd(),-.95+R_()*.7+Math.abs(rnd())*.15,.2,.16,i%2?c2:lite(c2,.25))}
 if(s=='mist')for(const b of [-.2,.35])dot(.15*(b>0?1:-1),b,1.1,.2,'rgba(255,255,255,.65)');
 if(s=='pearl'){dot(.35,.35,.7,.4,c2+'b0',-.7);dot(-.45,.5,.35,.2,'rgba(255,255,255,.55)',.6)}
 if(s=='gloss'){dot(.45,.35,.18,.42,'rgba(255,255,255,.38)',.75);dot(0,.65,.7,.28,c2?c2+'99':'rgba(255,230,150,.4)')}
 if(s=='glow'){const f=g.createRadialGradient(x,y+r*.25,0,x,y+r*.25,r*.95);f.addColorStop(0,c2);f.addColorStop(1,c2+'00');g.fillStyle=f;g.fillRect(x-r*1.5,y-r*1.5,r*3,r*3)}
 if(s=='face'||s=='moonface'){if(s=='moonface')dot(.42,-.28,.55,.55,c2),dot(.65,-.42,.5,.5,c);
  for(const a of [-.34,.34]){dot(a,.1,.13,.17,'#33202c');dot(a+.04,.05,.05,.05,'#fff')}dot(-.62,.35,.17,.1,'rgba(255,90,110,.55)');dot(.62,.35,.17,.1,'rgba(255,90,110,.55)');line('#33202c',.09,-.18,.38,0,.56,.18,.38)}}
function topper(g,t,x,y,r,c,c2){const P=(a,b)=>[x+a*r,y+b*r],dot=(a,b,rx,ry,col,rot=0)=>el(g,x+a*r,y+b*r,rx*r,ry*r,col,rot),line=(col,w,...p)=>{const q=[];for(let i=0;i<p.length;i+=2)q.push(...P(p[i],p[i+1]));ln(g,col,w*r,q)},tri=(col,...p)=>{const q=[];for(let i=0;i<p.length;i+=2)q.push(P(p[i],p[i+1]));poly(g,col,q)};
 const stem=()=>line('#7a5a34',.17,0,.1,0,-.28),leaf=(a,b,k,rot,col='#4fb450')=>{dot(a,b,.46*k,.22*k,col,rot);dot(a,b-.04,.28*k,.06*k,lite(col,.45),rot)},flower=(a,b,col,k=1)=>{for(let i=0;i<5;i++)dot(a+Math.cos(i*1.257-1.57)*.22*k,b+Math.sin(i*1.257-1.57)*.22*k,.17*k,.17*k,col);dot(a,b,.12*k,.12*k,'#ffb820')};
 const star=(a,b,k,col)=>{const p=[];for(let i=0;i<10;i++){const q=i*.628-1.571,l=i%2?k*.45:k;p.push(a+Math.cos(q)*l,b+Math.sin(q)*l)}tri(col,...p)};
 if(t=='none')return;
 if(!/horns|bun|antenna|tentacle|crown|bubble|glow/.test(t))stem();
 if(t=='leaf')leaf(.38,-.18,1,-.45);
 if(t=='2leaf'){leaf(.4,-.2,.95,-.4);leaf(-.4,-.2,.95,.4,'#3a9a48')}
 if(t=='big'){leaf(.5,-.12,1.45,-.25,'#2f8a40')}
 if(t=='sprout'){line('#6ab040',.13,0,-.15,-.05,-.6,.3,-.55);leaf(-.28,-.5,.6,.5,'#8ad050');leaf(.45,-.58,.55,-.6,'#8ad050')}
 if(t=='stem'){line('#8a6238',.28,0,.05,.05,-.35,.22,-.45)}
 if(t=='flower'){leaf(.45,-.08,.8,-.2);flower(-.22,-.2,'#fff')}
 if(t=='house'){leaf(.38,-.2,.9,-.45);tri('#e8644a',-.72,-.1,-.4,-.48,-.08,-.1);tri('#fff4d8',-.62,-.1,-.62,.12,-.18,.12,-.18,-.1)}
 if(t=='crown'){tri('#ffd21c',-.52,.2,-.6,-.42,-.28,-.12,0,-.55,.28,-.12,.6,-.42,.52,.2);dot(0,-.02,.1,.1,'#ff4a5a')}
 if(t=='horns'){tri('#fff0d0',-.62,.24,-.5,-.42,-.2,.08);tri('#fff0d0',.62,.24,.5,-.42,.2,.08)}
 if(t=='snow'){dot(0,.02,.6,.22,'#fff');dot(-.3,.12,.24,.2,'#fff');dot(.35,.1,.2,.16,'#fff');leaf(.35,-.25,.65,-.5,'#3a8a68')}
 if(t=='moss'){for(const [a,b] of [[-.35,.05],[0,-.05],[.35,.05]])dot(a,b,.25,.2,'#6cae40');leaf(.35,-.3,.65,-.5)}
 if(t=='fern'){for(const s of [-1,1]){line('#2f8a48',.1,0,0,s*.25,-.45,s*.75,-.32);for(const k of [.25,.45,.62])dot(s*k,-.36+Math.abs(k-.45)*.3,.1,.16,'#58b858',s*.6)}}
 if(t=='grass'){for(const [a,b] of [[-.55,-.45],[.1,-.62],[.65,-.38]]){line('#c8a850',.09,0,0,a*.3,b*.8,a,b);dot(a,b,.11,.22,'#fff2d0',a)}}
 if(t=='cloud'){leaf(.45,-.15,.7,-.35);for(const [a,b,k] of [[-.6,.0,.2],[-.35,-.12,.27],[-.08,.02,.2]])dot(a,b,k,k*.85,'#fff')}
 if(t=='drop'){leaf(.38,-.18,.85,-.45);fpath(g,'d',x-r*.55,y-r*.18,r*.23);g.fillStyle='#8ae0ff';g.fill()}
 if(t=='sun'){leaf(.45,-.15,.7,-.3);for(let i=0;i<8;i++)line('#ffb820',.09,-.42+Math.cos(i*.785)*.24,-.18+Math.sin(i*.785)*.24,-.42+Math.cos(i*.785)*.4,-.18+Math.sin(i*.785)*.4);dot(-.42,-.18,.2,.2,'#ffd830')}
 if(t=='moon'){leaf(.45,-.15,.7,-.35);g.fillStyle='#ffe66a';g.beginPath();g.arc(...P(-.42,-.2),r*.3,.8,5.2);g.quadraticCurveTo(...P(-.65,-.2),...P(-.21,.01));g.fill()}
 if(t=='gem'){leaf(.42,-.15,.75,-.4);tri('#d8ffff',-.45,-.46,-.22,-.22,-.45,.08,-.68,-.22);tri('#6ad8f0',-.45,-.46,-.22,-.22,-.45,.08)}
 if(t=='bird'){leaf(.45,-.12,.7,-.3);line('#fff',.13,-.85,-.2,-.62,-.52,-.45,-.18);line('#fff',.13,-.45,-.18,-.28,-.52,-.05,-.2)}
 if(t=='antenna'){for(const s of [-1,1]){line('#4a4a30',.09,0,.1,s*.15,-.35,s*.55,-.45);dot(s*.55,-.45,.15,.15,'#f8ff6a')}}
 if(t=='fairy'){leaf(0,-.38,.75,-1.57,'#7ad868');for(const s of [-1,1])dot(s*.52,-.12,.34,.16,'rgba(230,255,255,.9)',-s*.5)}
 if(t=='flag'){line('#8a6238',.1,0,0,0,-.62);tri('#ff5a4a',.02,-.62,.62,-.45,.02,-.26)}
 if(t=='wave'){leaf(-.42,-.15,.7,.4);line('#4ab8e8',.16,.05,-.12,.3,-.55,.62,-.3);line('#4ab8e8',.13,.62,-.3,.5,-.14,.38,-.27)}
 if(t=='smoke'){for(const [a,b,k] of [[.12,-.18,.17],[.34,-.34,.22],[.14,-.52,.16]])dot(a,b,k,k,'rgba(225,220,232,.95)')}
 if(t=='star'){star(0,-.25,.38,'#ffe23a')}
 if(t=='palm'){for(const a of [-.75,-.38,.38,.75])line('#2f9a50',.15,0,-.25,a*.5,-.7,a,-.18)}
 if(t=='umbrella'){g.fillStyle='#3ab0e8';g.beginPath();g.arc(...P(0,-.22),r*.5,Math.PI,0);g.fill();dot(0,-.22,.17,.07,'#fff')}
 if(t=='fin'){tri('#3a80d0',-.2,.1,.35,-.55,.42,.1)}
 if(t=='tree'){for(let k=0;k<2;k++)tri('#2f7a58',0,-.62+k*.25,.36+k*.1,-.2+k*.22,-.36-k*.1,-.2+k*.22)}
 if(t=='bun'){dot(0,0,.38,.3,c2||'#fff');dot(0,-.28,.22,.2,c2||'#fff');line('#c8402a',.09,-.5,-.34,0,-.18,.5,-.34)}
 if(t=='vine'){g.strokeStyle='#4a9a40';g.lineWidth=r*.11;g.beginPath();for(let i=0;i<24;i++){const a=i*.34;g.lineTo(x+(.1+Math.cos(a)*(.34-i*.011))*r+i*r*.017,y+(-.3+Math.sin(a)*(.28-i*.008))*r)}g.stroke();leaf(-.4,-.1,.6,.4)}
 if(t=='mushroom'){line('#fff0d8',.2,0,.1,0,-.28);g.fillStyle='#e8483a';g.beginPath();g.arc(...P(0,-.24),r*.42,Math.PI,0);g.fill();dot(-.17,-.42,.08,.08,'#fff');dot(.19,-.36,.07,.07,'#fff')}
 if(t=='bubble'){for(const [a,b,k] of [[-.4,-.2,.18],[.28,-.34,.24],[.62,-.02,.12]]){g.strokeStyle='#bfeaff';g.lineWidth=r*.08;g.beginPath();g.arc(...P(a,b),r*k,0,7);g.stroke();dot(a-k*.3,b-k*.3,k*.28,k*.28,'#fff')}}
 if(t=='tentacle'){for(const a of [-.5,0,.5]){g.strokeStyle=c;g.lineWidth=r*.13;g.beginPath();g.moveTo(...P(a,1.8));g.bezierCurveTo(...P(a-.28,2.02),...P(a+.28,2.12),...P(a,2.34));g.stroke()}dot(0,.12,.32,.12,'#fff')}
 if(t=='glow'){star(0,-.2,.3,'#fff');dot(-.6,-.1,.09,.09,'#fff');dot(.62,-.18,.07,.07,'#fff')}}
function drawFruit(g,v,x,y,r){const i=V.indexOf(v),[k,s,t,c0,c2]=FL[i]||['r','dots','leaf',v.c],c=c0;
 g.save();g.lineCap=g.lineJoin='round';
 if(t=='tentacle'){y-=r*.4}
 /* soft rim, body, pattern */
 fpath(g,k,x,y,r);g.strokeStyle=dim(c,.42);g.lineWidth=r*.2;g.stroke();
 const f=g.createRadialGradient(x-r*.4,y-r*.45,r*.08,x,y,r*1.4);f.addColorStop(0,lite(c,.42));f.addColorStop(.48,c);f.addColorStop(1,dim(c,.3));g.fillStyle=f;fpath(g,k,x,y,r);g.fill();
 g.save();fpath(g,k,x,y,r);g.clip();skin(g,s,x,y,r,c,c2);
 const sh=g.createLinearGradient(x-r,y-r,x+r,y+r*1.2);sh.addColorStop(.5,'rgba(60,20,70,0)');sh.addColorStop(1,'rgba(60,20,70,.28)');g.fillStyle=sh;g.fillRect(x-r*1.6,y-r*1.6,r*3.2,r*3.2);g.restore();
 if(k=='t')for(const [a,b] of [[-.62,.3],[.62,.3],[0,-.42]]){g.strokeStyle=dim(c,.3);g.lineWidth=r*.09;g.beginPath();g.ellipse(x+a*r,y+b*r,r*.6,r*.68,0,0,7);if(b<0){g.stroke()}el(g,x+(a-.18)*r,y+(b-.22)*r,r*.13,r*.1,'rgba(255,255,255,.85)',-.6)}
 else el(g,x-r*.4,y-r*(k=='f'?.2:.4),r*.23,r*.14,'rgba(255,255,255,.82)',-.7);
 const top={r:-.82,f:-.6,o:-.98,e:-.9,k:-1.2,p:-1.12,l:-1.12,h:-.62,d:-1.2,i:-.9,s:-1,g:-.95,c:-.86,y:-.84,q:-1.1,n:-.62,t:-1}[k]??-.85;
 topper(g,t,x,y+top*r,r,c,c2);g.restore()}
V.forEach((v,i)=>{if(FL[i])v.c=FL[i][3]});
const fruitSprite=(i,r)=>sheet(`f${i}_${r}`,r*3.4,r*3.8,g=>drawFruit(g,V[i],r*1.7,r*2.15,r),6);
function fruit(i,x,y,r){const c=fruitSprite(i,Math.round(r||V[i].r-1));blit(c,x,y+c.hu*.42)}
const ICO={};function ico(i,known){const k=i+'_'+known;if(!ICO[k]){const c=fruitSprite(i,8),d=document.createElement('canvas');d.width=c.width;d.height=c.height;const g=d.getContext('2d');g.drawImage(c,0,0);if(!known){g.globalCompositeOperation='source-in';g.fillStyle='#c9c3d6';g.fillRect(0,0,d.width,d.height)}ICO[k]=d.toDataURL()}return`<img class="ico" alt="" src="${ICO[k]}">`}

/* trees */
const LEAF={snow:'#5f9c98',forest:'#2f8a62',coral:'#2fa39a',sea:'#4fae6a',sunrise:'#6aa858',reed:'#79a84e',gold:'#f5bd2c',def:'#52ad5e'};
function treeSprite(v,deco,gold,sd){return sheet(`t${v}_${deco}_${gold}_${sd}`,44,52,g=>{const c=gold?LEAF.gold:LEAF[deco]||LEAF.def,R_=rng(sd*97+v*13+5);
 poly(g,vg(g,28,50,'#a87450','#8a5a40'),[[19.5,28],[24.5,28],[25,43],[28.5,50],[22,48.5],[15.5,50],[19,43]]);ln(g,'#7a4e38',1.8,[22,36,16,31,14,27]);ln(g,'#7a4e38',1.6,[23,33,28,30,31,26]);
 const C=[[22,13,11.5],[12,21,10],[32,21,10],[22,24,13],[14.5,29,8],[29.5,29,8]];
 for(const [x,y,r] of C)el(g,x,y+1.6,r,r*.92,dim(c,.34));
 for(const [x,y,r] of C)orb(g,x,y,r,r*.92,c,.75);
 for(let i=0;i<38;i++){const [x,y,r]=C[i%6],a=R_()*6.28,d=Math.sqrt(R_())*r*.85,lx=x+Math.cos(a)*d,ly=y+Math.sin(a)*d,up=ly<y;el(g,lx,ly,1.9,1,up?lite(c,.28):dim(c,.16),R_()*2-1)}
 if(deco=='snow')for(const [x,y,r] of C.slice(0,3)){el(g,x,y-r*.62,r*.72,r*.3,'#fff');el(g,x-r*.35,y-r*.46,r*.3,r*.2,'#fff')}
 for(const [x,y] of [[13.5,20],[30.5,16.5],[25,30.5]]){const fx=x+R_()*2-1,fy=y+R_()*2-1;el(g,fx+.8,fy+2.2,7.4,6.8,'rgba(40,36,50,.16)');drawFruit(g,V[v],fx,fy,5.5+V[v].r*.12)}})}
const stump=()=>sheet('stump',22,18,g=>{rr(g,6,8,10,8,3,vg(g,8,16,'#a87450','#80503a'));el(g,11,8.6,5,2.4,'#ecc590');el(g,11,8.6,2.6,1.2,'#c99a68');el(g,16.5,13,3.4,2.4,'#6cbc5c',-.5);el(g,5,14.5,2.8,1.8,'#84cc66',.4)});

/* scenery */
const stoneS=n=>sheet('st'+n,20,19,g=>{g.translate(1,2.5);const R_=rng(n*31+7),c=['#8b8b9c','#7e8092','#96939f','#85899a','#8f8795'][n];orb(g,9,8,7.4+R_(),5.8+R_(),c,.75);for(let i=0;i<4;i++)el(g,5+R_()*8,5+R_()*6,.9,.6,dim(c,.25));el(g,6.5,5,2.4,1.1,'rgba(255,255,255,.28)',-.4)});
const pine=snow=>sheet('pine'+snow,26,40,g=>{rr(g,11,30,4,8,1.5,'#7a5240');for(let k=2;k>=0;k--){const y=4+k*9,w=6.5+k*2.8;poly(g,vg(g,y,y+14,'#4c9a78','#2c6a60'),[[13,y-2],[13+w,y+13],[13,y+15],[13-w,y+13]]);poly(g,'rgba(20,40,70,.16)',[[13,y-2],[13+w,y+13],[13,y+15]]);if(snow)poly(g,'#fff',[[13,y-2],[13+w*.5,y+5.5],[13+w*.15,y+4],[13-w*.15,y+6.5],[13-w*.5,y+5.5]])}});
const rock=n=>sheet('rk'+n,30,22,g=>{orb(g,13,13,11,8,'#a09a96',.7);orb(g,22,16,7,5,'#8f8a8c',.7);el(g,9,7.5,6,2.2,'#8cc66a',-.15);el(g,12,7,3,1.2,'#b4e088')});
const bush=(c,n)=>sheet('bu'+c+n,24,18,g=>{for(const [x,y,r] of [[8,11,6],[16,11,6],[12,8,6.5]])orb(g,x,y,r,r*.85,c,.7);if(n)for(const [x,y] of [[7,9],[14,6],[18,12]])el(g,x,y,1.3,1.3,'#fff2a8')});
const hareubang=()=>sheet('har',20,38,g=>{g.translate(0,6);const c='#8d8c9a';rr(g,4,15,12,16,5,vg(g,15,31,c,dim(c,.25)));orb(g,10,13,6.6,7,c,.65);el(g,10,7,8.2,2.6,dim(c,.18));orb(g,10,5,5,3.8,c,.65);for(const x of [7.4,12.6]){el(g,x,11.8,2.1,2,'#d4d3dc');el(g,x,12,1,1.1,'#383646')}orb(g,10,15.2,1.8,2.4,lite(c,.15),.5);ln(g,'#4c4a5a',.8,[7.8,18.6,10,19.4,12.2,18.6]);ln(g,'#6c6b7a',2,[5,22,9,23,12,21.5]);ln(g,'#6c6b7a',2,[15,26,11,27,8,25.5])});
const choga=()=>sheet('house',72,52,g=>{rr(g,13,24,46,25,4,vg(g,24,49,'#fbeccb','#e8cfa4'));for(let i=0;i<12;i++){const x=(i%2?15:45)+(i*7)%12,y=40+(i*5)%8;el(g,x,y,3,2.2,i%3?'#b7aca8':'#d0c6bc')}
 rr(g,30,31,12,18,[6,6,0,0],'#9a6444');rr(g,31.5,33,9,16,[5,5,0,0],'#b57e54');el(g,39,41,.9,.9,'#ffd870');for(const x of [18,46]){rr(g,x,30,8,8,2.5,'#8a5a40');rr(g,x+1,31,6,6,2,'#ffe9a0');ln(g,'#8a5a40',.8,[x+4,31,x+4,37])}
 g.fillStyle=vg(g,3,30,'#f0cd7a','#c4913e');g.beginPath();g.moveTo(3,28);g.bezierCurveTo(6,8,20,3,36,3);g.bezierCurveTo(52,3,66,8,69,28);g.quadraticCurveTo(36,22,3,28);g.fill();
 for(const k of [-18,-6,6,18])ln(g,'rgba(130,90,40,.45)',.9,[36+k*.55,5.5,36+k,12,36+k*1.45,25]);ln(g,'rgba(130,90,40,.45)',.9,[10,17,36,11,62,17]);el(g,24,9,10,3,'rgba(255,250,220,.35)',-.25)});
function house(x,y){shadow(x,y+17,34,7);blit(choga(),x,y+20)}
function bgSheet(){const key=area+'_'+W+'_'+H;if(BG.key==key)return BG.c;const T=area<0?{g:'#8fcf68',g2:'#74b556',fl:'#ffe34d',path:'#ecd7a8',deco:'village'}:TH[area],D=T.deco,c=document.createElement('canvas'),q=3;c.width=(W+2*MG)*q;c.height=(H+2*MG)*q;const g=c.getContext('2d');g.scale(q,q);g.translate(MG,MG);g.lineCap=g.lineJoin='round';const R_=rng(area*131+floor*7+977);
 const base=mix(T.g,'#cfe6b0',D=='coral'||D=='forest'?0:.14),n=W*H/79200,n2=(W+2*MG)*(H+2*MG)/79200,RX=()=>R_()*(W+2*MG)-MG,RY=()=>R_()*(H+2*MG)-MG;g.fillStyle=base;g.fillRect(-MG,-MG,W+2*MG,H+2*MG);
 for(let i=0;i<46*n2;i++){const x=RX(),y=RY(),r=14+R_()*34,col=i%2?lite(base,.12):mix(base,T.g2,.32);g.globalAlpha=.5;el(g,x,y,r,r*.7,col);g.globalAlpha=1}
 const path=mix(T.path,'#fff0d0',.2);
 const road=(pts,w)=>{for(const [col,k] of [[mix(path,base,.55),w+7],[mix(path,base,.2),w+2],[path,w-3]]){g.strokeStyle=col;g.lineWidth=k;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[x,y]=pts[i];g.quadraticCurveTo(a,b,(a+x)/2,(b+y)/2)}g.lineTo(...pts[pts.length-1]);g.stroke()}};
 const wob=(x,y0,y1)=>{const p=[];for(let y=y0;y<=y1+60;y+=60)p.push([x+Math.sin(y/70)*5,y]);return p};
 if(area<0){const q=vis();for(let k=0;k<q.length;k++){const [x,y]=gatePos(q[k]);road([[x,y+13],[VX,y+9]],10)}road(wob(VX,70,gatePos(q[q.length-1])[1]+12),18)}
 for(let i=0;i<55*n2;i++){const x=RX(),y=RY();if(D=='snow'){el(g,x,y,.8,.8,'#fff')}else{const col=mix(T.g2,'#2f6a3a',.15);ln(g,col,.9,[x,y,x-1,y-2,x-2.6,y-3.4]);ln(g,col,.9,[x,y,x,y-2.6,x+.4,y-4.6]);ln(g,lite(base,.3),.9,[x,y,x+1.4,y-2,x+3,y-3])}}
 const FL=D=='village'||D=='house'?['#ffffff','#ffc2d6','#ffe36a']:[T.fl,'#ffffff',T.fl];
 for(let i=0;i<5*n2;i++){const x=RX(),y=RY();for(let k=0;k<3;k++){const a=x+R_()*12-6,b=y+R_()*8-4,col=FL[i%3];for(let p=0;p<5;p++)el(g,a+Math.cos(p*1.257)*1.4,b+Math.sin(p*1.257)*1.4,1.15,1.15,col);el(g,a,b,.9,.9,'#ffb030')}}
 const put=(s,x,y,k=1)=>g.drawImage(s,x-s.wu*k/2,y-s.hu*k,s.wu*k,s.hu*k),putS=(s,x,y)=>{el(g,x,y-2.5,9,3,'rgba(40,36,50,.16)');put(s,x,y)};
 const drop=(s,x,y,r,k)=>{el(g,x,y-2,r,r*.32,'rgba(40,36,50,.16)');put(s,x,y,k)};
 const side=i=>i%2?16+(i*7)%11:W-27+(i*5)%11;
 
 if(D=='forest'||D=='snow')for(let i=0;i<18*n;i++)drop(pine(D=='snow'),side(i),52+i*16%(H-60),11);
 if(D=='rock')for(let i=0;i<12*n;i++)drop(rock(),side(i),56+i*22%(H-70),13);
 if(D=='reed')for(let i=0;i<60*n;i++){const x=i%2?15+R_()*18:W-33+R_()*18,y=34+R_()*(H-56);for(let k=0;k<3;k++){const a=x+k*3,t=R_()*5;ln(g,'#b09450',.8,[a,y+8,a,y,a+2,y-6-t]);el(g,a+2.6,y-9-t,1.5,4.4,'#fff4da',.35)}}
 if(D=='sea'||D=='sunrise'){g.fillStyle=vg(g,0,52,D=='sunrise'?'#ffb48c':'#3fa4d8',D=='sunrise'?'#ffe0a8':'#7fd8e0');g.fillRect(-MG,-MG,W+2*MG,52+MG);
  if(D=='sunrise'){orb(g,120,26,15,15,'#ffd060',.6);g.fillStyle=vg(g,34,52,'#6cc0d8','#8ad8dc');g.fillRect(-MG,34,W+2*MG,18);for(const x of [36,204,-90,330]){g.fillStyle='#6f9a76';g.beginPath();g.moveTo(x-38,36);g.quadraticCurveTo(x-22,8,x-12,16);g.lineTo(x+8,13);g.quadraticCurveTo(x+24,14,x+38,36);g.fill()}}
  const wave=(y,col,a)=>{g.fillStyle=col;g.beginPath();g.moveTo(-MG,y);for(let x=-MG;x<=W+MG;x+=20)g.quadraticCurveTo(x+10,y+(x%40?-a:a),x+20,y);g.lineTo(W+MG+20,y+34);g.lineTo(-MG,y+34);g.fill()};wave(46,'#ffffff',4);wave(50,'#fbe9bc',4);wave(64,mix('#fbe9bc',base,.6),5);wave(72,base,4);
  for(let i=0;i<20*n;i++){const x=side(i),y=84+R_()*(H-110);el(g,x,y,3,2.4,'#fff4ec');el(g,x,y+.6,1.6,1,'#f0b0a8')}}
 if(D=='falls')for(const x of [24,W-24]){for(let i=0;i<8;i++)orb(g,x+(i%2?-13:13),8+i*10,10,9,'#7c8a8c',.7);g.fillStyle=vg(g,0,88,'#9fdcf4','#e0f8ff');g.fillRect(x-9,-MG,18,88+MG);for(const k of [-5,0,5])ln(g,'rgba(255,255,255,.8)',1.4,[x+k,-MG,x+k,84]);el(g,x,93,23,9,'#6cc4e8');el(g,x,91,17,6,'#a8e4f6');for(let i=0;i<9;i++)el(g,x-13+(i*11)%27,87+(i*3)%7,4,3,'rgba(255,255,255,.9)')}
 if(D=='coral')for(let i=0;i<22*n;i++){const x=side(i),y=40+i*11%(H-50),col=['#ff7fa0','#ffab68','#c490ee'][i%3];ln(g,col,3,[x,y,x-1,y-6,x,y-13]);ln(g,col,2.2,[x,y-5,x-5,y-6,x-6,y-11]);ln(g,col,2.2,[x,y-7,x+5,y-8,x+6,y-14]);el(g,x,y+1,6,2,'rgba(20,40,70,.2)')}
 if(D=='wall')for(let y=70;y<H-30;y+=92)for(const x of [20,W-20])drop(hareubang(),x,y+(x>100?36:0),9);
 if(D=='village'){drop(hareubang(),VX-50,80,9);drop(hareubang(),VX+50,80,9)}
 if(D=='village'){const Rv=rng(4242);let sd=0;for(let y=122;y<H-40;y+=34+Math.floor(Rv()*22)){sd^=1;if(Rv()<.2)sd^=1;const x=sd?16+Rv()*22:202+Rv()*22,k=Rv()*10|0;
  if(k<3)drop(pine(false),x,y,9);else if(k<5)drop(bush(k%2?'#6cc06c':'#5cb05c',k%2),x,y,10);else if(k<7)drop(rock(),x,y,11,.8);else if(k<9){for(let i=0;i<6;i++)el(g,x-9+Rv()*18,y-3+Rv()*6,1.4,1.4,FL[i%3])}else drop(stump(),x,y,8)}}
 /* low stone fence */
 const sea=D=='sea'||D=='sunrise';
 if(!sea&&D!='falls')for(let x=2;x<W+8;x+=13)putS(stoneS(x%5),x,13);
 for(let y=22;y<H;y+=10){if(sea&&y<80||D=='falls'&&y<108)continue;putS(stoneS(y%5),4,y);putS(stoneS((y+3)%5),W-4,y)}
 for(let x=2;x<W+8;x+=13)putS(stoneS((x+2)%5),x,H+2);
 BG.key=key;BG.c=c;BG.base=base;return c}
function ground(){X.drawImage(bgSheet(),-MG,-MG,W+2*MG,H+2*MG);const D=area<0?'village':TH[area].deco,t=performance.now();
 if(D=='sea')for(let i=0;i<18;i++){const a=Math.sin(t/500+i*2);if(a>0)ln(X,`rgba(255,255,255,${a*.7})`,1.2,[10+(i*37+t/300)%(W-24),8+(i*11)%30,18+(i*37+t/300)%(W-24),8+(i*11)%30])}
 if(D=='falls')for(const x of [24,W-24])for(let i=0;i<8;i++){const y=(i*23+t/10)%80;ln(X,'rgba(255,255,255,.9)',1.2,[x-7+(i*5)%15,y,x-7+(i*5)%15,y+6]);disc('rgba(255,255,255,.5)',x+Math.sin(t/220+i*2)*15,95+Math.cos(t/270+i)*3,2.5)}
 if(D=='coral')for(let i=0;i<22;i++){const y=H-((t/50+i*71)%H),x=18+(i*53)%(W-36)+Math.sin(t/500+i)*3;X.strokeStyle='rgba(225,250,255,.7)';X.lineWidth=.7;X.beginPath();X.arc(x,y,1.4+i%3*.6,0,7);X.stroke()}}

/* characters */
/* thirteen shears, each with its own blade, grip and pivot */
const SHD=[
 {c:'#b08a70',e:'#7a4a30',h:'oval',hc:'#4a3c38',pts:[[-1,0],[0,-11],[1,-9],[.4,-7.6],[1.6,-6],[.6,-4.6],[1.4,0]],x:'rust'},
 {c:'#8c929e',e:'#4c505c',h:'square',hc:'#a06a3c',pts:[[-1.4,0],[-1,-11],[1,-12],[2.6,-9],[2,0]],x:'bolt'},
 {c:'#e4edf6',e:'#8a9ab0',h:'oval',hc:'#f0483c',pts:[[-.9,0],[0,-16],[1.4,-10],[1.2,0]],x:'line'},
 {c:'#f0a470',e:'#a0582c',h:'round',hc:'#6a4028',pts:[[-1,0],[-.6,-8],[-3,-14],[1,-12.6],[2.8,-7],[1.4,0]],x:'bolt'},
 {c:'#f6fbff',e:'#9ab0c8',h:'ring',hc:'#c8d8ec',pts:[[-.8,0],[-2,-6],[0,-15],[2.8,-8],[1,0]],x:'vein'},
 {c:'#ffd84a',e:'#b87a10',h:'heart',hc:'#ffc21c',pts:[[-1,0],[-.4,-14],[2,-12],[1.4,-10],[3,-8],[1.4,-6],[1.4,0]],x:'gem'},
 {c:'#8ce8b4',e:'#2a8a64',h:'ring',hc:'#40bc88',pts:[[-1,0],[.6,-4],[-1,-8],[.6,-12],[0,-16],[2.8,-11],[1,-8],[2.8,-4],[1.4,0]],x:'tassel'},
 {c:'#4c4468',e:'#c070ff',h:'spike',hc:'#2c2440',pts:[[-1.2,0],[-.4,-17],[1.4,-13],[3.6,-12.4],[1.8,-10],[3.8,-8],[1.8,-6],[3.4,-3.6],[1.4,0]],x:'glow'},
 {c:'#ff9a8c',e:'#d0485c',h:'coral',hc:'#ff6a7c',pts:[[-1,0],[-1,-9],[1,-15],[1.6,-10],[5,-11],[3,-6],[1.6,0]],x:'bubble'},
 {c:'#fff4fa',e:'#d89ac0',h:'pearl',hc:'#ffd0e8',pts:[[-.8,0],[-1.6,-9],[0,-14],[2.4,-16],[4,-13],[2,-12.6],[2.6,-7],[1.2,0]],x:'pearl'},
 {c:'#48d8b0',e:'#14705c',h:'horn',hc:'#1c8c74',pts:[[-1.2,0],[-1,-10],[-2.6,-18],[1,-14],[1.4,-17],[3.8,-10],[2.6,-5],[1.8,0]],x:'scale'},
 {c:'#bfe8ff',e:'#4a7ae8',h:'star',hc:'#6a8cff',pts:[[-.7,0],[-.7,-13],[0,-20],[1.1,-13],[1,0]],x:'star'},
 {c:'#fff2b0',e:'#e89a10',h:'wing',hc:'#ff8a3c',pts:[[-1.6,0],[-1,-13],[0,-20],[3,-15],[2.4,-12],[4.8,-9],[2.4,-6],[2.2,0]],x:'god'},
 {c:'#a8d878',e:'#4a7a3a',h:'round',hc:'#6a4a2a',pts:[[-1,0],[-1.8,-6],[0,-17],[2.4,-9],[1.2,0]],x:'vein'},
 {c:'#ff8a4a',e:'#a02a10',h:'spike',hc:'#3a1c14',pts:[[-1.2,0],[-.8,-12],[1,-18],[2.2,-11],[3.6,-13],[2,-5],[1.4,0]],x:'lava'},
 {c:'#6a6c78',e:'#2a2c36',h:'square',hc:'#8a8a98',pts:[[-1.4,0],[-1.4,-9],[0,-14],[2,-10],[2.2,0]],x:'hex'},
 {c:'#e8d868',e:'#8a7a20',h:'ring',hc:'#a8c848',pts:[[-1,0],[-.6,-5],[-2,-9],[-.4,-9],[-1.4,-14],[0,-17],[2.6,-8],[1.4,0]],x:'vein'},
 {c:'#f4f8ff',e:'#a8b8d8',h:'pearl',hc:'#dce8ff',pts:[[-1,0],[-3,-6],[-1,-9],[-2.4,-14],[.4,-19],[2.4,-10],[1.4,0]],x:'cloud'},
 {c:'#d8c098',e:'#7a5a30',h:'horn',hc:'#a07840',pts:[[-1.2,0],[-1.6,-8],[-.4,-16],[.8,-20],[2.6,-14],[3,-6],[1.8,0]],x:'line'},
 {c:'#fffbe8',e:'#c8a850',h:'wing',hc:'#ffe08a',pts:[[-1,0],[-1.4,-9],[-3,-13],[-1,-12],[-.2,-20],[1.6,-12],[3.8,-14],[2.8,-8],[1.4,0]],x:'star'},
 {c:'#bfe4ff',e:'#5a3aa8',h:'star',hc:'#ffd24a',pts:[[-1.4,0],[-1.2,-12],[-3,-17],[0,-15],[-.4,-23],[2.2,-15],[5,-17],[3,-11],[2.4,0]],x:'god'}];
let SHW=.6,SHG=true;function shears(g,x,y,t){const d=SHD[Math.max(0,Math.min(SHD.length-1,t|0))],star=(a,b,r,c)=>{const p=[];for(let i=0;i<10;i++){const q=i*.628-1.571,l=i%2?r*.45:r;p.push([a+Math.cos(q)*l,b+Math.sin(q)*l])}poly(g,c,p)};
 g.save();g.translate(x,y);g.lineCap=g.lineJoin='round';
 if(false){const c=d.x=='glow'?'190,100,255':d.x=='star'?'110,180,255':'255,200,60',f=g.createRadialGradient(0,-7,0,0,-7,14);f.addColorStop(0,`rgba(${c},.75)`);f.addColorStop(1,`rgba(${c},0)`);el(g,0,-7,14,14,f)}
 for(const s of [-1,1]){g.save();g.rotate(s*.25);g.scale(s,1);
  g.beginPath();d.pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.strokeStyle=d.e;g.lineWidth=SHW;g.stroke();g.fillStyle=d.c;g.fill();
  ln(g,'rgba(255,255,255,.8)',.4,[-.3,-1.5,-.2,-10]);
  if(d.x=='rust'){el(g,.2,-3,.7,.9,'#8a4a24');el(g,0,-7.5,.5,.6,'#a0602c')}
  if(d.x=='vein')ln(g,d.e,.35,[.3,-1,.5,-12]);
  if(d.x=='line')ln(g,d.e,.35,[.5,-1,.5,-10]);
  if(d.x=='scale')for(let k=0;k<4;k++){g.strokeStyle='#c8fff0';g.lineWidth=.45;g.beginPath();g.arc(.5,-3-k*2.7,1.2,.2,2.9);g.stroke()}
  if(d.x=='star'){el(g,.2,-9,.45,.45,'#fff');el(g,.1,-14,.35,.35,'#fff')}
  if(d.x=='god'){ln(g,'#ff7a30',.6,[.6,-2,1,-15]);el(g,.8,-5,.7,.7,'#7ae8ff')}
  g.strokeStyle=d.hc;g.lineWidth=1.8;ln(g,d.hc,1.8,[.3,0,1.8,2.4]);g.strokeStyle=d.hc;g.lineWidth=1.8;g.beginPath();const hx=2.7,hy=5;
  if(d.h=='square')g.rect(hx-2,hy-2.3,4,4.8);
  else if(d.h=='round')g.arc(hx,hy,2.6,0,7);
  else if(d.h=='heart'){g.moveTo(hx,hy-1.4);g.bezierCurveTo(hx+3.5,hy-4,hx+4,hy+1,hx,hy+3.6);g.bezierCurveTo(hx-4,hy+1,hx-3.5,hy-4,hx,hy-1.4)}
  else if(d.h=='star'){for(let i=0;i<=10;i++){const q=i*.628-1.571,l=i%2?1.6:3.5;g.lineTo(hx+Math.cos(q)*l,hy+Math.sin(q)*l)}g.lineWidth=1.2}
  else if(d.h=='spike'){g.moveTo(hx-2,hy-2);g.lineTo(hx+4,hy-.5);g.lineTo(hx+1,hy+4);g.lineTo(hx-2,hy+1);g.closePath()}
  else g.ellipse(hx,hy,2.2,2.9,-.4,0,7);
  g.stroke();
  if(d.h=='ring'){g.strokeStyle='#fff';g.lineWidth=.45;g.beginPath();g.arc(hx,hy,1.5,0,7);g.stroke()}
  if(d.h=='coral'){ln(g,d.hc,1.1,[4.4,4,6.4,3,6.8,1]);ln(g,d.hc,1.1,[4,7,5.8,7.6,6.4,9.4])}
  if(d.h=='pearl')for(let i=0;i<6;i++)orb(g,hx+Math.cos(i*1.05)*2.6,hy+Math.sin(i*1.05)*3,.95,.95,'#ffffff',.5);
  if(d.h=='horn')poly(g,'#fff0c0',[[4,3],[7.4,.4],[5,5.4]]);
  if(d.h=='wing')for(let k=0;k<3;k++)el(g,6-k*.5,3.2+k*2,2.9-k*.5,.9,'#fff',-.5+k*.2);
  g.restore()}
 if(d.x=='gem'){orb(g,0,0,1.9,1.9,'#ff4060',.7)}
 else if(d.x=='tassel'){orb(g,0,0,1.5,1.5,'#eafff4',.4);ln(g,'#ff5a5a',.9,[0,1,-.6,5,.4,8]);el(g,.4,8.6,1.1,1.7,'#ff5a5a')}
 else if(d.x=='bubble'){orb(g,0,0,1.5,1.5,'#9ae8ff',.5);el(g,-6,-12,1.2,1.2,'rgba(200,245,255,.9)');el(g,6.5,-15,.8,.8,'rgba(200,245,255,.9)')}
 else if(d.x=='pearl')orb(g,0,0,2,2,'#ffe8f4',.4);
 else if(d.x=='scale'){orb(g,0,0,2,2,'#ffb030',.7);el(g,0,0,.4,1.3,'#4a1c10')}
 else if(d.x=='star'){star(0,0,3,'#fff6a0');star(-7,-14,1.5,'#fff');star(7,-9,1.2,'#fff')}
 else if(d.x=='glow')orb(g,0,0,1.6,1.6,'#d070ff',.7);
 else if(d.x=='lava'){orb(g,0,0,1.8,1.8,'#ffe060',.7);el(g,-1,-8,.5,1.2,'#ffd020');el(g,1.6,-12,.4,1,'#ffd020')}
 else if(d.x=='hex'){poly(g,'#c8cad8',[[-1.8,0],[-.9,-1.6],[.9,-1.6],[1.8,0],[.9,1.6],[-.9,1.6]]);el(g,0,0,.5,.5,'#2a2c36')}
 else if(d.x=='cloud'){el(g,-1,.4,1.6,1.1,'#fff');el(g,1,.2,1.5,1.1,'#fff');el(g,0,-.6,1.6,1.2,'#fff');el(g,0,.1,.5,.5,'#a8b8d8')}
 else if(d.x=='god'){star(0,0,3.4,'#ffcf30');el(g,0,0,1.2,1.2,'#ff4a30');g.strokeStyle='#ffe870';g.lineWidth=.8;g.beginPath();g.ellipse(0,-21,4.6,1.6,0,0,7);g.stroke()}
 else{el(g,0,0,1.1,1.1,'#5a5a6a');if(d.x=='bolt')el(g,0,0,.45,.45,'#e8e8f0')}
 g.restore()}
const SICO={};function shearIco(t){if(!SICO[t]){const T=document.createElement('canvas');T.width=T.height=240;const q=T.getContext('2d');q.translate(120,120);q.rotate(.7);q.scale(4,4);q.translate(0,6);SHW=.6;SHG=false;shears(q,0,0,t);SHG=true;const d=q.getImageData?T.getContext('2d').getImageData(0,0,240,240).data:null;let x0=240,y0=240,x1=0,y1=0;for(let y=0;y<240;y++)for(let x=0;x<240;x++)if(d[(y*240+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}const w=x1-x0+1,h=y1-y0+1,k=Math.min(80/w,80/h),c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');SHW=.6;g.drawImage(T,x0,y0,w,h,48-w*k/2,48-h*k/2,w*k,h*k);ink(c,OLPX*c.width/42);SICO[t]=c.toDataURL()}return SICO[t]}
const BLADE=['#c8b4a4','#c8ced8','#dde6f0','#e8a878','#eef6ff','#ffd860','#a8ecc0','#6a6486','#ff9c94','#ffeef8','#8ad4ff','#fff4a8','#d8b0ff'];
let SG;
function chibi(x,y,o){const g=SG,t=performance.now(),m=o.moving,sw=m?Math.sin(t/85):0,bob=m?-Math.abs(Math.sin(t/85))*1.4:Math.sin(t/420)*.45,f=o.face<0?-1:1;
 shadow(x,y+1,10);g.save();g.translate(x,y);g.scale(f*o.k,o.k);g.lineCap=g.lineJoin='round';
 for(const s of [-1,1]){const l=m?s*sw*2.6:0;ln(g,'#5a4660',3.4,[s*2.6,-7,s*2.6+l,-1.6]);el(g,s*2.8+l+.8,-.8,2.7,1.7,'#3c2c44')}
 if(o.acc=='wing'){for(const s of [-1,1]){g.save();g.translate(s*4,-17);g.rotate(s*.75);el(g,s*6.4,0,7.4,3.6,'#7ccf58');el(g,s*6.4,0,5,1.8,'#d8ffb8');g.restore()}}
 if(o.acc=='pack')rr(g,-9.4,-19,6,9,2.4,'#8a5a34');
 g.translate(0,bob);
 ln(g,dim(o.body,.2),3,[-4.6,-13,-8,-10,-7.4+sw,-7]);
 g.fillStyle=vg(g,-17,-5,lite(o.body,.2),o.body);g.beginPath();g.moveTo(-4.6,-16);g.quadraticCurveTo(-7.4,-11,-6.2,-6);g.quadraticCurveTo(0,-4.2,6.2,-6);g.quadraticCurveTo(7.4,-11,4.6,-16);g.fill();
 rr(g,-3.2,-12,6.4,6.4,2.4,'rgba(255,244,220,.85)');
 orb(g,0,-22.5,9,8.4,'#ffd9b0',.45);
 if(o.mask==2){orb(g,.8,-22,7.6,7.4,'#9a99a8',.6);for(const s of [-2.4,3.8]){el(g,s,-23,2.3,2.2,'#dcdbe4');el(g,s+.3,-22.8,1.1,1.2,'#33303f')}orb(g,.9,-20,1.5,2,'#b4b3c0',.4)}
 else{if(o.mask==1){rr(g,-4.6,-26,12,6.6,3.2,'#2c3a52');rr(g,-3.4,-25,4.2,4.4,2,'#a8e8ff');rr(g,2,-25,4.2,4.4,2,'#a8e8ff')}
  for(const s of [-.8,4.8]){el(g,s,-22.2,1.15,1.65,'#35222c');el(g,s+.35,-22.9,.45,.55,'#fff')}el(g,-3.6,-19.4,1.7,1,'rgba(255,120,120,.42)');el(g,7,-19.4,1.4,1,'rgba(255,120,120,.42)');ln(g,'#9a4a48',.8,[.9,-18.9,2.2,-17.6,3.6,-18.9])}
 el(g,-5.6,-25.4,3.4,5,'#7a4a34',.35);
 el(g,0,-27.2,12.4,3.9,dim(o.hat,.2),-.06);el(g,0,-28,12.2,3.5,o.hat,-.06);orb(g,-.3,-30.6,7.2,5,o.hat,.55);ln(g,'#d8643a',1.7,[-6.8,-29.2,0,-27.6,6.6,-30]);
 if(o.acc=='flower'){for(let k=0;k<5;k++)el(g,-5+Math.cos(k*1.257)*2.3,-31+Math.sin(k*1.257)*2.3,1.5,1.5,'#fff6d0');el(g,-5,-31,1.3,1.3,'#ff9a3a')}
 if(o.acc=='frost'){for(const [x,y] of [[-5,-31],[0,-33],[5,-31]])el(g,x,y,1.3,1.3,'#fff')}
 if(o.acc=='captain'){ln(g,'#fff2b0',1.6,[-6,-28,0,-26.6,6,-28]);el(g,0,-30,1.8,1.8,'#fff2b0')}
 if(o.acc=='horn')for(const s of [-1,1])poly(g,'#ffe27a',[[s*5,-29],[s*9,-37],[s*8.4,-28]]);
 if(o.acc=='rider'){ln(g,'#e8e0d0',1.2,[-6.6,-28.6,0,-27,6.4,-29.6]);ln(g,'#c83a2a',2,[-4.8,-15.6,0,-14.4,4.8,-15.6])}
 if(o.acc=='pack'){ln(g,'#e8442a',1.6,[-4.4,-15.5,0,-14.2,4.4,-15.5])}
 if(o.acc=='scarf'){ln(g,'#7a9a4a',2.4,[-4.8,-15.6,0,-14.2,4.8,-15.6]);ln(g,'#7a9a4a',2,[3.6,-14.6,4.6,-10.8])}
 if(o.tool!==false){g.save();g.translate(7.4,-11);if(o.swing>0){const p=1-Math.min(1,o.swing/.14);g.rotate(.3+p*1.9);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3.2*(1-p)+.4;g.beginPath();g.arc(0,0,15,-1.9,-1.9+p*1.4+.5);g.stroke()}else g.rotate(.55);g.scale(1.22,1.22);SHW=.6*OLU/(1.22*(o.k||1));shears(g,0,-3.4,o.blade);SHW=.6;g.restore()}
 ln(g,o.body,3.2,[3.8,-13.4,6,-11.5,7.4,-11]);orb(g,7.6,-11,2,2,'#ffd9b0',.4);g.restore()}
const movingMe=()=>Math.hypot(me.tx-me.x,me.ty-me.y)>1;
function person(){const C=COS[S.wear];inked(me.x,me.y,()=>chibi(me.x,me.y+3,{k:.95,body:C.body,hat:C.hat,mask:C.mask,acc:C.acc,face:me.face,moving:movingMe()||me.target&&me.swing==0&&me.cd<=0,swing:me.swing,blade:S.cut}));
 if(S.cut>=4&&(performance.now()/300|0)%3==0)spark(me.x+me.face*15,me.y-20,1.8,BLADE[S.cut])}
function uncle(){const x=sam.x,y=sam.y,far=Math.hypot((sam.t?sam.t.x:me.x)-x,(sam.t?sam.t.y:me.y)-y)>26;inked(x,y,()=>chibi(x,y+3,{k:.82,body:'#5a86cc',hat:'#f27a56',face:(sam.t?sam.t.x:x+1)>=x?1:-1,moving:far,swing:sam.cd>.75?(sam.cd-.75):0,blade:1}))}
function pony(x,y,f,m){const t=performance.now(),s=m?Math.sin(t/90)*2.4:0,g=SG;shadow(x,y+1,10);g.save();g.translate(x,y);g.scale(f*.74,.74);g.lineCap='round';
 for(const [a,d] of [[-7,s],[-3,-s],[4,-s],[8,s]])ln(g,a<0?'#8a5434':'#a4683e',2.8,[a,-9,a+d,-1]);ln(g,'#5a3222',4.4,[-10,-14,-16,-12,-14,-4]);orb(g,0,-12,11.5,7.4,'#c88250',.55);ln(g,'#c88250',6.6,[6,-14,10,-18,11,-21]);orb(g,13,-22,6,5.6,'#d08c58',.5);orb(g,17,-20,3.8,3.2,'#eab88c',.4);ln(g,'#5a3222',3.6,[10,-28,5,-23,5,-15]);poly(g,'#b87448',[[10,-26],[12,-32],[14.5,-26.5]]);el(g,14.6,-23,1,1.4,'#2c1c20');el(g,15,-23.5,.4,.4,'#fff');g.restore()}
function piggy(x,y,f,m){const t=performance.now(),s=m?Math.sin(t/80)*1.6:0,g=SG;shadow(x,y+1,7);g.save();g.translate(x,y);g.scale(f*.78,.78);for(const [a,d] of [[-5,s],[-1,-s],[3,s],[6,-s]])ln(g,'#3a3444',2.6,[a,-5,a+d*.5,-1]);orb(g,0,-8,9,6.6,'#575064',.55);orb(g,7,-10,5.4,5,'#625a70',.5);poly(g,'#625a70',[[3,-13],[3.5,-18],[8,-14.5]]);orb(g,11,-9,2.8,2.4,'#f4a4b4',.35);el(g,10.4,-9,.45,.7,'#8a4458');el(g,12,-9,.45,.7,'#8a4458');el(g,8,-12,.9,1.2,'#191420');el(g,8.3,-12.4,.35,.35,'#fff');g.strokeStyle='#625a70';g.lineWidth=1;g.beginPath();g.arc(-10,-10,2,0,5);g.stroke();g.restore()}
function dogArt(x,y,f,m){const t=performance.now(),s=m?Math.sin(t/80)*1.8:0,w=Math.sin(t/110)*2.4,g=SG;shadow(x,y+1,8);g.save();g.translate(x,y);g.scale(f*.8,.8);
 for(const [a,d] of [[-6,s],[-2,-s],[3,s],[7,-s]])ln(g,'#b8803c',2.6,[a,-5,a+d*.5,-1]);
 ln(g,'#c98d42',3,[-9,-11,-14,-14+w*.3,-13+w*.6,-19]);orb(g,0,-9,10,6.4,'#e0a458',.55);orb(g,9,-13,5.6,5,'#e8b068',.5);orb(g,14,-11,3.2,2.5,'#f2cf98',.4);el(g,16.4,-12,1,.8,'#2a1c1c');
 poly(g,'#b8803c',[[5,-17],[4,-24],[9,-18]]);poly(g,'#b8803c',[[10,-17],[13,-23],[14,-16]]);el(g,11.5,-14,.9,1.1,'#191420');el(g,11.8,-14.4,.35,.35,'#fff');g.restore()}
function hareArt(x,y,f,m){const t=performance.now(),b=m?Math.abs(Math.sin(t/110))*1.6:0,g=SG;shadow(x,y+1,7);g.save();g.translate(x,y-b);g.scale(.8,.8);
 ln(g,'#7a7a84',2.6,[-6,-9,-9.5,-5]);ln(g,'#7a7a84',2.6,[6,-9,9.5,-5]);orb(g,0,-7,6.6,6.4,'#8e8e98',.5);orb(g,0,-17,5.6,5.2,'#a2a2ac',.5);
 el(g,0,-22,7.6,1.9,'#6c6c76');orb(g,0,-25,4.4,3.4,'#7a7a84',.5);el(g,-2,-17.6,.8,1,'#26262c');el(g,2,-17.6,.8,1,'#26262c');el(g,0,-15.4,1.7,1,'#74747e');g.restore()}
function gullArt(x,y,f,m){const t=performance.now(),fl=Math.sin(t/(m?70:130)),hy=-24+Math.sin(t/400)*2.4,g=SG;shadow(x,y+3,5);g.save();g.translate(x,y+hy);g.scale(f*.85,.85);
 ln(g,'#aeb2c0',2.6,[-2,0,-6,-6-fl*7,-13,-7-fl*9]);poly(g,'#dfe2ea',[[-7,0],[-13,1.5],[-7,2.5]]);orb(g,0,0,7,4.6,'#f4f4f6',.4);orb(g,6.5,-2,3.6,3.4,'#fafafc',.4);poly(g,'#f4b030',[[9.5,-2],[14,-.8],[9.6,.2]]);el(g,7.4,-3,.7,.8,'#191420');
 ln(g,'#c9ccd6',3.4,[-1,-1,-4,-9-fl*7,-11,-11-fl*9]);g.restore()}
const PETART={horse:pony,pig:piggy,dog:dogArt,hare:hareArt,gull:gullArt};
function petDraw(k){const p=PETPOS[k];inked(p.x,p.y+1,()=>PETART[k](p.x,p.y+1,p.f,p.m))}
/* list icons drawn with the same artwork (cached) */
const ICOS={};
function icoSG(key,fn){if(!ICOS[key]){SG.setTransform(1,0,0,1,0,0);SG.clearRect(0,0,SCR.width,SCR.height);SG.setTransform(SC,0,0,SC,45*SC,62*SC);SG.lineCap=SG.lineJoin='round';X.save();X.globalAlpha=0;fn();X.restore();
  const w=40*SC,h=46*SC,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),s=SIL.getContext('2d');s.globalCompositeOperation='source-over';s.clearRect(0,0,SIL.width,SIL.height);s.drawImage(SCR,0,0);s.globalCompositeOperation='source-in';s.fillStyle=INK;s.fillRect(0,0,SIL.width,SIL.height);
  const d=OLPX/ICOK,ring=[0,1,2,3,4,5,6,7].map(k=>[Math.cos(k*.785)*d,Math.sin(k*.785)*d]);
  if(key.startsWith('pet_')){/* pets: crop to the drawn pixels and scale to one common size so no icon looks tiny */
   const im=SCR.getContext('2d').getImageData(0,0,SCR.width,SCR.height),D=im.data,Wd=SCR.width;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<SCR.height;y++)for(let x=0;x<Wd;x++)if(D[(y*Wd+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
   if(x1>=0){const bw=x1-x0+1,bh=y1-y0+1,k=Math.min((w-2*d-2)/bw,(h-2*d-2)/bh,1.7),dw=bw*k,dh=bh*k,dx=(w-dw)/2,dy=(h-dh)/2;g.imageSmoothingQuality='high';for(const [i,j] of ring)g.drawImage(SIL,x0,y0,bw,bh,dx+i,dy+j,dw,dh);g.drawImage(SCR,x0,y0,bw,bh,dx,dy,dw,dh)}}
  else{for(const [i,j] of ring)g.drawImage(SIL,25*SC,24*SC,w,h,i,j,w,h);g.drawImage(SCR,25*SC,24*SC,w,h,0,0,w,h)}ICOS[key]=c.toDataURL()}
 return`<img class="ico" alt="" src="${ICOS[key]}">`}
const PETICO={sam:()=>chibi(0,3,{k:.82,body:'#5a86cc',hat:'#f27a56',face:1,moving:false,swing:0,blade:1}),horse:()=>pony(0,1,1,false),pig:()=>piggy(0,1,1,false),dog:()=>dogArt(0,1,1,false),hare:()=>hareArt(0,1,1,false),gull:()=>gullArt(0,12,1,false)};
const cosIco=i=>icoSG('cos'+i,()=>{const c=COS[i];chibi(0,3,{k:1,body:c.body,hat:c.hat,mask:c.mask,acc:c.acc,face:1,moving:false,swing:0,blade:0,tool:false})});

/* bosses */
const TINT={7:'#38b0a0',8:'#e8764a',9:'#d84a60',10:'#6aa04a',12:'#4a4a70',13:'#4aa860',14:'#f0a030',15:'#8a60b8',16:'#e0c048',17:'#d86050',18:'#a89070',19:'#80d0f0',21:'#e8b058',23:'#8270e0'};
function bossSprite(a){return sheet('boss'+a,168,118,g=>{g.translate(26,10);const L=AREA[a].look,T=c=>TINT[a]?mix(c,TINT[a],.62):c;
 const eye=(x,y,s,i='#2a1830')=>{el(g,x,y,s,s*1.08,'#fff');el(g,x+s*.14,y+s*.12,s*.62,s*.7,i);el(g,x-s*.16,y-s*.22,s*.24,s*.26,'#fff')};
 const brow=(x,y,d)=>ln(g,'#2a1630',3.2,[x,y,x+d*6,y+1.4,x+d*12,y+5]),blush=(x,y)=>el(g,x,y,5,2.8,'rgba(255,110,130,.38)');
 if(L==0){const B=T('#4a4a72');for(const s of [-1,1]){for(let k=3;k>=0;k--)orb(g,56+s*(28+k*5.5),52+k*6,13-k,6.5,B,.6);orb(g,56+s*33,55,12,5.5,'#e8eefa',.4)}for(const [x,r] of [[50,-.5],[57,0],[64,.5]])el(g,x,18,3.6,13,'#3c78c8',r);orb(g,56,56,29,31,B,.7);orb(g,56,70,20,18,'#f4f6ff',.35);eye(45,45,8.5);eye(68,45,8.5);brow(34,31,1);brow(79,31,-1);poly(g,'#ffb030',[[45,56],[56,52],[68,56],[56,69]]);ln(g,'#c87018',1.4,[47,58,56,60,66,58]);for(const x of [44,68])ln(g,'#f09828',3.4,[x,85,x,93,x-5,95])}
 if(L==1){const B=T('#a8704c');for(const x of [30,44,68,82])rr(g,x-5,76,10,19,4,'#6a4232');orb(g,56,56,38,31,B,.65);for(let i=0;i<9;i++)el(g,32+i*6,28+Math.abs(i-4)*1.8,3,10,'#6a4232',(i-4)*.18);for(const s of [-1,1]){poly(g,B,[[56+s*22,34],[56+s*36,15],[56+s*35,40]]);poly(g,'#e8a090',[[56+s*26,32],[56+s*33,22],[56+s*32,36]])}eye(41,48,6.5,'#b81c28');eye(71,48,6.5,'#b81c28');brow(30,37,1);brow(82,37,-1);orb(g,56,68,18,12.5,T('#f0ae98'),.45);el(g,49,67,3,4.6,'#8a3c3c');el(g,63,67,3,4.6,'#8a3c3c');for(const s of [-1,1])ln(g,'#fff4dc',4.4,[56+s*17,76,56+s*28,76,56+s*27,63])}
 if(L==2){const B=T('#e0a84c');for(let i=-5;i<=5;i++){const x=56+i*8,y=22+Math.abs(i)*4;ln(g,'#b89048',1.6,[x*.6+22,45,x,y+14,x,y+4]);el(g,x,y,4,10,i%2?'#fff3d0':'#fbe2a8',i*.13)}for(const s of [-1,1])orb(g,56+s*37,66,9,9,B,.6);for(const x of [42,70])orb(g,x,90,8,6,dim(B,.2),.4);orb(g,56,60,32,31,B,.65);eye(44,52,8.5,'#d83020');eye(69,52,8.5,'#d83020');brow(33,38,1);brow(80,38,-1);el(g,56,73,16,9,'#52202c');el(g,56,78,9,4,'#e8607a');for(const x of [45,52,59,66])poly(g,'#fff',[[x,66],[x+4,66],[x+2,71]]);blush(32,66);blush(81,66)}
 if(L==3){const B=T('#dcefff');for(const s of [-1,1]){orb(g,56+s*41,62,12,12,T('#9ad4f6'),.55);for(let k=0;k<3;k++)el(g,56+s*41-7+k*7,50-(k%2)*3,2.8,6.5,'#d8f4ff')}orb(g,56,70,31,26,B,.55);orb(g,56,33,22,21,B,.5);for(let i=-2;i<=2;i++)poly(g,i%2?'#bfe8ff':'#84ccf6',[[56+i*9-4,17],[56+i*9,2+Math.abs(i)*3],[56+i*9+4,17]]);eye(47,30,5.4,'#26468a');eye(66,30,5.4,'#26468a');brow(39,20,1);brow(74,20,-1);poly(g,'#ff9c38',[[54,35],[70,40],[54,43]]);ln(g,'#38486e',2,[47,47,56,43,65,47]);for(const y of [63,73,83])orb(g,56,y,3.2,3.2,'#46547c',.5);blush(40,39);blush(73,39)}
 if(L==4){const B=T('#e86440');for(let k=0;k<7;k++){const x=14+k*11,y=70+Math.sin(k*1.4)*6;for(const s of [-1,1])ln(g,'#ffbc4c',3,[x+s*5,y+6,x+s*10,y+13,x+s*10,y+23]);orb(g,x,y,10.5,11,B,.65)}for(const s of [-1,1]){ln(g,'#ffbc4c',3,[84+s*8,32,84+s*12,12,84+s*25,16]);el(g,84+s*25,16,3,3,'#ffdc80');ln(g,'#fff0c8',4,[84+s*14,58,84+s*18,72,84+s*5,70])}orb(g,84,48,22,21,B,.65);eye(76,45,7,'#7a5400');eye(94,45,7,'#7a5400');brow(66,33,1);brow(104,33,-1);el(g,84,60,6,3.6,'#5a1c20');blush(70,56);blush(99,56)}
 if(L==5){const B=T('#f0f4fc');for(const s of [-1,1])for(let k=0;k<5;k++)orb(g,56+s*(27+k*6.5),52-k*4,12-k*.8,7,k>2?'#5a6478':T('#b4c0d4'),.5);for(const x of [46,68])ln(g,'#ffa028',4,[x,86,x,94,x-6,95]);orb(g,56,64,27,26,B,.5);orb(g,56,37,21,20,B,.45);eye(47,34,5.4);eye(66,34,5.4);brow(38,23,1);brow(75,23,-1);poly(g,'#ffb430',[[46,43],[56,40],[67,44],[56,52]]);ln(g,'#c87818',1.2,[48,45,56,46,64,45]);orb(g,56,16,23,8,'#343448',.5);rr(g,43,3,26,13,6,'#3e3e56');orb(g,56,12,3.4,3.4,'#ffd848',.5);blush(40,43);blush(73,43)}
 if(L==6){const B=T('#f47c98');for(let k=-3;k<=3;k++){const x=56+k*10;g.strokeStyle=k%2?B:dim(B,.14);g.lineWidth=9.5-Math.abs(k);g.beginPath();g.moveTo(x,60);g.bezierCurveTo(x+k*9,74,x+k*2,92,x+k*13+(k<0?-4:4),86-Math.abs(k)*3);g.stroke();for(let i=0;i<2;i++)el(g,x+k*(4+i*2),72+i*8,1.8,1.8,'#ffd8dc')}orb(g,56,40,34,32,B,.6);el(g,40,19,10,5,'rgba(255,255,255,.4)',-.5);eye(42,45,9.5);eye(71,45,9.5);brow(30,29,1);brow(83,29,-1);el(g,56,64,7,5.6,'#9c3458');el(g,56,64,3,2.6,'#4a1230');blush(30,60);blush(83,60);poly(g,'#ffd040',[[43,11],[43,0],[50,6],[56,-1],[62,6],[69,0],[69,11]])}
})}
const chestSprite=()=>sheet('chest',28,24,g=>{rr(g,3,9,22,13,3,vg(g,9,22,'#c8874a','#8e5630'));g.fillStyle=vg(g,1,11,'#e8a860','#b47440');g.beginPath();g.moveTo(3,11);g.quadraticCurveTo(3,2,14,2);g.quadraticCurveTo(25,2,25,11);g.fill();for(const x of [7,19]){rr(g,x,3,2.4,19,1,'#ffd250')}rr(g,3,10,22,2.4,1,'#ffd250');orb(g,14,13,3,3.4,'#ffe070',.5);el(g,14,13.4,.8,1.4,'#6a4210')});
function gateSprite(a,lock,secret){return sheet(`gate${a}_${lock}_${secret}`,48,36,g=>{const T=TH[a],c=secret?'#8c84a8':lock?mix(T.g,'#a8a4b0',.55):T.g;el(g,24,26,21,8.5,'#c8b8a4');el(g,24,23.5,21,8.5,lite(c,.42));el(g,24,23,17,6.6,c);
 if(lock){rr(g,20,15,8,6,2,'transparent');g.strokeStyle='#e8e4f0';g.lineWidth=2.2;g.beginPath();g.arc(24,13,4,Math.PI,0);g.stroke();rr(g,17.5,13,13,11,3.5,vg(g,13,24,'#ffd868','#eaa424'));el(g,24,17.6,1.7,1.7,'#7a4c10');rr(g,23.2,18,1.6,3.6,.8,'#7a4c10')}
 else{for(const x of [8,40])put2(g,bush('#5cb05c',1),x,28,.55);drawFruit(g,V[M[a].pool[0][0]],24,16,8)}})}
const put2=(g,s,x,y,k)=>g.drawImage(s,x-s.wu*k/2,y-s.hu*k,s.wu*k,s.hu*k);
function pill(x,y,w,h,c){rr(X,x-w/2,y-h/2,w,h,h/2,c)}
function text(s,x,y,c,size=10){X.font=`900 ${size}px ${FONT}`;X.textAlign='center';X.textBaseline='alphabetic';
 if(/^[+\d]/.test(s)&&!/콤보|층/.test(s)){X.lineJoin='round';X.lineWidth=3.2;X.strokeStyle=INK;X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y);return}
 X.font=`800 ${size-1.6}px ${FONT}`;const w=X.measureText(s).width+11,paper=c=='#fff',off=c=='#cfc6b8';x=Math.max(cam.x+w/2+3,Math.min(cam.x+VW-w/2-3,x));
 rr(X,x-w/2-1.1,y-10.9,w+2.2,15.2,7.6,INK);rr(X,x-w/2,y-9.8,w,13,6.5,paper?'#fff6e2':off?'#d8cab0':'#6a4430');X.fillStyle=paper?INK:off?'#806c56':c;X.fillText(s,x,y)}
function bar(x,y,w,k,c){rr(X,x-w/2-1.3,y-1.3,w+2.6,6,3,INK);rr(X,x-w/2,y,w,3.4,1.7,'#e8d4b0');if(k>0)rr(X,x-w/2,y,Math.max(3.4,w*k),3.4,1.7,c);rr(X,x-w/2+1,y+.5,Math.max(1,w*k-2),1,.5,'rgba(255,255,255,.55)')}
function draw(o){const big=o.type=='crop';if(big){X.save();X.translate(o.x,o.y);X.scale(1.22,1.22);X.translate(-o.x,-o.y)}drawO(o);if(big)X.restore()}
function drawO(o){if(o.type=='crop'&&(o.x<cam.x-36||o.x>cam.x+VW+36||o.y<cam.y-10||o.y>cam.y+VH+70))return;const now=performance.now(),sx=o.shake?Math.sin(now/18)*1.8:0,x=o.x+sx,y=o.y;
 if(o.type=='crop'){if(o.dead){blit(stump(),x,y+5,false,.9);return}shadow(o.x,o.y+4.5,17,5.5);
  if(o.sd==null)o.sd=Math.random()*3|0;const sp=treeSprite(o.v,TH[area].deco,!!o.gold,o.sd),sq=o.shake?1-o.shake*.4:1,sway=Math.sin(now/800+o.x)*.016+(o.shake?Math.sin(now/26)*o.shake*.6:0);
  if(o.gold){const f=X.createRadialGradient(x,y-23,4,x,y-23,32);f.addColorStop(0,'rgba(255,224,80,.6)');f.addColorStop(1,'rgba(255,224,80,0)');disc(f,x,y-23,32)}
  X.save();X.translate(x,y+6);X.transform(1,0,sway,sq,0,0);X.drawImage(sp,-22,-52,44,52);X.restore();
  if(o.gold)for(let i=0;i<4;i++){const a=now/500+i*1.57;spark(x+Math.cos(a)*21,y-23+Math.sin(a)*18,1.4+Math.sin(now/130+i),'#fffbe0')}
  else if(V[o.v].shine&&(now/260+o.x|0)%3==0)spark(x+11,y-34,2.2);
  if(o.hp<o.max)bar(x,y-48,26,o.hp/o.max,'#ffb838')}
 else if(o.type=='chest'){shadow(x,y+4,12);const b=Math.abs(Math.sin(now/260))*3;blit(chestSprite(),x,y+5-b);spark(x+12,y-15-b,2+Math.sin(now/150),'#fff6b0');text('보물상자',x,y-22-b,'#ffe23d',8.2)}
 else if(o.type=='gate'){const lock=!unlocked(o.to),secret=lock&&o.to>=MAIN;shadow(x,y+7,22,8);blit(gateSprite(o.to,lock,secret),x,y+14+(lock?0:Math.sin(now/500+o.to)*.6));text(secret?'??? 숨은 밭':M[o.to].n,x,y-21,lock?'#cfc6b8':'#fff',8.2);if(!lock){const n=Math.min(5,S.badge[o.to]);}}
 else if(o.type=='next'){drawHole(x,y)}
 else if(o.type=='boss'){const br=Math.sin(now/240),sp=bossSprite(area);shadow(x,y+21,29,8);X.save();X.translate(x,y+23);X.scale((o.dir<0?-1:1)*(1-br*.025),1+br*.035);X.drawImage(sp,-43-26*.768,-74-10*.768+(AREA[area].look==5?br*2:0),168*.768,118*.768);X.restore();
  if(o.shake){const f=X.createRadialGradient(x,y-6,2,x,y-6,32);f.addColorStop(0,'rgba(255,255,230,.5)');f.addColorStop(1,'rgba(255,255,230,0)');disc(f,x,y-6,32)}
  if(o.stun)for(let i=0;i<3;i++){const a=now/200+i*2.1;spark(x+Math.cos(a)*18,y-38+Math.sin(a)*4,3,'#9fe0ff')}
  }}
function ambience(){const t=performance.now(),D=area<0?'village':TH[area].deco;
 if(D=='snow'&&wx!=3)for(let i=0;i<24;i++)disc('rgba(255,255,255,.95)',(i*61+Math.sin(t/600+i)*8+240)%VW,(i*83+t/42)%VH,.8+i%3*.4);
 const f=X.createRadialGradient(VW*.25,0,10,VW*.25,0,VH);f.addColorStop(0,D=='sunrise'?'rgba(255,170,110,.22)':'rgba(255,244,190,.2)');f.addColorStop(.6,'rgba(255,244,190,0)');f.addColorStop(1,'rgba(40,30,90,.12)');X.fillStyle=f;X.fillRect(0,0,VW,VH)}
function sceneDraw(){X.setTransform(SC,0,0,SC,0,0);X.lineCap=X.lineJoin='round';
 cam.x=boss||area<0?0:Math.max(-96,Math.min(W-VW+34,me.x-VW/2));const lo=area<0?-40:-52,hi=H-VH+(boss?82:128);cam.y=hi<=lo?(H-VH)/2:Math.max(lo,Math.min(hi,me.y-VH*(boss?.52:.45)));
 const g0=bgSheet();X.fillStyle=BG.base;X.fillRect(0,0,VW,VH);X.save();const q=quake&&!S.noshake?Math.random()*6-3:0;X.translate(q-cam.x,-q-cam.y);ground();drawHaz();
 const list=objs.map(o=>[o.y,()=>draw(o)]);list.push([me.y,person]);if(area>=0)for(const k of FOL)if(S.pet[k])list.push([PETPOS[k].y,()=>petDraw(k)]);if(S.pet.sam&&area>=0)list.push([sam.y,uncle]);if(area<0)list.push([54,()=>{house(120,50);text(doneJobs()?`귤 창고 · 완성 ${doneJobs()}`:'귤 창고',120,19,doneJobs()?'#ffe23d':'#fff',8.2)}]);
 list.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const p of bits){if(p.f!=null)fruit(p.f,p.x,p.y,3);else if(p.c=='#3f9a48')el(X,p.x,p.y,2.4,1.2,'#7cd06a',p.x);else spark(p.x,p.y,1.5,p.c)}
 later_.splice(0).forEach(f=>f());X.restore();
 ambience();hud();
 const t=performance.now();if(wx==1||wx==2){if(wx==2)R('rgba(40,40,90,.22)',0,0,VW,VH);const n=wx==2?90:48;X.strokeStyle='rgba(225,242,255,.6)';X.lineWidth=.7;X.beginPath();for(let i=0;i<n;i++){const x=(i*61+t/(wx==2?3:14))%VW,y=(i*83+t/2.4)%VH;X.moveTo(x,y);X.lineTo(x+(wx==2?5:1.4),y+(wx==2?5:9))}X.stroke()}
 if(wx==3)for(let i=0;i<60;i++)disc('rgba(255,255,255,.9)',(i*61+Math.sin(t/600+i)*8+240)%VW,(i*83+t/(24+i%3*9))%VH,.8+i%3*.45);
 if(wave){const y=VH*wave/.8-60;R('rgba(70,180,240,.45)',0,y,VW,60);for(let i=0;i<28;i++)disc('rgba(255,255,255,.85)',i*9,y+Math.sin(i+t/80)*4,4)}
 if(flash)R(`rgba(255,248,205,${flash*1.5})`,0,0,VW,VH);
 }
/* frame order: town height fix -> scene -> particles -> combo pill -> boss gimmick overlay */
/* day clock: 5 real minutes = 1 day (dawn, day, sunset, night); S.t0 anchors it, so it also runs while away */
const DAYS=300000,DK=[[0,[90,110,190,.3]],[.1,[255,170,130,.2]],[.2,[255,255,255,0]],[.55,[255,255,255,0]],[.65,[255,95,40,.3]],[.75,[40,35,120,.48]],[.9,[15,15,85,.58]],[1,[90,110,190,.3]]];
const dayT=()=>(Date.now()-(S.t0||(S.t0=Date.now()-.3*DAYS)))/DAYS,dayNo=()=>Math.floor(dayT()),dayF=()=>dayT()-dayNo();
const phaseName=f=>f<.18?'새벽':f<.58?'낮':f<.72?'일몰':'밤';
const hr=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* daily event: about half of all days have one (hash of the day number) */
const DEV=[['풍년','수익 +15%'],['황금 아침','황금 나무 ×2'],['보물의 날','보물상자 자주'],['장날','재료 ×1.5'],['숙성의 날','가공 시간 -30%'],['귤씨 바람','귤씨 보상 +50%'],['삼춘 응원','삼춘 힘 ×2']];
const EVSAY=[['풍년이라 나무가 휘었네','오늘은 값이 좋다더라','복이 넘치는 날이로다','큰 파도 같은 풍년이오'],
 ['아침 햇살에 황금 나무가 번쩍!','황금 나무 놓치지 마라','금빛은 복의 빛이니라','바닷속에도 금빛이 비쳤소'],
 ['오늘은 보물상자가 잘 열려','땅속에 뭔가 묻혀 있대','숨은 보물이 눈뜨는 날','용궁 보물도 들썩이오'],
 ['장날이라 재료가 잘 팔려','장 구경 다녀왔니?','장터에도 복이 모이는구나','바다 장터가 열렸소'],
 ['오늘은 숙성이 빨라지는 날','항아리가 잘 익겠구나','익는 것도 복이로다','바다 소금이 잘 듭니다'],
 ['바람 타고 귤씨가 날아와','바람 좋다! 귤씨 줍자','바람에도 복이 실렸네','물결에 씨앗이 실려 왔소'],
 ['삼춘이 오늘 힘이 넘치네','삼춘 응원하러 왔구나','삼춘께도 복을 내리노라','삼춘 소문이 바다에 닿았소']];
const npcSay=i=>evId()>=0&&EVSAY[evId()]?EVSAY[evId()][i]:NPCS[i].say,giftReady=()=>evId()>=0&&S.evGift!==dayNo();
function giftTake(){if(!giftReady())return;S.evGift=dayNo();const e=evId(),m=Math.round(V[M[Math.max(0,Math.min(S.open-1,MAIN-1))].pool[0][0]].p*3*skillMul());let t;
 if(e==0||e==6){S.money+=m;t=`${fmt(m)}원`}else if(e==3){const q=Math.ceil(CAP()*.25);S.mat+=q;t=`가공 재료 ${fmt(q)}`}else if(e==4){S.jars.forEach(j=>j.end-=600000);t='가공 10분 단축'}else{const q=[0,3,4,0,0,5][e];S.seed+=q;t=`귤씨 ${q}`}
 toast(`${DEV[e][0]} 선물 · ${t}`);sfx.coin();head();save()}
let evC=[-9,-1];const evId=()=>{const d=dayNo();if(evC[0]!=d)evC=[d,hr(d*3.77+5.1)<.4?Math.floor(hr(d*9.13+2.2)*DEV.length):-1];return evC[1]};
const singerHere=()=>CON.on||hr(dayNo()*7.31+(S.t0||0)%9973)<.1;
let lastDay=-1;
function skyTint(){const f=dayF();let k=1;while(DK[k][0]<f)k++;const a=DK[k-1],b=DK[k],u=(f-a[0])/(b[0]-a[0]),c=a[1].map((v,i)=>v+(b[1][i]-v)*u),al=c[3]*.5*(boss?.6:1);if(al<.01)return;X.setTransform(SC,0,0,SC,0,0);X.fillStyle=`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${al})`;X.fillRect(0,0,VW,VH)}
function dayTick(){if(area<0){const has=objs.find(o=>o.singer),w=singerHere();if(has&&!w)objs.splice(objs.indexOf(has),1);else if(!has&&w)objs.push({type:'npc',singer:1,i:-1,x:120,y:92})}
 const dn=dayNo();if(lastDay!=dn){if(lastDay>=0){const e=evId(),m=[e>=0?`${DEV[e][0]} · ${DEV[e][1]}`:'',singerHere()?'가수 이건희 방문':''].filter(Boolean).join(' / ');if(m)toast('오늘은 '+m)}lastDay=dn}}
const EVC=[[255,215,90,.07],[255,196,50,.09],[110,200,255,.06],[255,140,90,.06],[190,120,255,.07],[110,255,150,.06],[255,120,160,.06]];
function evFx(){const e=evId();if(e<0)return;const c=EVC[e],t=performance.now();X.setTransform(SC,0,0,SC,0,0);X.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${c[3]*.6})`;X.fillRect(0,0,VW,VH);X.globalAlpha=.6;for(let i=0;i<16;i++){const x=((i*47+Math.sin(t/900+i)*10)%VW+VW)%VW,y=VH-((t/40+i*53)%(VH+20));disc(`rgb(${c[0]},${c[1]},${c[2]})`,x,y,1.2+i%3*.5)}X.globalAlpha=1}
function render2(){if(area<0&&!boss&&H!=villageH()){H=villageH();BG.key=''}sceneDraw();skyTint();evFx();fxDraw();X.save();X.setTransform(SC,0,0,SC,0,0);X.translate(-cam.x,-cam.y);for(const p of pops)popText(p);X.restore();comboPill();bossFx()}
function comboPill(){const e=$('combo'),on=combo>1&&area>=0;if(e.hidden==on)e.hidden=!on;if(on){const s=`${combo}콤보 +${Math.min(100,(combo-1)*2)}%`;if(e.dataset.s!=s){e.dataset.s=s;e.firstChild.textContent=s}e.style.setProperty('--t',Math.max(0,Math.min(1,comboT/3.5)))}}

/* ===== first minutes: tutorial, goal line, menu unlocking, boss forecast, hold-to-buy ===== */
/* ultimate damage: no boss cap; the base coefficient is lowered instead (was 2+ulv*.5) */
const ult1=()=>dmg()*(1.2+S.it.ulv*.3)*COS[S.wear].m;
const TABS={inv:()=>S.tut>=1,map:()=>true,help:()=>true,ach:()=>S.tut>=1,up:()=>S.tut>=1,dex:()=>Object.keys(S.dex).length>=3||S.badge.some(b=>b),gear:()=>S.badge.some(b=>b),pet:()=>S.badge.some(b=>b)&&S.money>=2000||S.pet.sam>0,proc:()=>S.open>=3,re:()=>total()>=60||S.re>0};
function tabs(quiet){let fresh_=null;for(const k in TABS){if(!S.tabs[k]&&TABS[k]()){S.tabs[k]=1;if(k!='map'&&!quiet){S.news[k]=1;fresh_=k}}}
 document.querySelectorAll('nav button').forEach(b=>{const k=b.dataset.tab;b.hidden=!S.tabs[k];b.classList.toggle('new',!!S.news[k])});
 if(fresh_)sfx.gold()}
let G_={s:'',w:''};
function guide(){if(S.tut==0&&Object.keys(S.dex).length)S.tut=1;if(S.tut==2)S.tut=3;
 G_=goal();const el=$('goaltx');if(el.textContent!=G_.s)el.textContent=G_.s;$('goalgo').hidden=!(G_.w=='go'||G_.w=='buy'&&!opened);
 $('ult').hidden=S.tut<3;$('home').hidden=S.tut<1;
 $('ult').classList.toggle('hint',G_.w=='ult');
 $('ups').querySelector('[data-u=pow]').classList.toggle('hint',G_.w=='buy'&&S.tut==1);hudUps();
 const b=$('panel').querySelector('[data-a="s:pow"]');if(b)b.classList.toggle('hint',G_.w=='buy'&&S.tut==1);tabs()}
$('goal').onclick=()=>{if(G_.w=='go'){go(G_.a,S.lift[G_.a]>=FLOORS?FLOORS:0)}else if(G_.w=='buy'){openSheet('up')}guide()};
/* hold a buy button to repeat */
let rep=null;const stopRep=()=>{clearTimeout(rep);rep=null};
$('panel').addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-c]');if(!b||!/^[sip]:/.test(b.dataset.a))return;const a=b.dataset.a;let n=0;stopRep();
 const tick=()=>{const t=$('panel').querySelector(`[data-a="${a}"]`);if(!t||t.disabled||n++>200)return stopRep();t.click();rep=setTimeout(tick,Math.max(55,140-n*6))};rep=setTimeout(tick,420)});
['pointerup','pointercancel','touchend','blur'].forEach(n=>addEventListener(n,stopRep));$('panel').addEventListener('scroll',stopRep);$('panel').addEventListener('contextmenu',e=>e.preventDefault());
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.news[b.dataset.tab]=0;guide()}});

/* ===== v6: deep floors, descend holes, boss patterns, 4 upgrades ===== */
const FLOORS=5;
let fhit=0,php=100,inv=0,idle=0,haz=[],queue=[],atk='',atkT=0,hurtT=0;
const clampX=x=>Math.max(16,Math.min(W-16,x)),clampY=y=>Math.max(40,Math.min(H-16,y));
function go(a,f){const isBoss=a>=0&&a!=TOWER&&f>=FLOORS;W=a<0||isBoss?240:480;H=a<0?villageH():isBoss?Math.max(330,(VH||0)-82):640;BG.key='';
 area=a;floor=f;objs=[];got=0;boss=null;pops=[];bits=[];me.target=null;combo=0;haz=[];queue=[];atk='';php=100;inv=0;
 const from=lastArea;lastArea=a<0?from:a;
 me.x=me.tx=a<0?VX:W/2;me.y=me.ty=a<0?(from>=0&&from<N?gatePos(from)[1]+26:124):isBoss?270:H-40;sam.x=me.x-22;sam.y=me.y;sam.t=null;petsPlace();
 if(a>=0&&a<N&&f>S.lift[a])S.lift[a]=Math.min(f,FLOORS);
 if(a<0){for(const i of vis()){const [x,y]=gatePos(i);objs.push({type:'gate',x,y,to:i})}objs.push({type:'store',x:120,y:56});if(singerHere())objs.push({type:'npc',singer:1,i:-1,x:120,y:92});for(let i=0;i<NPCS.length;i++)if(npcOpen(i))objs.push({type:'npc',i,x:NPCS[i].x,y:NPCS[i].y})}
 else if(!isBoss){for(let r=0;r<9;r++)for(let c=0;c<7;c++){const x=45+c*65+Math.random()*18-9,y=82+r*65+Math.random()*14-7;if(Math.random()<.12||x>W-28||y>H-24||Math.abs(x-W/2)<46&&y>H-110)continue;objs.push(crop({type:'crop',x,y}))}}
 else{fhit=0;boss={type:'boss',x:120,y:120,hp:AREA[a].hp,max:AREA[a].hp,t:100,dir:1,stun:0,cd:1.6,pi:0,charge:null};objs=[boss];sfx.boom()}
 head();render();if(isBoss){atk=`${AREA[a].boss} 등장`;atkT=1.5;$('toast').classList.remove('on')}else $('toast').classList.remove('on')}
const left=()=>objs.filter(o=>o.type=='crop'&&!o.dead).length;
function headInfo(){$('title').textContent=(area<0?'우리 마을':M[area].n)+(boss?'':' · '+phaseName(dayF()));
 const st=area<0?`Lv.${fmt(level())}`:boss?`보스전 ${Math.max(0,boss.t).toFixed(0)}초`:area==TOWER?`지하 ${floor+1}층 · 최고 ${S.best}`:`${floor+1}/${FLOORS}층 · 나무 ${left()}`;
 $('sub').textContent=st+(S.conDay===dayNo()?' · 수익+20%':'')+(evId()>=0?' · '+DEV[evId()][0]:'');$('money').textContent=fmt(S.money)+'원'}
/* HUD refresh: title/level -> upgrade rows -> boss bar & floor dots */
function head(){headInfo();hudUps();headBars()}
function headBars(){$('app').classList.toggle('fight',!!boss);$('app').classList.toggle('town',area<0);const bb=$('bossbar'),dots=$('dots');bb.hidden=!boss;
 if(boss){$('bbn').textContent=AREA[area].boss;$('bbt').textContent=`${Math.max(0,Math.ceil(boss.t))}초`;$('bbf').style.width=Math.max(0,boss.hp/boss.max*100)+'%';$('bbt').classList.toggle('low',boss.t<15)}
 const show=area>=0&&area!=TOWER&&!boss;dots.hidden=!show;if(show){const key=area+'_'+floor;if(dots.dataset.k!=key){dots.dataset.k=key;dots.innerHTML=Array.from({length:FLOORS+1},(_,i)=>`<i class="${i<floor?'done':i==floor?'now':''}${i==FLOORS?' boss':''}"></i>`).join('')}}
 $('sub').textContent=area<0?'':boss?'':area==TOWER?`지하 ${floor+1}층`:`남은 나무 ${left()}`}
function harvest(o){const v=V[o.v];let b=8+Math.random()*5+Math.min(4,eff('skl')*.04);const jack=Math.random()<.04;if(jack)b=18+Math.random()*3;b=Math.round(b*10)/10;
 combo=comboT>0?combo+1:1;comboT=3.5+S.pet.dog*.25;
 const price=Math.round(v.p/4*(area==0?1.2:.9)*1.1*pm(floor)*skillMul()*Math.pow(b/11,2)*(jack?3:1)*(o.gold?8:1)*(wx==2?2:1)*(1+Math.min(50,combo-1)*.02));
 const d=S.dex[o.v];S.dex[o.v]={c:(d?d.c:0)+1,b:Math.max(d?d.b:0,b),p:Math.max(d?d.p:0,price)};
 S.money+=price;S.stat.h++;S.stat.m+=price;S.stat.combo=Math.max(S.stat.combo,combo);if(jack)S.stat.jack++;if(o.gold)S.stat.gold++;if(M[area].pool.findIndex(p=>p[0]==o.v)>=4)S.stat.rare++;if(Math.random()<MATP){const q=Math.ceil(matQty(o.v)*(evId()==3?1.5:1));S.mat+=q;pop(`재료 +${fmt(q)}`,o.x,o.y-60,'#b8ff8a')}quest('h');pop(`+${fmt(price)}`,o.x,o.y-24,jack||o.gold?'#ffe23d':'#fff');burst(o.x,o.y-18,o.gold?16:6,o.v);sfx.pop(combo);
 if(o.gold){const n=2+Math.floor(Math.random()*4);S.seed+=n;quest('g');quake=.3;flash=.25;sfx.gold();toast(`황금 나무! 귤씨 +${n}`)}
 else if(!d){if(tab=='dex')render()}else if(jack){quake=.2;pop(`${b}Brix 대박!`,o.x,o.y-42,'#ffe23d')}
 o.dead=1;if(me.target==o)me.target=null;got++;
 if(!objs.some(g=>g.type=='next')&&(left()==0||got>=4&&Math.random()<(.03+(got-4)*.012)*(wx==1?1.5:1))){objs.splice(objs.indexOf(o),1);objs.push({type:'next',x:o.x,y:o.y});quake=.25;sfx.gold();burst(o.x,o.y-6,14,null,'#ffe23d');toast(area!=TOWER&&floor==FLOORS-1?`보스에게 가는 입구 발견! ${forecast(area).s}`:'입구 발견!')}
 head();save()}
function arrive(o){if(o.type=='gate'){if(unlocked(o.to))go(o.to,0);else{toast(o.to<MAIN?`${AREA[o.to-1].boss} 격파시 개방`:`숨은 밭 조건: ${HID[o.to-MAIN].t}`);me.target=null}}
 else if(o.type=='next'){if(area==TOWER){const nb=floor+1>S.best;twRun=floor+1;S.best=Math.max(S.best,floor+1);if((floor+1)%5==0){S.seed+=10;toast(`${floor+1}층 돌파! 귤씨 +10${nb?' · 신기록':''}`)}else if(nb)toast(`신기록 ${floor+1}층!`)}go(area,floor+1);save()}
 else if(o.type=='chest')openChest(o)
 else if(o.type=='npc'){me.target=null;if(o.singer)concertStart();else{giftTake();openSheet('ach')}}
 else if(o.type=='store'){me.target=null;if(S.tabs.proc)openSheet('proc');else toast('3지역 개방시')}}
function nearest(){let best=null,bd=1e9;for(const o of objs){if(o.type=='gate'||o.type=='store'||o.type=='npc'||o.dead)continue;if(o.type=='next'||o.type=='chest')return o;const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<bd){bd=d;best=o}}return best}

/* boss attacks: each boss shape repeats a fixed order */
const warnT=()=>Math.max(.86,1.32-EQ(area)*.025),dif=()=>Math.min(1,EQ(area)/19);
const addC=(x,y,r,o={})=>haz.push(mk(Object.assign({k:'c',x:clampX(x),y:clampY(y),r,t:0,warn:warnT(),dur:.25,dmg:20},o)));
const addL=(x1,y1,x2,y2,w,o={})=>{const h=mk(Object.assign({k:'l',x1,y1,x2,y2,w,t:0,warn:warnT(),dur:.3,dmg:22},o));haz.push(h);return h};
let SOFT=0;const mk=h=>{if(SOFT){h.dmg=Math.round(h.dmg*.78);h.warn+=.2}return h};
const addR=(x,y,r1,r2,o={})=>haz.push(mk(Object.assign({k:'r',x,y,r1,r2,t:0,warn:warnT()+.2,dur:.3,dmg:22},o)));
const later=(s,fn)=>queue.push({t:s,fn:SOFT?()=>{SOFT=1;try{fn()}finally{SOFT=0}}:fn});
function charge(){const dx=me.x-boss.x,dy=me.y-boss.y,d=Math.hypot(dx,dy)||1,x=clampX(boss.x+dx/d*400),y=clampY(boss.y+dy/d*400),h=addL(boss.x,boss.y,x,y,17,{dur:.4});boss.charge={h,sx:boss.x,sy:boss.y}}
const ring3=()=>{for(let i=0;i<3;i++)addC(me.x+Math.cos(i*2.1)*34,me.y+Math.sin(i*2.1)*34,19)};
const ATK=[
 [['급강하',charge],['깃털 던지기',()=>ring3()],['급강하',charge]],
 [['돌진',charge],['두 번 돌진',()=>{charge();later(warnT()+1,charge)}],['발구르기',()=>addR(boss.x,boss.y,0,68)]],
 [['방망이 세 번',()=>{for(let i=0;i<3;i++)later(i*.5,()=>addC(me.x,me.y,25))}],['도깨비불 고리',()=>addR(boss.x,boss.y,36,94)],['돌진',charge]],
 [['눈보라',()=>{for(let i=0;i<13;i++)later(i*.09,()=>addC(24+Math.random()*192,60+Math.random()*250,18))}],['왕눈덩이',()=>addC(me.x,me.y,46,{dmg:30})],['얼음 고리',()=>addR(boss.x,boss.y,40,110)]],
 [['독 웅덩이',()=>{addC(me.x,me.y,24,{dur:4,dmg:12,pool:1});for(let i=0;i<3;i++)addC(30+Math.random()*180,80+Math.random()*220,22,{dur:4,dmg:12,pool:1})}],['몸통 휩쓸기',()=>addL(0,me.y,240,me.y,18)],['돌진',charge]],
 [['바닷바람',()=>{for(let i=0;i<7;i+=2)addL(0,62+i*40,240,62+i*40,19);later(warnT()+.5,()=>{for(let i=1;i<7;i+=2)addL(0,62+i*40,240,62+i*40,19)})}],['급강하',charge],['깃털 던지기',()=>ring3()]],
 [['다리 내려치기',()=>{addL(me.x,20,me.x,320,15);addL(0,me.y,240,me.y,15)}],['먹물 고리',()=>addR(boss.x,boss.y,42,150)],['대각선 휘감기',()=>{addL(me.x-150,me.y-150,me.x+150,me.y+150,14);addL(me.x-150,me.y+150,me.x+150,me.y-150,14)}]]];
/* shared pattern library: every boss mixes its own signature moves (ATK) with a different slice of these, and the order is random (no 3-move loop) */
const AN=()=>Math.atan2(me.y-boss.y,me.x-boss.x),ray=(a,w=10)=>addL(boss.x,boss.y,boss.x+Math.cos(a)*420,boss.y+Math.sin(a)*420,w),ri=n=>Math.floor(Math.random()*n);
const SH0=[
 ['부채꼴',()=>{const a=AN();for(const d of [-.99,-.66,-.33,.33,.66,.99])ray(a+d,9)}],
 ['회전 광선',()=>{const a0=Math.random()*3;for(let i=0;i<4;i++)ray(a0+i*1.571);later(warnT()+.5,()=>{for(let i=0;i<4;i++)ray(a0+.785+i*1.571)})}],
 ['추격 연타',()=>{for(let i=0;i<2+Math.round(dif()*3);i++)later(i*.65,()=>addC(me.x,me.y,18))}],
 ['가두리',()=>{const x=me.x,y=me.y;for(let i=0;i<4;i++)addC(x+Math.cos(i*1.571)*40,y+Math.sin(i*1.571)*40,16);later(.5,()=>addC(x,y,17))}],
 ['빈틈 가로줄',()=>{const gap=Math.max(0,Math.min(4,Math.round((me.y-92)/44)+ri(3)-1));for(let i=0;i<6;i++)if(i!=gap&&i!=gap+1)addL(0,70+i*44,240,70+i*44,16)}],
 ['세로 레이저',()=>{const gap=Math.max(0,Math.min(3,Math.round((me.x-48)/48)+ri(3)-1));for(let i=0;i<5;i++)if(i!=gap&&i!=gap+1)addL(24+i*48,30,24+i*48,H-16,15)}],
 ['지뢰밭',()=>{for(let i=0;i<5;i++){const [x,y]=far(30,170);addC(x,y,20,{dur:3.2,dmg:12,pool:1})}}],
 ['이중 고리',()=>{addR(boss.x,boss.y,0,48);later(warnT()*.9,()=>addR(boss.x,boss.y,72,120))}],
 ['내려찍기 연타',()=>{for(let i=0;i<2;i++)later(i*1.1,()=>addR(me.x,me.y,0,28+i*8,{warn:warnT()}))}],
 ['번개 줄',()=>{const x=me.x;for(let i=-1;i<=1;i++)later(Math.abs(i)*.45,()=>addL(clampX(x+i*58),30,clampX(x+i*58),H-16,12))}],
 ['X자 베기',()=>{addL(boss.x-170,boss.y-170,boss.x+170,boss.y+170,13);addL(boss.x-170,boss.y+170,boss.x+170,boss.y-170,13);later(warnT()+.5,charge)}]];
const SH=SH0.map(([n,f])=>[n,()=>{SOFT=1;try{f()}finally{SOFT=0}}]);
/* boss-concept moves: each boss gets two that fit its animal/theme */
const vl=(x,w=12)=>addL(x,30,x,H-16,w);
const CX0={
 '깃털 비':()=>{for(let w=0;w<1+Math.round(dif()*2);w++)later(w*.75,()=>{vl(me.x,8);for(let i=0;i<1+Math.round(dif()*2);i++)vl(clampX(me.x+ri(170)-85),8)})},
 '반짝이 함정':()=>{for(let i=0;i<4;i++)later(i*.3,()=>{const a=Math.random()*6.28,r=28+ri(50);addC(me.x+Math.cos(a)*r,me.y+Math.sin(a)*r,19)})},
 '흙먼지 돌진':()=>{charge();later(warnT()+.6,()=>addR(boss.x,boss.y,0,58))},
 '나무 쓰러뜨리기':()=>{const d=Math.random()<.5;for(let i=0;i<6;i++)later(i*.34,()=>vl(24+(d?i:5-i)*40,12))},
 '도깨비불 소환':()=>{for(let i=0;i<4;i++)addC(boss.x+Math.cos(i*1.571+.4)*54,boss.y+Math.sin(i*1.571+.4)*46,15,{dur:3.4,dmg:10,pool:1});addC(me.x,me.y,19)},
 '억새 바람':()=>{for(let i=0;i<5;i++)later(i*.28,()=>addL(0,50+i*52,240,92+i*52,13))},
 '급강하 연타':()=>{charge();later(warnT()+.9,charge)},
 '파도 줄':()=>{for(let i=0;i<3;i++)later(i*.6,()=>{const y=70+ri(5)*44;addL(0,y,240,y,15)})},
 '먹물 발사':()=>{for(let i=0;i<3;i++){const [x,y]=far(25,110);addC(x,y,24,{dur:4,dmg:10,pool:1})}addC(me.x,me.y,20)},
 '다리 휘감기':()=>{const a0=Math.random()*6.28;for(let i=0;i<6;i++)later(i*.16,()=>ray(a0+i*.52,9))},
 '몸통 굴리기':()=>{const y=me.y;for(let i=0;i<3;i++)later(i*.55,()=>{const yy=clampY(y+(i-1)*66);addL(0,yy,240,yy,16)})},
 '독 흔적':()=>{for(let i=0;i<5;i++){const t=(i+1)/6;addC(boss.x+(me.x-boss.x)*t,boss.y+(me.y-boss.y)*t,16,{dur:3,dmg:10,pool:1,warn:warnT()+i*.12})}},
 '눈덩이 굴리기':()=>{for(let i=0;i<2;i++)later(i*.7,()=>{const x=me.x+(i?-1:1)*40;addL(x-60,30,x+60,H-16,16)})},
 '얼음 기둥':()=>{for(let i=0;i<4+Math.round(dif()*3);i++)later(i*.2,()=>{const a=i*1.05+Math.random(),r=38+i*7;addC(me.x+Math.cos(a)*r,me.y+Math.sin(a)*r,14)})},
 '빛줄기':()=>{for(let i=0;i<3;i++)later(i*.55,()=>vl(clampX(me.x+(i-1)*66),17))},
 '대포':()=>{for(let i=0;i<3+Math.round(dif()*2);i++)later(i*.45,()=>{const y=clampY(me.y+ri(120)-60);addL(0,y,240,y,11)})},
 '충격파':()=>{addR(boss.x,boss.y,0,50);later(warnT()*.8,()=>addR(boss.x,boss.y,66,112))},
 '폭탄 비':()=>{for(let i=0;i<5+Math.round(dif()*5);i++)later(i*.14,()=>addC(me.x+ri(150)-75,me.y+ri(150)-75,15))},
 '여덟 다리':()=>{const a0=Math.random()*1.5;for(let i=0;i<8;i++)ray(a0+i*.785,8)},
 '벼락':()=>{addC(me.x,me.y,14);for(let i=0;i<5;i++)later(.2+i*.25,()=>addC(me.x+ri(120)-60,me.y+ri(120)-60,13))}};
const CX={};for(const k in CX0)CX[k]=[k,()=>{SOFT=1;try{CX0[k]()}finally{SOFT=0}}];
const CXN=[['깃털 비','반짝이 함정'],['흙먼지 돌진','나무 쓰러뜨리기'],['도깨비불 소환','억새 바람'],['급강하 연타','파도 줄'],['먹물 발사','다리 휘감기'],['몸통 굴리기','독 흔적'],['눈덩이 굴리기','얼음 기둥'],['독 흔적','파도 줄'],['빛줄기','깃털 비'],['대포','급강하 연타'],['나무 쓰러뜨리기','흙먼지 돌진'],['충격파','눈덩이 굴리기'],['억새 바람','급강하 연타'],['독 흔적','다리 휘감기'],['도깨비불 소환','빛줄기'],['급강하 연타','폭탄 비'],['억새 바람','도깨비불 소환'],['대포','여덟 다리'],['충격파','눈덩이 굴리기'],['얼음 기둥','벼락'],['몸통 굴리기','독 흔적'],['폭탄 비','급강하 연타'],['여덟 다리','먹물 발사'],['벼락','도깨비불 소환']];
function atkPool(){const sig=ATK[AREA[area].look],ph=boss.g?boss.g.ph:1,n=ph==1?1:ph==2?2:3,st=(area*3)%SH.length,sh=[],cx=(CXN[area]||[]).map(k=>CX[k]);for(let k=0;k<n;k++)sh.push(SH[(st+k)%SH.length]);return sig.concat(sig.slice(0,ph>1?1:0),cx,cx,sh)}
function pickAtk(){const pool=atkPool(),h=boss.hist||(boss.hist=[]);let c=pool.filter(a=>!h.includes(a[0]));if(!c.length)c=pool;const a=c[ri(c.length)];h.push(a[0]);if(h.length>2)h.shift();return a}
function segD(px_,py_,h){const dx=h.x2-h.x1,dy=h.y2-h.y1,k=Math.max(0,Math.min(1,((px_-h.x1)*dx+(py_-h.y1)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px_-h.x1-dx*k,py_-h.y1-dy*k)}
/* hitbox = exactly the drawn red shape (ellipse r × .87r, line half-width w); the player counts as a point at the feet */
function inside(h,x,y){if(h.k=='c')return Math.hypot(x-h.x,(y-h.y)*1.15)<h.r;if(h.k=='l')return segD(x,y,h)<h.w;const d=Math.hypot(x-h.x,(y-h.y)*1.15);return d>=h.r1&&d<h.r2}
function bossAI(dt){boss.t-=dt;boss.stun=Math.max(0,boss.stun-dt);const c=boss.charge;
 if(c){if(c.h.t>=c.h.warn){const k=Math.min(1,(c.h.t-c.h.warn)/c.h.dur);boss.x=c.sx+(c.h.x2-c.sx)*k;boss.y=c.sy+(c.h.y2-c.sy)*k}if(c.h.t>=c.h.warn+c.h.dur){boss.charge=null}}
 else if(!boss.stun){if(Math.hypot(120-boss.x,120-boss.y)>3){const k=Math.min(1,dt*2.5);boss.x+=(120-boss.x)*k;boss.y+=(120-boss.y)*k}else{boss.x=120+Math.sin(boss.t*.9)*2;}
  boss.cd-=dt;if(boss.cd<=0&&!queue.length&&!haz.some(h=>!h.pool)){const a=pickAtk();boss.pi++;atk=a[0];atkT=1.4;a[1]();sfx.warn();boss.cd=Math.max(1.15,2.3-EQ(area)*.06)}}
 for(const q of queue)q.t-=dt;const due=queue.filter(q=>q.t<=0);queue=queue.filter(q=>q.t>0);due.forEach(q=>q.fn());
 inv-=dt;for(const h of haz){h.t+=dt;if(h.t>=h.warn&&h.t<h.warn+h.dur){if(!h.boom){h.boom=1;if(!h.pool){quake=Math.max(quake,.15);sfx.slam()}}
   if(inv<=0&&inside(h,me.x,me.y)){php-=Math.round((h.dmg-1)*(1+Math.min(area,15)*.03)*hurtK());inv=.85;hurtT=.35;fhit++;quake=.3;pop(`${Math.round((h.dmg-1)*(1+Math.min(area,15)*.03)*hurtK())}`,me.x,me.y-30,'#ff6050');sfx.hurt()}}}
 haz=haz.filter(h=>h.t<h.warn+h.dur);
 if(php<=0||boss.t<=0){const n=AREA[area].boss,why=php<=0?'쓰러짐':'시간 초과',a=area;go(-1,0);sfx.lose();banner(why,`${n} 재도전`,'bad');if(0)toast(`${why} · 지도에서 재도전`);return}
 /* walk back to the boss once it is safe */
 const ax=boss.x,ay=boss.y+30,safe=!haz.some(h=>[0,.25,.5,.75,1].some(k=>inside(h,me.x+(ax-me.x)*k,me.y+(ay-me.y)*k)));
 idle=!me.target&&me.x==me.tx&&me.y==me.ty&&safe&&!drag?idle+dt:0;if(idle>.35)me.target=boss;
 head()}
function updateWorld(dt){
 dayTick();
 comboT-=dt;if(comboT<=0)combo=0;quake=Math.max(0,quake-dt);flash=Math.max(0,flash-dt);wave=Math.max(0,wave-dt);atkT-=dt;hurtT-=dt;
 
 if(area>=0&&!boss){chestT-=dt*(1+S.pet.pig*.15);if(chestT<=0){chestT=(35+Math.random()*30)*(evId()==2?.4:1);if(!objs.some(o=>o.type=='chest')){objs.push({type:'chest',x:clampX(me.x+Math.random()*180-90),y:clampY(me.y+Math.random()*180-90)});toast('보물상자 출현!');sfx.buy()}}}
 petsUpdate(dt);jobsTick();
 if(S.pet.sam&&area>=0){sam.cd-=dt;if(!sam.t||sam.t.dead||!objs.includes(sam.t)){const c=objs.filter(o=>(o.type=='crop'&&!o.dead&&o!=me.target)||o.type=='boss');c.sort((a,b)=>Math.hypot(a.x-sam.x,a.y-sam.y)-Math.hypot(b.x-sam.x,b.y-sam.y));sam.t=c[0]||null}
  const t=sam.t,gx=t?t.x+(t.type=='boss'?-24:-13):sam.x,gy=t?t.y+(t.type=='boss'?14:5):sam.y,d=Math.hypot(gx-sam.x,gy-sam.y);
  if(d>2){const m=Math.min(d,(d>150?200:80)*dt);sam.x+=(gx-sam.x)/d*m;sam.y+=(gy-sam.y)/d*m}else if(t&&sam.cd<=0){sam.cd=.9;hit(t,dmg()*(S.pet.sam*.03+.07)*(evId()==6?2:1),true)}}
 ult=Math.max(0,ult-dt);me.cd-=dt;me.swing=Math.max(0,me.swing-dt);
 for(const o of objs)o.shake=Math.max(0,(o.shake||0)-dt);
 if(boss)bossAI(dt);
 
 let t=me.target;if(t&&(t.dead||!objs.includes(t)))t=me.target=null;
 let gx=me.tx,gy=me.ty,reach=1;
 if(t){gx=t.x;gy=t.y+(t.type=='crop'?5:t.type=='boss'?30:t.type=='next'?0:6);reach=t.type=='boss'?22:t.type=='crop'?17:t.type=='mob'?24:t.type=='orb'?16:5}
 const dx=gx-me.x,dy=gy-me.y,d=Math.hypot(dx,dy),sp=(boss?110:100)*(1+S.pet.horse*.08)*dt;
 if(d>reach){const m=Math.min(sp,d);me.x+=dx/d*m;me.y+=dy/d*m;me.walk+=dt;if(Math.abs(dx)>1)me.face=dx>0?1:-1;if(m==d){me.x=gx;me.y=gy}if(t){me.tx=me.x;me.ty=me.y}}
 else if(t){me.tx=me.x;me.ty=me.y;me.face=t.x>=me.x?1:-1;
  if(t.type=='gate'||t.type=='next'||t.type=='chest'||t.type=='store'||t.type=='npc')arrive(t);else if(me.cd<=0){me.cd=swing();me.swing=Math.min(.14,me.cd*.7);hit(t,dmg())}}
 else{me.tx=me.x;me.ty=me.y}
 bits=bits.filter(p=>(p.a-=dt)>0);for(const p of bits){p.vy+=240*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 pops=pops.filter(p=>(p.a-=dt)>0);for(const p of pops)p.y-=20*dt;
 const b=$('ult');if(b.dataset.w!=S.wear){b.dataset.w=S.wear;cosIco(S.wear);$('uico').src=ICOS['cos'+S.wear]}const nm=COS[S.wear].ult,sc=ult>0?String(Math.ceil(ult)):'';if($('unm').textContent!=nm)$('unm').textContent=nm;if($('usc').textContent!=sc)$('usc').textContent=sc;b.disabled=ult>0||area<0;{const r=ult<=0&&area>=0;if(r&&!b.classList.contains('rdy')){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}b.classList.toggle('rdy',r)}}
/* the scene-transition cover freezes the world while it is closed */
function update(dt){if(!window.NOTRANS&&trCover())return;updateWorld(dt)}

function drawHaz(){for(const h of haz){const on=h.t>=h.warn,k=Math.min(1,h.t/h.warn),col=h.pool&&on?'150,60,200':'235,50,30';
  const shape=(s)=>{X.beginPath();if(h.k=='c')X.ellipse(h.x,h.y,h.r*s,h.r*s*.87,0,0,7);else{X.ellipse(h.x,h.y,h.r2,h.r2*.87,0,0,7);if(h.r1){X.moveTo(h.x+h.r1,h.y);X.ellipse(h.x,h.y,h.r1,h.r1*.87,0,0,7,true)}}};
  if(h.k=='l'){X.lineCap='round';const line=(w,c)=>{X.lineWidth=w;X.strokeStyle=c;X.beginPath();X.moveTo(h.x1,h.y1);X.lineTo(h.x2,h.y2);X.stroke()};line(h.w*2+2.4,`rgba(110,10,10,${on?.7:.35})`);line(h.w*2-.4,`rgba(${col},${on?.8:.26})`);if(!on)line(h.w*2*k,`rgba(${col},.3)`);else line(h.w*.7,'rgba(255,235,190,.9)')}
  else{X.fillStyle=`rgba(${col},${on?(h.pool?.55:.75):.2})`;shape(1);X.fill('evenodd');X.strokeStyle=`rgba(${col},.95)`;X.lineWidth=1.2;shape(1);X.stroke();
   if(!on){X.fillStyle=`rgba(${col},.3)`;if(h.k=='c'){shape(k);X.fill()}else{X.beginPath();X.ellipse(h.x,h.y,h.r1+(h.r2-h.r1)*k,(h.r1+(h.r2-h.r1)*k)*.87,0,0,7);if(h.r1){X.moveTo(h.x+h.r1,h.y);X.ellipse(h.x,h.y,h.r1,h.r1*.87,0,0,7,true)}X.fill('evenodd')}}
   else if(h.pool)for(let i=0;i<5;i++)disc('#d8a0f0',h.x+Math.cos(i*1.3+h.t)*h.r*.6,h.y+Math.sin(i*2+h.t*2)*h.r*.45,2)}}}
function drawHole(x,y){const t=performance.now(),p=1+Math.sin(t/220)*.08;
 const b=X.createLinearGradient(0,y-52,0,y);b.addColorStop(0,'rgba(255,230,120,0)');b.addColorStop(1,'rgba(255,230,120,.6)');poly(X,b,[[x-9*p,y-52],[x+9*p,y-52],[x+15*p,y],[x-15*p,y]]);
 el(X,x,y+1,21,13.5,INK);el(X,x,y,19.5,12,'#c8bca8');for(let i=0;i<9;i++){const a=i*.698;el(X,x+Math.cos(a)*16.6,y+Math.sin(a)*9.8,3.8,2.8,i%2?'#a49a90':'#dcd2c0')}
 el(X,x,y+.5,12.5,7.6,INK);el(X,x,y+2,10.5,5.4,'#24140e');for(const k of [-4.5,4.5])ln(X,'#e8a85c',2.2,[x+k,y-8,x+k,y+4]);for(const k of [-5.5,-1.5,2.5])ln(X,'#ffcc7c',1.6,[x-4.5,y+k,x+4.5,y+k]);
 for(let i=0;i<4;i++){const k=(t/900+i*.25)%1;spark(x+Math.sin(i*2.4)*11,y-k*40,2*(1-k),'#fff6b0')}
 text(area!=TOWER&&floor==FLOORS-1?'보스 입구':'아래로',x,y-23-Math.abs(Math.sin(t/300))*3,'#fff',8.2)}
function hud(){const o=objs.find(o=>o.type=='next');
 if(o){const x=o.x-cam.x,y=o.y-cam.y;if(x<0||y<0||x>VW||y>VH){const a=Math.atan2(y-VH/2,x-VW/2),ex=Math.max(18,Math.min(VW-18,x)),ey=Math.max(64,Math.min(VH*.54,y));X.save();X.translate(ex,ey);X.rotate(a);X.fillStyle='#ffd21d';X.strokeStyle='#3a1c10';X.lineWidth=1.5;X.beginPath();X.moveTo(12,0);X.lineTo(-5,-9);X.lineTo(-1,0);X.lineTo(-5,9);X.closePath();X.stroke();X.fill();X.restore();text('입구',ex,ey+22,'#ffe23d')}}
 if(boss){const x=me.x-cam.x,y=me.y-cam.y;bar(x,y+11,40,Math.max(0,Math.min(100,php))/100,php>35?'#4ecb52':'#f0402c');text(`${Math.max(0,Math.ceil(php))}`,x,y+27,'#fff',9);if(atkT>0)text(`${atk}!`,VW/2,112,'#ffb09a',13)}
 if(hurtT>0){const f_=X.createRadialGradient(VW/2,VH/2,VW*.2,VW/2,VH/2,VH*.62);f_.addColorStop(0,'rgba(230,30,20,0)');f_.addColorStop(1,`rgba(230,30,20,${Math.min(.75,hurtT*2.2)})`);X.fillStyle=f_;X.fillRect(0,0,VW,VH)}}
function bossTime(a,extra=0){S.st.pow+=extra;const d=dmg(),dps=d/swing()+(S.pet.sam?d*(S.pet.sam*.03+.07)/.9:0),t=Math.max(0,AREA[a].hp-ult1())/dps/.65+1.5;S.st.pow-=extra;return t}
function forecast(a){const t=bossTime(a);if(t<35)return{k:'easy',s:'보스: 쉬움'};if(t<=52)return{k:'ok',s:'보스: 해볼 만함'};let n=1;while(n<200&&bossTime(a,n)>50)n++;return{k:'hard',s:`힘 +${n} 필요`,n}}
function goal(){const f=Math.min(S.open-1,MAIN-1);
 if(S.tut==0)return area<0?{s:'반짝이는 문 터치',w:'gate'}:{s:'귤나무 터치',w:'tree'};
 if(S.tut==1){const c=stCost('pow');return S.money>=c?{s:'[강화]에서 힘 올리기',w:'buy'}:{s:`귤을 따서 ${fmt(c)}원 모으기 (${fmt(S.money)}원)`,w:'tree'}}
 
 if(area>=0&&boss)return{s:'붉은 표시 피하기',w:''};
 if(area>=0&&objs.some(o=>o.type=='next'))return{s:'입구 터치',w:'next'};
 if(S.badge[f]==0){const c=forecast(f);if(c.k=='hard'&&S.lift[f]>=FLOORS)return{s:`${AREA[f].boss} 대비: 가위·힘 올리기 (힘 +${c.n})`,w:'buy'};
  if(area==f)return{s:`귤을 따며 입구 찾기 (${floor+1}/${FLOORS}층)`,w:'tree'};
  return{s:S.lift[f]>=FLOORS?`${AREA[f].boss}에게 도전`:`${M[f].n} ${FLOORS}층 아래 보스 찾기`,w:'go',a:f}}
 if(S.open<MAIN)return{s:`다음 지역: ${M[S.open-1].n}`,w:'go',a:S.open-1};
 const n=Object.keys(S.dex).length;return{s:n<V.length?`도감 채우기 ${n}/${V.length}`:`무한 오름 도전 (최고 ${S.best}층)`,w:''}}
function cutRow(){const c=CUT[S.cut],n=CUT[S.cut+1];if(!n)return row(`<span class="cut">✂</span>`,`가위 · ${c.n}`,`데미지 배율 ×${c.m}`,'<button disabled>최고</button>');
 return row(`<span class="cut">✂</span>`,`가위 · ${c.n}`,`배율 ×${c.m} → <b>×${n.m}</b> (${n.n})${n.s?`<br>귤씨 ${n.s}개 필요 (보유 ${S.seed})`:''}`,`<button data-a="cut"${S.seed>=n.s?` data-c="${n.c}"`:''}${S.seed<n.s||S.money<n.c?' disabled':''}>${fmt(n.c)}원</button>`)}

/* ===== v7: popup menus ===== */
const SHEETN={inv:'기록',map:'지도',help:'도움말',ach:'도전과제',up:'강화',gear:'코스튬',pet:'동료',proc:'가공',dex:'도감',re:'환생'};

/* ===== v25: boss dex, trophies, inventory ===== */
const TRT=50,TRS=[0,10,15],STAR5='12,2 15,9 22,9.5 16.5,14 18.5,21.5 12,17.5 5.5,21.5 7.5,14 2,9.5 9,9';
const starSvg=on=>`<svg class="st5" viewBox="0 0 24 24"><polygon points="${STAR5}" fill="${on?'#ffc21d':'#e4d8c4'}" stroke="#4a2f22" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const cupSvg=(on,c)=>`<svg class="cup" viewBox="0 0 24 24"><path d="M7 3h10v6a5 5 0 01-10 0z" fill="${on?c:'#e4d8c4'}" stroke="#4a2f22" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 5H4v2a3 3 0 003 3M17 5h3v2a3 3 0 01-3 3" fill="none" stroke="#4a2f22" stroke-width="1.6" stroke-linecap="round"/><path d="M12 14v4M8 21h8" stroke="#4a2f22" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const BICO={};function bossIco(a){if(!BICO[a]){const sp=bossSprite(a),c=document.createElement('canvas');c.width=84;c.height=60;const g=c.getContext('2d');g.imageSmoothingQuality='high';const k=Math.min(80/sp.width,56/sp.height);g.drawImage(sp,42-sp.width*k/2,30-sp.height*k/2,sp.width*k,sp.height*k);BICO[a]=c.toDataURL()}return BICO[a]}
const trophyRow=tr=>cupSvg(tr&1,'#d58a4a')+cupSvg(tr&2,'#cdd6e0')+cupSvg(tr&4,'#ffc21d'),starRow=n=>[0,1,2,3,4].map(i=>starSvg(i<n)).join('');
function bossHtml(){const note=s=>`<p class="note">${s}</p>`;let got=0;const rows=AREA.map((A,a)=>{if(a>=N)return '';const ok=unlocked(a),r=S.bk[a],seen=S.badge[a]>0||r.k>0;if(!ok&&!seen)return '';got+=((r.tr&1)?1:0)+((r.tr&2)?1:0)+((r.tr&4)?1:0);
 return `<div class="row brow">${seen?`<img class="bico" src="${bossIco(a)}" alt="">`:'<span class="bico q">?</span>'}<div class="t">${seen?A.boss:'???'}<small>${M[a].n}${seen?` · ${r.k}회 격파${r.t?` · 최고 ${r.t}초`:''}`:' · 미격파'}</small><span class="stars">${starRow(S.badge[a])}</span></div><div class="cups">${trophyRow(r.tr)}</div></div>`}).join('');
 return note(`징표 ★ 격파마다 1개 (최대 5) · 능력치 +${bonus()}`)+note('트로피 동 격파 · 은 무피격 · 금 '+TRT+'초 이내 (은 귤씨 '+TRS[1]+' · 금 귤씨 '+TRS[2]+', 최초 1회)')+rows+note(`트로피 ${got}/${3*Math.min(N,AREA.length)}`)}
function invHtml(){const c=(n,v)=>row('',n,v),sec=t=>`<h3>${t}</h3>`,g=a=>'<div class="g2">'+a.join('')+'</div>',cs=S.cos.filter(Boolean).length,pets=PET.filter(p=>S.pet[p.k]>0).length,trs=S.bk.reduce((a,r)=>a+(r.tr&1?1:0)+(r.tr&2?1:0)+(r.tr&4?1:0),0);
 return sec('재료')+g([c('돈',fmt(S.money)+'원'),c('귤씨',fmt(S.seed)),c('가공 재료',fmt(S.mat)),c('감귤정',fmt(S.soul))])
 +sec('기록')+g([c('징표',`${S.badge.reduce((a,b)=>a+b,0)}개 · 능력치 +${bonus()}`),c('트로피',`${trs}/${3*Math.min(N,AREA.length)}`),c('도감',`${Object.keys(S.dex).length}/${V.length}종`),c('환생',`${S.re}회`)])
 +sec('장비')+g([c('가위',`${CUT[S.cut].n} ×${CUT[S.cut].m}`),c('코스튬',`${cs}/${COS.length} · ${COS[S.wear].n}`),c('동료',`${pets}/${PET.length}`),...SHOP.map(i=>c(i.n,`Lv.${S.it[i.k]}`))])
 +(S.open>=5?sec('무한 오름')+g([c('최고',`${S.best}층`),c('층마다',`나무 체력 +10% · 가격 +7%`),...(S.tl||[]).map((r,i)=>c(`${i+1}위`,`${r.f}층 · ${r.d}`))]):'')
 +sec('오늘')+g([c('하루 이벤트',evId()>=0?`${DEV[evId()][0]} · ${DEV[evId()][1]}`:'없음')])}
let opened=false;
/* help tab: how the game works (all numbers read from the live constants) */
function helpHtml(){const sec=(t,...l)=>`<h3>${t}</h3>`+l.map(s=>`<p class="note">${s}</p>`).join('');
 return sec('기본','나무를 터치해 수확 · 다 따면 입구','5층 끝에 보스','깊을수록 희귀 귤','<b>콤보</b> 연속 수확 +2%씩 (최대 +100%)','<b>당도</b> 높을수록 고가 · 18Brix↑ 대박')
 +sec('돈 · 귤씨','<b>돈</b> 능력치 · 가위 · 동료 · 가공','<b>귤씨</b> 코스튬 · 가위 · 도전과제 · 획득: 보스 · 황금 나무 · 보물상자')
 +sec('능력치','<b>힘</b> 가위질 데미지','<b>속도</b> 가위질 횟수','<b>기술</b> 판매 돈 (+4.5%/Lv)','<b>가위</b> 데미지 배율','<b>징표</b> 보스 격파 보상')
 +sec('하루','5분 = 하루','이벤트 · '+DEV.map(e=>e[0]+' '+e[1]).join(' / '),'가수 이건희 공연 완주시 수익 +20%')
 +sec('가공','수확시 20% 재료 · 비싼 귤일수록 많이','4칸 · 접속 종료 중에도 진행')
 +sec('도전과제','5지역 개방마다 이웃 1명 · 보상 수령')
 +sec('그 밖에','<b>필살기</b> 90초마다 · 코스튬별 효과','<b>도감</b> 품종 1종당 판매값 +1%','<b>보스전</b> 100초 · 회복 없음',`<b>환생</b> 능력치 합 ${[200,300,380,460].join(' · ')}↑ · 감귤정 1개당 +10%`,'<b>무한 오름</b> 5지역 개방시 · 층마다 나무 체력 +10% · 가격 +7%')}
function openSheet(k){tab=k;arm=wipeArm=false;opened=true;S.news[k]=0;$('sheet').hidden=false;$('bt').textContent=SHEETN[k];render();$('panel').scrollTop=0;drag=false;guide();sheetHead()}
function closeSheet(){opened=false;$('sheet').hidden=true;stopRep();guide()}
const sheetHead=()=>$('bm').textContent=`${fmt(S.money)}원 · 귤씨 ${S.seed}`;
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)openSheet(b.dataset.tab)});
$('close').onclick=closeSheet;$('sheet').addEventListener('click',e=>{if(e.target==$('sheet'))closeSheet()});
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/^(go|boss|tower)\b/.test(b.dataset.a||''))closeSheet();else if(opened)sheetHead()});
const sndIcon=()=>{};

const _rd=render;render=function(){_rd();if(tab=='map'){const old=$('panel').querySelector('#wipe');if(old)old.parentNode.remove();$('panel').insertAdjacentHTML('beforeend',`<p style="margin-top:8px;text-align:center"><button id="wipe" data-a="wipe" style="background:none;border:0;text-decoration:underline;font-size:11px">${wipeArm?'정말 모두 지우기':'저장 기록 지우기'}</button></p>`)}};
/* ===== v12: upgrades live on the field, other menus behind ··· ===== */
const UPN={pow:'힘',spd:'속도',skl:'기술'};
const cutOpen=()=>S.open>=S.cut+1;
function hudUps(){const set=(k,name,cost,ok)=>{const b=$('ups').querySelector(`[data-u=${k}]`),n=b.querySelector('b'),c=b.querySelector('em');if(n.textContent!=name)n.textContent=name;if(c.textContent!=cost)c.textContent=cost;b.classList.toggle('no',!ok)};
 const nx=CUT[S.cut+1];set('cut',`${CUT[S.cut].n} ×${CUT[S.cut].m}`,nx?(cutOpen()?`${fmt(nx.c)}원`:`${M[S.cut].n} 열면`):'최고',nx&&cutOpen()&&S.money>=nx.c);const ci=$('cutico');if(ci.dataset.t!=S.cut){ci.dataset.t=S.cut;ci.src=shearIco(S.cut)}
 $('rows').classList.toggle('even',!!S.even);{const c=evenCost('pow'),e=$('ups').querySelector('[data-u=evp]'),m=e.querySelector('em');if(m.textContent!=fmt(c)+'원')m.textContent=fmt(c)+'원';e.classList.toggle('no',S.money<c)}for(const k in UPN){const c=evenCost(k);set(k,`${UPN[k]} Lv.${S.st[k]}${bonus()?` +${bonus()}`:''}`,`${fmt(c)}원`,S.money>=c)}
 $('totlv').textContent=`강은서 · Lv.${fmt(total())}${bonus()?` +${bonus()*3}`:''}`;$('money').textContent=fmt(S.money)+'원';$('seed').textContent=fmt(S.seed);
 $('rows').hidden=!!boss;$('menubtn').classList.toggle('new',[...document.querySelectorAll('#menu nav button.new')].some(b=>b.dataset.tab!='up'))}
function hudBuy(k){if(k=='cut'){const n=CUT[S.cut+1];if(!n||!cutOpen()||S.money<n.c)return false;S.money-=n.c;S.seed-=n.s;S.cut++;toast(`${n.n} 장착! 배율 ×${n.m}`);flash=.2;sfx.gold()}
 else{if(!stBuy(k))return false;sfx.buy()}
 if(S.tut==1)S.tut=2;head();hudUps();save();return true}
let urep=null;const ustop=()=>{clearTimeout(urep);urep=null};
$('rows').addEventListener('pointerdown',e=>{const b=e.target.closest('.ur');if(!b)return;e.preventDefault();ustop();const k=b.dataset.u=='evp'?'pow':b.dataset.u;let n=0;if(!hudBuy(k)){const x=CUT[S.cut+1];toast(k=='cut'&&!x?'최고 가위':k=='cut'&&!cutOpen()?`「${M[S.cut].n}」 개방 후 구매`:'돈 부족');return}
 if(k!='cut'){const tick=()=>{if(n++>200||!hudBuy(k))return ustop();urep=setTimeout(tick,Math.max(55,140-n*6))};urep=setTimeout(tick,420)}});
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,ustop));$('rows').addEventListener('contextmenu',e=>e.preventDefault());
const menu=v=>{$('menu').hidden=!v;opened=v;if(v){stopRep();ustop();drag=false;guide()}};
$('menubtn').onclick=()=>menu(true);
$('menu').addEventListener('click',e=>{if(e.target==$('menu'))menu(false);else{const b=e.target.closest('button');if(b&&b.id!='snd'&&b.id!='bgm'){$('menu').hidden=true;if(!b.dataset.tab)opened=false}}});

/* ===== v15 sound: soft synth voices + a small looping soundtrack ===== */
let MIX=null;
function audio(){try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();
 if(!MIX){const comp=AC.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(AC.destination);const fx=AC.createGain(),mu=AC.createGain();fx.gain.value=.9;mu.gain.value=.5;fx.connect(comp);mu.connect(comp);
  const len=AC.sampleRate,nb=AC.createBuffer(1,len,AC.sampleRate),d=nb.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;MIX={fx,mu,nb}}return MIX}catch(e){return null}}
function voice(bus,f,{t=.18,v=.12,type='sine',at=0,to,atk=.004}={}){const n=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(v,n+atk);g.gain.exponentialRampToValueAtTime(.0008,n+t);o.connect(g);g.connect(bus);o.start(n);o.stop(n+t+.03)}
function hiss(bus,{t=.08,v=.15,f=3000,q=1,type='bandpass',at=0,to}={}){const n=AC.currentTime+at,s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=MIX.nb;fl.type=type;fl.frequency.setValueAtTime(f,n);if(to)fl.frequency.exponentialRampToValueAtTime(to,n+t);fl.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+t);s.connect(fl);fl.connect(g);g.connect(bus);s.start(n,Math.random()*.7);s.stop(n+t+.03)}
const marimba=(bus,f,at=0,v=.13)=>{voice(bus,f,{t:.32,v,at});voice(bus,f*3.93,{t:.07,v:v*.35,at});voice(bus,f*2,{t:.12,v:v*.18,at,type:'triangle'})};
const bell=(bus,f,at=0,v=.07)=>{voice(bus,f,{t:.55,v,at});voice(bus,f*2.76,{t:.3,v:v*.3,at})};
const note=s=>523.25*Math.pow(2,s/12),PENTA=[0,2,4,7,9,12,14,16,19,21,24];
const LAST={};const play=(k,gap,fn)=>{if(S.mute)return;const m=audio();if(!m)return;smpLoad();const n=performance.now();if(n-(LAST[k]||0)<gap)return;LAST[k]=n;try{fn(m.fx)}catch(e){}};
/* all sound effects are recorded samples (src/snd.js); rate varies pitch */
const vk=()=>(S.vol.sfx||0)/100;
const SB={},SMP={click:[.55,60],open:[.6,100],buy:[.6,55],coin:[.3,70],gold:[.9,200],deny:[.45,180],hurt:[.7,150],lose:[.9,500],win:[.85,500],chop:[.5,70,()=>.92+Math.random()*.2],pop:[.5,45,c=>Math.pow(2,PENTA[Math.min(5,(c||1)-1)]/12)],shear:[.7,200],boom:[.8,120],slam:[.8,90],hole:[.9,300],down:[.8,200],warn:[.65,200]};let smpState=0;
function smpLoad(){if(smpState||!AC)return;smpState=1;for(const k in SND)try{const s=atob(SND[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);AC.decodeAudioData(u.buffer,b=>{SB[k]=b},()=>{})}catch(e){}}
for(const k in SMP){const [g,gap,rt]=SMP[k];sfx[k]=a=>{if(!SB[k])return;play(k,gap,b=>{const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=SB[k];if(rt)s.playbackRate.value=rt(a);gn.gain.value=g*vk(k);s.connect(gn);gn.connect(b);s.start()})}}
/* soundtrack: gentle pentatonic loop in the fields, quicker minor loop for bosses */
const TUNES={calm:{bpm:92,mel:[7,-1,9,7,4,-1,2,-1, 4,-1,7,-1,9,12,9,-1, 12,-1,14,12,9,-1,7,-1, 4,7,4,2,0,-1,-1,-1],bass:[0,-3,-7,-5],pad:[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]]},
 sea:{bpm:76,mel:[12,-1,-1,9,-1,7,-1,-1, 4,-1,7,-1,-1,-1,2,-1, 9,-1,-1,7,-1,4,-1,-1, 2,-1,4,-1,0,-1,-1,-1],bass:[-7,-3,-5,0],pad:[[-7,-3,0],[-3,0,4],[-5,-1,2],[0,4,7]]},
 boss:{bpm:138,mel:[9,9,-1,12,9,-1,7,4, 9,9,-1,14,12,-1,9,-1, 5,5,-1,9,5,-1,4,2, 4,4,8,-1,11,8,4,-1],bass:[-3,-3,-7,-8],pad:[[-3,0,4],[-3,0,4],[-7,-3,0],[-8,-4,-1]]}};
let step=0,nextAt=0,tune='';
/* soundtrack: recorded tracks in audio/ (title, town, field, boss, event=singer concert); the synth TUNES above only play if a file fails to load */
const TRK={title:'audio/title.mp3',town:'audio/town.mp3',field:'audio/field.mp3',boss:'audio/boss.mp3',event:'audio/event.mp3'},MV=.5,TE={},CON={on:false};let MFAIL=false,mTry=0,mHeld=false;
for(const k in TRK){const a=new Audio();a.preload=k=='title'||k=='town'?'auto':'metadata';a.loop=k!='event';a.volume=0;a.src=TRK[k];a.addEventListener('error',()=>{MFAIL=true});TE[k]=a}
TE.event.addEventListener('ended',()=>concertEnd());
const musicWant=()=>!$('splash').classList.contains('off')?'title':boss?'boss':CON.on?'event':area<0?'town':'field';
setInterval(()=>{const want=musicWant(),off=S.nobgm||document.hidden||MFAIL||mHeld;
 for(const k in TE){const a=TE[k],tg=!off&&k==want?MV*S.vol.bgm/100:0;
  if(a.volume<tg)a.volume=Math.min(tg,a.volume+.06);else if(a.volume>tg)a.volume=Math.max(tg,a.volume-.06);
  if(tg>0&&a.paused&&performance.now()>mTry){mTry=performance.now()+800;a.play().catch(()=>{})}
  else if(tg==0&&a.volume==0&&!a.paused)a.pause()}
 $('thint').hidden=!(want=='title'&&TE.title.paused&&!off&&performance.now()>1800)},100);
/* in-app browsers (Instagram etc.): unlock Web Audio on every kind of gesture (iOS only accepts touchend/click), and stop music as soon as the page is hidden or closed */
function unlockAudio(){mHeld=false;mTry=0;try{const a=TE[musicWant()];if(a&&a.paused&&!S.nobgm&&!MFAIL)a.play().catch(()=>{})}catch(e){}try{if(navigator.audioSession)navigator.audioSession.type='playback';const m=audio();if(!m)return;if(AC.state!='running')AC.resume();smpLoad();const s=AC.createBufferSource();s.buffer=AC.createBuffer(1,1,22050);s.connect(AC.destination);s.start(0)}catch(e){}}
for(const e of ['pointerdown','touchstart','touchend','pointerup','click','keydown'])document.addEventListener(e,unlockAudio,{passive:true,capture:true});
function musicHold(){mHeld=true;for(const k in TE){TE[k].pause();TE[k].volume=0}try{if(AC&&AC.state=='running')AC.suspend()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicHold();else unlockAudio()});
addEventListener('pagehide',musicHold);addEventListener('pageshow',()=>{mHeld=false});document.addEventListener('freeze',musicHold);
function concertStart(){if(S.nobgm){toast('음악이 꺼져 있어요');return}
 if(MFAIL){toast('공연 음악 로딩 실패');return}
 if(CON.on){CON.on=false;TE.event.pause();toast('공연 종료');return}
 TE.event.currentTime=0;CON.on=true;toast('이건희 공연 시작!')}
function concertEnd(){if(!CON.on)return;CON.on=false;S.conDay=dayNo();const now=Date.now(),wait=20*60000-(now-S.conAt);
 if(wait<=0){S.conAt=now;S.seed+=5;toast('공연 끝! 귤씨 +5 · 오늘 수익 +20%');sfx.gold()}else toast(`공연 끝! 오늘 수익 +20% · 귤씨는 ${Math.ceil(wait/60000)}분 뒤`);save()}
setInterval(()=>{if(!MFAIL||!AC||!MIX||S.nobgm||document.hidden||AC.state!='running')return;const want=boss?'boss':area>=0&&/sea|coral|falls|sunrise/.test(TH[area].deco)?'sea':'calm';if(want!=tune){tune=want;step=0;nextAt=0}
 const T=TUNES[tune],beat=60/T.bpm/2,now=AC.currentTime;if(nextAt<now)nextAt=now+.05;
 while(nextAt<now+.35){const at=nextAt-now,i=step%32,bar=(step/8|0)%4,m=T.mel[i];
  if(m!=-1&&!(tune!='boss'&&(step/32|0)%4==3))marimba(MIX.mu,note(m),at,.085);
  if(i%8==0){for(const s of T.pad[bar])voice(MIX.mu,note(s-12),{t:beat*7.6,v:.022,at,atk:.18,type:'triangle'})}
  if(i%(tune=='boss'?2:4)==0)voice(MIX.mu,note(T.bass[bar]-24),{t:beat*1.7,v:.11,at,type:'sine'});
  if(tune=='boss'){if(i%4==2)hiss(MIX.mu,{t:.07,v:.09,f:2200,at});if(i%4==0)voice(MIX.mu,95,{t:.12,v:.16,to:45,at})}else if(i%2==1)hiss(MIX.mu,{t:.03,v:.018,f:8000,at});
  nextAt+=beat;step++}
 if(tune!='boss'&&Math.random()<.012&&area>=0&&TH[area].deco!='snow'&&!S.mute){const f=2400+Math.random()*900;for(let k=0;k<3;k++)voice(MIX.fx,f,{t:.08,v:.025,to:f*1.35,at:k*.11})}},100);
addEventListener('pointerdown',()=>audio(),{passive:true});
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.classList.contains('ur'))b.id=='menubtn'?sfx.open():sfx.click()},true);

/* ===== v15 effects ===== */
let wfx=[],sfxl=[],ft=performance.now(),dust=0;
const addW=o=>{o.t=0;if(wfx.length<160)wfx.push(o)},addS=o=>{o.t=0;if(sfxl.length<220)sfxl.push(o)};
const rnd=(a,b)=>a+Math.random()*(b-a),ease=k=>1-(1-k)*(1-k)*(1-k);
function leaves(x,y,n,c){for(let i=0;i<n;i++)addW({k:'leaf',x:x+rnd(-12,12),y:y+rnd(-10,8),vx:rnd(-34,34),vy:rnd(-55,5),rot:rnd(0,6),c:c||'#6cc45a',life:rnd(.45,.8)})}
function sparks(x,y,n,c,sp=70){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(sp*.4,sp);addW({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,life:rnd(.3,.6),s:rnd(1.2,2.6)})}}
const ring=(x,y,r,c,life=.45,delay=0)=>addW({k:'ring',x,y,r,c,life,wait:delay});
const scr=(wx_,wy)=>[wx_-cam.x,wy-cam.y];
function hudPoint(id){const r=$(id).getBoundingClientRect(),c=cv.getBoundingClientRect(),k=VW/c.width;return[(r.left-c.left-10)*k,(r.top+r.height/2-c.top)*k]}
function coinFly(x,y,n){const [sx,sy]=scr(x,y),[tx,ty]=hudPoint('money');for(let i=0;i<n;i++)addS({k:'coin',x:sx+rnd(-8,8),y:sy+rnd(-8,8),tx,ty,cx:sx+rnd(-60,40),cy:sy-rnd(30,80),life:.55+i*.06})}
function confetti(n){const C=['#ff8a1f','#ffd23a','#6cc45a','#ff6a8a','#6ac8f0','#fff4d8'];for(let i=0;i<n;i++)addS({k:'conf',x:rnd(0,VW),y:rnd(-120,-6),vx:rnd(-25,25),vy:rnd(60,140),rot:rnd(0,6),c:C[i%6],life:rnd(1.6,2.8)})}
function fxDraw(){const now=performance.now(),dt=Math.min(.05,(now-ft)/1000);ft=now;
 if(movingMe()&&!boss){dust-=dt;if(dust<=0){dust=.17;addW({k:'dust',x:me.x-me.face*5+rnd(-3,3),y:me.y+3,life:.4})}}
 X.save();X.setTransform(SC,0,0,SC,0,0);X.translate(-cam.x,-cam.y);
 wfx=wfx.filter(p=>{if(p.wait>0){p.wait-=dt;return true}p.t+=dt;const k=p.t/p.life;if(k>=1)return false;X.globalAlpha=Math.min(1,(1-k)*1.8);
  if(p.k=='leaf'){p.vy+=130*dt;p.vx*=.97;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=8*dt;el(X,p.x,p.y,2.9,1.5,'#3a5a2a',p.rot);el(X,p.x,p.y,2.2,1,p.c,p.rot)}
  else if(p.k=='spark'){p.vx*=.9;p.vy*=.9;p.x+=p.vx*dt;p.y+=p.vy*dt;spark(p.x,p.y,p.s*(1-k)+.4,p.c)}
  else if(p.k=='ring'){X.strokeStyle=p.c;X.lineWidth=3.5*(1-k)+.5;X.beginPath();X.ellipse(p.x,p.y,p.r*ease(k),p.r*ease(k)*.62,0,0,7);X.stroke()}
  else if(p.k=='dust'){el(X,p.x,p.y-k*4,2+k*3.5,1.5+k*2.4,'rgba(255,246,220,.75)')}
  else if(p.k=='slash'){X.lineCap='round';for(const [w,c] of [[4.5,'rgba(74,47,34,.35)'],[2.6,'#fffbe8']]){X.strokeStyle=c;X.lineWidth=w*(1-k);X.beginPath();X.arc(p.x,p.y,13+k*5,p.a+k*1.6,p.a+k*1.6+1.5);X.stroke()}}
  else if(p.k=='fell'){const d=p.dir,k1=Math.min(1,k/.68),ang=k<.68?d*k1*k1*1.5:d*(1.5-Math.sin((k-.68)/.32*Math.PI)*.09);X.save();X.globalAlpha=k<.72?1:Math.max(0,1-(k-.72)/.28);X.translate(p.x,p.y+7);X.scale(1.22,1.22);X.rotate(ang);X.scale(1+Math.sin(k1*3)*.03,1);X.drawImage(p.sp,-22,-52,44,52);X.restore()}
  else if(p.k=='lvl'){const y=p.y-k*34;spark(p.x+Math.sin(p.ph+k*7)*13,y,2.4*(1-k)+.6,p.c)}
  X.globalAlpha=1;return true});
 X.translate(cam.x,cam.y);
 sfxl=sfxl.filter(p=>{p.t+=dt;const k=p.t/p.life;if(k>=1){if(p.k=='coin'){sfx.coin();bump()}return false}
  if(p.k=='coin'){const e=k*k,u=1-e,x=u*u*p.x+2*u*e*p.cx+e*e*p.tx,y=u*u*p.y+2*u*e*p.cy+e*e*p.ty;el(X,x,y,4.4,4.4,'#4a2f22');orb(X,x,y,3.4,3.4,'#ffbe28',.8);el(X,x-1,y-1.2,1,.8,'#fff4b0')}
  else{p.x+=(p.vx+Math.sin(p.t*5+p.rot)*18)*dt;p.y+=p.vy*dt;X.save();X.translate(p.x,p.y);X.rotate(p.rot+p.t*5);X.globalAlpha=Math.min(1,(1-k)*3);rr(X,-2.8,-1.7,5.6,3.4*Math.abs(Math.cos(p.t*7+p.rot))+.5,1,p.c);X.restore()}
  return true});
 if(boss&&php<35){const a=.3+Math.sin(now/130)*.12,f=X.createRadialGradient(VW/2,VH/2,VW*.35,VW/2,VH/2,VH*.65);f.addColorStop(0,'rgba(220,30,20,0)');f.addColorStop(1,`rgba(220,30,20,${a})`);X.fillStyle=f;X.fillRect(0,0,VW,VH)}
 X.restore();$('ult').style.setProperty('--cd',Math.min(1,ult/90))}
let bumpT=0;function bump(){const n=performance.now();if(n-bumpT<140)return;bumpT=n;const e=$('money').parentNode;e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
let banT;function banner(title,sub='',kind='',img=''){const b=$('banner');b.className='';void b.offsetWidth;$('bimg').src=img;$('bimg').hidden=!img;$('bttl').textContent=title;$('bsub').textContent=sub;b.className='on '+kind;clearTimeout(banT);banT=setTimeout(()=>b.className='',kind=='mini'?1100:1900)}
function popText(p){if(p.m==null)p.m=p.a;const age=p.m-p.a,k=age<.14?.5+age/.14*.8:Math.max(1,1.3-(age-.14)*2.4);X.save();X.translate(p.x,p.y);X.scale(k,k);X.globalAlpha=Math.min(1,p.a*3.5);text(p.s,0,0,p.c,12);X.restore()}
/* hooks */
const _harvest=harvest;harvest=function(o){const sp=treeSprite(o.v,TH[area].deco,!!o.gold,o.sd||0),gold=o.gold,had=objs.some(g=>g.type=='next');_harvest(o);
 {const dir=o.x>=me.x?1:-1;addW({k:'fell',x:o.x,y:o.y,sp,life:.62,dir});for(let i=0;i<4;i++)addW({k:'dust',x:o.x+dir*(24+i*4)+rnd(-3,3),y:o.y+4+rnd(-2,3),life:.45,wait:.38})}leaves(o.x,o.y-30,9);sparks(o.x,o.y-24,gold?18:6,gold?'#ffe23d':'#fff6d0',gold?120:70);ring(o.x,o.y,gold?42:24,gold?'#ffe23d':'#fff6d0');coinFly(o.x,o.y-24,gold?7:2);if(gold)confetti(18);
 if(!had){const n=objs.find(g=>g.type=='next');if(n){sfx.hole();ring(n.x,n.y,44,'#ffe27a',.7);ring(n.x,n.y,44,'#fff',.7,.18);sparks(n.x,n.y-6,16,'#ffe27a',110)}}};
const _win=win;win=function(){const A=AREA[area],a=area,m0=S.money,open0=S.open,seed0=S.seed,took=Math.max(1,Math.round(100-(boss?boss.t:60))),clean=fhit==0,rec=S.bk[a],had=rec.tr;rec.k++;if(!rec.t||took<rec.t)rec.t=took;if(clean)rec.n++;rec.tr|=1|(clean?2:0)|(took<=TRT?4:0);const tg=[];if(rec.tr&2&&!(had&2)){S.seed+=TRS[1];tg.push(`은 트로피 · 귤씨 +${TRS[1]}`)}if(rec.tr&4&&!(had&4)){S.seed+=TRS[2];tg.push(`금 트로피 · 귤씨 +${TRS[2]}`)}if(rec.tr&1&&!(had&1))tg.push('동 트로피');_win();if(tg.length)setTimeout(()=>{toast(tg.join(' · '));sfx.gold()},1700);$('toast').classList.remove('on');sfx.win();confetti(110);banner(`${A.boss} 격파!`,`+${fmt(S.money-m0)}원 · 귤씨 +${S.seed-seed0}${S.open>open0?` · ${M[S.open-1].n} 개방`:''}`,'win');coinFly(me.x,me.y-20,12)};
let twRun=0;const tlog=f=>{if(f<2)return;S.tl=(S.tl||[]).concat([{f,d:today()}]).sort((a,b)=>b.f-a.f).slice(0,5);save()};
const _go=go;go=function(a,f){if(area==TOWER&&a!=TOWER){tlog(twRun);twRun=0}const from=area,was=floor,isBoss=a>=0&&a!=TOWER&&f>=FLOORS;
 if(!window.NOTRANS&&cv.width>0&&BG.key){const card=a<0?'우리 마을':isBoss?AREA[a].boss:a==TOWER?`지하 ${f+1}층`:from==a?`${f+1}층`:M[a].n,sub=a<0?'':isBoss?'보스전 · 회복 없음':a==TOWER?'':from==a?M[a].n:`${f+1}층`;trStart(card,sub,a<0?'town':isBoss?'boss':from==a&&f>was?'down':'gate')}
 _go(a,f);wfx=[];$('banner').className='';
 if(a>=0&&isBoss){atkT=0;sfx.warn()}else if(from==a&&f>was)sfx.down();else sfx.open()};
const _buy=hudBuy;hudBuy=function(k){const ok=_buy(k);const row=S.even&&k!='cut'?$('evg'):$('ups').querySelector(`[data-u=${k}]`);
 if(ok){row.classList.remove('up');void row.offsetWidth;row.classList.add('up');ring(me.x,me.y+3,26,k=='cut'?'#ffe23d':'#fff6d0');for(let i=0;i<(k=='cut'?16:4);i++)addW({k:'lvl',x:me.x,y:me.y+rnd(-14,4),ph:rnd(0,6),c:k=='cut'?'#ffe23d':'#c8ff9a',life:rnd(.5,.95),wait:rnd(0,.25)});
  if(k=='cut'){sfx.shear();confetti(40);banner(CUT[S.cut].n,`가위 배율 ×${CUT[S.cut].m}`,'gear',shearIco(S.cut));$('toast').classList.remove('on')}}else sfx.deny();return ok};

/* outlines for characters, drawn through a scratch canvas */
const SCR=document.createElement('canvas'),SIL=document.createElement('canvas');SCR.width=SIL.width=90*SC;SCR.height=SIL.height=80*SC;SG=SCR.getContext('2d');
function inked(x,y,fn){SG.setTransform(1,0,0,1,0,0);SG.clearRect(0,0,SCR.width,SCR.height);SG.setTransform(SC,0,0,SC,(45-x)*SC,(62-y)*SC);SG.lineCap=SG.lineJoin='round';fn();
 const s=SIL.getContext('2d');s.globalCompositeOperation='source-over';s.clearRect(0,0,SIL.width,SIL.height);s.drawImage(SCR,0,0);s.globalCompositeOperation='source-in';s.fillStyle=INK;s.fillRect(0,0,SIL.width,SIL.height);
 const d=OLU;for(let k=0;k<8;k++)X.drawImage(SIL,x-45+Math.cos(k*.785)*d,y-62+Math.sin(k*.785)*d,90,80);X.drawImage(SCR,x-45,y-62,90,80)}

/* boss strip and floor dots */

/* title background: Jeju scene (Hallasan, sea, Udo, orchard terraces, basalt wall, hareubang) drawn in code */
const TB={W:390,H:780,d:1};
/* moving layer on top of the title scene: sea waves, glitter, sailboat, gulls, mist, drifting petals, sun pulse */
function titleAnim(now){const sp=$('splash');if(sp.classList.contains('off'))return;const c=$('tfx'),g=c.getContext('2d'),{W,H,d}=TB,t=now/1000;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
 let f=g.createRadialGradient(W*.8,H*.27,3,W*.8,H*.27,H*.2);const pu=.12+Math.sin(t*1.3)*.08;f.addColorStop(0,`rgba(255,250,210,${pu+.2})`);f.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=f;g.fillRect(0,0,W,H*.55);
 g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.6;for(let i=0;i<30;i++){const y=H*(.51+(i*37%100)/100*.1),x=((i*83%100)/100*(W+60)+t*(6+i%4*3))%(W+60)-30,a=Math.sin(t*2+i)*1.5;g.globalAlpha=.35+.35*Math.sin(t*1.6+i*2)**2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y-3.5+a,x+18,y);g.stroke()}g.globalAlpha=1;
 for(let i=0;i<22;i++){const x=(i*127%100)/100*W,y=H*(.51+(i*53%100)/100*.1),a=Math.max(0,Math.sin(t*3+i*1.9));g.fillStyle=`rgba(255,255,255,${a*.9})`;g.fillRect(x,y,2.4,1.6)}
 {const bx=((t*9)%(W+120))-60,by=H*.575+Math.sin(t*1.8)*1.8;g.save();g.translate(bx,by);g.rotate(Math.sin(t*1.8)*.04);g.fillStyle='#b8744a';g.beginPath();g.moveTo(-14,0);g.lineTo(14,0);g.lineTo(10,6);g.lineTo(-10,6);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(0,-26);g.lineTo(0,-2);g.lineTo(13,-2);g.fill();g.fillStyle='#ffd7a0';g.beginPath();g.moveTo(-1,-20);g.lineTo(-1,-2);g.lineTo(-10,-2);g.fill();g.restore()}
 g.fillStyle='rgba(255,255,255,.4)';g.beginPath();g.ellipse(W*(.3+Math.sin(t*.12)*.12),H*.44,W*.22,H*.014,0,0,7);g.fill();
 for(let k=0;k<3;k++){const gx=((t*(26+k*9)+k*170)%(W+120))-60,gy=H*(.15+k*.07)+Math.sin(t*1.2+k)*8,fl=Math.sin(t*(9+k))*5;g.strokeStyle='#fff';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(gx-9,gy-fl);g.quadraticCurveTo(gx-4,gy-6-fl,gx,gy);g.quadraticCurveTo(gx+4,gy-6-fl,gx+9,gy-fl);g.stroke()}
 for(let i=0;i<14;i++){const x=((i*71%100)/100*W+Math.sin(t*.8+i)*18+t*(8+i%3*3))%(W+20)-10,y=((i*29%100)/100*H*.9+t*(14+i%4*5))%(H*.95);g.save();g.translate(x,y);g.rotate(t*1.5+i);g.fillStyle=i%3?'rgba(255,255,255,.85)':'rgba(255,170,60,.9)';g.beginPath();g.ellipse(0,0,3.2,1.8,0,0,7);g.fill();g.restore()}
 requestAnimationFrame(titleAnim)}
function titleBg(){const c=$('tbg'),sp=$('splash'),W=sp.clientWidth||390,H=sp.clientHeight||780,d=Math.min(2,devicePixelRatio||1);c.width=W*d;c.height=H*d;const fx=$('tfx');fx.width=W*d;fx.height=H*d;TB.W=W;TB.H=H;TB.d=d;const g=c.getContext('2d');g.scale(d,d);let sd=11;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 const lg=(y0,y1,a,b)=>{const f=g.createLinearGradient(0,y0,0,y1);f.addColorStop(0,a);f.addColorStop(1,b);return f};
 g.fillStyle=lg(0,H*.56,'#5fbdec','#fff1cc');g.fillRect(0,0,W,H);
 let f=g.createRadialGradient(W*.8,H*.27,3,W*.8,H*.27,H*.22);f.addColorStop(0,'rgba(255,250,210,1)');f.addColorStop(.22,'rgba(255,228,140,.9)');f.addColorStop(1,'rgba(255,228,140,0)');g.fillStyle=f;g.fillRect(0,0,W,H*.6);
 g.fillStyle=lg(H*.5,H*.62,'#62c8dc','#2f93bd');g.fillRect(0,H*.5,W,H*.13);
 g.fillStyle='#7fb98c';g.beginPath();g.ellipse(W*.88,H*.505,W*.11,H*.02,0,Math.PI,0);g.fill();g.fillStyle='#95cf9a';g.beginPath();g.ellipse(W*.84,H*.505,W*.05,H*.012,0,Math.PI,0);g.fill();
 // Hallasan
 g.fillStyle=lg(H*.33,H*.6,'#86c3a6','#5c9c80');g.beginPath();g.moveTo(-20,H*.6);g.bezierCurveTo(W*.08,H*.52,W*.2,H*.37,W*.3,H*.335);g.lineTo(W*.41,H*.335);g.bezierCurveTo(W*.55,H*.375,W*.72,H*.52,W*1.05,H*.6);g.closePath();g.fill();
 el(g,W*.355,H*.337,W*.06,H*.007,'#b4dcc6');el(g,W*.355,H*.34,W*.045,H*.004,'#6bb8cc');
 g.strokeStyle='rgba(60,110,90,.35)';g.lineWidth=2;for(let i=0;i<9;i++){const x=W*(.12+i*.09),y=H*(.5-Math.abs(i-3.4)*.012);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+6,y+H*.04,x+2,y+H*.085);g.stroke()}
 for(const [x,y,s] of [[.2,.4,1],[.62,.41,.9],[.45,.36,.7],[.86,.2,.8],[.12,.17,.9]]){g.fillStyle='rgba(255,255,255,.88)';for(const [dx,dy,r] of [[0,0,30],[-26,6,22],[26,7,24],[8,-9,20]])el(g,W*x+dx*s,H*y+dy*s,r*s,r*s*.5,'rgba(255,255,255,.88)')}
 g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.ellipse(W*.38,H*.45,W*.34,H*.018,0,0,7);g.fill();
 // oreum + orchard terraces
 el(g,W*.18,H*.62,W*.34,H*.075,'#8fd070');el(g,W*.82,H*.63,W*.42,H*.085,'#7cc460');
 g.fillStyle=lg(H*.62,H,'#7bc25a','#4f9d3f');g.beginPath();g.moveTo(0,H*.64);g.quadraticCurveTo(W*.5,H*.6,W,H*.65);g.lineTo(W,H);g.lineTo(0,H);g.fill();
 for(let r=0;r<6;r++){const y=H*(.665+r*.04),s=8+r*3.2,n=Math.ceil(W/(s*2.3))+1;for(let i=0;i<n;i++){const x=(i+(r%2?.5:0))*s*2.3+rn()*3;el(g,x,y+s*.5,s*.95,s*.3,'rgba(40,36,50,.16)');ln(g,'#6a4228',s*.28,[x,y+s*.5,x,y]);orb(g,x,y-s*.35,s*.95,s*.8,r%2?'#3f9a48':'#4aa84f',.5);for(let k=0;k<3;k++)el(g,x+(k-1)*s*.45+rn()*2,y-s*.35+((k*5)%3-1)*s*.28,s*.2,s*.2,'#ff8a1f')}}
 // basalt stone walls
 for(const wy of [.735,.865]){const y=H*wy;for(let x=-6;x<W+12;x+=11+rn()*3){const r=5.2+rn()*2.4;el(g,x,y+rn()*2,r*1.15,r*.8,'#3e3e46');el(g,x-1,y-1.6,r*.85,r*.5,'#5a5a64')}}
 // hareubang + canola
 const har=(x,y,s)=>{orb(g,x,y-14*s,12*s,13*s,'#8a8a94',.5);orb(g,x,y-34*s,10*s,10*s,'#9d9da8',.5);el(g,x,y-41*s,15*s,3.4*s,'#6c6c76');orb(g,x,y-46*s,8*s,6*s,'#7a7a84',.5);el(g,x-3.6*s,y-34*s,1.5*s,2*s,'#26262c');el(g,x+3.6*s,y-34*s,1.5*s,2*s,'#26262c');el(g,x,y-29*s,3.6*s,2*s,'#74747e');ln(g,'#7a7a84',4*s,[x-10*s,y-20*s,x-4*s,y-8*s]);ln(g,'#7a7a84',4*s,[x+10*s,y-20*s,x+4*s,y-8*s])};
 har(W*.1,H*.985,1.5);har(W*.9,H*.985,1.5);
 for(let i=0;i<70;i++){const x=rn()<.5?rn()*W*.28:W*(.72+rn()*.28),y=H*(.9+rn()*.1);el(g,x,y,2,2,'#ffe34d')}
 g.fillStyle=lg(H*.55,H,'rgba(20,50,20,0)','rgba(20,40,20,.34)');g.fillRect(0,H*.55,W,H*.45);g.fillStyle=lg(0,H*.3,'rgba(30,70,120,.16)','rgba(30,70,120,0)');g.fillRect(0,0,W,H*.3);
 // clouds that drift
 for(const e of sp.querySelectorAll('.tcl'))e.remove();const cc=document.createElement('canvas');cc.width=240;cc.height=90;const cg=cc.getContext('2d');for(const [x,y,r] of [[70,52,32],[110,40,40],[150,52,34],[100,60,34],[185,58,26]])el(cg,x,y,r,r*.62,'rgba(255,255,255,.95)');const u=cc.toDataURL();
 [[.08,-5,.9],[.2,-38,.7],[.31,-18,1]].forEach(([y,dl,sz])=>{const im=document.createElement('img');im.className='tcl';im.src=u;im.style.cssText=`top:${H*y}px;width:${150*sz}px;animation-delay:${dl}s;animation-duration:${60+sz*30}s`;c.after(im)})}
titleBg();addEventListener('resize',titleBg);requestAnimationFrame(titleAnim);
/* title menu: 새게임 / 이어하기 / 설정 / 크레딧 */
const tm=$('tmodal'),tbox=tm.firstElementChild,modal=h=>{tbox.classList.remove('wide');tbox.innerHTML=h;tm.hidden=false};
function titleGo(){sfx.open();$('splash').classList.add('off')}
function newGame(){const keep={mute:S.mute,nobgm:S.nobgm,vol:S.vol,noshake:S.noshake,even:S.even};try{localStorage.removeItem('gyul2');localStorage.removeItem('gyul1')}catch(e){}S=Object.assign(fresh(),keep);ult=0;HAS_SAVE=true;$('splash').classList.add('off');daily();go(-1,0);tabs(true);render();guide();save();sfx.open()}
const VR=[['bgm','음악'],['sfx','효과음']];
const setModal=(msg)=>{modal(`<h4>설정</h4><div class="sw"><button data-x="snd">${S.mute?'효과음 꺼짐':'효과음 켜짐'}</button><button data-x="bgm">${S.nobgm?'음악 꺼짐':'음악 켜짐'}</button><button data-x="shk">${S.noshake?'흔들림 꺼짐':'흔들림 켜짐'}</button></div><div class="sw"><button data-x="even">${S.even?'균등 업글 켜짐':'균등 업글 꺼짐'}</button></div>`+VR.map(([k,n])=>`<label class="vr">${n}<input type="range" min="0" max="100" step="5" value="${S.vol[k]}" data-v="${k}"><output>${S.vol[k]}</output></label>`).join('')+`<h5>저장 데이터</h5><textarea id="sav" placeholder="코드 붙여넣기" spellcheck="false">${msg||''}</textarea><div class="sw"><button data-x="exp">내보내기</button><button data-x="imp">불러오기</button></div><div class="tb"><button data-x="no" class="hot">닫기</button></div>`);tbox.classList.add('wide')};
const saveCode=()=>{S.seen=Date.now();return 'GYUL1:'+btoa(unescape(encodeURIComponent(JSON.stringify(S))))};
function exportSave(){const c=saveCode(),t=$('sav');t.value=c;t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}try{navigator.clipboard&&navigator.clipboard.writeText(c).catch(()=>{})}catch(e){}try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([c],{type:'text/plain'}));a.download='gyul-save.txt';document.body.appendChild(a);a.click();a.remove()}catch(e){}toast('저장 코드 복사')}
function importSave(){const t=$('sav').value.trim();try{if(t.slice(0,6)!='GYUL1:')throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(t.slice(6)))));if(!o||!o.st||!o.dex)throw 0;if(!confirm('현재 저장 덮어쓰기'))return;localStorage.setItem('gyul2',JSON.stringify(o));location.reload()}catch(e){toast('코드 오류');sfx.deny()}}
$('cont').disabled=!HAS_SAVE;document.querySelector(`#tmenu [data-m=${HAS_SAVE?'cont':'new'}]`).classList.add('pri');
$('tmenu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;audio();sfx.click();const m=b.dataset.m;
 if(m=='cont')titleGo();
 else if(m=='new')HAS_SAVE?modal(`<h4>새로 시작할까요?</h4><p>저장 데이터 삭제</p><div class="tb"><button data-x="no">취소</button><button data-x="yes" class="hot">새로 시작</button></div>`):newGame();
 else if(m=='set')setModal();
 else if(m=='cred')modal(`<h4>크레딧</h4><p>주인공 · 강은서</p><p>가수 · 이건희</p><p>그림 · 코드: Claude</p><p>음악: 직접 제작한 곡</p><p>효과음: SignatureSoundsOrg, Qvantor (Freesound · CC0)</p><div class="tb"><button data-x="no" class="hot">닫기</button></div>`)});
tm.addEventListener('click',e=>{const x=e.target.dataset.x;if(!x)return;audio();sfx.click();
 if(x=='yes'){tm.hidden=true;newGame()}else if(x=='snd'){S.mute=!S.mute;sndIcon();save();setModal()}else if(x=='bgm'){S.nobgm=!S.nobgm;sndIcon();save();setModal()}else if(x=='shk'){S.noshake=!S.noshake;save();setModal()}else if(x=='even'){S.even=!S.even;save();hudUps();render();setModal()}else if(x=='exp')exportSave();else if(x=='imp')importSave();else tm.hidden=true});
tm.addEventListener('input',e=>{const k=e.target.dataset.v;if(!k)return;S.vol[k]=+e.target.value;e.target.nextElementSibling.textContent=e.target.value;save();if(k!='bgm')sfx.click()});
$('sfruit').src=fruitSprite(4,16).toDataURL();

function grove(){const k='gv'+BG.base;return sheet(k,96,96,g=>{g.fillStyle=dim(BG.base,.13);g.fillRect(0,0,96,96);const R_=rng(41);
 for(let i=0;i<26;i++)el(g,R_()*96,R_()*96,8+R_()*10,5+R_()*6,i%2?'rgba(255,255,220,.07)':'rgba(20,50,30,.08)');
 for(const [x,y,n] of [[20,22,0],[68,12,1],[48,52,0],[14,74,1],[78,66,0],[40,90,1]]){el(g,x,y+8,13,4,'rgba(40,36,50,.16)');const c=dim(mix(BG.base,'#3f8a52',n?.62:.46),.04);for(const [a,b,q] of [[-6,2,8],[6,2,8],[0,-4,10]])el(g,x+a,y+b,q+1,q*.85+1,dim(c,.3));for(const [a,b,q] of [[-6,2,8],[6,2,8],[0,-4,10]])orb(g,x+a,y+b,q,q*.85,c,.8)}
 for(let i=0;i<22;i++){const x=4+R_()*88,y=4+R_()*88;ln(g,lite(BG.base,.12),1,[x,y,x-1,y-3]);ln(g,lite(BG.base,.12),1,[x+2,y,x+3,y-3])}},2)}
function outside(){const s_=grove(),ox=-(((cam.x%96)+96)%96),oy=-(((cam.y%96)+96)%96);for(let x=ox-96;x<VW+96;x+=96)for(let y=oy-96;y<VH+96;y+=96)X.drawImage(s_,x,y,96.5,96.5);X.save();X.translate(-cam.x,-cam.y);X.fillStyle=BG.base;X.fillRect(0,0,W,H);X.restore()}
/* v17b: fruits are plain fruits (no faces/hats); only the boss minion keeps expr() */
for(const i of [16,74,84])FL[i][1]='none';
function expr(g,e,x,y,r,dark){const ink=dark?'#fff':'#3a2230',E=(a,b,rx,ry,c,rot=0)=>el(g,x+a*r,y+b*r,rx*r,ry*r,c,rot),L=(w,...p)=>{g.strokeStyle=ink;g.lineWidth=w*r;g.beginPath();g.moveTo(x+p[0]*r,y+p[1]*r);if(p.length==6)g.quadraticCurveTo(x+p[2]*r,y+p[3]*r,x+p[4]*r,y+p[5]*r);else g.lineTo(x+p[2]*r,y+p[3]*r);g.stroke()};
 const eye=(a,k=1)=>{if(dark){E(a,0,.17*k,.2*k,'#fff');E(a,.02,.09*k,.12*k,'#2a1828')}else{E(a,0,.12*k,.165*k,ink);E(a+.04,-.06,.048*k,.055*k,'#fff')}},arc=a=>L(.09,a-.15,.05,a,-.17,a+.15,.05),shut=a=>L(.09,a-.15,-.02,a,.12,a+.15,-.02),blush=(k=1)=>{for(const s of [-1,1])E(s*.57,.24,.17*k,.095*k,'rgba(255,70,100,.5)')};
 const A=-.33,B=.33;
 if(e=='smile'){eye(A);eye(B);L(.09,-.17,.27,0,.47,.17,.27);blush()}
 else if(e=='happy'){arc(A);arc(B);g.fillStyle=ink;g.beginPath();g.moveTo(x-.2*r,y+.22*r);g.quadraticCurveTo(x,y+.64*r,x+.2*r,y+.22*r);g.fill();E(0,.37,.09,.055,'#ff7a8a');blush()}
 else if(e=='wink'){eye(A,1.1);arc(B);L(.09,-.16,.28,.04,.49,.2,.23);blush()}
 else if(e=='wow'){eye(A,1.12);eye(B,1.12);E(0,.38,.12,.16,ink);E(0,.43,.07,.07,'#ff7a8a');blush(.8)}
 else if(e=='cool'){for(const a of [A,B]){eye(a);L(.1,a-.18,-.12,a+.18,-.12)}L(.09,-.15,.33,.17,.31)}
 else if(e=='sleepy'){shut(A);shut(B);E(.02,.35,.075,.085,ink);blush();g.fillStyle=dark?'#fff':'#4a6ab0';g.font=`900 ${r*.46}px sans-serif`;g.textAlign='left';g.fillText('z',x+.66*r,y-.34*r)}
 else if(e=='angry'){eye(A,.9);eye(B,.9);L(.11,-.52,-.3,-.16,-.15);L(.11,.52,-.3,.16,-.15);L(.09,-.18,.42,0,.22,.18,.42)}
 else if(e=='shy'){shut(A);shut(B);L(.08,-.09,.32,0,.42,.09,.32);blush(1.55);for(const s of [-1,1])for(const k of [-.07,.07])ln(g,'#e0486a',.045*r,[x+(s*.57+k)*r,y+.18*r,x+(s*.57+k-.05)*r,y+.31*r])}
 else if(e=='tongue'){arc(A);eye(B);L(.09,-.2,.25,0,.4,.2,.25);E(.07,.43,.1,.13,'#ff6a80');blush()}
 else if(e=='grin'){eye(A);eye(B);g.fillStyle=ink;g.beginPath();g.moveTo(x-.29*r,y+.22*r);g.lineTo(x+.29*r,y+.22*r);g.quadraticCurveTo(x,y+.72*r,x-.29*r,y+.22*r);g.fill();rr(g,x-.2*r,y+.22*r,.4*r,.1*r,.03*r,'#fff');blush()}
 else if(e=='sparkle'){for(const a of [A,B]){E(a,0,.19,.23,'#2a1828');E(a+.06,-.08,.085,.09,'#fff');E(a-.07,.09,.045,.045,'#fff')}L(.08,-.12,.34,0,.47,.12,.34);blush()}
 else if(e=='smug'){eye(A);eye(B);L(.1,A-.18,-.2,A+.18,-.2);L(.1,B-.17,-.34,B+.18,-.22);L(.09,-.17,.34,.08,.44,.24,.22)}
 else if(e=='cry'){shut(A);shut(B);L(.09,-.14,.44,0,.28,.14,.44);for(const a of [A,B])E(a,.27,.08,.15,'#8ad8ff');blush(.8)}
 else if(e=='fang'){eye(A);eye(B);L(.09,-.24,.27,0,.46,.24,.27);poly(g,'#fff',[[x+.06*r,y+.34*r],[x+.2*r,y+.31*r],[x+.13*r,y+.52*r]]);L(.08,-.5,-.27,-.18,-.22)}
 else if(e=='dizzy'){for(const a of [A,B]){L(.085,a-.13,-.13,a+.13,.13);L(.085,a+.13,-.13,a-.13,.13)}L(.08,-.16,.38,-.05,.28,.04,.38);L(.08,.04,.38,.11,.47,.18,.36)}
 else{eye(A,.8);eye(B,.8);L(.085,-.1,.3,0,.37,.1,.3);blush(.9)}}
/* v18: fanciness budget by tier T = area*6 + rank-in-area (rarer + later area = prettier) */
const TIER=[],SPK=[];
M.slice(0,N).forEach((m,a)=>m.pool.forEach(([i],r)=>{TIER[i]=(a>=MAIN?a-MAIN+12:a)*6+r}));
(()=>{const cs=(o,s)=>{for(const k of s.split(' '))o[k]=1},SH={},SK1={},SK2={},SK3={},TP1={},TP2={},TP3={};
 cs(SH,'s h d i n q c');cs(SK1,'moss grad net print band stripes crack spk mist frost wave face moonface');cs(SK2,'pearl rays scale swirl rainbow');cs(SK3,'galaxy glow');
 cs(TP1,'flower drop bun cloud house vine smoke palm tree flag bubble moon bird mushroom fern snow grass fairy');cs(TP2,'sun star horns antenna tentacle umbrella fin gem');cs(TP3,'crown');
 const cSh=k=>SH[k]?1:0,cSk=k=>SK3[k]?3:SK2[k]?2:SK1[k]?1:0,cTp=t=>TP3[t]?3:TP2[t]?2:TP1[t]?1:0;
 FL.forEach((F,i)=>{const T=TIER[i];if(T==null)return;const rank=T%6,bud=T/6;
  if(rank>=3&&F[2]=='leaf')F[2]='2leaf';
  const cost=()=>cSh(F[0])+cSk(F[1])+cTp(F[2]);
  while(cost()>bud){const a=cTp(F[2]),b=cSk(F[1]),c=cSh(F[0]),m=Math.max(a,b,c);
   if(a==m)F[2]=F[2]=='crown'||TP2[F[2]]?'2leaf':'leaf';else if(b==m)F[1]='dots';else F[0]='r'}
  SPK[i]=rank>=3?Math.min(3,Math.floor((bud-cost())/3)):0})})();
const baseFruit2=drawFruit;
drawFruit=function(g,v,x,y,r){baseFruit2(g,v,x,y,r);const n=SPK[V.indexOf(v)]|0;if(!n)return;g.save();g.fillStyle='#fffbe0';g.strokeStyle='rgba(255,170,40,.9)';g.lineWidth=r*.06;
 for(let k=0;k<n;k++){const a=[[-1.0,-.7],[1.0,-.9],[1.05,.45]][k],s=r*(.26-k*.03),px=x+a[0]*r,py=y+a[1]*r;g.beginPath();g.moveTo(px,py-s*1.5);g.quadraticCurveTo(px,py,px+s*1.5,py);g.quadraticCurveTo(px,py,px,py+s*1.5);g.quadraticCurveTo(px,py,px-s*1.5,py);g.quadraticCurveTo(px,py,px,py-s*1.5);g.fill();g.stroke()}g.restore()};
/* v18: combo pill (top-right DOM) */
CACHE.clear();BG.key='';$('sfruit').src=fruitSprite(4,16).toDataURL();
/* ===== v17 boss gimmicks: no extra HP, no healing — harder to read and dodge ===== */
const GIM=[['mob'],['counter'],['homing'],['wind'],['safe'],['orb'],['mob','counter'],['dark'],['safe','homing'],['orb','wind'],['dark','counter'],['mob','safe'],['mob','wind'],['homing','counter'],['safe','dark'],['orb','homing'],['wind','counter','mob'],['dark','orb','safe'],['homing','counter','wind','mob'],['orb','dark','counter','homing'],['homing','orb'],['wind','dark'],['counter','safe','mob'],['orb','dark','safe','homing']];
const GNAME={mob:'새끼 부하',counter:'반격 태세',homing:'추적 불덩이',wind:'돌풍',safe:'대폭발',orb:'수호석 보호막',dark:'암전'};
const GTIP={mob:'부하 격파',counter:'붉게 빛날 땐 공격 금지!',homing:'불덩이 회피',wind:'바람에 밀림',safe:'초록 원 안으로',orb:'수호석 파괴 필요',dark:'어둠 속 예고 주의'};
function gset(){boss.g={list:GIM[Math.min(area,GIM.length-1)],t:5.5,i:0,ph:1,mobs:[],fire:[],wind:null,dark:0,cw:0,ct:0,orbHit:0,orbDone:0,follow:6}}
function hurtMe(base){if(inv>0||php<=0)return;const d=Math.round((base-1)*(1+Math.min(area,15)*.03)*hurtK());php-=d;inv=.85;hurtT=.35;fhit++;quake=.3;pop(`${d}`,me.x,me.y-30,'#ff6050');sfx.hurt()}
const far=(min,max_)=>{for(let n=0;n<40;n++){const x=30+Math.random()*(W-60),y=70+Math.random()*(H-110),d=Math.hypot(x-me.x,y-me.y);if(d>min&&d<max_&&Math.hypot(x-boss.x,y-boss.y)>40)return[x,y]}return[clampX(W-me.x),clampY(me.y+(me.y<H/2?90:-90))]};
const orbs=()=>objs.filter(o=>o.type=='orb'),shielded=()=>boss&&orbs().length>0;
function say(k){atk=`${GNAME[k]} · ${GTIP[k]}`;atkT=2.2;sfx.warn()}
function gim(k,quiet){const G=boss.g,p=G.ph;
 if(k=='mob'){for(let i=0;i<p;i++){const [x,y]=far(90,200);objs.push({type:'mob',x,y,n:2,life:9,daze:.9})}}
 else if(k=='counter'){G.cw=1;G.ct=1.5+p*.25}
 else if(k=='homing'){for(let i=0;i<(p>2?2:1);i++)G.fire.push({x:boss.x+(i?30:-30),y:boss.y,t:4,w:.9})}
 else if(k=='wind'){G.wind={d:me.x>W/2?1:-1,t:4}}
 else if(k=='safe'){queue=[];const [x,y]=far(65,105);haz.push({k:'safe',x,y,r:Math.max(25,34-p*3),t:0,warn:2.1-p*.12,dur:.3,dmg:30})}
 else if(k=='dark'){G.dark=4.2+p*.6}
 else if(k=='orb'){for(let i=0;i<Math.max(2,p);i++){const [x,y]=far(45,110);objs.push({type:'orb',x,y,n:2})}}
 if(!quiet)say(k)}
function extra(){const p=boss.g.ph,pick=(Math.floor(boss.pi/2)+area)%3;
 if(pick==0)for(let i=0;i<p+1;i++)later(warnT()*.6+i*.42,()=>addC(me.x,me.y,21));
 else if(pick==1)for(let i=0;i<7+p;i++)later(warnT()*.5+i*.1,()=>addC(boss.x+Math.cos(i*.8)*(22+i*9),boss.y+Math.sin(i*.8)*(22+i*8),18));
 else{const x=me.x,y=me.y;later(warnT()*.7,()=>{addL(x,30,x,H-18,13);addL(10,y,W-10,y,13)});if(p>2)later(warnT()*.7+.7,()=>addR(x,y,26,80))}}
const _ai=bossAI;bossAI=function(dt){if(!boss.g)gset();const G=boss.g,ratio=boss.hp/boss.max,ph=ratio<.34?3:ratio<.67?2:1;
 if(ph>G.ph){G.ph=ph;G.t=Math.min(G.t,1.2);quake=.5;flash=.2;sfx.boom();banner(ph==2?'분노':'최후의 발악!',ph==2?'연속 공격':'모든 기믹','boss mini')}
 const hasSafe=haz.some(h=>h.k=='safe');if(hasSafe)boss.cd=Math.max(boss.cd,.9);
 G.t-=dt;if(G.t<=0&&!hasSafe&&!boss.charge){const L=G.ph==1&&area<12?G.list.slice(0,1):G.list;const k=L[G.i%L.length];if(k=='safe'&&queue.length)G.t=.3;else if(k=='orb'&&shielded())G.i++,G.t=1;else{G.i++;if(k=='homing'||k=='wind'||k=='dark'||k=='mob'){G.pend={k,t:1.1};say(k)}else gim(k);G.t=[0,13,11,9.5][G.ph]+(k=='orb'?5:0)}}
 if(G.pend){G.pend.t-=dt;if(G.pend.t<=0){const k=G.pend.k;G.pend=null;gim(k,1)}}
 const pi0=boss.pi;if(G.cw>0||G.ct>0&&G.ph<3)boss.cd=Math.max(boss.cd,.25);
 _ai(dt);if(!boss)return;
 if(boss.pi!=pi0){if(G.ph==3&&boss.pi%2==0||G.ph==2&&boss.pi%4==0)extra();boss.cd*=G.ph==3?.95:1.08;if(G.ph==3)for(const h of haz)if(!h.pool&&h.t==0)h.warn*=.9}
 if(G.cw>0)G.cw-=dt;else if(G.ct>0)G.ct-=dt;
 if(G.cw>0&&me.target==boss){me.target=null;me.tx=me.x;me.ty=me.y}
 if(G.wind){G.wind.t-=dt;me.x=clampX(me.x+G.wind.d*52*dt);if(!me.target&&Math.abs(me.tx-me.x)<3)me.tx=me.x;if(G.wind.t<=0)G.wind=null}
 G.dark=Math.max(0,G.dark-dt);
 for(const f of G.fire){f.t-=dt;if(f.w>0){f.w-=dt;continue}const dx=me.x-f.x,dy=me.y-f.y,d=Math.hypot(dx,dy)||1,v=(46+G.ph*7)*dt;f.x+=dx/d*v;f.y+=dy/d*v;if(d<11){hurtMe(18);f.t=0}}G.fire=G.fire.filter(f=>f.t>0);
 for(const o of objs)if(o.type=='mob'){o.life-=dt;if(o.daze>0){o.daze-=dt;continue}const dx=me.x-o.x,dy=me.y-o.y,d=Math.hypot(dx,dy)||1,v=(36+G.ph*7)*dt;o.x+=dx/d*v;o.y+=dy/d*v;o.f=dx>0?1:-1;if(d<10){hurtMe(13);o.life=0}}
 objs=objs.filter(o=>!(o.type=='mob'&&o.life<=0));if(me.target&&!objs.includes(me.target))me.target=null;
 /* auto-resume only toward something that is legal to hit */
 if(me.target==boss&&shielded()){me.target=null;me.tx=me.x;me.ty=me.y}
 if(shielded())idle=0;
 if(G.cw>0||G.ct>0)idle=0;};
const _ult=$('ult').onclick;$('ult').onclick=()=>{const ok=ult<=0&&area>=0;_ult();if(ok&&boss)for(const o of [...objs])if(o.type=='orb'||o.type=='mob')if(Math.hypot(o.x-me.x,o.y-me.y)<95){o.n=1;hit(o,1)}};
const _inside=inside;inside=function(h,x,y){return h.k=='safe'?Math.hypot(x-h.x,(y-h.y)*1.15)>h.r-2:_inside(h,x,y)};
const _dh=drawHaz;drawHaz=function(){const all=haz,s=all.filter(h=>h.k=='safe');haz=all.filter(h=>h.k!='safe');
 for(const h of s){const on=h.t>=h.warn,k=Math.min(1,h.t/h.warn);X.fillStyle=`rgba(235,50,30,${on?.72:.18+k*.25})`;X.beginPath();X.rect(-200,-200,W+400,H+400);X.moveTo(h.x+h.r,h.y);X.ellipse(h.x,h.y,h.r,h.r*.87,0,0,Math.PI*2,true);X.fill('evenodd');X.fillStyle='rgba(120,255,140,.3)';X.beginPath();X.ellipse(h.x,h.y,h.r,h.r*.87,0,0,7);X.fill();X.strokeStyle='#e8ffe0';X.lineWidth=2.4;X.setLineDash([6,4]);X.lineDashOffset=-performance.now()/40;X.stroke();X.setLineDash([]);if(!on)text(`${Math.max(.1,h.warn-h.t).toFixed(1)}초`,h.x,h.y+3,'#fff')}
 _dh();haz=all};
const _dw=draw;draw=function(o){const t=performance.now(),sx=o.shake?Math.sin(t/20)*2:0;if(o.type=='npc'){npcDraw(o);return}
 if(o.type=='orb'){const x=o.x+sx,y=o.y+Math.sin(t/260+o.x)*2;el(X,o.x,o.y+5,11,4,'rgba(40,36,50,.16)');X.strokeStyle='rgba(150,235,255,.55)';X.lineWidth=1.6;X.setLineDash([3,4]);X.lineDashOffset=t/45;X.beginPath();X.moveTo(x,y-9);if(boss)X.lineTo(boss.x,boss.y-8);X.stroke();X.setLineDash([]);
  poly(X,INK,[[x,y-24],[x+11,y-9],[x,y+6],[x-11,y-9]]);poly(X,'#6ad8f0',[[x,y-21.5],[x+8.8,y-9],[x,y+3.6],[x-8.8,y-9]]);poly(X,'#c8f8ff',[[x,y-21.5],[x-8.8,y-9],[x,y-9]]);for(let i=0;i<o.n;i++)el(X,x+(i-(o.n-1)/2)*6,y+11,2.2,2.2,'#fff6e2');return}
 if(o.type=='mob'){const x=o.x+sx,y=o.y-Math.abs(Math.sin(t/110+o.y))*4;el(X,o.x,o.y+4,9,3.4,'rgba(40,36,50,.16)');el(X,x,y-6,10,9.4,INK);orb(X,x,y-6,8.6,8,'#7a5a9a',.8);expr(X,'angry',x,y-6,8.4,true);for(const s of [-1,1]){el(X,x+s*10,y-8+Math.sin(t/60)*3,4.6,2.4,INK,-s*.4);el(X,x+s*10,y-8+Math.sin(t/60)*3,3.4,1.4,'#b89ad8',-s*.4)}if(o.life<2&&t%240<120)el(X,x,y-6,8,7.6,'rgba(255,80,50,.6)');return}
 if(o.type=='boss'&&boss&&boss.g){const G=boss.g;if(G.ct>0){const warn=G.cw>0;for(let i=0;i<14;i++){const a=i*.449+t/(warn?400:140),r=warn?30:36+Math.sin(t/70+i)*3;poly(X,warn?'rgba(255,190,60,.75)':'rgba(240,40,30,.85)',[[o.x+Math.cos(a-.12)*24,o.y-8+Math.sin(a-.12)*22],[o.x+Math.cos(a)*r*1.12,o.y-8+Math.sin(a)*r],[o.x+Math.cos(a+.12)*24,o.y-8+Math.sin(a+.12)*22]])}}}
 _dw(o);
 if(o.type=='boss'&&boss&&boss.g){if(shielded()){X.fillStyle='rgba(130,225,255,.25)';X.strokeStyle=`rgba(200,248,255,${.65+Math.sin(t/160)*.25})`;X.lineWidth=2.2;X.beginPath();X.ellipse(o.x,o.y-10,42,40,0,0,7);X.fill();X.stroke()}
  if(boss.g.ct>0&&boss.g.cw<=0)text('공격 금지!',o.x,o.y-58,'#ff8a70')}};
function bossFx(){if(!boss||!boss.g)return;const G=boss.g,t=performance.now();X.save();X.setTransform(SC,0,0,SC,0,0);
 for(const f of G.fire){const x=f.x-cam.x,y=f.y-cam.y-8;const gr=X.createRadialGradient(x,y,1,x,y,15);gr.addColorStop(0,'#fff8c0');gr.addColorStop(.4,'#5ae0ff');gr.addColorStop(1,'rgba(40,120,255,0)');const fs=f.w>0?.45+.55*(1-f.w/.9):1;el(X,x,y,15*fs,15*fs,gr);for(let i=0;i<3;i++)el(X,x+Math.sin(t/70+i*2)*4,y-7-i*4,3-i*.7,4-i,'rgba(120,220,255,.6)');expr(X,'angry',x,y+1,6,false)}
 if(G.pend){const u=1-G.pend.t/1.1,bx=boss.x-cam.x,by=boss.y-cam.y-10,c={homing:'90,224,255',wind:'255,255,255',dark:'150,110,255',mob:'255,176,74'}[G.pend.k];for(let i=0;i<2;i++){const r=10+((u*2+i*.5)%1)*50;X.strokeStyle=`rgba(${c},${.8*(1-(u*2+i*.5)%1)})`;X.lineWidth=2;X.beginPath();X.ellipse(bx,by,r,r*.8,0,0,7);X.stroke()}}
 if(G.dark>0){const x=me.x-cam.x,y=me.y-cam.y-14,a=Math.min(1,G.dark*2.5,(4.8+G.ph*.6-G.dark)*2.5);const gr=X.createRadialGradient(x,y,34,x,y,92);gr.addColorStop(0,'rgba(10,6,24,0)');gr.addColorStop(1,`rgba(10,6,24,${.95*Math.max(0,a)})`);X.fillStyle=gr;X.fillRect(0,0,VW,VH);
  const bx=boss.x-cam.x,by=boss.y-cam.y-16;for(const s of [-1,1])el(X,bx+s*8,by,3,2,'#ff5a3a');for(const h of haz)if(h.k=='c'&&h.t<h.warn){X.strokeStyle='rgba(255,90,60,.65)';X.lineWidth=1.2;X.beginPath();X.ellipse(h.x-cam.x,h.y-cam.y,h.r,h.r*.87,0,0,7);X.stroke()}}
 if(G.dark>0&&atkT>0)text(`${atk}!`,VW/2,112,'#ffb09a',13);
 if(G.wind){X.strokeStyle='rgba(255,255,255,.65)';X.lineWidth=1.4;X.lineCap='round';for(let i=0;i<26;i++){const x=((i*53+G.wind.d*t/2.4)%(VW+60)+VW+60)%(VW+60)-30,y=(i*71)%VH;X.beginPath();X.moveTo(x,y);X.quadraticCurveTo(x+12,y-3,x+26,y);X.stroke()}}
 X.restore()}
/* ===== v17 screen transitions: peel-circle close, name card, open ===== */
const TRC=$('trans'),TG=TRC.getContext('2d'),SNAP=document.createElement('canvas');
let TR=null;const T1=.34,T2=.42,T3=.4;
function trFocus(){return[(me.x-cam.x)*SC,(me.y-18-cam.y)*SC]}
function trStart(card,sub,kind){SNAP.width=cv.width;SNAP.height=cv.height;SNAP.getContext('2d').drawImage(cv,0,0);TR={t0:performance.now(),f:trFocus(),card,sub,kind,fr:null};TRC.width=cv.width;TRC.height=cv.height;TRC.hidden=false;requestAnimationFrame(trStep);trStep()}
const trCover=()=>TR&&(performance.now()-TR.t0)/1000<T1+T2;
function trStep(){if(!TR)return;const t=(performance.now()-TR.t0)/1000,W_=TRC.width,H_=TRC.height,g=TG;if(t>=T1+T2+T3){TR=null;TRC.hidden=true;return}
 const boss_=TR.kind=='boss',bg=boss_?'#5a1712':'#3a2418',rim=boss_?'#ff4a3a':'#ff9a22',max=Math.hypot(W_,H_);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W_,H_);
 let r,f=TR.f;
 if(t<T1){const k=t/T1,z=1+k*k*(TR.kind=='down'?.55:.16);g.save();g.translate(f[0],f[1]);g.scale(z,z);g.translate(-f[0],-f[1]);g.drawImage(SNAP,0,0);g.restore();r=max*Math.pow(1-k,2)}
 else if(t<T1+T2)r=0;
 else{const k=(t-T1-T2)/T3;if(!TR.fr)TR.fr=trFocus();f=TR.fr;r=max*k*k}
 g.fillStyle=bg;g.beginPath();g.rect(0,0,W_,H_);if(r>0){g.moveTo(f[0]+r,f[1]);g.arc(f[0],f[1],r,0,Math.PI*2,true)}g.fill('evenodd');
 if(r>0){for(const [w,c] of [[22,'#4a2f22'],[16,rim],[5,'#ffe2a8']]){g.strokeStyle=c;g.lineWidth=w*SC/3;g.beginPath();g.arc(f[0],f[1],r+w*SC/8,0,7);g.stroke()}}
 const a=t<T1?Math.max(0,(t/T1-.55)/.45):t<T1+T2?1:Math.max(0,1-(t-T1-T2)/(T3*.45));
 if(a>0){const u=SC,cx=W_/2,cy=H_*.43;g.save();g.globalAlpha=a;g.translate(cx,cy);g.scale(u,u);
  for(let i=0;i<16;i++){const q=i*.393+t*.7;g.fillStyle='rgba(255,170,60,.09)';g.beginPath();g.moveTo(0,-18);g.arc(0,-18,150,q,q+.18);g.fill()}
  g.save();g.translate(0,-20);g.rotate(Math.sin(t*9)*.18);const s=1+Math.sin(Math.min(1,t/(T1+T2))*3.14)*.14;g.scale(s,s);drawFruit(g,V[boss_?80:TR.kind=='town'?0:AREA_V()],0,0,17);g.restore();
  g.textAlign='center';g.lineJoin='round';const word=(s_,y,sz,c)=>{g.font=`900 ${sz}px ${FONT}`;g.lineWidth=sz*.26;g.strokeStyle='#241208';g.strokeText(s_,0,y);g.fillStyle=c;g.fillText(s_,0,y)};
  word(TR.card,24,19,boss_?'#ff8a70':'#fff6e2');if(TR.sub)word(TR.sub,42,10,'#ffc46a');g.restore()}
 requestAnimationFrame(trStep)}
const AREA_V=()=>area>=0&&M[area]&&M[area].pool?M[area].pool[0][0]:0;
new ResizeObserver(()=>{const f=$('field'),w=f.clientWidth,h=f.clientHeight;if(!w||!h)return;const s=w/240;VW=240;VH=Math.round(h/s);cv.width=VW*SC;cv.height=VH*SC;const n=OLPX*240/w;if(Math.abs(n-OLU)/OLU>.06){OLU=n;CACHE.clear();BG.key='';for(const k in ICOS)delete ICOS[k];for(const k in SICO)delete SICO[k]}}).observe($('field'));
const away=S.seen?Math.min(8*3600,(Date.now()-S.seen)/1000):0;
const off=Math.round(away>60?away*(income(S.it.safe)+(S.pet.sam?S.pet.sam*S.pet.sam*1.5:0)):0);S.money+=off;
const hello=[daily(),off?`자리를 비운 동안 +${fmt(off)}원`:''].filter(Boolean).join(' · ');
sndIcon();go(-1,0);tabs(true);render();guide();save();if(hello&&S.tut>0)toast(hello);requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){const m=daily();if(m){toast(m);render()}}});
</script>
</body>
</html>
