# boss balance bot: 12 fights per region against the 12 main bosses (takes several minutes)
import pathlib
import sys
from playwright.sync_api import sync_playwright
JS="""([N])=>{const SRC={};const _h=sfx.hurt;const P=[23,29,33,36,39,42,45,48,50,53,56,59],SM=[0,0,1,2,3,4,5,6,7,8,9,10],out=[];window.NOTRANS=1;
for(let a=0;a<12;a++){let win=0,dead=0,time=0,hp=0;
 for(let n=0;n<N;n++){S=fresh();S.mute=true;S.tut=3;S.open=a+1;S.st={pow:P[a],spd:P[a],skl:P[a]};S.cut=a+1;S.pet.sam=SM[a];for(let i=0;i<a;i++)S.badge[i]=1;opened=false;
  go(a,FLOORS);ult=0;let think=0,t=0,last=100;
  while(t<100&&boss){t+=.05;think-=.05;if(think<=0){think=.1+Math.random()*.15;
    const bad=(x,y,m=5)=>haz.some(h=>[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([i,j])=>inside(h,x+i,y+j)))||((boss.g&&boss.g.fire)||[]).some(f=>Math.hypot(f.x-x,f.y-y)<28);
    const walk=(x,y)=>{me.target=null;me.tx=x;me.ty=y};
    if(bad(me.x,me.y)){let best=null,bd=1e9;for(let x=16;x<W-12;x+=8)for(let y=40;y<H-14;y+=8)if(!bad(x,y)){const d=Math.hypot(x-me.x,y-me.y)+Math.hypot(x-boss.x,y-boss.y-30)*.15;if(d<bd){bd=d;best=[x,y]}}if(best)walk(...best)}
    else{const o=objs.filter(o=>o.type=='orb'||o.type=='mob').sort((p,q)=>Math.hypot(p.x-me.x,p.y-me.y)-Math.hypot(q.x-me.x,q.y-me.y))[0];const G=boss.g;
     if(o)me.target=o;else if(G&&(G.cw>0&&G.cw<.65||G.ct>0&&G.cw<=0))walk(me.x,me.y);else{const ax=boss.x,ay=boss.y+30;if(![.25,.5,.75,1].some(k=>bad(me.x+(ax-me.x)*k,me.y+(ay-me.y)*k,2)))me.target=boss;else walk(me.x,me.y)}
     if(ult<=0)$('ult').onclick()}}
   const b0=boss,p0=php,left=boss.t,k=haz.filter(h=>h.t+.05>=h.warn&&inside(h,me.x,me.y)).map(h=>h.k+(h.pool?'p':''))[0];update(.05);if(php<p0){const s=k||(objs.some(o=>o.type=='mob'&&Math.hypot(o.x-me.x,o.y-me.y)<14)?'mob':'etc');SRC[s]=(SRC[s]||0)+1}last=php;if(!boss){if(S.badge[a]>0){win++;time+=t;hp+=p0}else if(left>.2)dead++}}
 }
 out.push([a,'win',win,'dead',dead,'t',win?Math.round(time/win):0,'hp',win?Math.round(hp/win):0])}
out.push(SRC);return out}"""
with sync_playwright() as p:
    g=p.chromium.launch().new_page(viewport={'width':390,'height':760});errs=[]
    g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto((pathlib.Path(__file__).resolve().parent.parent/'index.html').as_uri());g.wait_for_timeout(500)
    if g.locator('#splash').count():g.evaluate("document.getElementById('splash').classList.add('off')")
    g.wait_for_timeout(400)
    for r in g.evaluate(JS,[12]):print(r)
    print(errs[:2])
