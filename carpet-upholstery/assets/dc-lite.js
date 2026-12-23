/* dc-lite.js: runs the Gonza carpet pages (exported from the design canvas) as a normal website.
   Supports {{path}} holes, <sc-for list as>, <sc-if value>, on* event holes and setState re-renders. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(patch) { Object.assign(this.state, patch); scheduleRender(); }
  }
  window.DCLogic = DCLogic;

  let comp, tpl, root, pending = false;

  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    let v = scope;
    for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  }
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const single = (s) => { const m = s.match(/^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/); return m ? m[1] : null; };
  const interp = (s, scope) => s.replace(HOLE, (_, p) => { const v = get(scope, p); return v == null ? '' : String(v); });

  function build(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const list = get(scope, single(node.getAttribute('list')) || '') || [];
      const as = node.getAttribute('as') || 'item';
      list.forEach((item, i) => {
        const s = Object.create(scope); s[as] = item; s[as + 'Index'] = i;
        node.childNodes.forEach((c) => build(c, s, out));
      });
      return;
    }
    if (tag === 'sc-if') {
      if (get(scope, single(node.getAttribute('value')) || '')) node.childNodes.forEach((c) => build(c, scope, out));
      return;
    }
    if (tag === 'helmet') return;
    const el = document.createElementNS(node.namespaceURI, node.localName);
    el.__h = {};
    for (const a of Array.from(node.attributes)) {
      if (a.name.startsWith('hint-')) continue;
      const m = a.name.match(/^on([a-z]+)$/i);
      if (m && single(a.value)) { const fn = get(scope, single(a.value)); if (typeof fn === 'function') el.__h[m[1].toLowerCase()] = fn; continue; }
      el.setAttribute(a.name, interp(a.value, scope));
    }
    node.childNodes.forEach((c) => build(c, scope, el));
    out.appendChild(el);
  }

  // Patch the live DOM to match the new tree, keeping elements (and what the visitor typed) in place.
  function patch(live, next) {
    const lc = live.childNodes, nc = Array.from(next.childNodes);
    nc.forEach((n, i) => {
      const l = lc[i];
      if (!l) { live.appendChild(n); return; }
      if (l.nodeType !== n.nodeType || l.nodeName !== n.nodeName) { live.replaceChild(n, l); return; }
      if (n.nodeType === 3) { if (l.nodeValue !== n.nodeValue) l.nodeValue = n.nodeValue; return; }
      for (const a of Array.from(l.attributes)) if (!n.hasAttribute(a.name)) l.removeAttribute(a.name);
      for (const a of Array.from(n.attributes)) if (l.getAttribute(a.name) !== a.value) {
        l.setAttribute(a.name, a.value);
        if (a.name === 'value' && 'value' in l && l.type !== 'file') l.value = a.value;
      }
      l.__h = n.__h;
      patch(l, n);
    });
    while (lc.length > nc.length) live.removeChild(live.lastChild);
  }

  function render() {
    pending = false;
    const frag = document.createDocumentFragment();
    const scope = comp.renderVals();
    tpl.content.childNodes.forEach((c) => build(c, scope, frag));
    const tmp = document.createElement('div'); tmp.appendChild(frag);
    patch(root, tmp);
  }
  function scheduleRender() { if (!pending) { pending = true; requestAnimationFrame(render); } }

  function dispatch(e) {
    let t = e.target;
    while (t && t !== root.parentNode) {
      if (t.__h && t.__h[e.type]) { t.__h[e.type].call(comp, e); return; }
      t = t.parentNode;
    }
  }

  function start() {
    const x = document.querySelector('x-dc');
    const script = document.querySelector('script[data-dc-script]');
    if (!x || !script) return;
    const src = x.querySelector('template') ? x.querySelector('template').innerHTML : x.innerHTML;
    const hm = src.match(/<helmet>([\s\S]*?)<\/helmet>/);
    if (hm && !document.querySelector('style[data-dc-helmet]')) {
      const t = document.createElement('template'); t.innerHTML = hm[1];
      Array.from(t.content.children).forEach((c) => { c.setAttribute('data-dc-helmet', ''); document.head.appendChild(c); });
    }
    tpl = document.createElement('template');
    tpl.innerHTML = src.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
    const props = {};
    try { const d = JSON.parse(script.getAttribute('data-props') || '{}'); for (const k in d) if (d[k] && 'default' in d[k]) props[k] = d[k].default; } catch (e) {}
    const Component = new Function('DCLogic', script.textContent + '\nreturn Component;')(DCLogic);
    comp = new Component(props);
    window.__dcComponent = comp;
    root = document.getElementById('dc-root');
    if (!root) { root = document.createElement('div'); root.id = 'dc-root'; x.parentNode.insertBefore(root, x); }
    x.style.display = 'none';
    ['click', 'submit', 'input', 'change'].forEach((t) => root.addEventListener(t, dispatch));
    render();
    if (window.GonzaForms) window.GonzaForms.attach(root, comp);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
