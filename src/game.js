const MAIN=12,N=16,TOWER=16;
const found=a=>M[a].pool.filter(p=>S.dex[p[0]]).length;
const HID=[{t:'보스 5종 이기기',ok:()=>S.badge.filter(b=>b>0).length>=5},{t:'도감 30종 발견',ok:()=>Object.keys(S.dex).length>=30},{t:'환생 1번 하기',ok:()=>S.re>0},{t:'도감 60종 발견',ok:()=>Object.keys(S.dex).length>=60}];
const unlocked=a=>a<MAIN?a<S.open:HID[a-MAIN].ok();
const GR=[{n:'일반',m:1,c:'#b9b2a4'},{n:'고급',m:1.2,c:'#6fbf5a'},{n:'희귀',m:1.5,c:'#4fa3e8'},{n:'영웅',m:2.1,c:'#b36ae0'},{n:'전설',m:3.2,c:'#ffc21d'}];
const OPT={money:'판매값',speed:'속도',rare:'귀한 품종'};
const COS=[{n:'갈옷',cost:0,body:'#b8682c',hat:'#f2cf6a',ult:'큰 휘두르기',d:'주변을 크게 휘둘러요'},
 {n:'해녀복',cost:80,body:'#26303e',hat:'#e8442a',ult:'파도 부르기',d:'밭 전체를 파도로 쓸어요'},
 {n:'돌하르방 탈',cost:200,body:'#6a6a72',hat:'#8a8a94',ult:'하르방 호령',d:'강한 일격, 보스는 2초 멈춤'}];
const PET=[{k:'sam',n:'삼춘',max:20,base:30000,g:1.85,d:l=>`함께 수확 (내 힘의 ${l*3+7}%)`},
 {k:'horse',n:'조랑말',max:10,base:5000,g:1.9,d:l=>`걷는 속도 +${l*8}%`},
 {k:'pig',n:'흑돼지',max:10,base:8000,g:1.9,d:l=>`보물 상자를 더 자주 찾고 판매값 +${l*3}%`}];
const WX=[{n:'맑음',d:'평소의 제주'},{n:'비',d:'내려가는 입구가 잘 나타나요'},{n:'태풍',d:'판매값 2배, 귤나무가 단단해져요'},{n:'눈',d:'황금 나무가 3배 자주 나와요'}];
let wx=0,wxT=150;
const ST=[
 {k:'pow',n:'힘',d:()=>`한 대당 데미지 ${fmt(dmg())} (가위 배율 포함)`},
 {k:'spd',n:'속도',d:()=>`공격 속도: 초당 ${(1/swing()).toFixed(1)}번`},
 {k:'skl',n:'기술',d:()=>`얻는 돈 ×${skillMul().toFixed(2)}`}];
const SHOP=[
 {k:'boot',n:'장화',max:10,base:300,g:2,d:l=>`걷는 속도 ${50+l*8}`},
 {k:'glove',n:'장갑',max:10,base:800,g:2,d:l=>`귀한 품종 확률 ×${(1+l*.25).toFixed(2)}`},
 {k:'safe',n:'돌하르방 금고',max:30,base:1500,g:1.45,d:l=>`가만히 있어도 초당 ${fmt(income(l))}원`},
 {k:'ulv',n:'삼춘의 비법',max:10,base:2000,g:2.1,d:l=>`필살기 위력 ×${15+l*5}`}];
const fmt=n=>{n=Math.floor(n);return n>=1e8?(n/1e8).toFixed(2)+'억':n>=1e5?(n/1e4).toFixed(1)+'만':n.toLocaleString()};
const fresh=()=>({money:0,st:{pow:1,spd:1,skl:1},it:{boot:0,glove:0,safe:0,ulv:0},dex:{},open:1,badge:Array(16).fill(0),ver:2,tut:0,tabs:{map:1},news:{},cut:0,cutm:0,lift:Array(16).fill(0),soul:0,re:0,seed:10,shears:[],eq:-1,cos:[1,0,0],wear:0,pet:{sam:0,horse:0,pig:0},raw:0,jar:null,day:'',streak:0,q:null,best:0,mute:false,seen:0});
let S=fresh();
try{const o=JSON.parse(localStorage.getItem('gyul2'));
 if(o&&o.st){if(o.ver!=2){const b=Array(16).fill(0);(o.badge||[]).forEach((c,i)=>b[[0,1,2,11,12,13,14][i]]=c);o.badge=b;o.open=Math.min(4,o.open||1);o.ver=2}S=Object.assign(fresh(),o)}
 else{const p=JSON.parse(localStorage.getItem('gyul1'));if(p&&p.lv){S.money=p.money||0;S.dex=p.dex||{};S.open=p.open||1;S.it.glove=Math.min(10,p.lv.glove||0);S.it.boot=Math.min(10,p.lv.boot||0);S.st.pow=1+2*(p.lv.shear||0)}}}catch(e){}
S.badge=Array.from({length:16},(_,i)=>S.badge[i]||0);S.pet=Object.assign({sam:0,horse:0,pig:0},S.pet);
const save=()=>{try{S.seen=Date.now();localStorage.setItem('gyul2',JSON.stringify(S))}catch(e){}};
const bonus=()=>S.badge.reduce((a,c,i)=>a+c*(1+Math.floor(i/3)),0);
const eff=k=>S.st[k]+bonus(),soulMul=()=>1+S.soul*.1;
const gear=()=>null;
const CUT=[['녹슨 가위',1,0,0],['무쇠 가위',1.3,15000,0],['강철 가위',1.7,75000,0],['구리 가위',2.2,190000,0],['은빛 가위',2.9,380000,0],['금빛 가위',3.8,700000,0],['옥빛 가위',4.9,1400000,0],['흑요석 가위',6.3,2800000,0],['산호 가위',8,5500000,0],['진주 가위',10,11000000,0],['용린 가위',12.5,18000000,0],['별빛 가위',15.5,32000000,0],['설문대 가위',19,60000000,0]].map(([n,m,c,s])=>({n,m,c,s}));
const opt=k=>{const g=gear();return g&&g.o==k?g.v:0};
const dexMul=()=>1+Object.values(S.dex).reduce((a,d)=>a+.01+Math.min(5,Math.floor(d.c/50))*.005,0);
const dmg=()=>(eff('pow')+2)*Math.pow(1.035,eff('pow'))*soulMul()*CUT[S.cut].m;
const swing=()=>Math.max(.1,.65/(1+(eff('spd')-1)*.055)/(1+opt('speed')/100));
const skillMul=()=>(1+(eff('skl')-1)*.09)*soulMul()*dexMul()*(1+opt('money')/100+S.pet.pig*.03);
const income=l=>l*l*6;
const stCost=k=>Math.round(40*Math.pow(1.27,S.st[k]-1));
const itCost=i=>Math.round(i.base*Math.pow(i.g,S.it[i.k])/10)*10;
const total=()=>S.st.pow+S.st.spd+S.st.skl;
const level=()=>total()+bonus()*3;
if(!S.cutm){S.cut=Math.max(S.cut,...(S.shears||[]).map(x=>x.g*2),0);S.shears=[];S.eq=-1;S.it={boot:0,glove:0,safe:0,ulv:0};S.cutm=1}
S.lift=Array.from({length:16},(_,i)=>(S.lift||[])[i]||(S.badge[i]?5:0));
if(S.tut==0&&(total()>3||S.re>0||S.badge.some(b=>b)))S.tut=3;
let AC;
function tone(f,t=.07,type='square',vol=.05,to,delay=0){if(S.mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume();
 const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+delay;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g);g.connect(AC.destination);o.start(n);o.stop(n+t)}catch(e){}}
const sfx={chop:()=>tone(150+Math.random()*40,.05,'square',.03,70),pop:c=>tone(420+Math.min(c,30)*22,.1,'triangle',.09,900+c*20),
 gold:()=>[660,880,1100,1320].forEach((f,i)=>tone(f,.12,'square',.05,null,i*.07)),boom:()=>tone(220,.4,'sawtooth',.09,40),buy:()=>{tone(520,.07);tone(780,.1,'square',.05,null,.07)}};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const QS=[{k:'h',n:'귤나무 100그루 수확',need:100,seed:15},{k:'b',n:'보스 2번 이기기',need:2,seed:20},{k:'g',n:'황금 나무·보물 상자 3번',need:3,seed:15}];
function daily(){const t=today();if(S.day==t&&S.q)return null;const y=new Date(Date.now()-864e5);S.streak=S.day==`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`?S.streak+1:1;S.day=t;S.q={h:0,b:0,g:0,got:{}};const n=5+Math.min(7,S.streak)*2;S.seed+=n;return`${S.streak}일째 접속! 귤씨 +${n}`}
const quest=k=>{if(S.q)S.q[k]++};
const $=id=>document.getElementById(id),cv=$('cv'),X=cv.getContext('2d');
let W=240;let H=330;let VW=180,VH=220;
const me={x:120,y:260,tx:120,ty:260,target:null,cd:0,swing:0,face:1,walk:0};
let area=-1,floor=0,objs=[],got=0,boss=null,pops=[],bits=[],ult=0,drag=false,combo=0,comboT=0,quake=0,flash=0,chestT=20,wave=0;
const sam={x:100,y:280,cd:0,t:null};
const NEED=12,fm=f=>area==TOWER?Math.pow(1.3,f):1+.3*Math.min(f,4);
function roll(){const P=M[area].pool,m=(1+S.it.glove*.25)*(1+opt('rare')/100),w=P.map((p,i)=>i?p[1]*m:p[1]);let r=Math.random()*w.reduce((a,b)=>a+b);for(let i=0;i<P.length;i++){r-=w[i];if(r<=0)return P[i][0]}return P[0][0]}
let lastArea=-1;const VX=120,INK='#4a2f22',vis=()=>{const a=[];let nx=false;for(let i=0;i<N;i++){if(unlocked(i))a.push(i);else if(i<MAIN&&!nx){a.push(i);nx=true}}return a},gatePos=i=>{const k=Math.max(0,vis().indexOf(i));return[k%2?156:84,122+Math.floor(k/2)*56]},villageH=()=>Math.max((typeof VH=='number'&&VH||470)-44,122+Math.floor((vis().length-1)/2)*56+(vis().length>6?200:96));
function crop(o){const v=roll();o.v=v;o.gold=Math.random()<(wx==3?.075:.025);o.max=o.hp=Math.ceil(Math.pow(V[v].p/100,1.5)*(area==0?4.6:6.4)*fm(floor)*(wx==2?1.4:1)*(o.gold?4:1));o.dead=0;return o}
function go(a,f){H=a<0?580:330;area=a;floor=f;objs=[];got=0;boss=null;pops=[];bits=[];me.target=null;combo=0;
 const from=lastArea;lastArea=a<0?from:a;me.x=me.tx=120;me.y=me.ty=a<0?(from>=0&&from<N?gatePos(from)[1]+26:96):a==TOWER||f<3?300:230;sam.x=me.x-22;sam.y=me.y;sam.t=null;
 if(a<0){for(const i of vis()){const [x,y]=gatePos(i);objs.push({type:'gate',x,y,to:i})}}
 else if(f<3||a==TOWER){for(let r=0;r<5;r++)for(let c=0;c<4;c++){if(r==4&&(c==1||c==2))continue;objs.push(crop({type:'crop',x:34+c*57+(Math.random()*16-8),y:78+r*50+(Math.random()*12-6)}))}}
 else{boss={type:'boss',x:120,y:130,hp:AREA[a].hp,max:AREA[a].hp,t:30,dir:1,stun:0};objs=[boss];sfx.boom()}
 head();render();toast(a<0?'들어갈 밭의 문을 터치해요':a==TOWER?`무한 오름 ${f+1}층`:f<3?`${NEED}그루를 수확하면 다음 길이 열려요`:`${AREA[a].boss} 등장! 30초 안에 쫓아내요`)}
function head(){$('title').textContent=area<0?'우리 마을':M[area].n;
 const st=area<0?`Lv.${fmt(level())}`:boss?`보스전 ${Math.max(0,boss.t).toFixed(0)}초`:area==TOWER?`${floor+1}층 ${Math.min(got,NEED)}/${NEED} · 최고 ${S.best}층`:floor<3?`${floor+1}층 ${Math.min(got,NEED)}/${NEED}`:'';
 $('sub').textContent=st;
 $('money').textContent=fmt(S.money)+'원'}
let tt;function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),2200)}
const pop=(s,x,y,c)=>pops.push({s,x,y,c,a:.9});
function burst(x,y,n,f,c){for(let i=0;i<n;i++)bits.push({x,y,vx:Math.random()*130-65,vy:-40-Math.random()*80,a:.5+Math.random()*.4,f,c})}
function hit(o,d,quiet){if(o.type=='crop'){if(o.dead)return;o.hp-=d;o.shake=.15;burst(o.x,o.y-16,quiet?1:3,null,'#3f9a48');if(!quiet)sfx.chop();if(o.hp<=0)harvest(o)}
 else if(o.type=='chest'){openChest(o)}
 else if(o.type=='boss'&&boss){o.hp-=d;o.shake=.12;burst(o.x,o.y-6,2,null,'#ffe23d');pop(fmt(d),o.x+Math.random()*40-20,o.y-26,'#fff');if(!quiet)sfx.chop();if(o.hp<=0)win()}}
function openChest(o){objs.splice(objs.indexOf(o),1);if(me.target==o)me.target=null;const seed=3+Math.floor(Math.random()*6),m=Math.round(V[M[area].pool[0][0]].p*3*skillMul());S.seed+=seed;S.money+=m;quest('g');pop(`귤씨 +${seed}`,o.x,o.y-20,'#b8ff8a');pop(`+${fmt(m)}`,o.x,o.y-6,'#ffe23d');burst(o.x,o.y-8,14,null,'#ffd21d');sfx.gold();head();save()}
function harvest(o){const v=V[o.v];let b=8+Math.random()*5+Math.min(4,eff('skl')*.04);const jack=Math.random()<.04;if(jack)b=18+Math.random()*3;b=Math.round(b*10)/10;
 combo=comboT>0?combo+1:1;comboT=3.5;
 const price=Math.round(v.p/4*(area==0?.9:.6)*fm(floor)*skillMul()*Math.pow(b/11,2)*(jack?3:1)*(o.gold?8:1)*(wx==2?2:1)*(1+Math.min(50,combo-1)*.02));
 const d=S.dex[o.v];S.dex[o.v]={c:(d?d.c:0)+1,b:Math.max(d?d.b:0,b),p:Math.max(d?d.p:0,price)};
 S.money+=price;S.raw+=price*.3;quest('h');pop(`+${fmt(price)}`,o.x,o.y-24,jack||o.gold?'#ffe23d':'#fff');burst(o.x,o.y-18,o.gold?16:6,o.v);sfx.pop(combo);
 if(o.gold){const n=2+Math.floor(Math.random()*4);S.seed+=n;quest('g');quake=.3;flash=.25;sfx.gold();toast(`황금 나무! 귤씨 +${n}`)}
 else if(!d){if(tab=='dex')render()}else if(jack){quake=.2;toast(`대박 당도! ${v.n} ${b}Brix`)}
 o.dead=wx==1?3.5:7;if(me.target==o)me.target=null;got++;
 if(got==NEED&&!objs.some(g=>g.type=='next')){objs.push({type:'next',x:120,y:34});toast(area==TOWER||floor<2?'위쪽에 다음 층 길이 열렸어요':`위쪽에 보스의 길! ${forecast(area).s}`)}
 head();save()}
function win(){const a=area,A=AREA[a],pay=Math.round(A.reward*skillMul()*.3),seed=8+Math.min(a,11)*2;boss=null;objs=[];me.target=null;S.money+=pay;S.seed+=seed;quest('b');
 let msg=`${A.boss} 퇴치! +${fmt(pay)}원 · 귤씨 +${seed}`;
 if(S.badge[a]<5){S.badge[a]++;msg+=` · ${A.badge}`}
 if(a<MAIN-1&&S.open==a+1){S.open++;msg+=` · ${M[a+1].n} 개방`}
 save();go(-1,0);quake=.5;flash=.4;sfx.gold();burst(120,130,40,M[a].pool[0][0]);toast(msg);render()}
function arrive(o){if(o.type=='gate'){if(unlocked(o.to))go(o.to,0);else{toast(o.to<MAIN?`${AREA[o.to-1].boss}부터 이겨야 열려요`:`숨은 밭 조건: ${HID[o.to-MAIN].t}`);me.target=null}}
 else if(o.type=='next'){if(area==TOWER){S.best=Math.max(S.best,floor+1);if((floor+1)%5==0){S.seed+=10;toast('5층 돌파! 귤씨 +10')}save()}go(area,floor+1)}
 else if(o.type=='chest')openChest(o)}
