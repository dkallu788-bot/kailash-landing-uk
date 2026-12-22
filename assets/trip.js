(() => {
  'use strict';
  const menu=document.getElementById('menu'),nav=document.getElementById('navigation');
  function menuOpen(v){nav.classList.toggle('show',v);menu.setAttribute('aria-expanded',String(v))}
  menu.onclick=()=>menuOpen(!nav.classList.contains('show'));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menuOpen(false)});

  const phone = '9779714659001';
  const dataLayer = window.dataLayer = window.dataLayer || [];
  const params = new URLSearchParams(location.search);
  const campaign = (params.get('utm_campaign') || '').slice(0,100);
  const source = (params.get('utm_source') || (params.has('gclid') ? 'google_ads' : '')).slice(0,60);
  const clean = s => String(s || '').replace(/[\r\n]/g, ' ').trim();
  const contact = document.querySelector('#contact-request');
  const fields = contact.elements;
  const result = contact.querySelector('.contact-result');
  const submitLabel = contact.querySelector('[type=submit] span');
  const plannerMonths = document.querySelectorAll('#lead-form [name=month] option:not([value=""])');
  fields.month.append(...Array.from(plannerMonths, option => option.cloneNode(true)));
  function showContactMethod() {
    const byPhone = fields.method.value === 'phone';
    fields.email.disabled = byPhone;
    fields.email.closest('label').hidden = byPhone;
    fields.whatsapp.required = byPhone;
    contact.querySelector('.optional').hidden = byPhone;
    submitLabel.textContent = byPhone ? 'Request a callback' : 'Request an email';
  }
  contact.querySelectorAll('[name=method]').forEach(option => option.addEventListener('change', showContactMethod));
  window.addEventListener('pageshow', showContactMethod);
  showContactMethod();
  function whatsappNumber(value) {
    const number = value.replace(/[\s().-]/g, '').replace(/^00/, '+');
    if (number.startsWith('+')) return number.replace(/^\+440/, '+44');
    if (/^44\d{10}$/.test(number)) return '+' + number;
    return '+44' + number.replace(/^0/, '');
  }
  fields.whatsapp.addEventListener('input', () => fields.whatsapp.setCustomValidity(''));
  contact.addEventListener('submit', e => {
    e.preventDefault();
    const byPhone = fields.method.value === 'phone';
    const rawNumber = fields.whatsapp.value.trim();
    const whatsapp = rawNumber ? whatsappNumber(rawNumber) : '';
    const numberPattern = whatsapp.startsWith('+44') ? /^\+44[1-9]\d{9}$/ : /^\+[1-9]\d{6,14}$/;
    if ((byPhone || whatsapp) && !numberPattern.test(whatsapp)) {
      fields.whatsapp.setCustomValidity('Enter a UK number such as 07700 900123, or an international number with its country code.');
      fields.whatsapp.reportValidity();
      return;
    }
    const recipient = result.querySelector('b').textContent;
    const subject = 'UK Kailash Yatra 2027 – ' + (byPhone ? 'Callback request' : 'Email enquiry');
    const message = [
      'Namaste, I am interested in the 2027 Kailash Mansarovar Yatra from the UK.',
      byPhone ? 'Please call me on my WhatsApp number.' : 'Please email me at ' + fields.email.value.trim() + '.',
      'Name: ' + clean(fields.fullName.value),
      'Preferred travel month: ' + fields.month.value,
      ...(whatsapp ? ['WhatsApp number: ' + whatsapp] : []),
      'Enquiry ref: ' + id
    ].join('\r\n');
    result.querySelector('.contact-draft').textContent = message;
    result.hidden = false;
    result.querySelector('button').focus();
    event('email_draft_opened', {cta_position:'hero', contact_preference:fields.method.value});
    window.location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
  });
  result.querySelector('button').addEventListener('click', () => {
    result.hidden = true;
    result.querySelector('.contact-draft').textContent = '';
    fields.fullName.focus();
  });

  const id = 'KTP-UK-' + (crypto.randomUUID ? crypto.randomUUID().slice(0,8).toUpperCase() : Math.random().toString(36).slice(2,10).toUpperCase());
  const attribution = () => [source ? 'Source: ' + clean(source) : '', campaign ? 'Campaign: ' + clean(campaign) : ''].filter(Boolean).join('\n');
  const link = message => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  const form=document.querySelector('#lead-form'), status=document.querySelector('#form-status'), select=document.querySelector('#route-select');
  // Preserve existing GTM dimensions without adding contact details to analytics.
  let adClick={};
  try{const q=params,k=['gclid','gbraid','wbraid'].find(x=>q.get(x));
   if(k){adClick={type:k,id:q.get(k),ts:Date.now()};localStorage.setItem('ktpClick',JSON.stringify(adClick))}
   else{const c=JSON.parse(localStorage.getItem('ktpClick')||'{}');if(c.ts&&Date.now()-c.ts<90*864e5)adClick=c}}catch{}
  const tourCodes = {'Kathmandu overland':'road','Helicopter-assisted':'heli','4WD jeep via Hilsa':'jeep','Via Lhasa':'lhasa'};
  const placements = {enquiry_form:'planner', closing:'end', mobile_sticky:'mobile'};
  const event = (name, fields = {}) => dataLayer.push({
    event: name, market: 'UK', landing_country: 'UK', landing_page: 'uk_2027',
    tour: tourCodes[select.value] || 'custom',
    click_id: adClick.id || '', click_id_type: adClick.type || '',
    placement: placements[fields.cta_position] || fields.cta_position || '',
    ...fields, enquiry_ref: id
  });
  // Campaign links (?tour=tat|heli|jeep|lhasa) preselect their advertised route.
  const campaignRoute = {tat:'Kathmandu overland', road:'Kathmandu overland', heli:'Helicopter-assisted', jeep:'4WD jeep via Hilsa', lhasa:'Via Lhasa'}[params.get('tour')];
  if (campaignRoute) select.value = campaignRoute;
  select.addEventListener('input', () => event('package_selected'));
  form.elements.month.addEventListener('change', () => {
    const month = form.elements.month.selectedIndex;
    event('departure_selected', {month: month && month <= 5 ? String(month+4) : 'flexible', date_selected:false});
  });
  document.querySelector('.review-card .btn').addEventListener('click', () => event('testimonial_click'));
  document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
    a.addEventListener('click', () => event('email_draft_opened'));
  });

  const generalMessage = () => ['Namaste, I am interested in Kailash Mansarovar Yatra 2027 from the UK. Please share suitable routes, dates and a quotation in GBP.', 'Enquiry ref: ' + id, attribution()].filter(Boolean).join('\n');
  document.querySelectorAll('a.wa').forEach(a => {
    a.href = link(generalMessage());
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.addEventListener('click', () => event('whatsapp_click', {cta_position:a.dataset.position || 'other',enquiry_method:'direct'}));
  });
  const routeMessage = title => ['Namaste, I am interested in Kailash Mansarovar Yatra 2027 from the UK.', '', 'Route: ' + title, '', 'Please send me the detailed day-by-day itinerary, the available 2027 departure dates and a quote in GBP.', 'Enquiry ref: ' + id, attribution()].filter((s,i)=>s||i===1||i===3).join('\n');
  document.querySelectorAll('a[data-route]').forEach(a => {
    a.href = link(routeMessage(a.closest('article').querySelector('h3').textContent.trim()));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.addEventListener('click', () => {
      select.value=a.dataset.route;
      select.dispatchEvent(new Event('input',{bubbles:true}));
      event('route_selected', {route:select.value});
      event('whatsapp_click', {cta_position:'route_card',enquiry_method:'route',route:select.value});
    });
  });
  form.addEventListener('input', () => {
    status.hidden = true;
    status.replaceChildren();
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(!form.reportValidity())return;
    const f=new FormData(form);
    if(!clean(f.get('name'))) { form.elements.name.setCustomValidity('Please enter your name.'); form.elements.name.reportValidity(); return; }
    const message=['Namaste, I would like to plan my Kailash Mansarovar Yatra 2027 from the UK.','', 'Name: '+clean(f.get('name')), 'Passport: '+clean(f.get('passport')), 'Preferred month: '+clean(f.get('month')), 'Travellers: '+clean(f.get('travellers')), 'Route: '+clean(f.get('route')), '', 'Please share the available dates, detailed itinerary and quote in GBP.', 'Enquiry ref: '+id, attribution()].filter((s,i)=>s||i===1||i===7).join('\n');
    event('quote_form_completed', {cta_position:'enquiry_form'});
    event('whatsapp_enquiry_handoff', {cta_position:'enquiry_form',route:select.value});
    event('whatsapp_click', {cta_position:'enquiry_form',enquiry_method:'form'});
    const url=link(message);
    status.hidden=false;
    status.replaceChildren(document.createTextNode('Your enquiry message is ready. Review and send it in WhatsApp. If it did not open, '));
    const fallback=document.createElement('a');fallback.href=url;fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='open WhatsApp here';status.appendChild(fallback);
    window.open(url,'_blank','noopener,noreferrer');
  });
  form.elements.name.addEventListener('input',()=>form.elements.name.setCustomValidity(''));
})();
