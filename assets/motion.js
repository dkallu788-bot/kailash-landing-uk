/* Motion & interaction layer for the UK page. Runs after trip.js; never changes the planner's logic. */
(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch=matchMedia('(hover:none)').matches;

/* reading progress + sticky header + parallax + mobile bar */
const bar=document.createElement('div');bar.className='progress';document.body.prepend(bar);
const header=$('header'),hero=$('.hero'),vista=$('.hero .vista'),mobilebar=$('.mobilebar');
let lastY=0,ticking=false;
function onScroll(){
  const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
  bar.style.transform='scaleX('+(max>0?y/max:0)+')';
  header.classList.toggle('scrolled',y>24);
  if(!calm&&vista&&y<hero.offsetHeight)vista.style.setProperty('--parallax',(y*.28).toFixed(1)+'px');
  lastY=y;ticking=false; // the mobile WhatsApp bar always stays visible (audit: keep the main CTA in view)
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
  const cue=document.createElement('a');cue.className='scrollcue';cue.href='#dates';cue.setAttribute('aria-label','Scroll to dates and prices');hero.appendChild(cue);
}

/* scroll reveals (with stagger) */
function mark(sel,cls='',step=0){$$(sel).forEach((el,i)=>{el.classList.add('rv');if(cls)el.classList.add(...cls.split(' '));if(step)el.style.setProperty('--d',(i*step).toFixed(2)+'s')})}
function markGroups(parent,child,cls='',step=.09){$$(parent).forEach(p=>[...p.querySelectorAll(child)].forEach((el,i)=>{el.classList.add('rv');if(cls)el.classList.add(...cls.split(' '));el.style.setProperty('--d',(i*step).toFixed(2)+'s')}))}
mark('main .kicker');mark('main section h2:not(#gallery-title):not(#notice-title)');
mark('.quoteTitle p');mark('.planner','zoom');mark('#dates .rate');
markGroups('.factGrid',':scope>div','',.1);
markGroups('.features','span','',.08);
markGroups('.routesGrid','article','',.12);
mark('#packages .rate');
mark('.journey .split>div:first-child>p');mark('.scene','img');
mark('.stages');markGroups('.stages','details','left',.08);
markGroups('.lists','li','',.06);mark('.lists h3');mark('.terms','zoom');mark('#included>p');
mark('.team p');mark('.founder','left');mark('.teamphoto','img');
mark('.stories>div:first-child p');markGroups('.stories','.film','zoom',.12);
mark('.faq>div:first-child p');mark('.faq .pdf');markGroups('.faq>div:last-child','details','',.05);
mark('.final p');mark('.final .btn','zoom');mark('.final .adjust');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.06});
$$('.rv').forEach(el=>calm?el.classList.add('in'):io.observe(el));
// reveal anything already above the fold straight away
requestAnimationFrame(()=>$$('.rv').forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*.92)el.classList.add('in')}));

/* facts: count up the numbers when they appear */
function countUp(el){
  const raw=el.textContent,parts=raw.split(/(\d[\d,]*)/);
  const nums=parts.map(p=>/^\d[\d,]*$/.test(p)&&p!=='2027'?+p.replace(/,/g,''):null);
  if(!nums.some(n=>n!==null)||calm)return;
  const t0=performance.now(),dur=1300;
  (function frame(t){
    const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);
    el.textContent=parts.map((p,i)=>nums[i]===null?p:Math.round(nums[i]*e).toLocaleString('en-GB')).join('');
    if(k<1)requestAnimationFrame(frame);else el.textContent=raw;
  })(t0);
}
const fio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll('strong').forEach(countUp);fio.unobserve(e.target)}}),{threshold:.5});
const fg=$('.factGrid');if(fg)fio.observe(fg);

/* planner: live feedback as details are chosen */
const planner=$('#inquiry'),schedule=$('.schedule'),cost=$('#cost'),cta=$('[data-wa="planner"]');
const prog=document.createElement('div');prog.className='pstep';prog.innerHTML='<span id="pstepTxt"></span><i></i>';
cta&&cta.parentElement.after(prog);
function plannerState(){
  const req=['passport','month','party'],done=req.filter(id=>document.getElementById(id).value).length;
  $$('.control').forEach(c=>{const s=c.querySelector('select');c.classList.toggle('filled',!!(s&&s.value))});
  prog.querySelector('i').style.setProperty('--p',(done/3*100)+'%');
  $('#pstepTxt').textContent=done===3?'Ready — tap “Get WhatsApp quote”':done+' of 3 details chosen';
  cta&&cta.classList.toggle('ready',!!(document.getElementById('passport').value&&document.getElementById('party').value));
}
let lastCost=cost?cost.textContent:'';
planner&&planner.addEventListener('change',()=>{
  setTimeout(()=>{
    plannerState();
    if(!calm){schedule.classList.remove('flash');void schedule.offsetWidth;schedule.classList.add('flash')}
    if(cost&&cost.textContent!==lastCost&&!calm){cost.classList.remove('tick');void cost.offsetWidth;cost.classList.add('tick')}
    lastCost=cost?cost.textContent:'';
    const t=document.getElementById('tour').value;
    $$('.routesGrid article').forEach(a=>a.classList.toggle('picked',!!a.querySelector('[data-pick="'+t+'"]')));
  },0);
});
plannerState();
$$('[data-pick]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{
  plannerState();
  if(!calm){planner.animate([{transform:'scale(1)'},{transform:'scale(1.015)'},{transform:'scale(1)'}],{duration:600,easing:'ease-out'})}
  const t=document.getElementById('tour').value;$$('.routesGrid article').forEach(a=>a.classList.toggle('picked',!!a.querySelector('[data-pick="'+t+'"]')));
},0)));

/* gentle 3D tilt on cards (mouse only) */
if(!calm&&!touch){
  $$('.routesGrid article,.film').forEach(card=>{
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.setProperty('--ry',(x*7).toFixed(2)+'deg');card.style.setProperty('--rx',(-y*7).toFixed(2)+'deg')});
    card.addEventListener('pointerleave',()=>{card.style.setProperty('--ry','0deg');card.style.setProperty('--rx','0deg')});
  });
}

/* smooth open / close for itinerary days, FAQs and "Personalise my trip" */
if(!calm){
  $$('.stages details,.faq details,details.personal').forEach(d=>{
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