function nearest(){let best=null,bd=1e9;for(const o of objs){if(o.type=='gate'||o.dead)continue;if(o.type=='chest')return o;if(o.type=='next')return o;const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<bd){bd=d;best=o}}return best}
function update(dt){
 comboT-=dt;if(comboT<=0)combo=0;quake=Math.max(0,quake-dt);flash=Math.max(0,flash-dt);wave=Math.max(0,wave-dt);
 
 if(area>=0&&!boss){chestT-=dt*(1+S.pet.pig*.15);if(chestT<=0){chestT=35+Math.random()*30;if(!objs.some(o=>o.type=='chest')){objs.push({type:'chest',x:30+Math.random()*180,y:60+Math.random()*230});toast('보물 상자가 나타났어요!');sfx.buy()}}}
 if(S.pet.sam&&area>=0){sam.cd-=dt;if(!sam.t||sam.t.dead||!objs.includes(sam.t)){const c=objs.filter(o=>(o.type=='crop'&&!o.dead&&o!=me.target)||o.type=='boss');c.sort((a,b)=>Math.hypot(a.x-sam.x,a.y-sam.y)-Math.hypot(b.x-sam.x,b.y-sam.y));sam.t=c[0]||null}
  const t=sam.t,gx=t?t.x+(t.type=='boss'?-24:-13):me.x-22,gy=t?t.y+(t.type=='boss'?14:5):me.y,d=Math.hypot(gx-sam.x,gy-sam.y);
  if(d>2){const m=Math.min(d,55*dt);sam.x+=(gx-sam.x)/d*m;sam.y+=(gy-sam.y)/d*m}else if(t&&sam.cd<=0){sam.cd=.9;hit(t,dmg()*(S.pet.sam*.03+.07),true)}}
 ult=Math.max(0,ult-dt);me.cd-=dt;me.swing=Math.max(0,me.swing-dt);
 for(const o of objs){o.shake=Math.max(0,(o.shake||0)-dt);if(o.dead){o.dead-=dt;if(o.dead<=0)crop(o)}}
 if(boss){boss.t-=dt;boss.stun=Math.max(0,boss.stun-dt);if(!boss.stun)boss.x+=boss.dir*(14+Math.min(area,6)*7)*dt;if(boss.x>190)boss.dir=-1;if(boss.x<50)boss.dir=1;head();
  if(boss.t<=0){const n=AREA[area].boss;go(-1,0);toast(`${n}를 놓쳤어요. 능력치를 올려 다시 도전!`)}}
 
 let t=me.target;if(t&&(t.dead||!objs.includes(t)))t=me.target=null;
 let gx=me.tx,gy=me.ty,reach=1;
 if(t){gx=t.x;gy=t.y+(t.type=='crop'?5:t.type=='boss'?30:6);reach=t.type=='boss'?22:t.type=='crop'?17:t.type=='mob'?24:t.type=='orb'?16:5}
 
 const dx=gx-me.x,dy=gy-me.y,d=Math.hypot(dx,dy),sp=(50+S.it.boot*8)*(1+S.pet.horse*.08)*dt;
 if(d>reach){const m=Math.min(sp,d);me.x+=dx/d*m;me.y+=dy/d*m;me.walk+=dt;if(Math.abs(dx)>1)me.face=dx>0?1:-1;if(m==d){me.x=gx;me.y=gy}}
 else if(t){me.tx=me.x;me.ty=me.y;me.face=t.x>=me.x?1:-1;
  if(t.type=='gate'||t.type=='next')arrive(t);else if(me.cd<=0){me.cd=swing();me.swing=Math.min(.14,me.cd*.7);hit(t,dmg())}}
 else{me.tx=me.x;me.ty=me.y}
 bits=bits.filter(p=>(p.a-=dt)>0);for(const p of bits){p.vy+=240*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 pops=pops.filter(p=>(p.a-=dt)>0);for(const p of pops)p.y-=20*dt;
 const b=$('ult'),txt=ult>0?`필살기 ${Math.ceil(ult)}초`:COS[S.wear].ult;if(b.textContent!=txt)b.textContent=txt;b.disabled=ult>0||area<0}
let cam={x:0,y:0};

function disc(c,cx,cy,r){cx=Math.round(cx);cy=Math.round(cy);for(let y=-r;y<=r;y++){const h=Math.floor(Math.sqrt(r*r+r*.8-y*y));R(c,cx-h,cy+y,h*2+1,1)}}
function text(s,x,y,c,size=10){X.font=`${size}px Galmuri9,monospace`;X.textAlign='center';x=Math.round(x);y=Math.round(y);const tw=Math.ceil(X.measureText(s).width)+6;R('rgba(43,32,22,.82)',x-tw/2,y-10,tw,13);X.fillStyle=c;X.fillText(s,x,y)}
function stone(x,y){R('#2e2e33',x,y,13,9);R('#5a5a62',x+1,y+1,11,6);R('#7b7b84',x+3,y+2,3,2)}
function fruit(i,x,y,r){const v=V[i];r=r||v.r-2;disc('#2b2016',x,y,r+1);if(v.knob){R('#2b2016',x-2,y-r-3,5,4);R(v.c,x-1,y-r-2,3,4)}disc(v.s,x,y,r);disc(v.c,x-1,y-1,r-1);R('#fff3c4',x-2,y-2,1,1)}
function ground(){const T=TH[Math.max(0,area)],D=area<0?'':T.deco,now=performance.now();R(T.g,0,0,W,H);
 for(let i=0;i<190*H/330;i++)R(i%11?T.g2:T.fl,(i*53+i*i)%W,(i*97)%H,2,2);
 R(T.path,106,area<0?60:26,28,H);if(area<0)for(let i=0;i<8;i++)R(T.path,52,114+i*60,136,10);
 for(let x=0;x<W;x+=14){stone(x,0);stone(x-7,8);stone(x,H-9)}
 for(let y=16;y<H-9;y+=9){stone(-4,y);stone(W-9,y)}
 const side=(i)=>i%2?14+(i*7)%18:206+(i*5)%16;
 if(D=='reed')for(let i=0;i<24;i++){const x=side(i),y=30+(i*41)%270;R('#8a7030',x,y,1,12);R('#fff0d0',x-1,y-5,3,6)}
 if(D=='forest')for(let i=0;i<16;i++){const x=side(i),y=34+(i*43)%270;for(let k=0;k<3;k++)R('#1f4430',x-3-k*2,y+k*5,7+k*4,5);R('#4a3018',x-1,y+15,3,5)}
 if(D=='snow')for(let i=0;i<14;i++){const x=side(i),y=34+(i*47)%270;for(let k=0;k<3;k++){R('#24503f',x-3-k*2,y+k*5,7+k*4,5);R('#fff',x-3-k*2,y+k*5,7+k*4,1)}}
 if(D=='sea'){R('#3d8fc4',10,17,220,24);for(let i=0;i<18;i++)R('#bfe6f7',14+(i*37+(now/200|0))%208,21+(i*7)%17,6,1);for(let i=0;i<12;i++)R(T.fl,side(i),60+(i*53)%240,4,3)}
 if(D=='falls'){for(const x of [20,204]){R('#6a6a62',x-6,17,28,80);R('#8fd4f0',x,17,16,84);for(let i=0;i<9;i++)R('#fff',x+(i*5)%14,17+(i*19+(now/18|0))%80,2,6);disc('#bfeeff',x+8,100,11)}}
 if(D=='rock')for(let i=0;i<12;i++){const x=side(i),y=40+(i*53)%260;disc('#6a6258',x,y,6+i%3);disc('#8a8274',x-1,y-2,3)}
 if(D=='sunrise'){disc('#ff8a50',120,20,26);disc('#ffd060',120,22,17);R('#5a6a48',14,24,70,18);R('#5a6a48',156,24,70,18)}
 if(D=='coral')for(let i=0;i<22;i++){const x=(i*83)%210+14,y=(i*59)%290+22;R('#e86a8a',x,y,2,8);R('#e86a8a',x-3,y+2,2,3);R('#e86a8a',x+3,y+1,2,3);R('#cdf4ff',x+9,Math.round((y-now/60+i*40)%300+300)%300+14,2,2)}
 if(D=='house'){house(32,38)}
 if(D=='wall')for(let y=40;y<300;y+=52){stone(16,y);stone(210,y)}}
function house(x,y){R('#2b2016',x-26,y-18,52,34);R('#e8d6b0',x-24,y-4,48,18);R('#c9602a',x-24,y-16,48,13);R('#6b431f',x-6,y+1,12,13);R('#7fc4e0',x+11,y,8,7)}
function draw(o){const sx=o.shake?Math.round(Math.sin(performance.now()/18)*2):0,x=o.x+sx,y=o.y;
 if(o.type=='crop'){R('rgba(0,0,0,.18)',o.x-13,y+1,26,5);
  if(o.dead){R('#6b431f',x-3,y-6,6,9);disc('#3f9a48',x,y-8,4);return}
  const v=V[o.v];R('#6b431f',x-3,y-10,6,13);disc(o.gold?'#8a5a00':'#1d4a25',x,y-18,14);disc(o.gold?'#ffd21d':TH[area].deco=='snow'?'#3d7a62':'#2f7d3a',x,y-19,12);if(o.gold){const t=performance.now()/160;for(let i=0;i<3;i++){const a=t/3+i*2.1;R('#fff',x+Math.cos(a)*16,y-19+Math.sin(a)*13,2,2)}}if(TH[area].deco=='snow')R('#fff',x-6,y-31,12,3);
  fruit(o.v,x-6,y-19);fruit(o.v,x+6,y-22);fruit(o.v,x+1,y-12);
  if(v.p>=950&&(performance.now()/220+o.x|0)%3==0){R('#fff',x+10,y-34,1,5);R('#fff',x+8,y-32,5,1)}
  if(o.hp<o.max){R('#2b2016',x-13,y-39,26,5);R('#ffb62e',x-12,y-38,Math.max(1,Math.round(24*o.hp/o.max)),3)}}
 else if(o.type=='chest'){R('rgba(0,0,0,.2)',x-10,y+3,20,4);R('#2b2016',x-10,y-12,20,16);R('#a0642a',x-8,y-10,16,12);R('#ffd21d',x-8,y-5,16,2);R('#ffd21d',x-2,y-7,4,6);if((performance.now()/250|0)%2)R('#fff',x+7,y-15,2,2)}
 else if(o.type=='gate'){const lock=!unlocked(o.to),secret=lock&&o.to>=MAIN;R('#3b3b40',x-18,y-16,6,26);R('#3b3b40',x+12,y-16,6,26);
  R(secret?'#4a4458':TH[o.to].g,x-12,y-10,24,20);if(lock)for(let k=0;k<3;k++)R('#8a5a2e',x-16,y-9+k*7,32,3);else fruit(M[o.to].pool[0][0],x,y,4);
  text(secret?'??? 숨은 밭':M[o.to].n,x,y-22,lock?'#c9c0b0':'#fff')}
 else if(o.type=='next'){disc('#2b2016',x,y,13);disc((performance.now()/300|0)%2?'#ffb62e':'#ffe23d',x,y,11);R('#2b2016',x-1,y-6,3,13);R('#2b2016',x-4,y-3,9,2);text(area==TOWER||floor<2?'다음 층':'보스',x,y+23,'#fff')}
 else if(o.type=='boss'){const L=AREA[area].look;R('rgba(0,0,0,.2)',x-24,y+12,48,7);
  if(L==0){R('#17171c',x-5,y-38,11,16);R('#2c5a9a',x-3,y-40,7,10);disc('#17171c',x,y-6,19);disc('#fff',x,y+1,9);R('#17171c',x-36,y-10,19,6);R('#17171c',x+18,y-10,19,6);R('#f0a020',x-5,y-8,11,6);R('#fff',x-10,y-17,5,5);R('#fff',x+6,y-17,5,5);R('#000',x-8,y-15,2,2);R('#000',x+7,y-15,2,2)}
  if(L==1){disc('#4a2f1e',x,y-6,21);disc('#7a5236',x,y-2,15);R('#c98d74',x-8,y-3,17,10);R('#2b2016',x-5,y,3,3);R('#2b2016',x+3,y,3,3);R('#fff',x-12,y+4,3,8);R('#fff',x+10,y+4,3,8);R('#ff4030',x-10,y-13,4,4);R('#ff4030',x+7,y-13,4,4);R('#4a2f1e',x-19,y-28,8,10);R('#4a2f1e',x+12,y-28,8,10)}
  if(L==2){disc('#a08040',x,y-6,19);for(let i=-3;i<=3;i++)R('#fff0d0',x+i*6-2,y-34+Math.abs(i)*3,4,12);R('#fff',x-11,y-12,7,7);R('#fff',x+5,y-12,7,7);R('#c02818',x-8,y-10,3,3);R('#c02818',x+7,y-10,3,3);R('#2b2016',x-8,y+1,17,5);R('#fff',x-5,y+1,3,2);R('#fff',x+3,y+1,3,2)}
  if(L==3){disc('#7fa8c8',x,y,20);disc('#eef8ff',x,y-2,18);disc('#7fa8c8',x,y-24,12);disc('#fff',x,y-25,11);R('#1f2a52',x-6,y-28,4,4);R('#1f2a52',x+3,y-28,4,4);R('#1f2a52',x-5,y-20,11,3);R('#9fd0f0',x-31,y-8,12,12);R('#9fd0f0',x+20,y-8,12,12)}
  if(L==4){for(let i=-4;i<=4;i++){disc('#7a2a1a',x+i*7,y-6+Math.round(Math.sin(performance.now()/150+i)*3),7);R('#ffb040',x+i*7-1,y+3,2,7)}disc('#a83a20',x+30,y-10,10);R('#ffe23d',x+27,y-14,3,3);R('#ffe23d',x+34,y-14,3,3)}
  if(L==5){disc('#c8d0d8',x,y-6,18);disc('#fff',x,y-12,13);R('#8a96a4',x-36,y-14,22,8);R('#8a96a4',x+15,y-14,22,8);R('#ffa020',x-6,y-10,13,7);R('#000',x-8,y-18,4,3);R('#000',x+5,y-18,4,3);R('#000',x-10,y-21,8,2);R('#000',x+3,y-21,8,2)}
  if(L==6){for(let i=-3;i<=3;i++)R('#c8486a',x+i*8-2,y,5,14+Math.round(Math.sin(performance.now()/200+i)*4));disc('#e0607e',x,y-12,22);R('#fff',x-12,y-16,8,8);R('#fff',x+5,y-16,8,8);R('#000',x-9,y-13,4,4);R('#000',x+7,y-13,4,4);R('#8a2840',x-4,y-3,9,5)}
  if(boss&&boss.stun)text('멈춤',x,y+26,'#9fe0ff');
  R('#2b2016',x-31,y-48,62,7);R('#e8442a',x-30,y-47,Math.max(0,Math.round(60*o.hp/o.max)),5);text(AREA[area].boss,x,y-53,'#fff')}}
function helpers(){const f=me.face;
 if(S.pet.horse){const x=Math.round(me.x-f*18),y=Math.round(me.y+6);R('#2b2016',x-9,y-12,18,10);R('#9a6234',x-8,y-11,16,8);R('#9a6234',x+(f>0?5:-10),y-18,6,9);R('#2b2016',x+(f>0?3:-5),y-19,3,10);for(const k of [-7,-3,2,6])R('#2b2016',x+k,y-3,2,5)}
 if(S.pet.pig){const x=Math.round(me.x+f*17),y=Math.round(me.y+9);disc('#17171c',x,y-6,6);R('#d88a9a',x+(f>0?4:-7),y-7,4,4);R('#fff',x+f*2,y-9,2,2)}}
function uncle(){const x=Math.round(sam.x),y=Math.round(sam.y);R('rgba(0,0,0,.2)',x-6,y+1,12,3);R('#2b2016',x-4,y-3,3,6);R('#2b2016',x+2,y-3,3,6);R('#2b2016',x-6,y-13,12,11);R('#3f6aa8',x-5,y-12,10,9);R('#ffd3a8',x-4,y-20,9,8);R('#2b2016',x+1,y-17,2,2);R('#e8442a',x-5,y-23,11,4);if(sam.cd>.5)R('#d8dde4',x+7,y-20,6,4);else R('#d8dde4',x+7,y-9,4,6)}
const later_=[];
function person(){const C=COS[S.wear],x=Math.round(me.x),y=Math.round(me.y),step=(me.x!=me.tx||me.target)&&me.swing==0?Math.round(Math.sin(me.walk*14)*2):0,f=me.face;
 R('rgba(0,0,0,.2)',x-7,y+1,14,4);R('#2b2016',x-5,y-4+Math.max(0,step),4,7);R('#2b2016',x+1,y-4+Math.max(0,-step),4,7);
 R('#2b2016',x-7,y-15,14,13);R(C.body,x-6,y-14,12,11);
 R('#2b2016',x-6,y-25,12,11);R('#ffd3a8',x-5,y-23,10,8);R('#2b2016',x+(f>0?1:-3),y-20,2,2);
 R('#2b2016',x-9,y-26,18,4);R(C.hat,x-8,y-25,16,2);R('#2b2016',x-6,y-30,12,5);R(C.hat,x-5,y-29,10,4);if(S.wear==1){R('#2b2016',x-5,y-23,11,5);R('#9fe0ff',x-4,y-22,9,3)}if(S.wear==2){R('#6a6a72',x-5,y-23,10,8);R('#2b2016',x-3,y-21,3,3);R('#2b2016',x+2,y-21,3,3);R('#4a4a52',x-1,y-19,3,5)}
 const s=me.swing>0;R('#8a5a2e',x+f*(s?7:6)-1,y-(s?13:23),3,13);R('#d8dde4',x+f*(s?9:6)-(f>0?1:5),y-(s?15:26),7,4)}
function render2(){cam.x=Math.max(0,Math.min(W-VW,me.x-VW/2));cam.y=VH>=H?(H-VH)/2:Math.max(0,Math.min(H-VH,me.y-VH*.6));
 X.fillStyle='#2e2a28';X.fillRect(0,0,VW,VH);X.save();const q=quake?Math.round(Math.random()*6-3):0;X.translate(-Math.round(cam.x)+q,-Math.round(cam.y)-q);ground();
 const list=objs.map(o=>[o.y,()=>draw(o)]);list.push([me.y,()=>{helpers();person()}]);if(S.pet.sam&&area>=0)list.push([sam.y,uncle]);if(area<0)list.push([54,()=>{house(VX,50);text('귤 창고',VX,28,'#fff')}]);
 list.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const p of bits){if(p.f!=null)fruit(p.f,p.x,p.y,3);else R(p.c,p.x,p.y,3,2)}
 for(const p of pops)text(p.s,p.x,p.y,p.c);X.restore();
 const t=performance.now();if(wx==1||wx==2){const n=wx==2?70:35;for(let i=0;i<n;i++){const x=(i*61+t/(wx==2?3:14))%VW,y=(i*43+t/3)%VH;R('rgba(200,235,255,.75)',x,y,wx==2?5:1,wx==2?1:5)}if(wx==2)R('rgba(30,30,60,.22)',0,0,VW,VH)}
 if(wx==3)for(let i=0;i<45;i++)R('#fff',(i*61+Math.sin(t/600+i)*8+240)%VW,(i*43+t/30)%VH,2,2);
 if(wave)R('rgba(60,160,230,.55)',0,VH*wave/.8-60,VW,60);if(flash)R(`rgba(255,246,190,${flash*1.6})`,0,0,VW,VH);
 if(combo>1)text(`${combo} 콤보 +${Math.min(100,(combo-1)*2)}%`,VW/2,14,'#ffe23d')}
let last=performance.now(),acc=0,gt=0;
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(!opened)update(dt);gt-=dt;if(gt<=0){gt=.25;guide()}render2();requestAnimationFrame(loop)}
setInterval(()=>{if(S.it.safe)S.money+=income(S.it.safe);head();refresh();save()},1000);
function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*VW/r.width+cam.x,(e.clientY-r.top)*VH/r.height+cam.y]}
function walk(x,y){me.target=null;me.tx=Math.max(12,Math.min(W-12,x));me.ty=Math.max(24,Math.min(H-12,y))}
cv.addEventListener('pointerdown',e=>{const [x,y]=pt(e);let best=null,bd=28;for(const o of objs){if(o.dead)continue;const d=Math.hypot(o.x-x,o.y-(o.type=='crop'?22:o.type=='boss'?12:o.type=='chest'?5:0)-y)-(o.type=='boss'?18:o.type=='gate'?6:0);if(d<bd){bd=d;best=o}}
 if(best)me.target=best;else{drag=true;walk(x,y);cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(drag)walk(...pt(e))});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>drag=false));
$('home').onclick=()=>{if(area>=0)go(-1,0)};$('snd').onclick=()=>{S.mute=!S.mute;sndIcon();save()};
$('ult').onclick=()=>{if(ult>0||area<0)return;ult=90;const k=S.wear,d=dmg()*(2+S.it.ulv*.5)*[1,.65,1.4][k];me.swing=.3;sfx.boom();quake=.4;if(k==1)wave=.8;else flash=.2;
 if(k==2&&boss)boss.stun=2;
 for(const o of [...objs])if((o.type=='crop'||o.type=='boss')&&((k==1&&Math.abs(o.x-me.x)<VW*.5&&Math.abs(o.y-me.y)<VH*.35)||Math.abs(o.x-me.x)<VW*(k==2?.25:.34)&&Math.abs(o.y-me.y)<VH*(k==2?.15:.2)))hit(o,o.type=='boss'?Math.min(d,o.max*.08):d,true)};
let tab='map',arm=false;
const row=(l,t,s,btn)=>`<div class="row">${l}<div class="t">${t}<small>${s}</small></div>${btn||''}</div>`;
const btn=(a,label,cost)=>`<button data-a="${a}"${cost!=null?` data-c="${cost}"`:''}${cost!=null&&S.money<cost?' disabled':''}>${label}</button>`;
function render(){document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab==tab));let h='';
 const buy=(a,i,l)=>l>=i.max?'<button disabled>최고</button>':btn(a+':'+i.k,fmt(itCost2(i,l))+'원',itCost2(i,l));
 const note=s=>`<p class="note">${s}</p>`,sb=(a,label,n)=>`<button data-a="${a}"${S.seed<n?' disabled':''}>${label}</button>`;
 if(tab=='map')h=note(`지역 ${M.slice(0,N).filter((m,i)=>unlocked(i)).length}/${N} 열림`)+M.slice(0,N).map((m,i)=>{const ok=unlocked(i),secret=!ok&&i>=MAIN;return row(secret?`<span class="dot" style="background:#8d8478"></span>`:ico(m.pool[0][0],ok),secret?'??? 숨은 밭':m.n,ok?`품종 ${found(i)}/6 · ${AREA[i].boss}<br><b class="fc ${forecast(i).k}">${forecast(i).s}</b>`:secret?HID[i-MAIN].t:'앞 지역 보스를 이기면 열려요',`<span class="bt"><button data-a="go:${i}"${ok?'':' disabled'}>${ok?'1층':'잠김'}</button>${ok&&S.lift[i]>=FLOORS?`<button data-a="boss:${i}">보스</button>`:''}</span>`)}).join('');
 if(tab=='up'){h=cutRow()+ST.map(s=>row('',`${s.n} Lv.${S.st[s.k]}${bonus()?` (+${bonus()})`:''}`,s.d(),btn('s:'+s.k,fmt(stCost(s.k))+'원',stCost(s.k)))).join('')+note(`징표: ${AREA.map((a,i)=>S.badge[i]?`${a.badge} ${S.badge[i]}/5`:'').filter(Boolean).join(', ')||'아직 없음 (보스를 이기면 모든 능력치 상승)'}`)}
 if(tab=='gear'){const can=[0,1,2,3].find(g=>S.shears.filter(x=>x.g==g).length>=3);
  h=''+note('코스튬')+COS.map((c,i)=>row(`<span class="dot" style="background:${c.body}"></span>`,c.n,`필살기 ${c.ult}: ${c.d}`,S.wear==i?'<button disabled>입는 중</button>':S.cos[i]?`<button data-a="wear:${i}">입기</button>`:sb('cos:'+i,c.cost+'씨앗',c.cost))).join('')}
 if(tab=='pet')h=PET.map(i=>row('',`${i.n} ${S.pet[i.k]?'Lv.'+S.pet[i.k]:'(아직 없음)'}`,i.d(Math.max(1,S.pet[i.k])),buy('p',i,S.pet[i.k]))).join('')+note('동료는 마을 밖에서 함께 다녀요.');
 if(tab=='job'){const j=S.jar,left=j?Math.max(0,Math.ceil((j.end-Date.now())/1000)):0;
  h=note(`오늘의 할 일 · ${S.streak}일 연속 접속`)+QS.map(q=>{const n=S.q?S.q[q.k]:0,done=S.q&&S.q.got[q.k];return row('',q.n,`${Math.min(n,q.need)}/${q.need} · 보상 귤씨 ${q.seed}`,`<button data-a="q:${q.k}"${done||n<q.need?' disabled':''}>${done?'완료':'받기'}</button>`)}).join('')
  +note(`가공장 · 수확할 때마다 재료가 쌓여요 (${fmt(S.raw)}원어치)`)+(j?row('',j.n,left?`${left}초 남음`:'완성!',`<button data-a="take"${left?' disabled':''}>${fmt(j.pay)}원</button>`):row('','귤청',`60초 뒤 ${fmt(S.raw*2)}원`,`<button data-a="jar:0"${S.raw<1?' disabled':''}>담그기</button>`)+row('','귤 초콜릿',`5분 뒤 ${fmt(S.raw*4)}원`,`<button data-a="jar:1"${S.raw<1?' disabled':''}>만들기</button>`))
  +note('도전')+row('','만장굴 (무한)',`최고 ${S.best}층 · 5층마다 귤씨 10`,'<button data-a="tower">1층부터</button>');}
 if(tab=='dex')h=note(`발견 ${Object.keys(S.dex).length}/${V.length} · 도감 보너스 판매값 +${Math.round((dexMul()-1)*100)}% (50개마다 별)`)+M.slice(0,N).map((m,k)=>{const secret=k>=MAIN&&!unlocked(k);return `<h3>${secret?'??? 숨은 밭':m.n} ${found(k)}/6</h3><div class="grid">`+m.pool.map(([i])=>{const v=V[i],d=S.dex[i];return `<div>${ico(i,!!d)}<span>${d?v.n:'???'}<small>${d?`${d.c}개 ${'★'.repeat(Math.min(5,Math.floor(d.c/50)))}<br>${d.b}Brix`:'미발견'}</small></span></div>`}).join('')+'</div>'}).join('');
 if(tab=='re'){const ok=total()>=100,n=Math.floor(total()/20);h=row('','환생',`능력치 합 ${total()}/100<br>돈·가위·능력치·동료·밭을 처음으로 돌려요. 코스튬·귤씨·도감·징표는 남아요.`,`<button data-a="re" ${ok?'':'disabled'}>${arm?'한 번 더':ok?`감귤정 +${n}`:'부족'}</button>`)+note(`감귤정 ${S.soul}개 · 1개마다 힘과 판매값 +10%`)+`<p style="margin-top:8px"><button id="wipe" data-a="wipe" style="background:none;border:0;text-decoration:underline;font-size:11px">${wipeArm?'정말 모두 지우기':'저장 기록 지우기'}</button></p>`}
 const y=$('panel').scrollTop;$('panel').innerHTML=h;$('panel').scrollTop=y}
