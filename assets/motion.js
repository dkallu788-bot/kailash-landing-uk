/* Motion & interaction layer for the UK page. Runs after trip.js; never changes the planner's logic. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch=matchMedia('(hover:none)').matches;

/* reading progress + sticky header + parallax + mobile bar */
const bar=document.createElement('div');bar.className='progress';document.body.prepend(bar);
const header=$('header'),hero=$('.hero'),vista=$('.hero .vista');
let ticking=false;
function onScroll(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform='scaleX('+(max>0?y/max:0)+')';
  header.classList.toggle('scrolled',y>24);
  if(!calm&&vista&&y<hero.offsetHeight)vista.style.setProperty('--parallax',(y*.28).toFixed(1)+'px');
  ticking=false;
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

/* active section in the nav */
const links=$$('nav a[href^="#"]');
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-45% 0px -50% 0px'});
links.forEach(a=>{const t=document.getElementById(a.getAttribute('href').slice(1));if(t)spy.observe(t)});

/* hero: drifting light motes + scroll cue */
if(!calm&&hero){
  const m=document.createElement('div');m.className='motes';m.setAttribute('aria-hidden','true');
  for(let i=0;i<26;i++){
    const d=document.createElement('i');
    d.style.cssText=`left:${(Math.random()*100).toFixed(1)}%;--s:${(2+Math.random()*4).toFixed(1)}px;--t:${(12+Math.random()*14).toFixed(1)}s;--d:${(-Math.random()*20).toFixed(1)}s;--x:${(-60+Math.random()*120).toFixed(0)}px;--o:${(.35+Math.random()*.5).toFixed(2)}`;
    m.appendChild(d);
  }
  hero.appendChild(m);
  const cue=document.createElement('a');cue.className='scrollcue';cue.href='#enquire';cue.setAttribute('aria-label','Scroll to the enquiry form');hero.appendChild(cue);
}

/* scroll reveals (with stagger) */
function mark(sel,cls='',step=0){$$(sel).forEach((el,i)=>{el.classList.add('rv');if(cls)el.classList.add(...cls.split(' '));if(step)el.style.setProperty('--d',(i*step).toFixed(2)+'s')})}
function markGroups(parent,child,cls='',step=.09){$$(parent).forEach(p=>[...p.querySelectorAll(child)].forEach((el,i)=>{el.classList.add('rv');if(cls)el.classList.add(...cls.split(' '));el.style.setProperty('--d',(i*step).toFixed(2)+'s')}))}
mark('main .kicker,main h2');
mark('.quoteTitle h2+p');mark('.planner','zoom');
markGroups('.factGrid',':scope>div','',.1);
markGroups('.routesGrid','article','',.12);
mark('.routeSection .rate');
mark('.scene,.teamphoto','img');
mark('.stages');markGroups('.stages','li','left',.08);
markGroups('.lists','li','',.06);mark('.lists h3');
markGroups('.practical-cards','article','',.06);
mark('.team p:not(.kicker)');
markGroups('.accordion','details','',.05);
mark('.final .btn','zoom');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.06});
$$('.rv').forEach(el=>calm?el.classList.add('in'):io.observe(el));
// reveal anything already above the fold straight away
requestAnimationFrame(()=>$$('.rv').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.92)el.classList.add('in')}));

/* planner: live feedback as details are chosen */
const planner=$('#lead-form');
function plannerState(){
  $$('.control').forEach(c=>c.classList.toggle('filled',!!c.querySelector('input,select').value.trim()));
  planner.querySelector('.wa').classList.toggle('ready',planner.matches(':valid'));
  const route=$('#route-select').value;
  $$('.routesGrid article').forEach(card=>card.classList.toggle('picked',card.querySelector('[data-route]').dataset.route===route));
}
planner.addEventListener('input',plannerState);
plannerState();

/* gentle 3D tilt on cards (mouse only) */
if(!calm&&!touch){
  $$('.routesGrid article').forEach(card=>{
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.setProperty('--ry',(x*7).toFixed(2)+'deg');card.style.setProperty('--rx',(-y*7).toFixed(2)+'deg')});
    card.addEventListener('pointerleave',()=>{card.style.setProperty('--ry','0deg');card.style.setProperty('--rx','0deg')});
  });
}

/* smooth open / close for FAQs */
if(!calm){
  $$('.faq details').forEach(d=>{
    const s=d.querySelector('summary');let anim=null;
    s.addEventListener('click',e=>{
      e.preventDefault();if(anim)anim.cancel();
      const start=d.offsetHeight;
      if(d.open){
        const end=s.offsetHeight+parseFloat(getComputedStyle(d).borderBottomWidth||0);
        anim=d.animate({height:[start+'px',end+'px']},{duration:320,easing:'cubic-bezier(.22,.8,.24,1)'});
        anim.onfinish=()=>{d.open=false;anim=null};
      }else{
        d.open=true;const end=d.offsetHeight;
        anim=d.animate({height:[start+'px',end+'px']},{duration:380,easing:'cubic-bezier(.22,.8,.24,1)'});
        anim.onfinish=()=>{anim=null};
      }
      d.style.overflow='hidden';setTimeout(()=>{d.style.overflow=''},400);
    });
  });
}
})();
