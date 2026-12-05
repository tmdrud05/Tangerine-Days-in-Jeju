# plays the real game loop (update) with a simple bot, in game time
from playwright.sync_api import sync_playwright
BOT="""(budget)=>{const dt=.05;const B=window.B||(window.B={t:0,log:[],think:0,start:0,deaths:0,tries:0,wait:0,cutAt:[]});
const t0=performance.now();
while(B.t<budget&&performance.now()-t0<20000){
 B.t+=dt;B.think-=dt;
 if(B.think<=0){B.think=.2;
  if(!boss){const c0=S.cut;hudBuy('cut');if(S.cut>c0)B.cutAt.push([S.cut,S.open,Math.round(B.t/60)]);
   const n=CUT[S.cut+1],save_=n&&S.open>=S.cut+1&&S.money>n.c*.45;
   for(let i=0;i<4&&!save_;i++){const k=['pow','spd','skl'].sort((a,b)=>stCost(a)*(a=='skl'?1.2:1)-stCost(b)*(b=='skl'?1.2:1))[0];if(!hudBuy(k))break}
   const c=PET[0],price=itCost2(c,S.pet.sam);if(!save_&&S.pet.sam<c.max&&S.money>price*2){S.money-=price;S.pet.sam++}}
  const a=Math.min(S.open,12)-1;
  if(S.badge[11])break;
  if(area<0){const ready=S.lift[a]>=FLOORS&&bossTime(a)<=48&&B.wait<=0;if(ready){B.tries++;go(a,FLOORS)}else go(a,S.lift[a]>=FLOORS?FLOORS-1:S.lift[a])}
  else if(boss){
   B.think=.05;const bad=(x,y,m=5)=>haz.some(h=>[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([i,j])=>inside(h,x+i,y+j)));
   if(bad(me.x,me.y)){let best=null,bd=1e9;for(let x=16;x<W-12;x+=8)for(let y=40;y<H-14;y+=8)if(!bad(x,y)){const d=Math.hypot(x-me.x,y-me.y)+Math.hypot(x-boss.x,y-boss.y-14)*.15;if(d<bd){bd=d;best=[x,y]}}if(best)walk(...best)}
   else{const ax=boss.x,ay=boss.y+14;if(![.25,.5,.75,1].some(k=>bad(me.x+(ax-me.x)*k,me.y+(ay-me.y)*k,2)))me.target=boss;else walk(me.x,me.y);if(ult<=0)$('ult').onclick()}}
  else{const nx=objs.find(o=>o.type=='next');const wantBoss=area<12&&floor==FLOORS-1&&(bossTime(area)>48||B.wait>0);
   if(nx&&!wantBoss){me.target=nx}else if(!me.target||me.target.dead||me.target.type=='next'){const o=objs.filter(o=>(o.type=='crop'&&!o.dead)||o.type=='chest').sort((p,q)=>Math.hypot(p.x-me.x,p.y-me.y)-Math.hypot(q.x-me.x,q.y-me.y))[0];if(o)me.target=o;else go(area,Math.max(0,floor-(wantBoss?0:1)))}
   if(ult<=0)$('ult').onclick()}
 }
 const wasBoss=!!boss,a0=area,o0=S.open,b0=S.badge[area]||0;
 update(dt);B.wait-=dt;
 if(wasBoss&&!boss){const won=S.badge[a0]>b0;if(won)B.log.push([a0,+(B.t/60).toFixed(1),+((B.t-B.start)/60).toFixed(1),S.st.pow,S.st.spd,S.cut,S.pet.sam,B.deaths]),B.start=B.t,B.deaths=0;else{B.deaths++;B.wait=60;B.why=(B.why||[]);B.why.push([a0,php>0?'time':'dead'])}}
}
return [B.t/60,S.badge.slice(0,12).filter(x=>x).length,S.open,area,floor,S.st.pow,S.cut,B.tries]}"""
import sys,pathlib
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':390,'height':760});errs=[]
    g.on('pageerror',lambda e:errs.append(e.stack or str(e)))
    g.goto((pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri());g.wait_for_timeout(500);g.evaluate("document.getElementById('splash').classList.add('off')");g.wait_for_timeout(500);g.evaluate('window.NOTRANS=1')
    g.evaluate("S.mute=true;S.tut=3;opened=true")
    import time;s=time.time()
    while time.time()-s<float(sys.argv[1]):
        r=g.evaluate(BOT,9000);print(r,flush=True)
        if r[1]>=12 or r[0]>=150 or errs:break
    for l in g.evaluate("B.log"):print(l)
    print(g.evaluate("B.why||[]"));print(errs[:2])