const itCost2=(i,l)=>Math.round(i.base*Math.pow(i.g,l)/10)*10;
let wipeArm=false;
function pull(min){const r=Math.random()*100,g=min!=null?min:r<.5?4:r<3?3:r<13?2:r<40?1:0,o=Object.keys(OPT)[Math.random()*3|0];return{g,o,v:Math.round((5+Math.random()*10)*(g+1))}}
function bestEq(){let b=-1,sc=-1;S.shears.forEach((x,i)=>{const k=x.g*1000+x.v;if(k>sc){sc=k;b=i}});return b}
function refresh(){$('panel').querySelectorAll('[data-c]').forEach(b=>b.disabled=S.money<+b.dataset.c);if(tab=='job'||(tab=='re'&&!arm&&!wipeArm)){const k=$('panel').innerHTML;if(!held)render()}}
let held=false;$('panel').addEventListener('pointerdown',()=>held=true);['pointerup','pointercancel'].forEach(n=>addEventListener(n,()=>setTimeout(()=>held=false,50)));
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.tab;arm=wipeArm=false;$('panel').scrollTop=0;render()}};
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const [t,k]=b.dataset.a.split(':');
 if(t=='s'){const c=stCost(k);if(S.money<c)return;S.money-=c;S.st[k]++;if(S.tut==1)S.tut=2;sfx.buy()}
 if(t=='i'||t=='p'){const i=(t=='i'?SHOP:PET).find(i=>i.k==k),box=t=='i'?S.it:S.pet,c=itCost2(i,box[k]);if(S.money<c||box[k]>=i.max)return;S.money-=c;box[k]++;sfx.buy()}
 if(t=='pull'){if(S.seed<10)return;if(S.shears.length>=40){toast('가위가 가득 찼어요. 합성해 주세요');return}S.seed-=10;const x=pull();S.shears.push(x);S.eq=bestEq();toast(`${GR[x.g].n} 가위! ${OPT[x.o]} +${x.v}%`);if(x.g>=2){flash=.3;sfx.gold()}else sfx.buy()}
 if(t=='mix'){const g=[0,1,2,3].find(g=>S.shears.filter(x=>x.g==g).length>=3);if(g==null)return;const use=S.shears.filter(x=>x.g==g).sort((a,b)=>a.v-b.v).slice(0,3);S.shears=S.shears.filter(x=>!use.includes(x));const x=pull(g+1);S.shears.push(x);S.eq=bestEq();toast(`합성 성공! ${GR[x.g].n} 가위`);sfx.gold()}
 if(t=='cut'){const n=CUT[S.cut+1];if(!n||S.open<S.cut+1||S.money<n.c)return;S.money-=n.c;S.seed-=n.s;S.cut++;if(S.tut==1)S.tut=2;toast(`${n.n} 장착! 배율 ×${n.m}`);flash=.2;sfx.gold()}
 if(t=='boss'){if(S.lift[+k]>=FLOORS)go(+k,FLOORS)}
 if(t=='go'){if(unlocked(+k))go(+k,0)}
 if(t=='eq')S.eq=+k;
 if(t=='cos'){const c=COS[k];if(S.seed<c.cost)return;S.seed-=c.cost;S.cos[k]=1;S.wear=+k;sfx.gold()}
 if(t=='wear')S.wear=+k;
 if(t=='q'){const q=QS.find(q=>q.k==k);if(S.q.got[k]||S.q[k]<q.need)return;S.q.got[k]=1;S.seed+=q.seed;sfx.gold()}
 if(t=='jar'){if(S.raw<1)return;S.jar={n:+k?'귤 초콜릿':'귤청',pay:Math.round(S.raw*(+k?4:2)),end:Date.now()+(+k?300:60)*1000};S.raw=0;sfx.buy()}
 if(t=='take'){if(!S.jar||Date.now()<S.jar.end)return;S.money+=S.jar.pay;toast(`${S.jar.n} 판매! +${fmt(S.jar.pay)}원`);S.jar=null;sfx.gold()}
 if(t=='tower'){go(TOWER,0)}
 if(t=='re'){if(total()<100)return;if(!arm){arm=true;render();return}arm=false;const keep={dex:S.dex,badge:S.badge,seed:S.seed,shears:S.shears,eq:S.eq,cos:S.cos,wear:S.wear,day:S.day,streak:S.streak,q:S.q,best:S.best,mute:S.mute,cutm:1,tut:3,tabs:S.tabs,news:S.news,soul:S.soul+Math.floor(total()/20),re:S.re+1};S=Object.assign(fresh(),keep);ult=0;go(-1,0);toast('환생했어요! 감귤정의 힘이 깃들어요')}
 if(t=='wipe'){if(!wipeArm){wipeArm=true;render();return}wipeArm=false;S=fresh();tab='map';daily();go(-1,0)}
 save();head();render();guide()});
/* ===== graphics v3: smooth soft-shaded vector art ===== */
const SC=3,CACHE=new Map(),BG={};
const rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const hex=c=>{if(c.length==4)c='#'+[...c.slice(1)].map(x=>x+x).join('');return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))};
const mix=(a,b,k)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')};
const lite=(c,k)=>mix(c,'#fff8e0',k),dim=(c,k)=>mix(c,'#33224e',k);
function sheet(key,w,h,fn,q=SC){let c=CACHE.get(key);if(c)return c;c=document.createElement('canvas');c.width=w*q;c.height=h*q;c.wu=w;c.hu=h;const g=c.getContext('2d');g.scale(q,q);g.lineCap=g.lineJoin='round';fn(g);if(/^(boss|chest|house|har|t\d|stump|rk|pine)/.test(key))ink(c,q*(/^boss/.test(key)?1.15:.8));CACHE.set(key,c);return c}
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
const shadow=(x,y,rx,ry=rx*.34)=>{const f=X.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,'rgba(30,40,60,.3)');f.addColorStop(.7,'rgba(30,40,60,.2)');f.addColorStop(1,'rgba(30,40,60,0)');X.save();X.translate(x,y);X.scale(rx*1.2,ry*1.2);el(X,0,0,1,1,f);X.restore()};
function spark(x,y,s,c='#fff'){if(s<=0)return;X.fillStyle=c;X.beginPath();X.moveTo(x,y-s*1.5);X.quadraticCurveTo(x,y,x+s*1.5,y);X.quadraticCurveTo(x,y,x,y+s*1.5);X.quadraticCurveTo(x,y,x-s*1.5,y);X.quadraticCurveTo(x,y,x,y-s*1.5);X.fill()}

/* fruit */
/* ===== 96 hand-assigned fruit looks: shape skin top color color2 ===== */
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
r moonface none #5ce0d8 #fff6c0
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
s galaxy crown #a028e0 #ffe040`.trim().split('\n').map(s=>s.split(' '));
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
 for(const [x,y] of [[13.5,20],[30.5,16.5],[25,30.5]]){const fx=x+R_()*2-1,fy=y+R_()*2-1;el(g,fx+.8,fy+2.2,7.4,6.8,'rgba(20,40,40,.28)');drawFruit(g,V[v],fx,fy,5.5+V[v].r*.12)}})}
const stump=()=>sheet('stump',22,18,g=>{rr(g,6,8,10,8,3,vg(g,8,16,'#a87450','#80503a'));el(g,11,8.6,5,2.4,'#ecc590');el(g,11,8.6,2.6,1.2,'#c99a68');el(g,16.5,13,3.4,2.4,'#6cbc5c',-.5);el(g,5,14.5,2.8,1.8,'#84cc66',.4)});

/* scenery */
const stoneS=n=>sheet('st'+n,18,15,g=>{const R_=rng(n*31+7),c=['#8b8b9c','#7e8092','#96939f','#85899a','#8f8795'][n];el(g,9,10,8,4.6,'rgba(30,30,60,.2)');orb(g,9,8,7.4+R_(),5.8+R_(),c,.75);for(let i=0;i<4;i++)el(g,5+R_()*8,5+R_()*6,.9,.6,dim(c,.25));el(g,6.5,5,2.4,1.1,'rgba(255,255,255,.28)',-.4)});
const pine=snow=>sheet('pine'+snow,26,40,g=>{rr(g,11,30,4,8,1.5,'#7a5240');for(let k=2;k>=0;k--){const y=4+k*9,w=6.5+k*2.8;poly(g,vg(g,y,y+14,'#4c9a78','#2c6a60'),[[13,y-2],[13+w,y+13],[13,y+15],[13-w,y+13]]);poly(g,'rgba(20,40,70,.16)',[[13,y-2],[13+w,y+13],[13,y+15]]);if(snow)poly(g,'#fff',[[13,y-2],[13+w*.5,y+5.5],[13+w*.15,y+4],[13-w*.15,y+6.5],[13-w*.5,y+5.5]])}});
const rock=n=>sheet('rk'+n,30,22,g=>{orb(g,13,13,11,8,'#a09a96',.7);orb(g,22,16,7,5,'#8f8a8c',.7);el(g,9,7.5,6,2.2,'#8cc66a',-.15);el(g,12,7,3,1.2,'#b4e088')});
const bush=(c,n)=>sheet('bu'+c+n,24,18,g=>{for(const [x,y,r] of [[8,11,6],[16,11,6],[12,8,6.5]])orb(g,x,y,r,r*.85,c,.7);if(n)for(const [x,y] of [[7,9],[14,6],[18,12]])el(g,x,y,1.3,1.3,'#fff2a8')});
const hareubang=()=>sheet('har',20,32,g=>{const c='#8d8c9a';rr(g,4,15,12,16,5,vg(g,15,31,c,dim(c,.25)));orb(g,10,13,6.6,7,c,.65);el(g,10,7,8.2,2.6,dim(c,.18));orb(g,10,5,5,3.8,c,.65);for(const x of [7.4,12.6]){el(g,x,11.8,2.1,2,'#d4d3dc');el(g,x,12,1,1.1,'#383646')}orb(g,10,15.2,1.8,2.4,lite(c,.15),.5);ln(g,'#4c4a5a',.8,[7.8,18.6,10,19.4,12.2,18.6]);ln(g,'#6c6b7a',2,[5,22,9,23,12,21.5]);ln(g,'#6c6b7a',2,[15,26,11,27,8,25.5])});
const choga=()=>sheet('house',72,52,g=>{rr(g,13,24,46,25,4,vg(g,24,49,'#fbeccb','#e8cfa4'));for(let i=0;i<12;i++){const x=(i%2?15:45)+(i*7)%12,y=40+(i*5)%8;el(g,x,y,3,2.2,i%3?'#b7aca8':'#d0c6bc')}
 rr(g,30,31,12,18,[6,6,0,0],'#9a6444');rr(g,31.5,33,9,16,[5,5,0,0],'#b57e54');el(g,39,41,.9,.9,'#ffd870');for(const x of [18,46]){rr(g,x,30,8,8,2.5,'#8a5a40');rr(g,x+1,31,6,6,2,'#ffe9a0');ln(g,'#8a5a40',.8,[x+4,31,x+4,37])}
 g.fillStyle=vg(g,3,30,'#f0cd7a','#c4913e');g.beginPath();g.moveTo(3,28);g.bezierCurveTo(6,8,20,3,36,3);g.bezierCurveTo(52,3,66,8,69,28);g.quadraticCurveTo(36,22,3,28);g.fill();
 for(const k of [-18,-6,6,18])ln(g,'rgba(130,90,40,.45)',.9,[36+k*.55,5.5,36+k,12,36+k*1.45,25]);ln(g,'rgba(130,90,40,.45)',.9,[10,17,36,11,62,17]);el(g,24,9,10,3,'rgba(255,250,220,.35)',-.25)});
function house(x,y){shadow(x,y+17,34,7);blit(choga(),x,y+20)}
function bgSheet(){const key=area+'_'+W+'_'+H;if(BG.key==key)return BG.c;const T=area<0?{g:'#8fcf68',g2:'#74b556',fl:'#ffe34d',path:'#ecd7a8',deco:'village'}:TH[area],D=T.deco,c=document.createElement('canvas'),q=3;c.width=W*q;c.height=H*q;const g=c.getContext('2d');g.scale(q,q);g.lineCap=g.lineJoin='round';const R_=rng(area*131+floor*7+977);
 const base=mix(T.g,'#cfe6b0',D=='coral'||D=='forest'?0:.14),n=W*H/79200;g.fillStyle=base;g.fillRect(0,0,W,H);
 for(let i=0;i<46*n;i++){const x=R_()*W,y=R_()*H,r=14+R_()*34,col=i%2?lite(base,.16):mix(base,T.g2,.7),f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(.6,col+'99');f.addColorStop(1,col+'00');el(g,x,y,r,r*.7,f);}
 const path=mix(T.path,'#fff0d0',.2);
 const road=(pts,w)=>{for(const [col,k] of [[mix(path,base,.55),w+7],[mix(path,base,.2),w+2],[path,w-3]]){g.strokeStyle=col;g.lineWidth=k;g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[x,y]=pts[i];g.quadraticCurveTo(a,b,(a+x)/2,(b+y)/2)}g.lineTo(...pts[pts.length-1]);g.stroke()}};
 const wob=(x,y0,y1)=>{const p=[];for(let y=y0;y<=y1+60;y+=60)p.push([x+Math.sin(y/70)*5,y]);return p};
 if(area<0){const q=vis();for(let k=0;k<q.length;k++){const [x,y]=gatePos(q[k]);road([[x,y+13],[VX,y+9]],10)}road(wob(VX,70,gatePos(q[q.length-1])[1]+12),18)}
 for(let i=0;i<55*n;i++){const x=R_()*W,y=R_()*H;if(D=='snow'){el(g,x,y,.8,.8,'#fff')}else{const col=mix(T.g2,'#2f6a3a',.15);ln(g,col,.9,[x,y,x-1,y-2,x-2.6,y-3.4]);ln(g,col,.9,[x,y,x,y-2.6,x+.4,y-4.6]);ln(g,lite(base,.3),.9,[x,y,x+1.4,y-2,x+3,y-3])}}
 const FL=D=='village'||D=='house'?['#ffffff','#ffc2d6','#ffe36a']:[T.fl,'#ffffff',T.fl];
 for(let i=0;i<5*n;i++){const x=R_()*W,y=R_()*H;for(let k=0;k<3;k++){const a=x+R_()*12-6,b=y+R_()*8-4,col=FL[i%3];for(let p=0;p<5;p++)el(g,a+Math.cos(p*1.257)*1.4,b+Math.sin(p*1.257)*1.4,1.15,1.15,col);el(g,a,b,.9,.9,'#ffb030')}}
 const put=(s,x,y,k=1)=>g.drawImage(s,x-s.wu*k/2,y-s.hu*k,s.wu*k,s.hu*k);
 const drop=(s,x,y,r,k)=>{el(g,x,y-2,r,r*.32,'rgba(30,40,60,.18)');put(s,x,y,k)};
 const side=i=>i%2?16+(i*7)%11:W-27+(i*5)%11;
 
 if(D=='forest'||D=='snow')for(let i=0;i<18*n;i++)drop(pine(D=='snow'),side(i),52+i*16%(H-60),11);
 if(D=='rock')for(let i=0;i<12*n;i++)drop(rock(),side(i),56+i*22%(H-70),13);
 if(D=='reed')for(let i=0;i<60*n;i++){const x=i%2?15+R_()*18:W-33+R_()*18,y=34+R_()*(H-56);for(let k=0;k<3;k++){const a=x+k*3,t=R_()*5;ln(g,'#b09450',.8,[a,y+8,a,y,a+2,y-6-t]);el(g,a+2.6,y-9-t,1.5,4.4,'#fff4da',.35)}}
 if(D=='sea'||D=='sunrise'){g.fillStyle=vg(g,0,52,D=='sunrise'?'#ffb48c':'#3fa4d8',D=='sunrise'?'#ffe0a8':'#7fd8e0');g.fillRect(0,0,W,52);
  if(D=='sunrise'){orb(g,120,26,15,15,'#ffd060',.6);g.fillStyle=vg(g,34,52,'#6cc0d8','#8ad8dc');g.fillRect(0,34,W,18);for(const x of [36,204]){g.fillStyle='#6f9a76';g.beginPath();g.moveTo(x-38,36);g.quadraticCurveTo(x-22,8,x-12,16);g.lineTo(x+8,13);g.quadraticCurveTo(x+24,14,x+38,36);g.fill()}}
  const wave=(y,col,a)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,y);for(let x=0;x<=W;x+=20)g.quadraticCurveTo(x+10,y+(x%40?-a:a),x+20,y);g.lineTo(W,y+34);g.lineTo(0,y+34);g.fill()};wave(46,'#ffffff',4);wave(50,'#fbe9bc',4);wave(64,mix('#fbe9bc',base,.6),5);wave(72,base,4);
  for(let i=0;i<20*n;i++){const x=side(i),y=84+R_()*(H-110);el(g,x,y,3,2.4,'#fff4ec');el(g,x,y+.6,1.6,1,'#f0b0a8')}}
 if(D=='falls')for(const x of [24,W-24]){for(let i=0;i<8;i++)orb(g,x+(i%2?-13:13),8+i*10,10,9,'#7c8a8c',.7);g.fillStyle=vg(g,0,88,'#9fdcf4','#e0f8ff');g.fillRect(x-9,0,18,88);for(const k of [-5,0,5])ln(g,'rgba(255,255,255,.8)',1.4,[x+k,2,x+k,84]);el(g,x,93,23,9,'#6cc4e8');el(g,x,91,17,6,'#a8e4f6');for(let i=0;i<9;i++)el(g,x-13+(i*11)%27,87+(i*3)%7,4,3,'rgba(255,255,255,.9)')}
 if(D=='coral')for(let i=0;i<22*n;i++){const x=side(i),y=40+i*11%(H-50),col=['#ff7fa0','#ffab68','#c490ee'][i%3];ln(g,col,3,[x,y,x-1,y-6,x,y-13]);ln(g,col,2.2,[x,y-5,x-5,y-6,x-6,y-11]);ln(g,col,2.2,[x,y-7,x+5,y-8,x+6,y-14]);el(g,x,y+1,6,2,'rgba(20,40,70,.2)')}
 if(D=='wall')for(let y=70;y<H-30;y+=92)for(const x of [20,W-20])drop(hareubang(),x,y+(x>100?36:0),9);
 if(D=='village'){drop(hareubang(),VX-36,74,9);drop(hareubang(),VX+36,74,9)}
 if(D=='house'){el(g,36,54,36,8,'rgba(30,40,60,.18)');put(choga(),36,58)}
 /* low stone fence */
 const sea=D=='sea'||D=='sunrise';
 if(!sea&&D!='falls')for(let x=2;x<W+8;x+=13)put(stoneS(x%5),x,13);
 for(let y=22;y<H;y+=10){if(sea&&y<80||D=='falls'&&y<108)continue;put(stoneS(y%5),4,y);put(stoneS((y+3)%5),W-4,y)}
 for(let x=2;x<W+8;x+=13)put(stoneS((x+2)%5),x,H+2);
 BG.key=key;BG.c=c;BG.base=base;return c}
