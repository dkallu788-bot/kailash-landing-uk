/* Kailash Yatra 2027 — UK landing page (v3)
   One goal: the 4-step quote, sent on WhatsApp. Every step is pushed to the GTM dataLayer. */
(function(){
var WA='https://wa.me/9779714659001?text=',RATE=0.75; // US$1 ≈ £0.75 — update when the rate moves
var ROUTES={
  tat:{n:'Overland from Kathmandu · 13 days',full:'13-day Overland tour via Tatopani from Kathmandu',usd:2500},
  heli10:{n:'Helicopter from Lucknow · 10 days',full:'10-day Helicopter tour from Lucknow',usd:3000},
  jeep10:{n:'4WD Jeep from Lucknow · 10 days',full:'10-day 4WD Jeep tour from Lucknow',usd:2500},
  lhasa12:{n:'Via Lhasa · 12 days',full:'12-day tour via Lhasa',usd:3300},
  lhasa13:{n:'Lhasa + Everest Base Camp · 13 days',full:'13-day tour via Lhasa with North Everest Base Camp',usd:3550},
  any:{n:'Not sure — please recommend',full:'Not decided — please recommend a route',usd:2500}
};
var DEPS={{DEPS}};
var STEPS=['passport','route','month','pax'],NAMES={passport:'Passport',route:'Route',month:'Month',pax:'Pilgrims',result:'Your summary'};
var A={passport:null,route:null,month:null,pax:null,date:''},cur='passport',started=false,completed=false,editing=false;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function gbp(u){return '£'+(Math.round(u*RATE/10)*10).toLocaleString('en-GB')}
function usd(u){return 'USD '+u.toLocaleString('en-GB')}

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
function track(ev,x){
  var d={event:ev,landing_country:'UK',enquiry_ref:REF,click_id:CLK.id||'',click_id_type:CLK.type||'',
    passport:A.passport||'',route:A.route||'',month:A.month===null?'':(A.month||'Flexible'),pilgrims:A.pax||'',departure:A.date||''};
  for(var k in x)d[k]=x[k];dataLayer.push(d);
}

// ---- eligibility by passport and route
function elig(){
  var p=A.passport,r=(A.route==='any'||!A.route)?'tat':A.route,lk=(r==='heli10'||r==='jeep10');
  if(p==='Indian passport')return['ok','Fixed-group departures are open to Indian passport holders (maximum age 70).'];
  if(r==='tat'&&(p==='British passport'||p==='British passport with OCI card'))return['ok','Fixed-group departures on this route are open to British passport holders, with or without an OCI card.'];
  if(lk&&p==='British passport with OCI card')return['info','This route starts in Lucknow, India — your OCI card covers entry to India. We confirm departure availability for your passport in your quote.'];
  if(lk&&p==='British passport')return['info','This route starts in Lucknow, India, so you will need an Indian e-Visa. We confirm departure availability for your passport in your quote.'];
  if(p==='Other passport')return['info','We check eligibility and availability for your passport and confirm them in your written quote.'];
  return['info','We confirm departure availability for your passport in your written quote.'];
}
function canReserve(){return elig()[0]==='ok'}

// ---- WhatsApp message from the answers
function msg(loc){
  var L=['Namaste! I am in the UK and would like a personalised quote for the Kailash Mansarovar Yatra 2027.'];
  if(loc==='quote_result'&&A.date&&canReserve())L.push('I would like to reserve the departure below.');
  else if(loc==='header'||loc==='footer')L=['Namaste! I am in the UK and have a question about the Kailash Mansarovar Yatra 2027.'];
  L.push('');
  if(A.passport)L.push('Passport: '+A.passport);
  if(A.route)L.push('Route: '+ROUTES[A.route].full);
  if(A.month!==null)L.push('Preferred month: '+(A.month||'Flexible'));
  if(A.date)L.push('Preferred departure: '+A.date);
  if(A.pax)L.push('Pilgrims: '+A.pax);
  L.push('Ref: '+REF);
  return L.join('\n');
}
document.addEventListener('click',function(e){
  var a=e.target.closest('a[data-wa]');
  if(a){a.href=WA+encodeURIComponent(msg(a.dataset.wa));track('whatsapp_click',{cta_location:a.dataset.wa});if(a.id==='rSend')$('#rSent').classList.add('show')}
  var t=e.target.closest('a[data-call]');if(t)track('call_click',{cta_location:t.dataset.call});
  var g=e.target.closest('[data-go]');if(g){track('quote_cta_click',{cta_location:g.dataset.go})}
  var pdf=e.target.closest('a[data-pdf]');if(pdf)track('pdf_download',{pdf_route:pdf.dataset.pdf});
});

// ---- wizard
function show(step){
  cur=step;
  $$('.qstep').forEach(function(s){s.hidden=s.dataset.step!==step});
  var i=STEPS.indexOf(step),n=i<0?4:i;
  $('#qLab').textContent=i<0?'All done':'Step '+(i+1)+' of 4';
  $('#qName').textContent=NAMES[step];
  $('#qBar').style.width=(i<0?100:(i+1)*25)+'%';
  $$('.qstep[data-step="'+step+'"] .opt').forEach(function(o){var v=A[step];o.classList.toggle('on',v!==null&&o.dataset.v===v)});
  if(step==='result')renderResult();
}
function next(){
  for(var i=0;i<STEPS.length;i++)if(A[STEPS[i]]===null)return show(STEPS[i]);
  show('result');
}
function goQuote(){next();var q=$('#quote');q.scrollIntoView({behavior:'smooth',block:'start'})}
$$('.qstep .opt').forEach(function(o){o.addEventListener('click',function(){
  var step=o.closest('.qstep').dataset.step,v=o.dataset.v;
  if(!started){started=true;track('quote_start',{first_step:step})}
  if(step==='route'&&v!==A.route)A.date='';
  if(step==='month'&&v!==A.month&&A.date)A.date='';
  A[step]=v;
  track('quote_step_completed',{step:step,value:v||'Flexible'});
  // editing: walk through every step in order; otherwise jump to the next unanswered step
  setTimeout(function(){
    if(editing){var i=STEPS.indexOf(step);if(i===STEPS.length-1){editing=false;show('result')}else show(STEPS[i+1])}
    else next();
  },140);
})});
$$('.qback').forEach(function(b){b.addEventListener('click',function(){var i=STEPS.indexOf(cur);if(i>0)show(STEPS[i-1])})});
$('#rEdit').addEventListener('click',function(){editing=true;show('passport');track('quote_edit',{})});

function depsFor(r,m){
  r=(r==='any'||!r)?'tat':r;
  var list=DEPS.filter(function(d){return d.k===r&&(!m||d.m===m)});
  return m?list:list.filter(function(d){return d.f}).slice(0,6); // flexible: the Full-Moon batches
}
function chip(d,on){return '<button type="button" class="chip'+(on?' on':'')+'" data-d="'+d.d.replace(/"/g,'&quot;')+'"><b>'+d.l+'</b><small>'+d.s+'</small>'+(d.f?'<small class="fm">☾ '+d.f.replace('Full moon at Mansarovar · ','Full moon ').replace('Guru Purnima at Mansarovar · ','Guru Purnima ')+'</small>':'')+'</button>'}
function renderResult(){
  var R=ROUTES[A.route];
  $('#rSum').innerHTML='<dt>Passport</dt><dd>'+A.passport+'</dd><dt>Route</dt><dd>'+R.n+'</dd><dt>Month</dt><dd>'+(A.month||'Flexible')+'</dd><dt>Pilgrims</dt><dd>'+A.pax+'</dd>';
  var e=elig();
  $('#rElig').className='elig '+e[0];
  $('#rElig').innerHTML='<svg class="ic"><use href="#i-'+(e[0]==='ok'?'check-c':'info')+'"/></svg><span>'+e[1]+' Tibet permits remain subject to approval.</span>';
  $('#rPrice').innerHTML='From <b>'+usd(R.usd)+'</b> per person (approx. '+gbp(R.usd)+'), twin sharing'+(A.pax&&A.pax.indexOf('5')===0?' · ask about private-group pricing':'');
  var list=depsFor(A.route,A.month);
  $('#rDepsH').textContent=list.length?(A.month?'Departures in '+A.month+' — optional, tap one':'Full-Moon departures — optional, tap one'):'';
  $('#rDeps').innerHTML=list.map(function(d){return chip(d,d.d===A.date)}).join('');
  $('#rSendT').textContent=A.date&&canReserve()?'Reserve this date on WhatsApp':'Send my quote request on WhatsApp';
  $('#rRef').textContent=REF;
  if(!completed){completed=true;track('quote_form_completed',{route_price_usd:R.usd})}
}
$('#rDeps').addEventListener('click',function(e){
  var b=e.target.closest('.chip');if(!b)return;
  A.date=(A.date===b.dataset.d)?'':b.dataset.d;
  if(A.date)track('departure_selected',{source:'quote_result'});
  renderResult();
});

// ---- CTAs that jump to the quote
$$('[data-go]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();goQuote()})});
$$('[data-route]').forEach(function(b){b.addEventListener('click',function(){
  if(A.route!==b.dataset.route)A.date='';A.route=b.dataset.route;
  track('package_selected',{source:'other_routes'});goQuote();
})});

// ---- departures (Overland)
var curM='May 2027';
function renderDates(){
  $('#dGrid').innerHTML=DEPS.filter(function(d){return d.k==='tat'&&d.m===curM}).map(function(d){return chip(d,A.route==='tat'&&d.d===A.date)}).join('');
}
$('#mTabs').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;curM=b.dataset.m;$$('#mTabs button').forEach(function(x){x.classList.toggle('on',x===b)});renderDates();track('month_tab',{month_tab:curM})});
$('#dGrid').addEventListener('click',function(e){
  var b=e.target.closest('.chip');if(!b)return;
  A.route='tat';A.month=curM;A.date=b.dataset.d;
  track('departure_selected',{source:'dates'});renderDates();goQuote();
});

// ---- itinerary: expand all
$('#dAll').addEventListener('click',function(){
  var d=$$('.day'),open=!d.every(function(x){return x.open});d.forEach(function(x){x.open=open});
  this.textContent=open?'Collapse all days':'Expand all days';if(open)track('itinerary_expand',{});
});

// ---- videos play in place
$$('.lyt').forEach(function(b){b.addEventListener('click',function(){
  b.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+b.dataset.yt+'?autoplay=1&rel=0" title="Pilgrim video review" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  track('video_play',{video_id:b.dataset.yt});
},{once:true})});
$$('#faq details').forEach(function(d){d.addEventListener('toggle',function(){if(d.open)track('faq_open',{question:d.querySelector('.q').textContent})})});

// ---- sticky CTA: after the hero, hidden while the quote card is on screen
var stick=$('#stick'),heroGone=false,quoteOn=false,finalOn=false;
if('IntersectionObserver' in window){
  new IntersectionObserver(function(es){heroGone=!es[0].isIntersecting;upd()}).observe($('.hero'));
  new IntersectionObserver(function(es){quoteOn=es[0].isIntersecting;upd()},{threshold:.15}).observe($('#qcard'));
  new IntersectionObserver(function(es){finalOn=es[0].isIntersecting;upd()},{threshold:.2}).observe($('.final .btn-go'));
}
function upd(){stick.classList.toggle('show',heroGone&&!quoteOn&&!finalOn)}

// time-limited offer disappears after its date (Nepal time)
$$('[data-expires]').forEach(function(el){if(new Date()>=new Date(el.dataset.expires+'T00:00:00+05:45'))el.remove()});

// ads can preselect a route: ?tour=tat|heli|jeep|lhasa
var tour=new URLSearchParams(location.search).get('tour'),TM={tat:'tat',heli:'heli10',jeep:'jeep10',lhasa:'lhasa12'};
if(TM[tour])A.route=TM[tour];

renderDates();show('passport');
})();
