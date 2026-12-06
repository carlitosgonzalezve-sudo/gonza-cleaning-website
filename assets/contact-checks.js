/* GONZA estimate form: checks phone, email and service address before the form can move on.
   Works through the browser's own validity messages, so the existing step and send scripts
   (which call reportValidity) block the request until each field is correct. */
(function(){
 'use strict';

 // Google Maps API key for address suggestions (Places API (New)).
 // Leave empty to turn suggestions off; the address field then works as a plain text box.
 // Restrict the key in Google Cloud to the websites https://www.gonzacleaning.com/* and https://gonzacleaning.com/*.
 const GOOGLE_MAPS_API_KEY = '';

 const form = document.getElementById('estimateForm');
 if(!form) return;
 const style = document.createElement('style');
 style.textContent = '.contact-check-hint[data-kind="error"]{color:#ffb4a8}.contact-check-hint[data-kind="ok"]{color:#7de8b0}.contact-check-fix{margin-left:6px;padding:3px 10px;border:1px solid #4adfff;border-radius:999px;background:transparent;color:#4adfff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}.estimate-form .field{position:relative}.address-suggestions{position:absolute;z-index:30;left:0;right:0;top:calc(100% - 4px);margin:0;padding:6px;list-style:none;border:1px solid #a9e9ff66;border-radius:14px;background:#041a31;box-shadow:0 18px 40px #0008}.address-suggestions li{padding:10px 12px;border-radius:10px;color:#e6f2fa;font-size:14px;cursor:pointer}.address-suggestions li:hover,.address-suggestions li[aria-selected="true"]{background:#0b3b66}';
 document.head.append(style);
 const phone = form.elements.phone;
 const email = form.elements.email;
 const address = form.elements.service_address;
 const zip = form.elements.zip_code;
 const city = form.elements.service_city;

 /* ---------- shared: small message under a field ---------- */
 function hint(field, id){
  let el = document.getElementById(id);
  if(!el){
   el = document.createElement('small');
   el.id = id;
   el.className = 'field-hint contact-check-hint';
   el.setAttribute('aria-live', 'polite');
   field.insertAdjacentElement('afterend', el);
   field.setAttribute('aria-describedby', ((field.getAttribute('aria-describedby') || '') + ' ' + id).trim());
  }
  return el;
 }
 function setHint(el, text, kind){
  el.textContent = text || '';
  el.dataset.kind = kind || '';
  el.hidden = !text;
 }

 /* ---------- phone: real US / Canada number ---------- */
 const phoneHint = phone && hint(phone, 'phoneCheckHint');
 function phoneDigits(value){
  let d = String(value || '').replace(/\D/g, '');
  if(d.length === 11 && d[0] === '1') d = d.slice(1);
  return d;
 }
 function phoneProblem(value){
  const raw = String(value || '').trim();
  if(!raw) return '';
  if(/[a-z]/i.test(raw.replace(/\s*(ext\.?|x)\s*\d+$/i, ''))) return 'Please enter a phone number using numbers only.';
  const d = phoneDigits(raw);
  if(d.length < 10) return 'Please enter your full 10-digit phone number, including area code.';
  if(d.length > 10) return 'That phone number has too many digits. Please enter a 10-digit US number.';
  const area = d.slice(0, 3), exchange = d.slice(3, 6), line = d.slice(6);
  // US/Canada area codes: start 2-9, never 9 in the middle, never N11 (211, 911 …), 555 is not in service.
  if(!/^[2-9][0-8][0-9]$/.test(area) || /^[2-9]11$/.test(area) || area === '555')
   return 'That area code is not valid. Please check your phone number.';
  if(!/^[2-9]/.test(exchange) || /^[2-9]11$/.test(exchange))
   return 'That phone number is not valid. Please check it and try again.';
  if(exchange === '555' && /^01/.test(line)) return 'Please enter your real phone number.';
  if(/^(\d)\1{9}$/.test(d) || d === '2345678901' || d === '9876543210') return 'Please enter your real phone number.';
  return '';
 }
 function formatPhone(d){ return '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6); }
 function checkPhone(final){
  if(!phone) return;
  const problem = phoneProblem(phone.value);
  phone.setCustomValidity(problem);
  if(final && !problem && phone.value.trim()) phone.value = formatPhone(phoneDigits(phone.value));
  setHint(phoneHint, final ? problem : '', 'error');
 }
 if(phone){
  phone.setAttribute('inputmode', 'tel');
  phone.setAttribute('maxlength', '20');
  phone.placeholder = '(984) 555-1234';
  phone.addEventListener('input', () => checkPhone(false));
  phone.addEventListener('blur', () => checkPhone(true));
 }

 /* ---------- email: right shape, no typos in common providers, domain exists ---------- */
 const emailHint = email && hint(email, 'emailCheckHint');
 const popular = ['gmail.com','yahoo.com','hotmail.com','outlook.com','icloud.com','aol.com','live.com','msn.com','comcast.net','att.net','verizon.net','me.com','protonmail.com','ymail.com','bellsouth.net','charter.net'];
 const knownGood = new Set(popular.concat(['mail.com','gmx.com','aim.com','proton.me','mac.com','yahoo.es','hotmail.es','outlook.es','zoho.com','sbcglobal.net','cox.net','earthlink.net','frontier.com','windstream.net','embarqmail.com','centurylink.net','spectrum.net','roadrunner.com','rr.com','juno.com','netzero.net','email.com','usa.com','duck.com','hey.com','fastmail.com','tutanota.com','gonzacleaning.com','live.ca','hotmail.ca','yahoo.ca','outlook.ca','icloud.ca','rogers.com','shaw.ca','sympatico.ca','yahoo.com.mx','hotmail.com.mx','prodigy.net.mx','gmail.es','live.com.mx']));
 const fakeDomains = new Set(['example.com','example.org','example.net','test.com','test.net','fake.com','email.test','domain.com','asdf.com','abc.com','xyz.com','noemail.com','none.com','na.com','nomail.com']);
 const fakeLocal = /^(test|testing|asdf|qwerty|none|noemail|no|na|fake|nobody|xxx+|aaa+|example)$/i;
 function distance(a, b){
  const m = a.length, n = b.length, row = Array.from({length: n + 1}, (_, i) => i);
  for(let i = 1; i <= m; i++){
   let prev = row[0]; row[0] = i;
   for(let j = 1; j <= n; j++){
    const tmp = row[j];
    row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = tmp;
   }
  }
  return row[n];
 }
 function suggestDomain(domain){
  if(knownGood.has(domain)) return '';
  const [name] = domain.split('.');
  let best = '', bestScore = 3;
  popular.forEach(p => {
   const score = distance(domain, p);
   if(score < bestScore){ best = p; bestScore = score; }
  });
  if(best) return best;
  // Right provider, wrong ending: gmail.co, hotmail.con, yahoo.cm …
  const match = popular.find(p => p.split('.')[0] === name);
  return match && match !== domain ? match : '';
 }
 function emailShapeProblem(value){
  const v = String(value || '').trim();
  if(!v) return {problem: ''};
  if(/\s/.test(v)) return {problem: 'Your email cannot contain spaces.'};
  const parts = v.split('@');
  if(parts.length !== 2 || !parts[0] || !parts[1]) return {problem: 'Please enter a complete email, like name@gmail.com.'};
  const [local, domainRaw] = parts, domain = domainRaw.toLowerCase();
  if(!/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..'))
   return {problem: 'The part before the @ does not look right. Please check your email.'};
  if(!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/.test(domain))
   return {problem: 'The part after the @ does not look right. Please check your email (for example, name@gmail.com).'};
  if(fakeDomains.has(domain) || fakeLocal.test(local)) return {problem: 'Please enter your real email so we can send your estimate.'};
  const suggestion = suggestDomain(domain);
  if(suggestion) return {problem: 'Did you mean ' + local + '@' + suggestion + '?', fix: local + '@' + suggestion};
  return {problem: '', domain: domain};
 }

 const domainCache = new Map();   // domain -> true (exists) | false (does not exist)
 function lookupDomain(domain){
  if(domainCache.has(domain)) return Promise.resolve(domainCache.get(domain));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000);
  return fetch('https://dns.google/resolve?type=MX&name=' + encodeURIComponent(domain), {signal: ctrl.signal})
   .then(r => r.json())
   .then(res => {
    // Status 3 = the domain does not exist. A single "0 ." MX record means the domain refuses all email.
    const nullMx = Array.isArray(res.Answer) && res.Answer.length === 1 && /^0\s+\.?$/.test(String(res.Answer[0].data || '').trim());
    const exists = !(res.Status === 3 || nullMx);
    domainCache.set(domain, exists);
    return exists;
   })
   .catch(() => true)   // If the check cannot run (offline, blocked), never stop a real customer.
   .finally(() => clearTimeout(timer));
 }
 function showEmailProblem(result){
  setHint(emailHint, result.problem, 'error');
  if(result.fix){
   const fixBtn = document.createElement('button');
   fixBtn.type = 'button';
   fixBtn.className = 'contact-check-fix';
   fixBtn.textContent = 'Use ' + result.fix;
   fixBtn.addEventListener('click', () => { email.value = result.fix; checkEmail(true); email.focus(); });
   emailHint.append(' ', fixBtn);
  }
 }
 function checkEmail(final){
  if(!email) return Promise.resolve();
  const value = email.value.trim();
  const result = emailShapeProblem(value);
  email.setCustomValidity(result.problem);
  if(!final){ if(!result.problem) setHint(emailHint, ''); return Promise.resolve(); }
  if(value !== email.value) email.value = value;
  if(result.problem){ showEmailProblem(result); return Promise.resolve(); }
  setHint(emailHint, '');
  if(!result.domain) return Promise.resolve();
  const domain = result.domain;
  if(knownGood.has(domain)){ domainCache.set(domain, true); return Promise.resolve(); }
  const lookup = lookupDomain(domain).then(exists => {
   if(email.value.trim().toLowerCase().split('@')[1] !== domain) return;   // user kept typing
   if(!exists){
    email.setCustomValidity('We could not find the email provider "' + domain + '". Please check your email.');
    setHint(emailHint, 'We could not find the email provider "' + domain + '". Please check your email.', 'error');
   }
  });
  return lookup;
 }
 if(email){
  email.addEventListener('input', () => checkEmail(false));
  email.addEventListener('blur', () => checkEmail(true));
 }

 /* ---------- service address: Google Maps suggestions ---------- */
 let placesReady = false, addressVerified = false, chosenText = '';
 const addressHint = address && hint(address, 'addressCheckHint');
 function checkAddress(final){
  if(!address) return;
  const value = address.value.trim();
  let problem = '';
  if(value && placesReady && !(addressVerified && value === chosenText)){
   problem = 'Please choose your address from the suggestions so we have it exactly right.';
  }
  address.setCustomValidity(problem);
  setHint(addressHint, final ? problem : '', 'error');
 }
 function initPlaces(){
  if(!address || !GOOGLE_MAPS_API_KEY) return;
  const list = document.createElement('ul');
  list.className = 'address-suggestions';
  list.id = 'addressSuggestions';
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  address.insertAdjacentElement('afterend', list);
  address.setAttribute('role', 'combobox');
  address.setAttribute('aria-autocomplete', 'list');
  address.setAttribute('aria-controls', list.id);
  address.setAttribute('aria-expanded', 'false');
  address.setAttribute('autocomplete', 'off');
  address.placeholder = 'Start typing your street address…';

  let places, token, items = [], active = -1, timer = null, seq = 0;
  function close(){ list.hidden = true; list.innerHTML = ''; items = []; active = -1; address.setAttribute('aria-expanded', 'false'); address.removeAttribute('aria-activedescendant'); }
  function highlight(i){
   active = i;
   [...list.children].forEach((li, n) => li.setAttribute('aria-selected', n === i ? 'true' : 'false'));
   if(i >= 0) address.setAttribute('aria-activedescendant', list.children[i].id);
  }
  async function choose(i){
   const s = items[i];
   if(!s) return;
   close();
   const place = s.placePrediction.toPlace();
   try{
    await place.fetchFields({fields: ['formattedAddress', 'addressComponents']});
   }catch(e){
    setHint(addressHint, 'We could not load that address. Please try again.', 'error');
    return;
   }
   token = new places.AutocompleteSessionToken();
   const comps = place.addressComponents || [];
   const part = type => (comps.find(c => (c.types || []).includes(type)) || {});
   const text = String(place.formattedAddress || s.placePrediction.text.text).replace(/, USA$/, '');
   address.value = text;
   chosenText = text;
   addressVerified = true;
   const postal = part('postal_code').longText || part('postal_code').shortText;
   if(postal && zip){ zip.value = postal; zip.dispatchEvent(new Event('change', {bubbles: true})); }
   const town = part('locality').longText || part('sublocality').longText || part('postal_town').longText;
   if(town && city){
    const opt = [...city.options].find(o => o.value.toLowerCase() === town.toLowerCase() || o.text.toLowerCase() === town.toLowerCase());
    city.value = opt ? opt.value : 'Another nearby community';
    city.dispatchEvent(new Event('change', {bubbles: true}));
   }
   checkAddress(true);
   setHint(addressHint, '✓ Address confirmed', 'ok');
  }
  async function search(){
   const q = address.value.trim();
   const mine = ++seq;
   if(q.length < 3){ close(); return; }
   try{
    const {suggestions} = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
     input: q,
     sessionToken: token,
     includedRegionCodes: ['us'],
     locationBias: {center: {lat: 35.95, lng: -79.25}, radius: 50000},
     language: 'en-US'
    });
    if(mine !== seq) return;
    items = (suggestions || []).filter(s => s.placePrediction).slice(0, 5);
    list.innerHTML = '';
    items.forEach((s, i) => {
     const li = document.createElement('li');
     li.id = 'addressOption' + i;
     li.setAttribute('role', 'option');
     li.textContent = s.placePrediction.text.text.replace(/, USA$/, '');
     li.addEventListener('mousedown', e => { e.preventDefault(); choose(i); });
     list.append(li);
    });
    list.hidden = !items.length;
    address.setAttribute('aria-expanded', items.length ? 'true' : 'false');
    active = -1;
   }catch(e){ close(); }
  }
  address.addEventListener('input', () => {
   addressVerified = false;
   checkAddress(false);
   setHint(addressHint, '');
   clearTimeout(timer);
   timer = setTimeout(search, 220);
  });
  address.addEventListener('keydown', e => {
   if(list.hidden) return;
   if(e.key === 'ArrowDown'){ e.preventDefault(); highlight(Math.min(active + 1, items.length - 1)); }
   else if(e.key === 'ArrowUp'){ e.preventDefault(); highlight(Math.max(active - 1, 0)); }
   else if(e.key === 'Enter' && active >= 0){ e.preventDefault(); choose(active); }
   else if(e.key === 'Escape'){ close(); }
  });
  address.addEventListener('blur', () => setTimeout(() => { close(); checkAddress(true); }, 150));

  window.gonzaPlacesLoaded = async function(){
   try{
    places = await google.maps.importLibrary('places');
    token = new places.AutocompleteSessionToken();
    placesReady = true;
    checkAddress(false);
   }catch(e){ placesReady = false; }
  };
  const s = document.createElement('script');
  s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(GOOGLE_MAPS_API_KEY) + '&v=weekly&loading=async&libraries=places&callback=gonzaPlacesLoaded';
  s.async = true;
  s.onerror = () => { placesReady = false; };   // If Google cannot load, the field still works as plain text.
  document.head.append(s);
  // If the key is rejected, Google calls this; fall back to a plain text box.
  window.gm_authFailure = () => { placesReady = false; address.setCustomValidity(''); setHint(addressHint, ''); close(); };
 }
 initPlaces();

 /* ---------- before sending: make sure every check has finished ---------- */
 form.addEventListener('submit', event => {
  checkPhone(true);
  checkAddress(true);
  const bad = [phone, email, address].find(f => f && !f.validity.valid);
  if(bad){
   event.preventDefault();
   event.stopImmediatePropagation();
   if(bad === email) checkEmail(true);
   bad.reportValidity();
   return;
  }
  if(email && email.value.trim()){
   const shape = emailShapeProblem(email.value);
   if(!shape.problem && shape.domain && !domainCache.has(shape.domain) && !knownGood.has(shape.domain)){
    event.preventDefault();
    event.stopImmediatePropagation();
    checkEmail(true).then(() => {
     if(email.validity.valid) form.requestSubmit(); else email.reportValidity();
    });
    return;
   }
  }
 }, true);

 form.addEventListener('reset', () => queueMicrotask(() => {
  [phone, email, address].forEach(f => f && f.setCustomValidity(''));
  [phoneHint, emailHint, addressHint].forEach(h => h && setHint(h, ''));
  addressVerified = false; chosenText = '';
 }));
})();