function ground(){X.drawImage(bgSheet(),0,0,W,H);const D=area<0?'village':TH[area].deco,t=performance.now();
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
 {c:'#fff2b0',e:'#e89a10',h:'wing',hc:'#ff8a3c',pts:[[-1.6,0],[-1,-13],[0,-20],[3,-15],[2.4,-12],[4.8,-9],[2.4,-6],[2.2,0]],x:'god'}];
function shears(g,x,y,t){const d=SHD[Math.max(0,Math.min(12,t|0))],star=(a,b,r,c)=>{const p=[];for(let i=0;i<10;i++){const q=i*.628-1.571,l=i%2?r*.45:r;p.push([a+Math.cos(q)*l,b+Math.sin(q)*l])}poly(g,c,p)};
 g.save();g.translate(x,y);g.lineCap=g.lineJoin='round';
 if(d.x=='glow'||d.x=='star'||d.x=='god'){const c=d.x=='glow'?'190,100,255':d.x=='star'?'110,180,255':'255,200,60',f=g.createRadialGradient(0,-7,0,0,-7,14);f.addColorStop(0,`rgba(${c},.75)`);f.addColorStop(1,`rgba(${c},0)`);el(g,0,-7,14,14,f)}
 for(const s of [-1,1]){g.save();g.rotate(s*.25);g.scale(s,1);
  g.beginPath();d.pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.strokeStyle=d.e;g.lineWidth=1.1;g.stroke();g.fillStyle=d.c;g.fill();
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
 else if(d.x=='god'){star(0,0,3.4,'#ffcf30');el(g,0,0,1.2,1.2,'#ff4a30');g.strokeStyle='#ffe870';g.lineWidth=.8;g.beginPath();g.ellipse(0,-21,4.6,1.6,0,0,7);g.stroke()}
 else{el(g,0,0,1.1,1.1,'#5a5a6a');if(d.x=='bolt')el(g,0,0,.45,.45,'#e8e8f0')}
 g.restore()}
const SICO={};function shearIco(t){if(!SICO[t]){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.scale(3,3);g.translate(16,21.5);shears(g,0,0,t);SICO[t]=c.toDataURL()}return SICO[t]}
const BLADE=['#c8b4a4','#c8ced8','#dde6f0','#e8a878','#eef6ff','#ffd860','#a8ecc0','#6a6486','#ff9c94','#ffeef8','#8ad4ff','#fff4a8','#d8b0ff'];
let SG;
function chibi(x,y,o){const g=SG,t=performance.now(),m=o.moving,sw=m?Math.sin(t/85):0,bob=m?-Math.abs(Math.sin(t/85))*1.4:Math.sin(t/420)*.45,f=o.face<0?-1:1;
 shadow(x,y+1,10);g.save();g.translate(x,y);g.scale(f*o.k,o.k);g.lineCap=g.lineJoin='round';
 for(const s of [-1,1]){const l=m?s*sw*2.6:0;ln(g,'#5a4660',3.4,[s*2.6,-7,s*2.6+l,-1.6]);el(g,s*2.8+l+.8,-.8,2.7,1.7,'#3c2c44')}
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
 g.save();g.translate(7.4,-11);if(o.swing>0){const p=1-Math.min(1,o.swing/.14);g.rotate(.3+p*1.9);g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=3.2*(1-p)+.4;g.beginPath();g.arc(0,0,15,-1.9,-1.9+p*1.4+.5);g.stroke()}else g.rotate(.55);g.scale(1.22,1.22);shears(g,0,-3.4,o.blade);g.restore();
 ln(g,o.body,3.2,[3.8,-13.4,6,-11.5,7.4,-11]);orb(g,7.6,-11,2,2,'#ffd9b0',.4);g.restore()}
const movingMe=()=>Math.hypot(me.tx-me.x,me.ty-me.y)>1;
function person(){const C=COS[S.wear];inked(me.x,me.y,()=>chibi(me.x,me.y+3,{k:.95,body:C.body,hat:C.hat,mask:S.wear,face:me.face,moving:movingMe()||me.target&&me.swing==0&&me.cd<=0,swing:me.swing,blade:S.cut}));
 if(S.cut>=4&&(performance.now()/300|0)%3==0)spark(me.x+me.face*15,me.y-20,1.8,BLADE[S.cut])}
function uncle(){const x=sam.x,y=sam.y,far=Math.hypot((sam.t?sam.t.x:me.x)-x,(sam.t?sam.t.y:me.y)-y)>26;inked(x,y,()=>chibi(x,y+3,{k:.82,body:'#5a86cc',hat:'#f27a56',face:(sam.t?sam.t.x:me.x)>=x?1:-1,moving:far,swing:sam.cd>.75?(sam.cd-.75):0,blade:1}))}
function pony(x,y,f,m){const t=performance.now(),s=m?Math.sin(t/90)*2.4:0,g=SG;shadow(x,y+1,10);g.save();g.translate(x,y);g.scale(f*.74,.74);g.lineCap='round';
 for(const [a,d] of [[-7,s],[-3,-s],[4,-s],[8,s]])ln(g,a<0?'#8a5434':'#a4683e',2.8,[a,-9,a+d,-1]);ln(g,'#5a3222',4.4,[-10,-14,-16,-12,-14,-4]);orb(g,0,-12,11.5,7.4,'#c88250',.55);ln(g,'#c88250',6.6,[6,-14,10,-18,11,-21]);orb(g,13,-22,6,5.6,'#d08c58',.5);orb(g,17,-20,3.8,3.2,'#eab88c',.4);ln(g,'#5a3222',3.6,[10,-28,5,-23,5,-15]);poly(g,'#b87448',[[10,-26],[12,-32],[14.5,-26.5]]);el(g,14.6,-23,1,1.4,'#2c1c20');el(g,15,-23.5,.4,.4,'#fff');g.restore()}
function piggy(x,y,f,m){const t=performance.now(),s=m?Math.sin(t/80)*1.6:0,g=SG;shadow(x,y+1,7);g.save();g.translate(x,y);g.scale(f*.78,.78);for(const [a,d] of [[-5,s],[-1,-s],[3,s],[6,-s]])ln(g,'#3a3444',2.6,[a,-5,a+d*.5,-1]);orb(g,0,-8,9,6.6,'#575064',.55);orb(g,7,-10,5.4,5,'#625a70',.5);poly(g,'#625a70',[[3,-13],[3.5,-18],[8,-14.5]]);orb(g,11,-9,2.8,2.4,'#f4a4b4',.35);el(g,10.4,-9,.45,.7,'#8a4458');el(g,12,-9,.45,.7,'#8a4458');el(g,8,-12,.9,1.2,'#191420');el(g,8.3,-12.4,.35,.35,'#fff');g.strokeStyle='#625a70';g.lineWidth=1;g.beginPath();g.arc(-10,-10,2,0,5);g.stroke();g.restore()}
function helpers(){const f=me.face<0?-1:1,m=movingMe();if(area>=0&&S.pet.horse)inked(me.x-f*21,me.y+1,()=>pony(me.x-f*21,me.y+1,f,m));if(area>=0&&S.pet.pig)inked(me.x+f*19,me.y+9,()=>piggy(me.x+f*19,me.y+9,f,m))}

/* bosses */
const TINT={7:'#38b0a0',8:'#e8764a',9:'#d84a60',10:'#6aa04a',13:'#e8b058',15:'#8270e0'};
function bossSprite(a){return sheet('boss'+a,112,100,g=>{const L=AREA[a].look,T=c=>TINT[a]?mix(c,TINT[a],.62):c;
 const eye=(x,y,s,i='#2a1830')=>{el(g,x,y,s,s*1.08,'#fff');el(g,x+s*.14,y+s*.12,s*.62,s*.7,i);el(g,x-s*.16,y-s*.22,s*.24,s*.26,'#fff')};
 const brow=(x,y,d)=>ln(g,'#2a1630',3.2,[x,y,x+d*6,y+1.4,x+d*12,y+5]),blush=(x,y)=>el(g,x,y,5,2.8,'rgba(255,110,130,.38)');
 if(L==0){const B=T('#4a4a72');for(const s of [-1,1]){for(let k=3;k>=0;k--)orb(g,56+s*(28+k*5.5),52+k*6,13-k,6.5,B,.6);orb(g,56+s*33,55,12,5.5,'#e8eefa',.4)}for(const [x,r] of [[50,-.5],[57,0],[64,.5]])el(g,x,18,3.6,13,'#3c78c8',r);orb(g,56,56,29,31,B,.7);orb(g,56,70,20,18,'#f4f6ff',.35);eye(45,45,8.5);eye(68,45,8.5);brow(34,31,1);brow(79,31,-1);poly(g,'#ffb030',[[45,56],[56,52],[68,56],[56,69]]);ln(g,'#c87018',1.4,[47,58,56,60,66,58]);for(const x of [44,68])ln(g,'#f09828',3.4,[x,85,x,93,x-5,95])}
 if(L==1){const B=T('#a8704c');for(const x of [30,44,68,82])rr(g,x-5,76,10,19,4,'#6a4232');orb(g,56,56,38,31,B,.65);for(let i=0;i<9;i++)el(g,32+i*6,28+Math.abs(i-4)*1.8,3,10,'#6a4232',(i-4)*.18);for(const s of [-1,1]){poly(g,B,[[56+s*22,34],[56+s*36,15],[56+s*35,40]]);poly(g,'#e8a090',[[56+s*26,32],[56+s*33,22],[56+s*32,36]])}eye(41,48,6.5,'#b81c28');eye(71,48,6.5,'#b81c28');brow(30,37,1);brow(82,37,-1);orb(g,56,68,18,12.5,T('#f0ae98'),.45);el(g,49,67,3,4.6,'#8a3c3c');el(g,63,67,3,4.6,'#8a3c3c');for(const s of [-1,1])ln(g,'#fff4dc',4.4,[56+s*17,76,56+s*28,76,56+s*27,63])}
 if(L==2){const B=T('#e0a84c');for(let i=-5;i<=5;i++){const x=56+i*8,y=22+Math.abs(i)*4;ln(g,'#b89048',1.6,[x*.6+22,45,x,y+14,x,y+4]);el(g,x,y,4,10,i%2?'#fff3d0':'#fbe2a8',i*.13)}for(const s of [-1,1])orb(g,56+s*37,66,9,9,B,.6);for(const x of [42,70])orb(g,x,90,8,6,dim(B,.2),.4);orb(g,56,60,32,31,B,.65);eye(44,52,8.5,'#d83020');eye(69,52,8.5,'#d83020');brow(33,38,1);brow(80,38,-1);el(g,56,73,16,9,'#52202c');el(g,56,78,9,4,'#e8607a');for(const x of [45,52,59,66])poly(g,'#fff',[[x,66],[x+4,66],[x+2,71]]);blush(32,66);blush(81,66)}
 if(L==3){const B=T('#dcefff');for(const s of [-1,1]){orb(g,56+s*41,62,12,12,T('#9ad4f6'),.55);for(let k=0;k<3;k++)el(g,56+s*41-7+k*7,50-(k%2)*3,2.8,6.5,'#d8f4ff')}orb(g,56,70,31,26,B,.55);orb(g,56,33,22,21,B,.5);for(let i=-2;i<=2;i++)poly(g,i%2?'#bfe8ff':'#84ccf6',[[56+i*9-4,17],[56+i*9,2+Math.abs(i)*3],[56+i*9+4,17]]);eye(47,30,5.4,'#26468a');eye(66,30,5.4,'#26468a');brow(39,20,1);brow(74,20,-1);poly(g,'#ff9c38',[[54,35],[70,40],[54,43]]);ln(g,'#38486e',2,[47,47,56,43,65,47]);for(const y of [63,73,83])orb(g,56,y,3.2,3.2,'#46547c',.5);blush(40,39);blush(73,39)}
 if(L==4){const B=T('#e86440');for(let k=0;k<7;k++){const x=14+k*11,y=70+Math.sin(k*1.4)*6;for(const s of [-1,1])ln(g,'#ffbc4c',3,[x+s*5,y+6,x+s*10,y+13,x+s*10,y+23]);orb(g,x,y,10.5,11,B,.65)}for(const s of [-1,1]){ln(g,'#ffbc4c',3,[84+s*8,32,84+s*12,12,84+s*25,16]);el(g,84+s*25,16,3,3,'#ffdc80');ln(g,'#fff0c8',4,[84+s*14,58,84+s*18,72,84+s*5,70])}orb(g,84,48,22,21,B,.65);eye(76,45,7,'#7a5400');eye(94,45,7,'#7a5400');brow(66,33,1);brow(104,33,-1);el(g,84,60,6,3.6,'#5a1c20');blush(70,56);blush(99,56)}
 if(L==5){const B=T('#f0f4fc');for(const s of [-1,1])for(let k=0;k<5;k++)orb(g,56+s*(27+k*6.5),52-k*4,12-k*.8,7,k>2?'#5a6478':T('#b4c0d4'),.5);for(const x of [46,68])ln(g,'#ffa028',4,[x,86,x,94,x-6,95]);orb(g,56,64,27,26,B,.5);orb(g,56,37,21,20,B,.45);eye(47,34,5.4);eye(66,34,5.4);brow(38,23,1);brow(75,23,-1);poly(g,'#ffb430',[[46,43],[56,40],[67,44],[56,52]]);ln(g,'#c87818',1.2,[48,45,56,46,64,45]);orb(g,56,16,23,8,'#343448',.5);rr(g,43,3,26,13,6,'#3e3e56');orb(g,56,12,3.4,3.4,'#ffd848',.5);blush(40,43);blush(73,43)}
 if(L==6){const B=T('#f47c98');for(let k=-3;k<=3;k++){const x=56+k*10;g.strokeStyle=k%2?B:dim(B,.14);g.lineWidth=9.5-Math.abs(k);g.beginPath();g.moveTo(x,60);g.bezierCurveTo(x+k*9,74,x+k*2,92,x+k*13+(k<0?-4:4),86-Math.abs(k)*3);g.stroke();for(let i=0;i<2;i++)el(g,x+k*(4+i*2),72+i*8,1.8,1.8,'#ffd8dc')}orb(g,56,40,34,32,B,.6);el(g,40,19,10,5,'rgba(255,255,255,.4)',-.5);eye(42,45,9.5);eye(71,45,9.5);brow(30,29,1);brow(83,29,-1);el(g,56,64,7,5.6,'#9c3458');el(g,56,64,3,2.6,'#4a1230');blush(30,60);blush(83,60);poly(g,'#ffd040',[[43,11],[43,0],[50,6],[56,-1],[62,6],[69,0],[69,11]])}
},5)}
const chestSprite=()=>sheet('chest',28,24,g=>{rr(g,3,9,22,13,3,vg(g,9,22,'#c8874a','#8e5630'));g.fillStyle=vg(g,1,11,'#e8a860','#b47440');g.beginPath();g.moveTo(3,11);g.quadraticCurveTo(3,2,14,2);g.quadraticCurveTo(25,2,25,11);g.fill();for(const x of [7,19]){rr(g,x,3,2.4,19,1,'#ffd250')}rr(g,3,10,22,2.4,1,'#ffd250');orb(g,14,13,3,3.4,'#ffe070',.5);el(g,14,13.4,.8,1.4,'#6a4210')});
function gateSprite(a,lock,secret){return sheet(`gate${a}_${lock}_${secret}`,48,36,g=>{const T=TH[a],c=secret?'#8c84a8':lock?mix(T.g,'#a8a4b0',.55):T.g;el(g,24,28,22,8,'rgba(30,40,60,.22)');el(g,24,26,21,8.5,'#c8b8a4');el(g,24,23.5,21,8.5,lite(c,.42));el(g,24,23,17,6.6,c);
 if(lock){rr(g,20,15,8,6,2,'transparent');g.strokeStyle='#e8e4f0';g.lineWidth=2.2;g.beginPath();g.arc(24,13,4,Math.PI,0);g.stroke();rr(g,17.5,13,13,11,3.5,vg(g,13,24,'#ffd868','#eaa424'));el(g,24,17.6,1.7,1.7,'#7a4c10');rr(g,23.2,18,1.6,3.6,.8,'#7a4c10')}
 else{for(const x of [8,40])put2(g,bush('#5cb05c',1),x,28,.55);drawFruit(g,V[M[a].pool[0][0]],24,16,8)}})}
const put2=(g,s,x,y,k)=>g.drawImage(s,x-s.wu*k/2,y-s.hu*k,s.wu*k,s.hu*k);
function pill(x,y,w,h,c){rr(X,x-w/2,y-h/2,w,h,h/2,c)}
function text(s,x,y,c,size=10){X.font=`900 ${size}px 'Pretendard Variable',Pretendard,system-ui,sans-serif`;X.textAlign='center';X.textBaseline='alphabetic';
 if(/^[+\d]/.test(s)&&!/콤보|층/.test(s)){X.lineJoin='round';X.lineWidth=3.2;X.strokeStyle=INK;X.strokeText(s,x,y);X.fillStyle=c;X.fillText(s,x,y);return}
 X.font=`800 ${size-1.6}px 'Pretendard Variable',Pretendard,system-ui,sans-serif`;const w=X.measureText(s).width+11,paper=c=='#fff',off=c=='#cfc6b8';
 rr(X,x-w/2-1.1,y-10.9,w+2.2,15.2,7.6,INK);rr(X,x-w/2,y-9.8,w,13,6.5,paper?'#fff6e2':off?'#d8cab0':'#6a4430');X.fillStyle=paper?INK:off?'#806c56':c;X.fillText(s,x,y)}
function bar(x,y,w,k,c){rr(X,x-w/2-1.3,y-1.3,w+2.6,6,3,INK);rr(X,x-w/2,y,w,3.4,1.7,'#e8d4b0');if(k>0)rr(X,x-w/2,y,Math.max(3.4,w*k),3.4,1.7,c);rr(X,x-w/2+1,y+.5,Math.max(1,w*k-2),1,.5,'rgba(255,255,255,.55)')}
function draw(o){const big=o.type=='crop';if(big){X.save();X.translate(o.x,o.y);X.scale(1.22,1.22);X.translate(-o.x,-o.y)}drawO(o);if(big)X.restore()}
function drawO(o){if(o.type=='crop'&&(o.x<cam.x-36||o.x>cam.x+VW+36||o.y<cam.y-10||o.y>cam.y+VH+70))return;const now=performance.now(),sx=o.shake?Math.sin(now/18)*1.8:0,x=o.x+sx,y=o.y;
 if(o.type=='crop'){if(o.dead){blit(stump(),x,y+5,false,.9);return}shadow(o.x+3,o.y+3,17,6);
  if(o.sd==null)o.sd=Math.random()*3|0;const sp=treeSprite(o.v,TH[area].deco,!!o.gold,o.sd),sq=o.shake?1-o.shake*.4:1,sway=Math.sin(now/800+o.x)*.016;
  if(o.gold){const f=X.createRadialGradient(x,y-23,4,x,y-23,32);f.addColorStop(0,'rgba(255,224,80,.6)');f.addColorStop(1,'rgba(255,224,80,0)');disc(f,x,y-23,32)}
  X.save();X.translate(x,y+6);X.transform(1,0,sway,sq,0,0);X.drawImage(sp,-22,-52,44,52);X.restore();
  if(o.gold)for(let i=0;i<4;i++){const a=now/500+i*1.57;spark(x+Math.cos(a)*21,y-23+Math.sin(a)*18,1.4+Math.sin(now/130+i),'#fffbe0')}
  else if(V[o.v].shine&&(now/260+o.x|0)%3==0)spark(x+11,y-34,2.2);
  if(o.hp<o.max)bar(x,y-48,26,o.hp/o.max,'#ffb838')}
 else if(o.type=='chest'){shadow(x,y+4,12);const b=Math.abs(Math.sin(now/260))*3;blit(chestSprite(),x,y+5-b);spark(x+12,y-15-b,2+Math.sin(now/150),'#fff6b0');text('보물',x,y-22-b,'#ffe23d')}
 else if(o.type=='gate'){const lock=!unlocked(o.to),secret=lock&&o.to>=MAIN;blit(gateSprite(o.to,lock,secret),x,y+14+(lock?0:Math.sin(now/500+o.to)*.6));if(!lock&&(now/400+o.to|0)%4==0)spark(x+13,y-14,1.6,'#fff');text(secret?'??? 숨은 밭':M[o.to].n,x,y-21,lock?'#cfc6b8':'#fff');if(!lock){const n=Math.min(5,S.badge[o.to]);for(let i=0;i<n;i++){const sx_=x+(i-(n-1)/2)*8;spark(sx_,y+16,3.1,'#4a2f22');spark(sx_,y+16,2.1,'#ffd23a')}}}
 else if(o.type=='next'){drawHole(x,y)}
 else if(o.type=='boss'){const br=Math.sin(now/240),sp=bossSprite(area);shadow(x,y+21,29,8);X.save();X.translate(x,y+23);X.scale((o.dir<0?-1:1)*(1-br*.025),1+br*.035);X.drawImage(sp,-43,-74+(AREA[area].look==5?br*2:0),86,76.8);X.restore();
  if(o.shake){const f=X.createRadialGradient(x,y-6,2,x,y-6,32);f.addColorStop(0,'rgba(255,255,230,.5)');f.addColorStop(1,'rgba(255,255,230,0)');disc(f,x,y-6,32)}
  if(o.stun)for(let i=0;i<3;i++){const a=now/200+i*2.1;spark(x+Math.cos(a)*18,y-38+Math.sin(a)*4,3,'#9fe0ff')}
  }}
function ambience(){const t=performance.now(),D=area<0?'village':TH[area].deco;
 if(D=='snow'&&wx!=3)for(let i=0;i<24;i++)disc('rgba(255,255,255,.95)',(i*61+Math.sin(t/600+i)*8+240)%VW,(i*83+t/42)%VH,.8+i%3*.4);
 const f=X.createRadialGradient(VW*.25,0,10,VW*.25,0,VH);f.addColorStop(0,D=='sunrise'?'rgba(255,170,110,.22)':'rgba(255,244,190,.2)');f.addColorStop(.6,'rgba(255,244,190,0)');f.addColorStop(1,'rgba(40,30,90,.12)');X.fillStyle=f;X.fillRect(0,0,VW,VH)}
function render2(){X.setTransform(SC,0,0,SC,0,0);X.lineCap=X.lineJoin='round';
 cam.x=boss||area<0?0:Math.max(-96,Math.min(W-VW+34,me.x-VW/2));const lo=area<0?-40:-52,hi=H-VH+(boss?82:128);cam.y=hi<=lo?(H-VH)/2:Math.max(lo,Math.min(hi,me.y-VH*(boss?.52:.45)));
 const g0=bgSheet();outside();X.save();const q=quake?Math.random()*6-3:0;X.translate(q-cam.x,-q-cam.y);ground();drawHaz();
 const list=objs.map(o=>[o.y,()=>draw(o)]);list.push([me.y,()=>{helpers();person()}]);if(S.pet.sam&&area>=0)list.push([sam.y,uncle]);if(area<0)list.push([54,()=>{house(120,50);text('귤 창고',120,19,'#fff')}]);
 list.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
 for(const p of bits){if(p.f!=null)fruit(p.f,p.x,p.y,3);else if(p.c=='#3f9a48')el(X,p.x,p.y,2.4,1.2,'#7cd06a',p.x);else spark(p.x,p.y,1.5,p.c)}
 later_.splice(0).forEach(f=>f());for(const p of pops)popText(p);X.restore();
 ambience();hud();
 const t=performance.now();if(wx==1||wx==2){if(wx==2)R('rgba(40,40,90,.22)',0,0,VW,VH);const n=wx==2?90:48;X.strokeStyle='rgba(225,242,255,.6)';X.lineWidth=.7;X.beginPath();for(let i=0;i<n;i++){const x=(i*61+t/(wx==2?3:14))%VW,y=(i*83+t/2.4)%VH;X.moveTo(x,y);X.lineTo(x+(wx==2?5:1.4),y+(wx==2?5:9))}X.stroke()}
 if(wx==3)for(let i=0;i<60;i++)disc('rgba(255,255,255,.9)',(i*61+Math.sin(t/600+i)*8+240)%VW,(i*83+t/(24+i%3*9))%VH,.8+i%3*.45);
 if(wave){const y=VH*wave/.8-60;R('rgba(70,180,240,.45)',0,y,VW,60);for(let i=0;i<28;i++)disc('rgba(255,255,255,.85)',i*9,y+Math.sin(i+t/80)*4,4)}
 if(flash)R(`rgba(255,248,205,${flash*1.5})`,0,0,VW,VH);
 if(combo>1)text(`${combo} 콤보 +${Math.min(100,(combo-1)*2)}%`,VW/2,76,'#ffe23d')}

/* ===== first minutes: tutorial, goal line, menu unlocking, boss forecast, hold-to-buy ===== */
const ult1=()=>dmg()*(2+S.it.ulv*.5)*[1,.65,1.4][S.wear];
function bossTime(a,extra=0){S.st.pow+=extra;const d=dmg(),dps=d/swing()+(S.pet.sam?d*(S.pet.sam*.03+.07)/.9:0),t=Math.max(0,AREA[a].hp-Math.min(ult1(),AREA[a].hp*.08))/dps+1.5;S.st.pow-=extra;return t}
function forecast(a){const t=bossTime(a);if(t<20)return{k:'easy',s:'보스: 쉬움'};if(t<=27)return{k:'ok',s:'보스: 해볼 만함'};let n=1;while(n<200&&bossTime(a,n)>26)n++;return{k:'hard',s:`보스: 힘 +${n} 필요`,n}}
const TABS={map:()=>true,up:()=>S.tut>=1,dex:()=>Object.keys(S.dex).length>=3,gear:()=>S.badge.some(b=>b),pet:()=>S.badge.some(b=>b)&&S.money>=2000||S.pet.sam>0,job:()=>S.open>=3,re:()=>total()>=60||S.re>0};
const TABN={up:'강화',dex:'도감',gear:'장비',pet:'동료',job:'할 일',re:'환생'};
function tabs(quiet){let fresh_=null;for(const k in TABS){if(!S.tabs[k]&&TABS[k]()){S.tabs[k]=1;if(k!='map'&&!quiet){S.news[k]=1;fresh_=k}}}
 document.querySelectorAll('nav button').forEach(b=>{const k=b.dataset.tab;b.hidden=!S.tabs[k];b.classList.toggle('new',!!S.news[k])});
 if(fresh_)sfx.gold()}
function goal(){const f=Math.min(S.open-1,MAIN-1);
 if(S.tut==0)return area<0?{s:'반짝이는 문을 터치해 텃밭에 들어가요',w:'gate'}:{s:'귤나무를 터치해 수확해요',w:'tree'};
 if(S.tut==1){const c=stCost('pow');return S.money>=c?{s:'아래 [강화]에서 힘을 올려요',w:'buy'}:{s:`귤을 따서 ${fmt(c)}원 모으기 (${fmt(S.money)}원)`,w:'tree'}}
 
 if(S.badge[f]==0){if(area==f&&boss)return{s:S.st&&ult<=0?'필살기를 눌러 보스를 몰아내요':'보스를 터치해 공격해요',w:ult<=0?'ult':'tree'};
  const c=forecast(f);if(c.k=='hard')return{s:`${M[f].n} 보스 준비: 힘 +${c.n} (또는 속도)`,w:'buy'};
  if(area!=f)return{s:`${M[f].n}에서 ${AREA[f].boss}에 도전`,w:'go',a:f};
  return{s:floor<2?`${floor+1}층 ${Math.min(got,NEED)}/${NEED} 수확해 위로 올라가요`:got<NEED?`보스의 길까지 ${NEED-got}그루`:'위쪽 화살표로 보스에게 가요',w:got<NEED?'tree':'next'}}
 if(S.open<MAIN)return{s:`${M[S.open-1].n}(으)로 가요`,w:'go',a:S.open-1};
 const n=Object.keys(S.dex).length;return{s:n<V.length?`도감 채우기 ${n}/${V.length}`:`무한 오름 기록 깨기 (최고 ${S.best}층)`,w:''}}
let G_={s:'',w:''};
function guide(){if(S.tut==0&&Object.keys(S.dex).length)S.tut=1;if(S.tut==2)S.tut=3;
 G_=goal();const el=$('goaltx');if(el.textContent!=G_.s)el.textContent=G_.s;$('goalgo').hidden=!(G_.w=='go'||G_.w=='buy'&&!opened);
 $('ult').hidden=S.tut<3;$('home').hidden=S.tut<1;
 $('ult').classList.toggle('hint',G_.w=='ult');
 $('ups').querySelector('[data-u=pow]').classList.toggle('hint',G_.w=='buy');hudUps();
 const b=$('panel').querySelector('[data-a="s:pow"]');if(b)b.classList.toggle('hint',G_.w=='buy');tabs()}
function arrow(){let o=null;if(G_.w=='gate'&&area<0)o=objs.find(o=>o.type=='gate'&&o.to==0);else if(G_.w=='tree'&&area>=0&&!me.target)o=nearest();else if(G_.w=='next')o=objs.find(o=>o.type=='next');
 if(!o)return;const x=o.x-cam.x,y=o.y-cam.y-(o.type=='crop'?54:o.type=='boss'?64:36)+Math.sin(performance.now()/160)*3,cy=Math.max(24,Math.min(VH-40,y));
 X.fillStyle='#ffd21d';X.strokeStyle='#3a1c10';X.lineWidth=1.5;X.beginPath();X.moveTo(x-4,cy-9);X.lineTo(x+4,cy-9);X.lineTo(x+4,cy-2);X.lineTo(x+9,cy-2);X.lineTo(x,cy+8);X.lineTo(x-9,cy-2);X.lineTo(x-4,cy-2);X.closePath();X.stroke();X.fill()}
$('goal').onclick=()=>{if(G_.w=='go'){go(G_.a,S.lift[G_.a]>=FLOORS?FLOORS:0)}else if(G_.w=='buy'){openSheet('up')}guide()};
/* hold a buy button to repeat */
let rep=null;const stopRep=()=>{clearTimeout(rep);rep=null};
$('panel').addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-c]');if(!b||!/^[sip]:/.test(b.dataset.a))return;const a=b.dataset.a;let n=0;stopRep();
 const tick=()=>{const t=$('panel').querySelector(`[data-a="${a}"]`);if(!t||t.disabled||n++>200)return stopRep();t.click();rep=setTimeout(tick,Math.max(55,140-n*6))};rep=setTimeout(tick,420)});
