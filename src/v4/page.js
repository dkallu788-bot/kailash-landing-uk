/* Kailash Yatra 2027 — UK landing page (v4): Typebot concierge + WhatsApp, with GTM tracking */
(function(){
var WA='https://wa.me/9779714659001?text=';
var DEPS={{DEPS}};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var passport='British passport';

// enquiry reference + Google Ads click id (kept 90 days) for matching chats to ad clicks
var REF='',CLK={};
function newRef(){return 'UK-'+(Date.now().toString(36).slice(-3)+Math.random().toString(36).slice(2,5)).toUpperCase()}
try{
  REF=localStorage.getItem('ktpRef')||'';if(!REF){REF=newRef();localStorage.setItem('ktpRef',REF)}
  var qs=new URLSearchParams(location.search),ck=['gclid','gbraid','wbraid'].filter(function(x){return qs.get(x)})[0];
  if(ck){CLK={type:ck,id:qs.get(ck),ts:Date.now()};localStorage.setItem('ktpClick',JSON.stringify(CLK))}
  else{var c=JSON.parse(localStorage.getItem('ktpClick')||'{}');if(c.ts&&Date.now()-c.ts<90*864e5)CLK=c}
}catch(e){REF=REF||newRef()}
window.dataLayer=window.dataLayer||[];
function track(ev,x){var d={event:ev,landing_country:'UK',enquiry_ref:REF,click_id:CLK.id||'',click_id_type:CLK.type||''};for(var k in x)d[k]=x[k];dataLayer.push(d)}
window.ktpTrack=track;

function waText(loc,extra){
  var L=['Namaste! I am in the UK and would like a quote for the Kailash Mansarovar Yatra 2027.'];
  if(extra)L.push(extra);
  L.push('','Passport: '+(passportTouched?passport:'___'),'Pilgrims: ___','Ref: '+REF);
  return L.join('\n');
}
var passportTouched=false;

// WhatsApp + call clicks
document.addEventListener('click',function(e){
  var a=e.target.closest('a[data-wa]');
  if(a){a.href=WA+encodeURIComponent(waText(a.dataset.wa,a.dataset.msg||''));track('whatsapp_click',{cta_location:a.dataset.wa,departure:a.dataset.d||''})}
  var t=e.target.closest('a[data-call]');if(t)track('call_click',{cta_location:t.dataset.call});
  var p=e.target.closest('a[data-pdf]');if(p)track('pdf_download',{pdf_route:p.dataset.pdf});
});

// "Ask the concierge" buttons: bring the chat into view and highlight it
var cbox=$('#cbox');
$$('[data-chat]').forEach(function(a){a.addEventListener('click',function(e){
  e.preventDefault();track('chat_cta_click',{cta_location:a.dataset.chat});
  var wide=window.matchMedia('(min-width:1100px)').matches;
  if(!wide)$('#concierge').scrollIntoView({behavior:'smooth',block:'start'});
  cbox.classList.remove('glow');void cbox.offsetWidth;cbox.classList.add('glow');
})});

// departures: tap a date to reserve on WhatsApp
var curM='May 2027';
function renderDates(){
  $('#dates-grid').innerHTML=DEPS.filter(function(d){return d.k==='tat'&&d.m===curM}).map(function(d){
    var fm=d.f?d.f.replace('Full moon at Mansarovar · ','Full moon · ').replace('Guru Purnima at Mansarovar · ','Guru Purnima · '):'';
    var msg='I would like to reserve this 13-day Overland Yatra departure: '+d.d.charAt(0).toUpperCase()+d.d.slice(1)+'.';
    return '<a class="date'+(d.f?' fm':'')+'" href="'+WA+'" data-wa="departure" data-d="'+d.l+'" data-msg="'+msg.replace(/"/g,'&quot;')+'" target="_blank" rel="noopener">'+(d.f?'<span class="moon" aria-hidden="true"></span>':'')+'<b>'+d.l+'</b><small>'+d.s+'</small>'+(fm?'<span class="fmt">'+fm+'</span>':'')+'<span class="go"><svg class="ic"><use href="#i-wa"/></svg>Reserve</span></a>';
  }).join('');
}
$('#mon').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;curM=b.dataset.m;$$('#mon button').forEach(function(x){x.classList.toggle('on',x===b)});renderDates();track('month_tab',{month_tab:curM})});

// passport switch
var P={
  british:['British passport','ok','You can join our fixed-group departures','The 13-day Overland Yatra from Kathmandu is open to British passport holders. You get a Nepal visa on arrival; we process your Tibet permits and guide your Chinese visa, from the UK or in Kathmandu. Tibet permits remain subject to approval.'],
  oci:['British passport with OCI card','ok','British citizen with an OCI card? Welcome','You travel on your British passport, so the Overland departures from Kathmandu are open to you. Your OCI card also lets you take the Lucknow helicopter or jeep routes without an Indian visa. Tibet permits remain subject to approval.'],
  indian:['Indian passport','ok','Living in the UK on an Indian passport','Indian passport holders can join every route, up to age 70. Travel from London to Kathmandu, or start in Lucknow for the helicopter and jeep tours. Tibet permits remain subject to approval.'],
  other:['Other passport','info','We will check your passport for you','Tell the concierge which passport you hold — we confirm which departures are open to you in your written quote, before you pay anything.']
};
function setP(k,user){
  var v=P[k];passport=v[0];if(user){passportTouched=true;track('passport_tab',{passport:passport})}
  $$('#pswitch button').forEach(function(b){b.classList.toggle('on',b.dataset.p===k)});
  $('#pcard').className='pcard '+v[1];$('#pTitle').textContent=v[2];$('#pText').textContent=v[3];
}
$('#pswitch').addEventListener('click',function(e){var b=e.target.closest('button');if(b)setP(b.dataset.p,true)});

// itinerary open
$('#daysAcc').addEventListener('toggle',function(){if(this.open)track('itinerary_expand',{})});

// videos play in place
$$('.lyt').forEach(function(b){b.addEventListener('click',function(){
  b.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0" title="Pilgrim video review" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  track('video_play',{video_id:b.dataset.yt});
},{once:true})});
$$('#faq details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)track('faq_open',{question:d.querySelector('summary span').textContent})})});

// reveal sections as they scroll in
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});
  $$('.rv').forEach(function(el){io.observe(el)});
}else $$('.rv').forEach(function(el){el.classList.add('in')});

// mobile action bar: after the hero, hidden while the chat is on screen
var dock=$('#dock'),heroGone=false,chatOn=false;
if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){heroGone=!es[0].isIntersecting;upd()}).observe($('.hero'));
  new IntersectionObserver(function(es){chatOn=es[0].isIntersecting;upd()},{threshold:.2}).observe(cbox);
}
function upd(){dock.classList.toggle('show',heroGone&&!chatOn)}

// time-limited offer disappears after its date (Nepal time)
$$('[data-expires]').forEach(function(el){if(new Date()>=new Date(el.dataset.expires+'T00:00:00+05:45'))el.remove()});

renderDates();setP('british',false);
})();
