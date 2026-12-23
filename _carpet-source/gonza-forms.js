/* gonza-forms.js: sends the carpet & upholstery quote forms to Go High Level.
   OFF until GONZA_CARPET_CONFIG.webhook has a GHL "Inbound Webhook" URL (see config.js). */
(function () {
  const store = {};
  function remember(el) {
    if (!el.name) return;
    if (el.type === 'checkbox') {
      const set = new Set((store[el.name] || '').split(', ').filter(Boolean));
      el.checked ? set.add(el.value) : set.delete(el.value);
      store[el.name] = Array.from(set).join(', ');
    } else if (el.type === 'file') {
      store[el.name] = el.files && el.files.length ? el.files.length + ' photo(s) chosen on the website (ask the client to text them)' : '';
    } else {
      store[el.name] = el.value;
    }
  }
  function pageInfo() {
    const p = new URLSearchParams(location.search);
    const out = { page: location.pathname, source: 'Website - Carpet & Upholstery', service_line: 'carpet-upholstery' };
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'fbclid', 'gclid'].forEach((k) => { if (p.get(k)) out[k] = p.get(k); });
    const city = document.body.getAttribute('data-city');
    if (city) out.city_page = city;
    return out;
  }
  async function send(form) {
    form.querySelectorAll('[name]').forEach(remember);
    const cfg = window.GONZA_CARPET_CONFIG || {};
    const data = Object.assign({}, store, pageInfo());
    if (!data.sms_consent) data.sms_consent = 'no';
    if (!cfg.webhook) { console.warn('[Gonza] Form is OFF (no webhook in config.js). Data not sent:', data); return false; }
    try {
      await fetch(cfg.webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (window.fbq) window.fbq('track', 'Lead', { content_name: 'Carpet & Upholstery quote' });
      return true;
    } catch (e) { console.error('[Gonza] Could not send the form', e); return false; }
  }
  window.GonzaForms = {
    attach(root) {
      root.addEventListener('input', (e) => remember(e.target), true);
      root.addEventListener('change', (e) => remember(e.target), true);
      root.addEventListener('submit', (e) => {
        const form = e.target;
        form.querySelectorAll('[name]').forEach(remember);
        if (!form.hasAttribute('data-send')) return;
        send(form);
        if (form.hasAttribute('data-standalone')) {
          e.preventDefault();
          const btn = form.querySelector('button[type="submit"]');
          if (btn) { btn.disabled = true; btn.textContent = 'Thanks! We’ll text you back soon.'; }
        }
      }, true);
    }
  };
})();