['pointerup','pointercancel','touchend','blur'].forEach(n=>addEventListener(n,stopRep));$('panel').addEventListener('scroll',stopRep);$('panel').addEventListener('contextmenu',e=>e.preventDefault());
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.news[b.dataset.tab]=0;guide()}});

/* ===== v6: deep floors, descend holes, boss patterns, 4 upgrades ===== */
const FLOORS=5;
let php=100,inv=0,idle=0,haz=[],queue=[],atk='',atkT=0,hurtT=0;
const clampX=x=>Math.max(16,Math.min(W-16,x)),clampY=y=>Math.max(40,Math.min(H-16,y));
function go(a,f){const isBoss=a>=0&&a!=TOWER&&f>=FLOORS;W=a<0||isBoss?240:480;H=a<0?villageH():isBoss?Math.max(330,(VH||0)-82):640;BG.key='';
 area=a;floor=f;objs=[];got=0;boss=null;pops=[];bits=[];me.target=null;combo=0;haz=[];queue=[];atk='';php=100;inv=0;
 const from=lastArea;lastArea=a<0?from:a;
 me.x=me.tx=a<0?VX:W/2;me.y=me.ty=a<0?(from>=0&&from<N?gatePos(from)[1]+26:96):isBoss?270:H-40;sam.x=me.x-22;sam.y=me.y;sam.t=null;
 if(a>=0&&a<N&&f>S.lift[a])S.lift[a]=Math.min(f,FLOORS);
 if(a<0){for(const i of vis()){const [x,y]=gatePos(i);objs.push({type:'gate',x,y,to:i})}}
 else if(!isBoss){for(let r=0;r<9;r++)for(let c=0;c<7;c++){const x=45+c*65+Math.random()*18-9,y=82+r*65+Math.random()*14-7;if(Math.random()<.12||x>W-28||y>H-24||Math.abs(x-W/2)<46&&y>H-110)continue;objs.push(crop({type:'crop',x,y}))}}
 else{boss={type:'boss',x:120,y:120,hp:AREA[a].hp,max:AREA[a].hp,t:100,dir:1,stun:0,cd:1.6,pi:0,charge:null};objs=[boss];sfx.boom()}
 head();render();if(isBoss){atk=`${AREA[a].boss} 등장`;atkT=1.5;$('toast').classList.remove('on')}else $('toast').classList.remove('on')}
const left=()=>objs.filter(o=>o.type=='crop'&&!o.dead).length;
function head(){$('title').textContent=area<0?'우리 마을':M[area].n;
 const st=area<0?`Lv.${fmt(level())}`:boss?`보스전 ${Math.max(0,boss.t).toFixed(0)}초`:area==TOWER?`지하 ${floor+1}층 · 최고 ${S.best}`:`${floor+1}/${FLOORS}층 · 나무 ${left()}`;
 $('sub').textContent=st;$('money').textContent=fmt(S.money)+'원'}
function harvest(o){const v=V[o.v];let b=8+Math.random()*5+Math.min(4,eff('skl')*.04);const jack=Math.random()<.04;if(jack)b=18+Math.random()*3;b=Math.round(b*10)/10;
 combo=comboT>0?combo+1:1;comboT=3.5;
 const price=Math.round(v.p/4*(area==0?.9:.6)*fm(floor)*skillMul()*Math.pow(b/11,2)*(jack?3:1)*(o.gold?8:1)*(wx==2?2:1)*(1+Math.min(50,combo-1)*.02));
 const d=S.dex[o.v];S.dex[o.v]={c:(d?d.c:0)+1,b:Math.max(d?d.b:0,b),p:Math.max(d?d.p:0,price)};
 S.money+=price;S.raw+=price*.3;quest('h');pop(`+${fmt(price)}`,o.x,o.y-24,jack||o.gold?'#ffe23d':'#fff');burst(o.x,o.y-18,o.gold?16:6,o.v);sfx.pop(combo);
 if(o.gold){const n=2+Math.floor(Math.random()*4);S.seed+=n;quest('g');quake=.3;flash=.25;sfx.gold();toast(`황금 나무! 귤씨 +${n}`)}
 else if(!d){if(tab=='dex')render()}else if(jack){quake=.2;toast(`대박 당도! ${v.n} ${b}Brix`)}
 o.dead=1;if(me.target==o)me.target=null;got++;
 if(!objs.some(g=>g.type=='next')&&(left()==0||got>=4&&Math.random()<(.03+(got-4)*.012)*(wx==1?1.5:1))){objs.splice(objs.indexOf(o),1);objs.push({type:'next',x:o.x,y:o.y});quake=.25;sfx.gold();burst(o.x,o.y-6,14,null,'#ffe23d');toast(area!=TOWER&&floor==FLOORS-1?`보스에게 가는 입구 발견! ${forecast(area).s}`:'내려가는 입구를 발견했어요!')}
 head();save()}
function arrive(o){if(o.type=='gate'){if(unlocked(o.to))go(o.to,0);else{toast(o.to<MAIN?`${AREA[o.to-1].boss}부터 이겨야 열려요`:`숨은 밭 조건: ${HID[o.to-MAIN].t}`);me.target=null}}
 else if(o.type=='next'){if(area==TOWER){S.best=Math.max(S.best,floor+1);if((floor+1)%5==0){S.seed+=10;toast('5층 돌파! 귤씨 +10')}}go(area,floor+1);save()}
 else if(o.type=='chest')openChest(o)}
function nearest(){let best=null,bd=1e9;for(const o of objs){if(o.type=='gate'||o.dead)continue;if(o.type=='next'||o.type=='chest')return o;const d=Math.hypot(o.x-me.x,o.y-me.y);if(d<bd){bd=d;best=o}}return best}

/* boss attacks: each boss shape repeats a fixed order */
const warnT=()=>Math.max(.75,1.15-area*.025);
const addC=(x,y,r,o={})=>haz.push(Object.assign({k:'c',x:clampX(x),y:clampY(y),r,t:0,warn:warnT(),dur:.25,dmg:20},o));
const addL=(x1,y1,x2,y2,w,o={})=>{const h=Object.assign({k:'l',x1,y1,x2,y2,w,t:0,warn:warnT(),dur:.3,dmg:22},o);haz.push(h);return h};
const addR=(x,y,r1,r2,o={})=>haz.push(Object.assign({k:'r',x,y,r1,r2,t:0,warn:warnT()+.2,dur:.3,dmg:22},o));
const later=(s,fn)=>queue.push({t:s,fn});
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
function segD(px_,py_,h){const dx=h.x2-h.x1,dy=h.y2-h.y1,k=Math.max(0,Math.min(1,((px_-h.x1)*dx+(py_-h.y1)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px_-h.x1-dx*k,py_-h.y1-dy*k)}
function inside(h,x,y){if(h.k=='c')return Math.hypot(x-h.x,(y-h.y)*1.15)<h.r+3;if(h.k=='l')return segD(x,y,h)<h.w+3;const d=Math.hypot(x-h.x,(y-h.y)*1.15);return d>=h.r1-2&&d<h.r2+3}
function bossAI(dt){boss.t-=dt;boss.stun=Math.max(0,boss.stun-dt);const c=boss.charge;
 if(c){if(c.h.t>=c.h.warn){const k=Math.min(1,(c.h.t-c.h.warn)/c.h.dur);boss.x=c.sx+(c.h.x2-c.sx)*k;boss.y=c.sy+(c.h.y2-c.sy)*k}if(c.h.t>=c.h.warn+c.h.dur){boss.charge=null}}
 else if(!boss.stun){if(Math.hypot(120-boss.x,120-boss.y)>3){const k=Math.min(1,dt*2.5);boss.x+=(120-boss.x)*k;boss.y+=(120-boss.y)*k}else{boss.x=120+Math.sin(boss.t*.9)*2;}
  boss.cd-=dt;if(boss.cd<=0&&!queue.length&&!haz.some(h=>!h.pool)){const set=ATK[AREA[area].look],a=set[boss.pi++%set.length];atk=a[0];atkT=1.4;a[1]();sfx.warn();boss.cd=Math.max(1.2,2.3-area*.07)}}
 for(const q of queue)q.t-=dt;const due=queue.filter(q=>q.t<=0);queue=queue.filter(q=>q.t>0);due.forEach(q=>q.fn());
 inv-=dt;for(const h of haz){h.t+=dt;if(h.t>=h.warn&&h.t<h.warn+h.dur){if(!h.boom){h.boom=1;if(!h.pool){quake=Math.max(quake,.15);sfx.slam()}}
   if(inv<=0&&inside(h,me.x,me.y)){php-=Math.round((h.dmg-1)*(1+Math.min(area,15)*.03));inv=.85;hurtT=.35;quake=.3;pop(`${Math.round((h.dmg-1)*(1+Math.min(area,15)*.03))}`,me.x,me.y-30,'#ff6050');sfx.hurt()}}}
 haz=haz.filter(h=>h.t<h.warn+h.dur);
 if(php<=0||boss.t<=0){const n=AREA[area].boss,why=php<=0?'쓰러졌어요':'시간이 다 됐어요',a=area;go(-1,0);sfx.lose();banner(why,`${n}에게 다시 도전해요`,'bad');if(0)toast(`${why}. ${n}에게 지도에서 바로 재도전할 수 있어요`);return}
 /* walk back to the boss once it is safe */
 const ax=boss.x,ay=boss.y+30,safe=!haz.some(h=>[0,.25,.5,.75,1].some(k=>inside(h,me.x+(ax-me.x)*k,me.y+(ay-me.y)*k)));
 idle=!me.target&&me.x==me.tx&&me.y==me.ty&&safe&&!drag?idle+dt:0;if(idle>.35)me.target=boss;
 head()}
function update(dt){
 comboT-=dt;if(comboT<=0)combo=0;quake=Math.max(0,quake-dt);flash=Math.max(0,flash-dt);wave=Math.max(0,wave-dt);atkT-=dt;hurtT-=dt;
 
 if(area>=0&&!boss){chestT-=dt*(1+S.pet.pig*.15);if(chestT<=0){chestT=35+Math.random()*30;if(!objs.some(o=>o.type=='chest')){objs.push({type:'chest',x:clampX(me.x+Math.random()*180-90),y:clampY(me.y+Math.random()*180-90)});toast('보물 상자가 나타났어요!');sfx.buy()}}}
 if(S.pet.sam&&area>=0){sam.cd-=dt;if(!sam.t||sam.t.dead||!objs.includes(sam.t)||Math.hypot(sam.t.x-me.x,sam.t.y-me.y)>130){const c=objs.filter(o=>(o.type=='crop'&&!o.dead&&o!=me.target&&Math.hypot(o.x-me.x,o.y-me.y)<100)||o.type=='boss');c.sort((a,b)=>Math.hypot(a.x-sam.x,a.y-sam.y)-Math.hypot(b.x-sam.x,b.y-sam.y));sam.t=c[0]||null}
  const t=sam.t,gx=t?t.x+(t.type=='boss'?-24:-13):me.x-22,gy=t?t.y+(t.type=='boss'?14:5):me.y,d=Math.hypot(gx-sam.x,gy-sam.y);
  if(d>2){const m=Math.min(d,(d>150?200:60)*dt);sam.x+=(gx-sam.x)/d*m;sam.y+=(gy-sam.y)/d*m}else if(t&&sam.cd<=0){sam.cd=.9;hit(t,dmg()*(S.pet.sam*.03+.07),true)}}
 ult=Math.max(0,ult-dt);me.cd-=dt;me.swing=Math.max(0,me.swing-dt);
 for(const o of objs)o.shake=Math.max(0,(o.shake||0)-dt);
 if(boss)bossAI(dt);
 
 let t=me.target;if(t&&(t.dead||!objs.includes(t)))t=me.target=null;
 let gx=me.tx,gy=me.ty,reach=1;
 if(t){gx=t.x;gy=t.y+(t.type=='crop'?5:t.type=='boss'?30:t.type=='next'?0:6);reach=t.type=='boss'?22:t.type=='crop'?17:t.type=='mob'?24:t.type=='orb'?16:5}
 const dx=gx-me.x,dy=gy-me.y,d=Math.hypot(dx,dy),sp=(boss?110:100)*(1+S.pet.horse*.08)*dt;
 if(d>reach){const m=Math.min(sp,d);me.x+=dx/d*m;me.y+=dy/d*m;me.walk+=dt;if(Math.abs(dx)>1)me.face=dx>0?1:-1;if(m==d){me.x=gx;me.y=gy}if(t){me.tx=me.x;me.ty=me.y}}
 else if(t){me.tx=me.x;me.ty=me.y;me.face=t.x>=me.x?1:-1;
  if(t.type=='gate'||t.type=='next'||t.type=='chest')arrive(t);else if(me.cd<=0){me.cd=swing();me.swing=Math.min(.14,me.cd*.7);hit(t,dmg())}}
 else{me.tx=me.x;me.ty=me.y}
 bits=bits.filter(p=>(p.a-=dt)>0);for(const p of bits){p.vy+=240*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 pops=pops.filter(p=>(p.a-=dt)>0);for(const p of pops)p.y-=20*dt;
 const b=$('ult'),txt=ult>0?`필살기 ${Math.ceil(ult)}초`:COS[S.wear].ult;if(b.textContent!=txt)b.textContent=txt;b.disabled=ult>0||area<0}

function drawHaz(){for(const h of haz){const on=h.t>=h.warn,k=Math.min(1,h.t/h.warn),col=h.pool&&on?'150,60,200':'235,50,30';
  const shape=(s)=>{X.beginPath();if(h.k=='c')X.ellipse(h.x,h.y,h.r*s,h.r*s*.87,0,0,7);else{X.ellipse(h.x,h.y,h.r2,h.r2*.87,0,0,7);if(h.r1){X.moveTo(h.x+h.r1,h.y);X.ellipse(h.x,h.y,h.r1,h.r1*.87,0,0,7,true)}}};
  if(h.k=='l'){X.lineCap='round';const line=(w,c)=>{X.lineWidth=w;X.strokeStyle=c;X.beginPath();X.moveTo(h.x1,h.y1);X.lineTo(h.x2,h.y2);X.stroke()};line(h.w*2,`rgba(${col},${on?.75:.22})`);if(!on)line(h.w*2*k,`rgba(${col},.3)`);else line(h.w*.7,'rgba(255,235,190,.9)')}
  else{X.fillStyle=`rgba(${col},${on?(h.pool?.55:.75):.2})`;shape(1);X.fill('evenodd');X.strokeStyle=`rgba(${col},.95)`;X.lineWidth=1.2;shape(1);X.stroke();
   if(!on){X.fillStyle=`rgba(${col},.3)`;if(h.k=='c'){shape(k);X.fill()}else{X.beginPath();X.ellipse(h.x,h.y,h.r1+(h.r2-h.r1)*k,(h.r1+(h.r2-h.r1)*k)*.87,0,0,7);if(h.r1){X.moveTo(h.x+h.r1,h.y);X.ellipse(h.x,h.y,h.r1,h.r1*.87,0,0,7,true)}X.fill('evenodd')}}
   else if(h.pool)for(let i=0;i<5;i++)disc('#d8a0f0',h.x+Math.cos(i*1.3+h.t)*h.r*.6,h.y+Math.sin(i*2+h.t*2)*h.r*.45,2)}}}
function drawHole(x,y){const t=performance.now(),p=1+Math.sin(t/220)*.08;
 const b=X.createLinearGradient(0,y-52,0,y);b.addColorStop(0,'rgba(255,230,120,0)');b.addColorStop(1,'rgba(255,230,120,.6)');poly(X,b,[[x-9*p,y-52],[x+9*p,y-52],[x+15*p,y],[x-15*p,y]]);
 el(X,x,y+1,21,13.5,INK);el(X,x,y,19.5,12,'#c8bca8');for(let i=0;i<9;i++){const a=i*.698;el(X,x+Math.cos(a)*16.6,y+Math.sin(a)*9.8,3.8,2.8,i%2?'#a49a90':'#dcd2c0')}
 el(X,x,y+.5,12.5,7.6,INK);el(X,x,y+2,10.5,5.4,'#24140e');for(const k of [-4.5,4.5])ln(X,'#e8a85c',2.2,[x+k,y-8,x+k,y+4]);for(const k of [-5.5,-1.5,2.5])ln(X,'#ffcc7c',1.6,[x-4.5,y+k,x+4.5,y+k]);
 for(let i=0;i<4;i++){const k=(t/900+i*.25)%1;spark(x+Math.sin(i*2.4)*11,y-k*40,2*(1-k),'#fff6b0')}
 text(area!=TOWER&&floor==FLOORS-1?'보스 입구':'아래로',x,y-23-Math.abs(Math.sin(t/300))*3,'#fff')}
const now_=()=>performance.now();
function hud(){const o=objs.find(o=>o.type=='next');
 if(o){const x=o.x-cam.x,y=o.y-cam.y;if(x<0||y<0||x>VW||y>VH){const a=Math.atan2(y-VH/2,x-VW/2),ex=Math.max(18,Math.min(VW-18,x)),ey=Math.max(64,Math.min(VH*.54,y));X.save();X.translate(ex,ey);X.rotate(a);X.fillStyle='#ffd21d';X.strokeStyle='#3a1c10';X.lineWidth=1.5;X.beginPath();X.moveTo(12,0);X.lineTo(-5,-9);X.lineTo(-1,0);X.lineTo(-5,9);X.closePath();X.stroke();X.fill();X.restore();text('입구',ex,ey+22,'#ffe23d')}}
 if(boss){const x=me.x-cam.x,y=me.y-cam.y;bar(x,y+11,40,Math.max(0,Math.min(100,php))/100,php>35?'#4ecb52':'#f0402c');text(`${Math.max(0,Math.ceil(php))}`,x,y+27,'#fff',9);if(atkT>0)text(`${atk}!`,VW/2,112,'#ffb09a',13)}
 if(hurtT>0){const f_=X.createRadialGradient(VW/2,VH/2,VW*.2,VW/2,VH/2,VH*.62);f_.addColorStop(0,'rgba(230,30,20,0)');f_.addColorStop(1,`rgba(230,30,20,${Math.min(.75,hurtT*2.2)})`);X.fillStyle=f_;X.fillRect(0,0,VW,VH)}}
function bossTime(a,extra=0){S.st.pow+=extra;const d=dmg(),dps=d/swing()+(S.pet.sam?d*(S.pet.sam*.03+.07)/.9:0),t=Math.max(0,AREA[a].hp-Math.min(ult1(),AREA[a].hp*.08))/dps/.65+1.5;S.st.pow-=extra;return t}
function forecast(a){const t=bossTime(a);if(t<35)return{k:'easy',s:'보스: 쉬움'};if(t<=52)return{k:'ok',s:'보스: 해볼 만함'};let n=1;while(n<200&&bossTime(a,n)>50)n++;return{k:'hard',s:`보스: 힘 +${n} 필요`,n}}
function goal(){const f=Math.min(S.open-1,MAIN-1);
 if(S.tut==0)return area<0?{s:'반짝이는 문을 터치해 텃밭에 들어가요',w:'gate'}:{s:'귤나무를 터치해 수확해요',w:'tree'};
 if(S.tut==1){const c=stCost('pow');return S.money>=c?{s:'아래 [강화]에서 힘을 올려요',w:'buy'}:{s:`귤을 따서 ${fmt(c)}원 모으기 (${fmt(S.money)}원)`,w:'tree'}}
 
 if(area>=0&&boss)return{s:'붉은 표시는 땅을 터치해 피해요',w:''};
 if(area>=0&&objs.some(o=>o.type=='next'))return{s:'입구를 터치해 내려가요',w:'next'};
 if(S.badge[f]==0){const c=forecast(f);if(c.k=='hard'&&S.lift[f]>=FLOORS)return{s:`${AREA[f].boss} 대비: 가위·힘 올리기 (힘 +${c.n})`,w:'buy'};
  if(area==f)return{s:`귤을 따며 입구 찾기 (${floor+1}/${FLOORS}층)`,w:'tree'};
  return{s:S.lift[f]>=FLOORS?`${AREA[f].boss}에게 도전`:`${M[f].n} ${FLOORS}층 아래 보스 찾기`,w:'go',a:f}}
 if(S.open<MAIN)return{s:`${M[S.open-1].n}(으)로 가요`,w:'go',a:S.open-1};
 const n=Object.keys(S.dex).length;return{s:n<V.length?`도감 채우기 ${n}/${V.length}`:`만장굴 기록 깨기 (최고 ${S.best}층)`,w:''}}
function cutRow(){const c=CUT[S.cut],n=CUT[S.cut+1];if(!n)return row(`<span class="cut">✂</span>`,`가위 · ${c.n}`,`데미지 배율 ×${c.m}`,'<button disabled>최고</button>');
 return row(`<span class="cut">✂</span>`,`가위 · ${c.n}`,`배율 ×${c.m} → <b>×${n.m}</b> (${n.n})${n.s?`<br>귤씨 ${n.s}개 필요 (보유 ${S.seed})`:''}`,`<button data-a="cut"${S.seed>=n.s?` data-c="${n.c}"`:''}${S.seed<n.s||S.money<n.c?' disabled':''}>${fmt(n.c)}원</button>`)}

/* ===== v7: popup menus ===== */
const SHEETN={map:'지도',up:'강화',gear:'옷장',pet:'동료',job:'할 일',dex:'도감',re:'환생'};
let opened=false;
function openSheet(k){tab=k;arm=wipeArm=false;opened=true;S.news[k]=0;$('sheet').hidden=false;$('bt').textContent=SHEETN[k];render();$('panel').scrollTop=0;drag=false;guide();sheetHead()}
function closeSheet(){opened=false;$('sheet').hidden=true;stopRep();guide()}
const sheetHead=()=>$('bm').textContent=`${fmt(S.money)}원 · 귤씨 ${S.seed}`;
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)openSheet(b.dataset.tab)});
$('close').onclick=closeSheet;$('sheet').addEventListener('click',e=>{if(e.target==$('sheet'))closeSheet()});
$('panel').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&/^(go|boss|tower)\b/.test(b.dataset.a||''))closeSheet();else if(opened)sheetHead()});
const sndIcon=()=>{$('snd').textContent=S.mute?'효과음 꺼짐':'효과음 켜짐';$('bgm').textContent=S.nobgm?'음악 꺼짐':'음악 켜짐'};

const _rd=render;render=function(){_rd();if(tab=='map'){const old=$('panel').querySelector('#wipe');if(old)old.parentNode.remove();$('panel').insertAdjacentHTML('beforeend',`<p style="margin-top:8px;text-align:center"><button id="wipe" data-a="wipe" style="background:none;border:0;text-decoration:underline;font-size:11px">${wipeArm?'정말 모두 지우기':'저장 기록 지우기'}</button></p>`)}};
/* ===== v12: upgrades live on the field, other menus behind ··· ===== */
const UPN={pow:'힘',spd:'속도',skl:'기술'};
const cutOpen=()=>S.open>=S.cut+1;
function hudUps(){const set=(k,name,cost,ok)=>{const b=$('ups').querySelector(`[data-u=${k}]`),n=b.querySelector('b'),c=b.querySelector('em');if(n.textContent!=name)n.textContent=name;if(c.textContent!=cost)c.textContent=cost;b.classList.toggle('no',!ok)};
 const nx=CUT[S.cut+1];set('cut',`${CUT[S.cut].n} ×${CUT[S.cut].m}`,nx?(cutOpen()?`${fmt(nx.c)}원`:`${M[S.cut].n} 열면`):'최고',nx&&cutOpen()&&S.money>=nx.c);const ci=$('cutico');if(ci.dataset.t!=S.cut){ci.dataset.t=S.cut;ci.src=shearIco(S.cut)}
 for(const k in UPN){const c=stCost(k);set(k,`${UPN[k]} Lv.${S.st[k]}${bonus()?` +${bonus()}`:''}`,`${fmt(c)}원`,S.money>=c)}
 $('totlv').textContent=`강은서 · Lv.${fmt(total())}${bonus()?` +${bonus()*3}`:''}`;$('money').textContent=fmt(S.money)+'원';$('seed').textContent=fmt(S.seed);
 $('rows').hidden=!!boss;$('menubtn').classList.toggle('new',[...document.querySelectorAll('#menu nav button.new')].some(b=>b.dataset.tab!='up'))}
function hudBuy(k){if(k=='cut'){const n=CUT[S.cut+1];if(!n||!cutOpen()||S.money<n.c)return false;S.money-=n.c;S.seed-=n.s;S.cut++;toast(`${n.n} 장착! 배율 ×${n.m}`);flash=.2;sfx.gold()}
 else{const c=stCost(k);if(S.money<c)return false;S.money-=c;S.st[k]++;sfx.buy()}
 if(S.tut==1)S.tut=2;head();hudUps();save();return true}
let urep=null;const ustop=()=>{clearTimeout(urep);urep=null};
$('rows').addEventListener('pointerdown',e=>{const b=e.target.closest('.ur');if(!b)return;e.preventDefault();ustop();const k=b.dataset.u;let n=0;if(!hudBuy(k)){const x=CUT[S.cut+1];toast(k=='cut'&&!x?'최고의 가위예요':k=='cut'&&!cutOpen()?`다음 가위는 「${M[S.cut].n}」 개방 후에 살 수 있어요`:'돈이 부족해요');return}
 if(k!='cut'){const tick=()=>{if(n++>200||!hudBuy(k))return ustop();urep=setTimeout(tick,Math.max(55,140-n*6))};urep=setTimeout(tick,420)}});
['pointerup','pointercancel','blur'].forEach(n=>addEventListener(n,ustop));$('rows').addEventListener('contextmenu',e=>e.preventDefault());
const _head=head;head=function(){_head();$('sub').textContent=$('sub').textContent;hudUps()};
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
const LAST={};const play=(k,gap,fn)=>{if(S.mute)return;const m=audio();if(!m)return;const n=performance.now();if(n-(LAST[k]||0)<gap)return;LAST[k]=n;try{fn(m.fx)}catch(e){}};
Object.assign(sfx,{
 chop:()=>play('chop',70,b=>{hiss(b,{t:.045,v:.2,f:5200+Math.random()*900,q:2.5});hiss(b,{t:.035,v:.12,f:3600,q:3,at:.035});voice(b,190+Math.random()*30,{t:.07,v:.07,to:90,type:'triangle'})}),
 pop:c=>play('pop',45,b=>{const s=PENTA[Math.min(PENTA.length-1,(c||1)-1)%PENTA.length];marimba(b,note(s),0,.14);marimba(b,note(s+12),.055,.06);hiss(b,{t:.12,v:.06,f:1400,q:.7})}),
 coin:()=>play('coin',70,b=>{bell(b,note(19+Math.random()*.3),0,.028)}),
 gold:()=>play('gold',200,b=>[0,4,7,12,16,19].forEach((s,i)=>bell(b,note(s+12),i*.065,.075))),
 boom:()=>play('boom',120,b=>{voice(b,150,{t:.5,v:.3,to:42});hiss(b,{t:.45,v:.18,f:900,to:120,type:'lowpass'})}),
 buy:()=>play('buy',55,b=>{marimba(b,note(7),0,.12);marimba(b,note(14),.06,.1)}),
 shear:()=>play('shear',200,b=>{hiss(b,{t:.09,v:.26,f:6800,q:4});hiss(b,{t:.09,v:.26,f:5600,q:4,at:.13});[0,7,12,16,19,24].forEach((s,i)=>{marimba(b,note(s),.26+i*.075,.13);bell(b,note(s+12),.26+i*.075,.04)})}),
 click:()=>play('click',60,b=>voice(b,880,{t:.05,v:.07,to:620,type:'triangle'})),
 open:()=>play('open',100,b=>{hiss(b,{t:.16,v:.07,f:600,to:2600,q:1});marimba(b,note(4),.02,.06)}),
 deny:()=>play('deny',180,b=>{voice(b,220,{t:.1,v:.1,type:'triangle'});voice(b,175,{t:.14,v:.1,type:'triangle',at:.09})}),
 warn:()=>play('warn',200,b=>{voice(b,392,{t:.12,v:.09,type:'square'});voice(b,523,{t:.18,v:.09,type:'square',at:.13})}),
 slam:()=>play('slam',90,b=>{voice(b,110,{t:.22,v:.24,to:45});hiss(b,{t:.18,v:.14,f:500,type:'lowpass'})}),
 hurt:()=>play('hurt',150,b=>{voice(b,330,{t:.25,v:.18,to:110,type:'sawtooth'});hiss(b,{t:.1,v:.15,f:1200})}),
 hole:()=>play('hole',300,b=>{hiss(b,{t:.6,v:.1,f:300,to:3000,q:3});[0,7,12,19].forEach((s,i)=>bell(b,note(s),.1+i*.1,.07))}),
 down:()=>play('down',200,b=>{hiss(b,{t:.35,v:.12,f:2400,to:260,q:1.4});voice(b,520,{t:.3,v:.07,to:180})}),
 win:()=>play('win',500,b=>{[[0,0],[4,.12],[7,.24],[12,.36],[7,.54],[12,.66],[16,.78]].forEach(([s,t])=>{marimba(b,note(s),t,.16);voice(b,note(s-12),{t:.3,v:.07,at:t,type:'triangle'})});[12,16,19,24].forEach(s=>bell(b,note(s),.95,.06))}),
 lose:()=>play('lose',500,b=>[7,4,0,-5].forEach((s,i)=>voice(b,note(s-12),{t:.4,v:.13,at:i*.2,type:'triangle'})))});
tone=function(){};
/* soundtrack: gentle pentatonic loop in the fields, quicker minor loop for bosses */
const TUNES={calm:{bpm:92,mel:[7,-1,9,7,4,-1,2,-1, 4,-1,7,-1,9,12,9,-1, 12,-1,14,12,9,-1,7,-1, 4,7,4,2,0,-1,-1,-1],bass:[0,-3,-7,-5],pad:[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2]]},
 sea:{bpm:76,mel:[12,-1,-1,9,-1,7,-1,-1, 4,-1,7,-1,-1,-1,2,-1, 9,-1,-1,7,-1,4,-1,-1, 2,-1,4,-1,0,-1,-1,-1],bass:[-7,-3,-5,0],pad:[[-7,-3,0],[-3,0,4],[-5,-1,2],[0,4,7]]},
 boss:{bpm:138,mel:[9,9,-1,12,9,-1,7,4, 9,9,-1,14,12,-1,9,-1, 5,5,-1,9,5,-1,4,2, 4,4,8,-1,11,8,4,-1],bass:[-3,-3,-7,-8],pad:[[-3,0,4],[-3,0,4],[-7,-3,0],[-8,-4,-1]]}};
let step=0,nextAt=0,tune='';
setInterval(()=>{if(!AC||!MIX||S.nobgm||document.hidden||AC.state!='running')return;const want=boss?'boss':area>=0&&/sea|coral|falls|sunrise/.test(TH[area].deco)?'sea':'calm';if(want!=tune){tune=want;step=0;nextAt=0}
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
  else if(p.k=='fell'){X.save();X.translate(p.x,p.y+7);const s=1.22*(1+k*.18);X.scale(s*(1+k*.15),s*(1-ease(k)*.85));X.drawImage(p.sp,-22,-52,44,52);X.restore()}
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
const _hit=hit;hit=function(o,d,quiet){if(o.type=='crop'&&!o.dead){addW({k:'slash',x:o.x+rnd(-6,6),y:o.y-24+rnd(-6,6),a:rnd(-2.6,-.6),life:.2});leaves(o.x,o.y-30,quiet?1:3)}else if(o.type=='boss'&&boss){addW({k:'slash',x:o.x+rnd(-14,14),y:o.y-10+rnd(-14,10),a:rnd(-2.6,-.6),life:.2});sparks(o.x+rnd(-12,12),o.y-8+rnd(-12,8),quiet?2:5,'#fff2a0',80)}_hit(o,d,quiet)};
const _harvest=harvest;harvest=function(o){const sp=treeSprite(o.v,TH[area].deco,!!o.gold,o.sd||0),gold=o.gold,had=objs.some(g=>g.type=='next');_harvest(o);
 addW({k:'fell',x:o.x,y:o.y,sp,life:.28});leaves(o.x,o.y-30,9);sparks(o.x,o.y-24,gold?18:6,gold?'#ffe23d':'#fff6d0',gold?120:70);ring(o.x,o.y,gold?42:24,gold?'#ffe23d':'#fff6d0');coinFly(o.x,o.y-24,gold?7:2);if(gold)confetti(18);
 if(!had){const n=objs.find(g=>g.type=='next');if(n){sfx.hole();ring(n.x,n.y,44,'#ffe27a',.7);ring(n.x,n.y,44,'#fff',.7,.18);sparks(n.x,n.y-6,16,'#ffe27a',110)}}};
const _win=win;win=function(){const A=AREA[area],a=area,m0=S.money,open0=S.open,seed0=S.seed;_win();$('toast').classList.remove('on');sfx.win();confetti(110);banner(`${A.boss} 퇴치!`,`+${fmt(S.money-m0)}원 · 귤씨 +${S.seed-seed0}${S.open>open0?` · ${M[S.open-1].n} 개방`:''}`,'win');coinFly(me.x,me.y-20,12)};
const _go=go;go=function(a,f){const from=area,was=floor,isBoss=a>=0&&a!=TOWER&&f>=FLOORS;
 if(!window.NOTRANS&&cv.width>0&&BG.key){const card=a<0?'우리 마을':isBoss?AREA[a].boss:a==TOWER?`지하 ${f+1}층`:from==a?`${f+1}층`:M[a].n,sub=a<0?'':isBoss?'보스전 · 체력은 회복되지 않아요':a==TOWER?'':from==a?M[a].n:`${f+1}층`;trStart(card,sub,a<0?'town':isBoss?'boss':from==a&&f>was?'down':'gate')}
 _go(a,f);wfx=[];$('banner').className='';
 if(a>=0&&isBoss){atkT=0;sfx.warn()}else if(from==a&&f>was)sfx.down();else sfx.open()};
const _buy=hudBuy;hudBuy=function(k){const ok=_buy(k);const row=$('ups').querySelector(`[data-u=${k}]`);
 if(ok){row.classList.remove('up');void row.offsetWidth;row.classList.add('up');ring(me.x,me.y+3,26,k=='cut'?'#ffe23d':'#fff6d0');for(let i=0;i<(k=='cut'?16:4);i++)addW({k:'lvl',x:me.x,y:me.y+rnd(-14,4),ph:rnd(0,6),c:k=='cut'?'#ffe23d':'#c8ff9a',life:rnd(.5,.95),wait:rnd(0,.25)});
  if(k=='cut'){sfx.shear();confetti(40);banner(CUT[S.cut].n,`가위 배율 ×${CUT[S.cut].m}`,'gear',shearIco(S.cut));$('toast').classList.remove('on')}}else sfx.deny();return ok};

/* outlines for characters, drawn through a scratch canvas */
const SCR=document.createElement('canvas'),SIL=document.createElement('canvas');SCR.width=SIL.width=90*SC;SCR.height=SIL.height=80*SC;SG=SCR.getContext('2d');
function inked(x,y,fn){SG.setTransform(1,0,0,1,0,0);SG.clearRect(0,0,SCR.width,SCR.height);SG.setTransform(SC,0,0,SC,(45-x)*SC,(62-y)*SC);SG.lineCap=SG.lineJoin='round';fn();
 const s=SIL.getContext('2d');s.globalCompositeOperation='source-over';s.clearRect(0,0,SIL.width,SIL.height);s.drawImage(SCR,0,0);s.globalCompositeOperation='source-in';s.fillStyle=INK;s.fillRect(0,0,SIL.width,SIL.height);
 const d=.85;for(const [i,j] of [[-d,0],[d,0],[0,-d],[0,d]])X.drawImage(SIL,x-45+i,y-62+j,90,80);X.drawImage(SCR,x-45,y-62,90,80)}

/* boss strip and floor dots */
const _hd=head;head=function(){_hd();$('app').classList.toggle('fight',!!boss);$('app').classList.toggle('town',area<0);const bb=$('bossbar'),dots=$('dots');bb.hidden=!boss;
 if(boss){$('bbn').textContent=AREA[area].boss;$('bbt').textContent=`${Math.max(0,Math.ceil(boss.t))}초`;$('bbf').style.width=Math.max(0,boss.hp/boss.max*100)+'%';$('bbt').classList.toggle('low',boss.t<15)}
 const show=area>=0&&area!=TOWER&&!boss;dots.hidden=!show;if(show){const key=area+'_'+floor;if(dots.dataset.k!=key){dots.dataset.k=key;dots.innerHTML=Array.from({length:FLOORS+1},(_,i)=>`<i class="${i<floor?'done':i==floor?'now':''}${i==FLOORS?' boss':''}"></i>`).join('')}}
 $('sub').textContent=area<0?'':boss?'':area==TOWER?`지하 ${floor+1}층`:`남은 나무 ${left()}`};
$('bgm').onclick=()=>{S.nobgm=!S.nobgm;sndIcon();save()};
$('splash').addEventListener('pointerdown',e=>{e.preventDefault();audio();sfx.win();$('splash').classList.add('off')});
$('sfruit').src=fruitSprite(4,16).toDataURL();

function grove(){const k='gv'+BG.base;return sheet(k,96,96,g=>{g.fillStyle=dim(BG.base,.13);g.fillRect(0,0,96,96);const R_=rng(41);
 for(let i=0;i<26;i++)el(g,R_()*96,R_()*96,8+R_()*10,5+R_()*6,i%2?'rgba(255,255,220,.07)':'rgba(20,50,30,.08)');
 for(const [x,y,n] of [[20,22,0],[68,12,1],[48,52,0],[14,74,1],[78,66,0],[40,90,1]]){el(g,x,y+8,13,4,'rgba(20,30,30,.2)');const c=dim(mix(BG.base,'#3f8a52',n?.62:.46),.04);for(const [a,b,q] of [[-6,2,8],[6,2,8],[0,-4,10]])el(g,x+a,y+b,q+1,q*.85+1,dim(c,.3));for(const [a,b,q] of [[-6,2,8],[6,2,8],[0,-4,10]])orb(g,x+a,y+b,q,q*.85,c,.8)}
 for(let i=0;i<22;i++){const x=4+R_()*88,y=4+R_()*88;ln(g,lite(BG.base,.12),1,[x,y,x-1,y-3]);ln(g,lite(BG.base,.12),1,[x+2,y,x+3,y-3])}},2)}
function outside(){const s_=grove(),ox=-(((cam.x%96)+96)%96),oy=-(((cam.y%96)+96)%96);for(let x=ox-96;x<VW+96;x+=96)for(let y=oy-96;y<VH+96;y+=96)X.drawImage(s_,x,y,96.5,96.5);X.save();X.translate(-cam.x,-cam.y);X.shadowColor='rgba(20,20,20,.35)';X.shadowBlur=14*SC;X.fillStyle=BG.base;X.fillRect(0,0,W,H);X.restore()}
const _r2=render2;render2=function(){_r2();fxDraw()};
const _r3=render2;render2=function(){if(area<0&&!boss&&H!=villageH()){H=villageH();BG.key=''}_r3()};
/* ===== v17: every variety is its own character: face + signature prop ===== */
const LOOK=`smile - -
wink gold -
shy bow -
happy flower2 -
smug cap -
sparkle cape -
tongue - -
cool sunhat -
smile scarf -
grin bandana -
sleepy nightcap -
grin sunglasses -
smug beard whisk
angry bandage -
sleepy earmuff -
dot club -
fang - -
happy shell -
grin glasses -
wow - -
sparkle ribbon -
kiss coin -
wink tie -
dot moustache2 -
shy bow -
cool strawhat -
sleepy - -
cool - sunsetwing
dot goggles -
smile scarf2 -
happy halo -
smile cane -
shy sailor -
wow shell -
grin snorkel -
smile - -
wink raft -
sparkle - -
kiss ribbon -
fang snaketongue -
smug crater -
happy bee -
angry scales -
- - -
cool sunglasses -
wow droplets -
grin - -
sleepy firefly -
sparkle wings -
smug monocle -
happy crownice -
sleepy - -
grin paddle raft
sparkle halo -
angry whiskers -
happy bow -
grin headband -
angry smokepuff -
smile surf -
sparkle wizard -
happy - -
wow coral -
cool monocle -
cool sunglasses -
shy sunhat -
smile dolphin -
sparkle - -
dot ranger -
sleepy scarf3 -
shy antlers -
sparkle wings -
happy star2 -
cry scarf2 -
sparkle - -
- granny -
smile curl -
tongue leafmask -
dizzy smokepuff -
fang mushcap -
sleepy beard -
angry crater -
kiss flower2 -
dot lantern -
wow snail -
- cow -
tongue weed -
grin starfish -
cry - -
sparkle claw -
smug beard king
wink flag2 -
happy lantern -
smile sailor -
dizzy bolt -
wink earmuff -
smug cape wizard`.split('\n').map(s=>s.split(' '));
for(const i of [16,74,84])FL[i][1]='none';
const faceY={f:.16,p:.36,q:.46,y:.22,t:.24,i:-.3,d:.32,h:-.04,n:.1,k:.26,s:.1,l:.08};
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
function prop(g,p,x,y,r,fy,back){const P=(a,b)=>[x+a*r,y+b*r],E=(a,b,rx,ry,c,rot=0)=>el(g,x+a*r,y+b*r,rx*r,ry*r,c,rot),L=(c,w,...q)=>{const z=[];for(let i=0;i<q.length;i+=2)z.push(...P(q[i],q[i+1]));ln(g,c,w*r,z)},T=(c,...q)=>{const z=[];for(let i=0;i<q.length;i+=2)z.push(P(q[i],q[i+1]));poly(g,c,z)},ring_=(a,b,rr_,c,w)=>{g.strokeStyle=c;g.lineWidth=w*r;g.beginPath();g.arc(...P(a,b),rr_*r,0,7);g.stroke()},dome=(a,b,k,c)=>{g.fillStyle=c;g.beginPath();g.arc(...P(a,b),k*r,Math.PI,0);g.fill()};
 const wing=(c)=>{for(const s of [-1,1]){E(s*1.05,-.12,.48,.24,'#4a2f22',-s*.55);E(s*1.05,-.12,.42,.18,c,-s*.55);E(s*1.12,.14,.34,.18,'#4a2f22',-s*.15);E(s*1.12,.14,.28,.12,c,-s*.15)}};
 if(back){
  if(p=='cape'){T('#4a2f22',-.82,-.2,-1.36,1.12,0,.86,1.36,1.12,.82,-.2);T('#e0423a',-.8,-.12,-1.24,1.02,0,.78,1.24,1.02,.8,-.12)}
  if(p=='wings')wing('#f4fdff');if(p=='sunsetwing')wing('#ffd0a0');
  if(p=='shell'){for(let i=-3;i<=3;i++){E(i*.33,.5-Math.cos(i*.45)*.3,.3,.62,'#4a2f22',i*.28);E(i*.33,.5-Math.cos(i*.45)*.3,.25,.56,i%2?'#ffc8d8':'#fff0f4',i*.28)}}
  if(p=='snail'){E(.78,-.1,.64,.64,'#4a2f22');E(.78,-.1,.57,.57,'#c89a64');ring_(.82,-.12,.34,'#8a6238',.1);ring_(.86,-.12,.13,'#8a6238',.09)}
  if(p=='starfish'){for(let i=0;i<5;i++){const a=i*1.257-1.57;E(Math.cos(a)*1.02,Math.sin(a)*1.02,.46,.22,'#c84030',a);E(Math.cos(a)*1.02,Math.sin(a)*1.02,.4,.17,'#ff8a60',a)}}
  if(p=='surf'){E(.82,.05,.24,1.32,'#4a2f22',.5);E(.82,.05,.19,1.25,'#6ad0f0',.5);L('#fff',.08,1.3,-.9,.34,.95)}
  if(p=='crownice'){for(const [a,h] of [[-.7,.5],[-.25,.75],[.25,.62],[.7,.45]])T('#c8f0ff',a-.2,-.5,a,-.55-h,a+.2,-.5)}
  return}
 if(p=='sunglasses'){for(const s of [-1,1]){rr(g,x+(s*.35-.27)*r,y+(fy-.2)*r,.54*r,.36*r,.15*r,'#221a2c');L('rgba(255,255,255,.65)',.06,s*.35-.14,fy-.1,s*.35+.02,fy-.13)}L('#221a2c',.09,-.1,fy-.08,.1,fy-.08)}
 if(p=='glasses'){for(const s of [-1,1])ring_(s*.34,fy,.25,'#6a4430',.075);L('#6a4430',.07,-.09,fy,.09,fy)}
 if(p=='monocle'){ring_(.33,fy,.27,'#e8b020',.085);L('#e8b020',.045,.52,fy+.18,.78,fy+.65)}
 if(p=='goggles'){L('#6a4430',.13,-1,fy-.34,0,fy-.46,1,fy-.34);for(const s of [-1,1]){E(s*.34,fy-.5,.27,.22,'#6a4430');E(s*.34,fy-.5,.2,.15,'#a8e8ff')}}
 if(p=='snorkel'){ring_(0,fy,.6,'#2a8ac8',.1);L('#ffb020',.14,.72,fy+.4,.98,fy+.1,1,fy-.9)}
 if(p=='mustache'||p=='moustache2'){for(const s of [-1,1])E(s*.17,fy+.22,.2,.085,p=='mustache'?'#5a3a24':'#2a2030',s*.38)}
 if(p=='whiskers'||p=='whisk')for(const s of [-1,1])for(const k of [0,.17])L('#fff4e0',.055,s*.5,fy+.22+k*.5,s*1.18,fy+.1+k*1.3);
 if(p=='beard'||p=='granny'){const by=fy+.5;for(const [a,b,k] of [[-.34,0,.23],[.34,0,.23],[-.17,.19,.25],[.17,.19,.25],[0,.34,.22]])if(p=='beard')E(a,by+b,k,k*.85,'#f6f2ea')}
 if(p=='granny'){expr(g,'happy',x,y+fy*r,r,false);for(const s of [-1,1])ring_(s*.33,fy,.26,'#8a6a9a',.065);for(const [a,b,k] of [[-.62,-.66,.28],[0,-.86,.4],[.62,-.66,.28],[0,-1.22,.24]])E(a,b,k,k*.82,'#e8e4f0')}
 if(p=='strawhat'||p=='sunhat'){const c=p=='strawhat'?'#f0cc6a':'#fff0d0';E(0,-.7,1.22,.28,'#4a2f22');E(0,-.72,1.15,.23,c);dome(0,-.72,.66,'#4a2f22');dome(0,-.74,.59,c);rr(g,x-.58*r,y-.88*r,1.16*r,.15*r,0,p=='strawhat'?'#c8603a':'#ff8aa8')}
 if(p=='cap'){dome(0,-.62,.72,'#4a2f22');dome(0,-.65,.65,'#2f7ad0');E(.7,-.65,.5,.13,'#2f7ad0');E(0,-1.3,.1,.08,'#fff')}
 if(p=='sailor'){rr(g,x-.64*r,y-1.12*r,1.28*r,.46*r,.2*r,'#4a2f22');rr(g,x-.57*r,y-1.07*r,1.14*r,.36*r,.16*r,'#fff');rr(g,x-.64*r,y-.78*r,1.28*r,.17*r,.05*r,'#2a4a90')}
 if(p=='ranger'){E(0,-.7,.98,.2,'#4a6a3a');T('#6a8a4a',-.55,-.72,-.3,-1.34,.3,-1.34,.55,-.72);rr(g,x-.5*r,y-.9*r,r,.13*r,0,'#c8a050')}
 if(p=='nightcap'){T('#4a2f22',-.8,-.5,.2,-1.55,1.18,-.72,.72,-.5);T('#7a8ae8',-.7,-.57,.2,-1.43,1.05,-.74,.66,-.58);E(1.17,-.68,.2,.2,'#fff')}
 if(p=='wizard'){T('#4a2f22',-.82,-.56,.12,-1.82,.84,-.56);T('#6a48b8',-.68,-.64,.11,-1.66,.7,-.64);E(0,-.6,.96,.17,'#6a48b8');spark(x+.08*r,y-1.05*r,.2*r,'#ffe23a')}
 if(p=='mushcap'){dome(0,-.45,1.12,'#4a2f22');dome(0,-.49,1.04,'#e8483a');for(const [a,b] of [[-.55,-.82],[.1,-1.18],[.6,-.76]])E(a,b,.18,.14,'#fff4e0')}
 if(p=='bandana'||p=='headband'){const c=p=='bandana'?'#e0423a':'#fff';L(c,.24,-.94,-.42,0,-.66,.94,-.42);T(c,.88,-.44,1.36,-.7,1.24,-.28);if(p=='headband')E(0,-.62,.12,.12,'#e0423a')}
 if(p=='earmuff'){g.strokeStyle='#e86a8a';g.lineWidth=r*.13;g.beginPath();g.arc(...P(0,-.02),r*1,3.5,5.93);g.stroke();for(const s of [-1,1]){E(s*.98,-.05,.25,.34,'#4a2f22');E(s*.98,-.05,.19,.28,'#ff9ab4')}}
 if(p=='scarf'||p=='scarf2'||p=='scarf3'){const c={scarf:'#e0423a',scarf2:'#3a8ae0',scarf3:'#8a68c8'}[p];L('#4a2f22',.34,-.86,.6,0,.9,.86,.6);L(c,.25,-.84,.6,0,.89,.84,.6);T(c,.38,.76,.74,1.38,.34,1.34,.16,.84)}
 if(p=='tie'){T('#2a4a90',0,fy+.52,.18,fy+.7,.07,fy+1.14,-.07,fy+1.14,-.18,fy+.7);T('#fff',-.32,fy+.5,0,fy+.54,-.12,fy+.7);T('#fff',.32,fy+.5,0,fy+.54,.12,fy+.7)}
 if(p=='bow'||p=='ribbon'){const c=p=='bow'?'#ff5a8a':'#6ac8f0',a=-.62,b=-.66;for(const s of [-1,1]){T('#4a2f22',a,b,a+s*.5,b-.34,a+s*.5,b+.34);T(c,a+s*.06,b,a+s*.43,b-.23,a+s*.43,b+.23)}E(a,b,.14,.14,c)}
 if(p=='flower2'){for(let i=0;i<5;i++)E(-.66+Math.cos(i*1.257)*.2,-.6+Math.sin(i*1.257)*.2,.18,.18,'#ffb4d0');E(-.66,-.6,.13,.13,'#ffe23a')}
 if(p=='gold'){spark(x+.8*r,y-.55*r,.3*r,'#fff6a0');spark(x-.9*r,y+.45*r,.2*r,'#fff6a0')}
 if(p=='star2'){spark(x-.95*r,y-.5*r,.3*r,'#fff6a0');spark(x+1*r,y+.2*r,.22*r,'#c8f0ff')}
 if(p=='halo'){g.strokeStyle='#ffd830';g.lineWidth=r*.14;g.beginPath();g.ellipse(...P(0,-1.42),r*.52,r*.15,0,0,7);g.stroke()}
 if(p=='bandage'){for(const a of [.7,-.7]){g.save();g.translate(...P(.5,-.42));g.rotate(a);rr(g,-.3*r,-.1*r,.6*r,.2*r,.08*r,'#ffe0b8');g.restore()}}
 if(p=='club'){g.save();g.translate(...P(1.02,.22));g.rotate(.5);rr(g,-.2*r,-.85*r,.4*r,.85*r,.18*r,'#4a2f22');rr(g,-.14*r,-.8*r,.28*r,.74*r,.12*r,'#a86a3a');rr(g,-.07*r,-.08*r,.14*r,.48*r,.04*r,'#8a5230');for(const b of [-.65,-.42,-.2])el(g,0,b*r,.07*r,.07*r,'#e8e0d0');g.restore()}
 if(p=='coin'){E(.88,.5,.38,.38,'#4a2f22');E(.88,.5,.31,.31,'#ffd030');rr(g,x+.78*r,y+.4*r,.2*r,.2*r,.03*r,'#b87810')}
 if(p=='cane'){g.strokeStyle='#8a5a34';g.lineWidth=r*.15;g.beginPath();g.moveTo(...P(1.12,1.05));g.lineTo(...P(1.12,-.05));g.arc(...P(.96,-.05),r*.16,0,3.4,true);g.stroke()}
 if(p=='paddle'){L('#8a5a34',.13,.65,.9,1.22,-.55);E(1.28,-.7,.17,.34,'#c8904c',.38)}
 if(p=='raft'){for(const b of [.92,1.16]){rr(g,x-1.2*r,y+(b-.13)*r,2.4*r,.28*r,.13*r,'#4a2f22');rr(g,x-1.13*r,y+(b-.08)*r,2.26*r,.18*r,.09*r,'#c8904c')}for(const a of [-.7,.7])L('#6a4430',.09,a,.8,a,1.28)}
 if(p=='flag2'){L('#6a4430',.1,.92,.9,.92,-.75);T('#e0423a',.96,-.75,1.55,-.55,.96,-.32)}
 if(p=='lantern'){L('#6a4430',.07,.76,-.1,1.15,.12);rr(g,x+.9*r,y+.12*r,.5*r,.6*r,.14*r,'#4a2f22');rr(g,x+.98*r,y+.2*r,.34*r,.44*r,.1*r,'#ffe86a')}
 if(p=='bee'){E(.95,-.62,.3,.22,'#4a2f22');E(.95,-.62,.24,.16,'#ffd830');L('#4a2f22',.09,.95,-.76,.95,-.48);E(.86,-.88,.17,.11,'#fff',-.5);E(1.1,-.88,.17,.11,'#fff',.5)}
 if(p=='firefly')for(const [a,b] of [[-1.05,-.45],[1.1,-.1],[.75,.9]]){E(a,b,.2,.2,'rgba(250,255,120,.4)');E(a,b,.09,.09,'#fbff8a')}
 if(p=='droplets')for(const [a,b] of [[-1.1,.1],[1.12,-.25],[.95,.72]]){E(a,b,.12,.18,'#4a8ac8');E(a,b,.08,.13,'#a8e8ff')}
 if(p=='smokepuff')for(const [a,b,k] of [[.5,-1.08,.2],[.76,-1.32,.26],[.45,-1.5,.16]])E(a,b,k,k,'rgba(240,236,246,.95)');
 if(p=='crater'){E(0,-.74,.5,.17,'#4a2f22');E(0,-.74,.41,.11,'#ff7a20');for(const [a,b] of [[-.3,-1.1],[.05,-1.35],[.38,-1.05]])E(a,b,.12,.14,'#ffb020')}
 if(p=='snaketongue'){L('#e0305a',.09,0,fy+.42,0,fy+.7,-.16,fy+.9);L('#e0305a',.09,0,fy+.7,.16,fy+.9)}
 if(p=='scales')for(const a of [-.45,0,.45])T('#4a8a4a',a-.2,-.74,a,-1.18,a+.2,-.74);
 if(p=='dolphin'){T('#3a80d0',-.15,-.72,.32,-1.46,.46,-.68);E(0,fy+.36,.4,.2,'#d8f0ff');L('#2a5a98',.065,-.3,fy+.37,0,fy+.44,.3,fy+.37);for(const s of [-1,1])E(s*1.02,.42,.38,.15,'#3a80d0',s*.55)}
 if(p=='antlers')for(const s of [-1,1]){L('#4a2f22',.24,s*.35,-.68,s*.6,-1.18,s*.98,-1.4);L('#c8985c',.14,s*.35,-.68,s*.6,-1.18,s*.98,-1.4);L('#c8985c',.12,s*.58,-1.14,s*.38,-1.5)}
 if(p=='cow'){for(const s of [-1,1]){E(s*1,-.38,.4,.2,'#4a2f22',s*.45);E(s*1,-.38,.33,.14,'#ffe8d8',s*.45)}expr(g,'dot',x,y+(fy-.1)*r,r,false);E(0,fy+.4,.45,.28,'#4a2f22');E(0,fy+.4,.39,.22,'#ffc4b4');for(const s of [-1,1])E(s*.15,fy+.38,.06,.08,'#7a3a3a')}
 if(p=='claw'){g.strokeStyle='#e8b020';g.lineWidth=r*.17;g.beginPath();g.arc(...P(0,.18),r*1.06,.25,2.89);g.stroke();for(const s of [-1,1])T('#ffd850',s*1.02,.45,s*1.22,.02,s*.82,.25)}
 if(p=='king'){T('#ffd21c',-.55,-.72,-.62,-1.34,-.28,-1.06,0,-1.5,.28,-1.06,.62,-1.34,.55,-.72);E(0,-.94,.1,.1,'#ff4a5a')}
 if(p=='coral')for(const s of [-1,1]){L('#ff6a8a',.14,s*.4,-.7,s*.72,-1.12,s*.62,-1.45);L('#ff6a8a',.11,s*.66,-1.04,s*1.05,-1.2)}
 if(p=='weed')for(const [a,k] of [[-.72,1],[-.35,-1],[.35,1],[.72,-1]]){g.strokeStyle='#2f6a30';g.lineWidth=r*.2;g.beginPath();g.moveTo(...P(a*.6,-.72));g.bezierCurveTo(...P(a+k*.25,-.8),...P(a*1.5-k*.2,-.25),...P(a*1.35,.35));g.stroke()}
 if(p=='curl'){g.strokeStyle='#4a9a38';g.lineWidth=r*.17;g.beginPath();for(let i=0;i<22;i++){const a=i*.37,k=.34-i*.012;g.lineTo(...P(.28+Math.cos(a+2.4)*k,-1.08+Math.sin(a+2.4)*k))}g.stroke()}
 if(p=='leafmask'){E(-.52,-.52,.5,.24,'#4a2f22',.6);E(-.52,-.52,.44,.18,'#5ac050',.6);E(.52,-.52,.5,.24,'#4a2f22',-.6);E(.52,-.52,.44,.18,'#5ac050',-.6)}
 if(p=='bolt')T('#ffe23a',.82,-1.12,1.34,-1.12,1.05,-.68,1.34,-.68,.7,.04,.9,-.48,.66,-.48)}
const baseFruit=drawFruit;
drawFruit=function(g,v,x,y,r){const i=V.indexOf(v),F=FL[i],K=LOOK[i];if(!F||!K)return baseFruit(g,v,x,y,r);
 const [e,p,p2]=K,k=F[0],c=F[3],fy=(faceY[k]??.14)+(k=='r'||k=='o'||k=='c'?.04:0),n=parseInt(c.slice(1),16),dark=((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)<105||F[1]=='galaxy'||i==33||i==54||i==47||i==89||i==93;
 const yy=F[2]=='tentacle'?y-r*.4:y;g.save();g.lineCap=g.lineJoin='round';
 prop(g,p,x,yy,r,fy,true);prop(g,p2,x,yy,r,fy,true);g.restore();
 baseFruit(g,v,x,y,r);g.save();g.lineCap=g.lineJoin='round';
 if(e!='-'){if(!dark){el(g,x,yy+(fy+.14)*r,r*.66,r*.42,lite(c,.34)+'8c')}expr(g,e,x,yy+fy*r,r,dark)}
 if(p!='-')prop(g,p,x,yy,r,fy,false);if(p2!='-')prop(g,p2,x,yy,r,fy,false);g.restore()};
CACHE.clear();BG.key='';$('sfruit').src=fruitSprite(4,16).toDataURL();
/* ===== v17 boss gimmicks: no extra HP, no healing — harder to read and dodge ===== */
const GIM=[['mob'],['counter'],['homing'],['wind'],['safe'],['orb'],['mob','counter'],['dark'],['safe','homing'],['orb','wind'],['dark','counter'],['mob','safe'],['homing','orb'],['wind','dark'],['counter','safe','mob'],['orb','dark','safe','homing']];
const GNAME={mob:'새끼 부하',counter:'반격 태세',homing:'추적 불덩이',wind:'돌풍',safe:'대폭발',orb:'수호석 보호막',dark:'암전'};
const GTIP={mob:'부하를 터치해 처치하세요',counter:'붉게 빛날 땐 공격 금지!',homing:'따라오는 불덩이를 피하세요',wind:'바람에 밀려나요',safe:'초록 원 안으로',orb:'수호석을 부숴야 보스가 다쳐요',dark:'어둠 속 예고를 잘 보세요'};
function gset(){boss.g={list:GIM[Math.min(area,GIM.length-1)],t:5.5,i:0,ph:1,mobs:[],fire:[],wind:null,dark:0,cw:0,ct:0,orbHit:0,orbDone:0,follow:6}}
function hurtMe(base){if(inv>0||php<=0)return;const d=Math.round((base-1)*(1+Math.min(area,15)*.03));php-=d;inv=.85;hurtT=.35;quake=.3;pop(`${d}`,me.x,me.y-30,'#ff6050');sfx.hurt()}
const far=(min,max_)=>{for(let n=0;n<40;n++){const x=30+Math.random()*(W-60),y=70+Math.random()*(H-110),d=Math.hypot(x-me.x,y-me.y);if(d>min&&d<max_&&Math.hypot(x-boss.x,y-boss.y)>40)return[x,y]}return[clampX(W-me.x),clampY(me.y+(me.y<H/2?90:-90))]};
const orbs=()=>objs.filter(o=>o.type=='orb'),shielded=()=>boss&&orbs().length>0;
function say(k){atk=`${GNAME[k]} · ${GTIP[k]}`;atkT=2.2;sfx.warn()}
function gim(k){const G=boss.g,p=G.ph;
 if(k=='mob'){for(let i=0;i<p;i++){const [x,y]=far(90,200);objs.push({type:'mob',x,y,n:2,life:9,daze:.9})}}
 else if(k=='counter'){G.cw=1;G.ct=1.5+p*.25}
 else if(k=='homing'){for(let i=0;i<(p>2?2:1);i++)G.fire.push({x:boss.x+(i?30:-30),y:boss.y,t:4})}
 else if(k=='wind'){G.wind={d:me.x>W/2?1:-1,t:4}}
 else if(k=='safe'){queue=[];const [x,y]=far(65,105);haz.push({k:'safe',x,y,r:Math.max(25,34-p*3),t:0,warn:2.1-p*.12,dur:.3,dmg:30})}
 else if(k=='dark'){G.dark=4.2+p*.6}
 else if(k=='orb'){for(let i=0;i<Math.max(2,p);i++){const [x,y]=far(45,110);objs.push({type:'orb',x,y,n:2})}}
 say(k)}
function extra(){const p=boss.g.ph,pick=(Math.floor(boss.pi/2)+area)%3;
 if(pick==0)for(let i=0;i<p+1;i++)later(warnT()*.6+i*.42,()=>addC(me.x,me.y,21));
 else if(pick==1)for(let i=0;i<7+p;i++)later(warnT()*.5+i*.1,()=>addC(boss.x+Math.cos(i*.8)*(22+i*9),boss.y+Math.sin(i*.8)*(22+i*8),18));
 else{const x=me.x,y=me.y;later(warnT()*.7,()=>{addL(x,30,x,H-18,13);addL(10,y,W-10,y,13)});if(p>2)later(warnT()*.7+.7,()=>addR(x,y,26,80))}}
const _ai=bossAI;bossAI=function(dt){if(!boss.g)gset();const G=boss.g,ratio=boss.hp/boss.max,ph=ratio<.34?3:ratio<.67?2:1;
 if(ph>G.ph){G.ph=ph;G.t=Math.min(G.t,1.2);quake=.5;flash=.2;sfx.boom();banner(ph==2?'보스가 화났어요':'최후의 발악!',ph==2?'공격이 이어져요':'모든 기믹이 몰아쳐요','boss mini')}
 const hasSafe=haz.some(h=>h.k=='safe');if(hasSafe)boss.cd=Math.max(boss.cd,.9);
 G.t-=dt;if(G.t<=0&&!hasSafe&&!boss.charge){const L=G.ph==1&&area<12?G.list.slice(0,1):G.list;const k=L[G.i%L.length];if(k=='safe'&&queue.length)G.t=.3;else if(k=='orb'&&shielded())G.i++,G.t=1;else{G.i++;gim(k);G.t=[0,13,11,9.5][G.ph]+(k=='orb'?5:0)}}
 const pi0=boss.pi;if(G.cw>0||G.ct>0&&G.ph<3)boss.cd=Math.max(boss.cd,.25);
 _ai(dt);if(!boss)return;
 if(boss.pi!=pi0){if(G.ph==3&&boss.pi%2==0||G.ph==2&&boss.pi%4==0)extra();boss.cd*=G.ph==3?.95:1.08;if(G.ph==3)for(const h of haz)if(!h.pool&&h.t==0)h.warn*=.9}
 if(G.cw>0)G.cw-=dt;else if(G.ct>0)G.ct-=dt;
 if(G.cw>0&&me.target==boss){me.target=null;me.tx=me.x;me.ty=me.y}
 if(G.wind){G.wind.t-=dt;me.x=clampX(me.x+G.wind.d*52*dt);if(!me.target&&Math.abs(me.tx-me.x)<3)me.tx=me.x;if(G.wind.t<=0)G.wind=null}
 G.dark=Math.max(0,G.dark-dt);
 for(const f of G.fire){f.t-=dt;const dx=me.x-f.x,dy=me.y-f.y,d=Math.hypot(dx,dy)||1,v=(46+G.ph*7)*dt;f.x+=dx/d*v;f.y+=dy/d*v;if(d<11){hurtMe(18);f.t=0}}G.fire=G.fire.filter(f=>f.t>0);
 for(const o of objs)if(o.type=='mob'){o.life-=dt;if(o.daze>0){o.daze-=dt;continue}const dx=me.x-o.x,dy=me.y-o.y,d=Math.hypot(dx,dy)||1,v=(36+G.ph*7)*dt;o.x+=dx/d*v;o.y+=dy/d*v;o.f=dx>0?1:-1;if(d<10){hurtMe(13);o.life=0}}
 objs=objs.filter(o=>!(o.type=='mob'&&o.life<=0));if(me.target&&!objs.includes(me.target))me.target=null;
 /* auto-resume only toward something that is legal to hit */
 if(me.target==boss&&shielded()){me.target=null;me.tx=me.x;me.ty=me.y}
 if(shielded())idle=0;
 if(G.cw>0||G.ct>0)idle=0;};
const _hit2=hit;hit=function(o,d,quiet){
 if(o.type=='orb'||o.type=='mob'){o.n-=1;if(o.type=='mob'){o.daze=.8;const dx=o.x-me.x,dy=o.y-me.y,d=Math.hypot(dx,dy)||1;o.x=clampX(o.x+dx/d*10);o.y=clampY(o.y+dy/d*10)}sfx.chop();sparks(o.x,o.y-8,7,o.type=='orb'?'#a8f0ff':'#ffd0a0',80);o.shake=.15;if(o.n<=0){const i=objs.indexOf(o);if(i>=0)objs.splice(i,1);if(me.target==o)me.target=null;ring(o.x,o.y,24,'#fff');sfx.boom();if(o.type=='orb'&&!shielded())pop('보호막 해제!',me.x,me.y-44,'#a8f0ff')}return}
 if(o.type=='boss'&&boss&&boss.g){if(shielded()){if(!quiet){pop('막힘',o.x,o.y-30,'#a8f0ff');sfx.deny();me.target=null}return}
  if(!quiet&&boss.g.ct>0&&boss.g.cw<=0){hurtMe(22);pop('반격!',o.x,o.y-34,'#ff8a70');me.target=null;me.tx=me.x;me.ty=me.y;ring(me.x,me.y,34,'#ff4a3a');return}}
 _hit2(o,d,quiet)};
const _ult=$('ult').onclick;$('ult').onclick=()=>{const ok=ult<=0&&area>=0;_ult();if(ok&&boss)for(const o of [...objs])if(o.type=='orb'||o.type=='mob')if(Math.hypot(o.x-me.x,o.y-me.y)<95){o.n=1;hit(o,1)}};
const _inside=inside;inside=function(h,x,y){return h.k=='safe'?Math.hypot(x-h.x,(y-h.y)*1.15)>h.r-2:_inside(h,x,y)};
const _dh=drawHaz;drawHaz=function(){const all=haz,s=all.filter(h=>h.k=='safe');haz=all.filter(h=>h.k!='safe');
 for(const h of s){const on=h.t>=h.warn,k=Math.min(1,h.t/h.warn);X.fillStyle=`rgba(235,50,30,${on?.72:.18+k*.25})`;X.beginPath();X.rect(-200,-200,W+400,H+400);X.moveTo(h.x+h.r,h.y);X.ellipse(h.x,h.y,h.r,h.r*.87,0,0,Math.PI*2,true);X.fill('evenodd');X.fillStyle='rgba(120,255,140,.3)';X.beginPath();X.ellipse(h.x,h.y,h.r,h.r*.87,0,0,7);X.fill();X.strokeStyle='#e8ffe0';X.lineWidth=2.4;X.setLineDash([6,4]);X.lineDashOffset=-performance.now()/40;X.stroke();X.setLineDash([]);if(!on)text(`${Math.max(.1,h.warn-h.t).toFixed(1)}초`,h.x,h.y+3,'#fff')}
 _dh();haz=all};
const _dw=draw;draw=function(o){const t=performance.now(),sx=o.shake?Math.sin(t/20)*2:0;
 if(o.type=='orb'){const x=o.x+sx,y=o.y+Math.sin(t/260+o.x)*2;el(X,o.x,o.y+5,11,4,'rgba(20,20,40,.28)');X.strokeStyle='rgba(150,235,255,.55)';X.lineWidth=1.6;X.setLineDash([3,4]);X.lineDashOffset=t/45;X.beginPath();X.moveTo(x,y-9);if(boss)X.lineTo(boss.x,boss.y-8);X.stroke();X.setLineDash([]);
  poly(X,INK,[[x,y-24],[x+11,y-9],[x,y+6],[x-11,y-9]]);poly(X,'#6ad8f0',[[x,y-21.5],[x+8.8,y-9],[x,y+3.6],[x-8.8,y-9]]);poly(X,'#c8f8ff',[[x,y-21.5],[x-8.8,y-9],[x,y-9]]);for(let i=0;i<o.n;i++)el(X,x+(i-(o.n-1)/2)*6,y+11,2.2,2.2,'#fff6e2');return}
 if(o.type=='mob'){const x=o.x+sx,y=o.y-Math.abs(Math.sin(t/110+o.y))*4;el(X,o.x,o.y+4,9,3.4,'rgba(20,20,40,.28)');el(X,x,y-6,10,9.4,INK);orb(X,x,y-6,8.6,8,'#7a5a9a',.8);expr(X,'angry',x,y-6,8.4,true);for(const s of [-1,1]){el(X,x+s*10,y-8+Math.sin(t/60)*3,4.6,2.4,INK,-s*.4);el(X,x+s*10,y-8+Math.sin(t/60)*3,3.4,1.4,'#b89ad8',-s*.4)}if(o.life<2&&t%240<120)el(X,x,y-6,8,7.6,'rgba(255,80,50,.6)');return}
 if(o.type=='boss'&&boss&&boss.g){const G=boss.g;if(G.ct>0){const warn=G.cw>0;for(let i=0;i<14;i++){const a=i*.449+t/(warn?400:140),r=warn?30:36+Math.sin(t/70+i)*3;poly(X,warn?'rgba(255,190,60,.75)':'rgba(240,40,30,.85)',[[o.x+Math.cos(a-.12)*24,o.y-8+Math.sin(a-.12)*22],[o.x+Math.cos(a)*r*1.12,o.y-8+Math.sin(a)*r],[o.x+Math.cos(a+.12)*24,o.y-8+Math.sin(a+.12)*22]])}}}
 _dw(o);
 if(o.type=='boss'&&boss&&boss.g){if(shielded()){X.fillStyle='rgba(130,225,255,.25)';X.strokeStyle=`rgba(200,248,255,${.65+Math.sin(t/160)*.25})`;X.lineWidth=2.2;X.beginPath();X.ellipse(o.x,o.y-10,42,40,0,0,7);X.fill();X.stroke()}
  if(boss.g.ct>0&&boss.g.cw<=0)text('공격 금지!',o.x,o.y-58,'#ff8a70')}};
function bossFx(){if(!boss||!boss.g)return;const G=boss.g,t=performance.now();X.save();X.setTransform(SC,0,0,SC,0,0);
 for(const f of G.fire){const x=f.x-cam.x,y=f.y-cam.y-8;const gr=X.createRadialGradient(x,y,1,x,y,15);gr.addColorStop(0,'#fff8c0');gr.addColorStop(.4,'#5ae0ff');gr.addColorStop(1,'rgba(40,120,255,0)');el(X,x,y,15,15,gr);for(let i=0;i<3;i++)el(X,x+Math.sin(t/70+i*2)*4,y-7-i*4,3-i*.7,4-i,'rgba(120,220,255,.6)');expr(X,'angry',x,y+1,6,false)}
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
  g.textAlign='center';g.lineJoin='round';const word=(s_,y,sz,c)=>{g.font=`900 ${sz}px 'Pretendard Variable',Pretendard,system-ui,sans-serif`;g.lineWidth=sz*.26;g.strokeStyle='#241208';g.strokeText(s_,0,y);g.fillStyle=c;g.fillText(s_,0,y)};
  word(TR.card,24,19,boss_?'#ff8a70':'#fff6e2');if(TR.sub)word(TR.sub,42,10,'#ffc46a');g.restore()}
 requestAnimationFrame(trStep)}
const AREA_V=()=>area>=0&&M[area]&&M[area].pool?M[area].pool[0][0]:0;
const _upd=update;update=function(dt){if(!window.NOTRANS&&trCover())return;_upd(dt)};
const _r4=render2;render2=function(){_r4();bossFx()};
new ResizeObserver(()=>{const f=$('field'),w=f.clientWidth,h=f.clientHeight;if(!w||!h)return;const s=w/240;VW=240;VH=Math.round(h/s);cv.width=VW*SC;cv.height=VH*SC}).observe($('field'));
const away=S.seen?Math.min(8*3600,(Date.now()-S.seen)/1000):0;
const off=Math.round(away>60?away*(income(S.it.safe)+(S.pet.sam?S.pet.sam*S.pet.sam*1.5:0)):0);S.money+=off;
const hello=[daily(),off?`자리를 비운 동안 +${fmt(off)}원`:''].filter(Boolean).join(' · ');
sndIcon();go(-1,0);tabs(true);render();guide();save();if(hello&&S.tut>0)toast(hello);requestAnimationFrame(loop);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){const m=daily();if(m){toast(m);render()}}});
</script>
</body>
</html>
