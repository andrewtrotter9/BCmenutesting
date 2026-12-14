/* Storyline data player: renders published Storyline slide data and runs its triggers. */
(() => {
const EASE = {
  'linear': 'linear',
  'cubic-easeout': 'cubic-bezier(0.215,0.61,0.355,1)', 'cubic-easein': 'cubic-bezier(0.55,0.055,0.675,0.19)',
  'cubic-easeinout': 'cubic-bezier(0.645,0.045,0.355,1)',
  'quad-easeout': 'cubic-bezier(0.25,0.46,0.45,0.94)', 'quad-easein': 'cubic-bezier(0.55,0.085,0.68,0.53)',
  'quad-easeinout': 'cubic-bezier(0.455,0.03,0.515,0.955)',
};
const ease = (p) => p.easing === 'linear' ? 'linear' : (EASE[`${p.easing}-${p.easingdir}`] || 'ease');
const log = (...a) => { if (P.debug) console.log('[sl]', ...a); };
const warned = new Set();
const warn = (k) => { if (!warned.has(k)) { warned.add(k); console.warn('[sl] unsupported', k); } };

const P = window.SL = {
  debug: false, course: null, lib: [], cache: {}, pvars: {}, slide: null, stage: null,
  hist: [], timers: [], onSlide: null, base: 'lib/',
};
const PLAYER = { kind: 'player', vars: P.pvars, groups: {} };
// Storyline built-in read-only player variables (_playerVars.#name)
const PVARS = { kind: 'playervars', groups: {}, get vars() { return builtins(); } };
function builtins() {
  const S = P.slide, i = S ? P.lib.indexOf(S.id) : -1;
  return { sceneSlideNumber: S ? (S.data.num || i + 1) : 0, slideNumber: i + 1, totalSlides: P.lib.length,
    slideTitle: S ? S.data.title : '', sceneTitle: '', elapsedTime: 0, slideElapsedTime: 0,
    hasPrevHistory: P.hist.length > 0, projectSceneNumber: 1, sceneTotalSlides: P.lib.length };
}

/* ---------- scopes & references ---------- */
function mkScope(kind, data, parent) {
  const s = { kind, id: data.id, data, parent, vars: {}, groups: {}, events: data.events || [], visible: true, enabled: true };
  (data.variables || []).forEach(v => s.vars[v.name] = v.value);
  Object.assign(s.groups, data.actionGroups || {});
  return s;
}
function findById(id) {
  const S = P.slide; if (!S) return null;
  return S.objs[id] || S.layers[id] || S.inter[id] || (id === S.id ? S.scope : null);
}
function walkPath(path, scope) {
  const parts = path.split('.');
  let cur = scope;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (p === '_player') cur = PLAYER;
    else if (p === '_playerVars') cur = PVARS;
    else if (p === '_parent') cur = P.slide.scope;
    else if (p === '_this') cur = scope;
    else if (p === '_children') cur = childrenOf(cur);
    else if (cur === PLAYER && P.course.slideMap[p] === undefined && !findById(p)) cur = PLAYER; // scene ids
    else cur = findById(p) || cur;
  }
  return { scope: cur, last: parts[parts.length - 1] };
}
// '_children' addresses every direct child object of a group at once
function childrenOf(s) { return { kind: 'children', list: P.slide.all.filter(o => o.parent === s) }; }
function objRef(v, scope) {
  if (!v || v === '_this') return scope;
  if (v === '_children') return childrenOf(scope);
  if (v === '_parent') return P.slide.scope;
  return findById(v.split('.').pop());
}
function getVar(scope, name) {
  if (scope === PLAYER) return P.pvars[name];
  if (scope === PVARS) { const b = builtins(); if (!(name in b)) warn('playervar ' + name); return b[name]; }
  return scope.vars[name];
}
function setVar(scope, name, val) {
  const store = scope === PLAYER ? P.pvars : scope.vars;
  const old = store[name];
  store[name] = val;
  if (P.debug) log('set', scope.id || scope.kind, name, old, '->', val);
  if (name === '_checked' && scope.el && scope.data && scope.data.acc === 'checkbox') scope.el.setAttribute('aria-checked', String(!!val));
  if (old !== val) { varChanged(scope, name); if (P.onVar) try { P.onVar(scope === PLAYER ? '_player' : scope.id, name, val); } catch (e) {} }
  if (scope === PLAYER) refreshVarText();
}
function readRef(path, type, scope, ctx) {
  if (type === 'valueref') return ctx && ctx.vr ? ctx.vr[path] : undefined;
  if (type === 'var') {
    const { scope: s, last } = walkPath(path, scope);
    return getVar(s, last.replace(/^#/, ''));
  }
  if (type === 'property') {
    const { scope: s, last } = walkPath(path, scope);
    return prop(s, last.replace(/^\$/, ''));
  }
  if (type === 'number') return Number(path);
  if (type === 'boolean') return path === true || path === 'true';
  return path;
}
function value(v, scope, ctx) { return v ? readRef(v.value, v.type, scope, ctx) : undefined; }
function prop(s, name) {
  if (!s) return undefined;
  if (name === 'OnStage') return !!(s.el && s.visible && isShown(s));
  if (name === 'Status') return s.status || 'none';
  if (name === 'AttemptCount') return s.attempts || 0;
  if (name === 'Visited') return !!s.visited;
  if (name === 'WindowId') return '_frame';
  if (name === 'AbsoluteId') return s.kind === 'slide' ? '_player.' + (P.slide.data.scene || '') + '.' + s.id : s.id;
  warn('prop ' + name); return undefined;
}
function isShown(s) { for (let c = s; c && c.kind !== 'slide'; c = c.parent) if (c.visible === false) return false; return true; }

/* ---------- conditions ---------- */
function cmp(op, a, b) {
  if (typeof b === 'number' || (typeof a === 'number' && b !== '')) { a = Number(a); b = Number(b); }
  switch (op) {
    case 'eq': return a == b; case 'noteq': return a != b;
    case 'gt': return a > b; case 'gte': return a >= b; case 'lt': return a < b; case 'lte': return a <= b;
    case 'contains': return String(a).includes(b); case 'notcontains': return !String(a).includes(b);
  } warn('op ' + op); return false;
}
function cond(st, scope, ctx) {
  if (!st) return true;
  switch (st.kind) {
    case 'and': return st.statements.every(s => cond(s, scope, ctx));
    case 'or': return st.statements.some(s => cond(s, scope, ctx));
    case 'not': return !cond(st.statement || st.statements[0], scope, ctx);
    case 'compare': return cmp(st.operator, readRef(st.valuea, st.typea, scope, ctx), readRef(st.valueb, st.typeb, scope, ctx));
    case 'varexists': {
      const n = st.type === 'valueref' ? ctx.vr[st.value] : st.value;
      return scope !== PLAYER && n in scope.vars;
    }
    case 'stateexists': {
      const o = objRef(st.objRef.value, scope); const n = value(st.stateRef, scope, ctx);
      return !!(o && (n === '_default' || (o.states && n in o.states)));
    }
    case 'actiongroupexists': return !!lookupGroup(st.value, scope);
    case 'other': return true;
  }
  warn('cond ' + st.kind); return false;
}

/* ---------- action groups ---------- */
function lookupGroup(id, scope) {
  if (id.includes('.')) {
    const { scope: s, last } = walkPath(id, scope);
    const g = (s.groups && s.groups[last]) || P.slide.scope.groups[last] || (s === PLAYER && P.course.actionGroups[last]);
    return g ? { g, owner: s } : null;
  }
  for (let s = scope; s; s = s.parent) if (s.groups && s.groups[id]) return { g: s.groups[id], owner: s };
  if (P.course.actionGroups[id]) return { g: P.course.actionGroups[id], owner: PLAYER };
  return null;
}

/* ---------- actions ---------- */
function run(actions, scope, ctx) {
  for (const a of actions || []) {
    try { act(a, scope, ctx); } catch (e) { console.error('[sl] action failed', a.kind, e); }
  }
}
function act(a, scope, ctx) {
  switch (a.kind) {
    case 'adjustvar': {
      const { scope: s0, last } = walkPath(a.variable, scope);
      const name = last.replace(/^#/, '');
      if (s0 && s0.kind === 'children') { s0.list.filter(c => name in c.vars).forEach(c => act({ ...a, variable: name }, c, ctx)); return; }
      const s = s0;
      const cur = getVar(s, name); const v = value(a.value, scope, ctx);
      let nv;
      switch (a.operator) {
        case 'set': nv = v; break;
        case 'toggle': nv = !cur; break;
        case 'add': nv = (typeof cur === 'string' || typeof v === 'string') ? String(cur ?? '') + String(v ?? '') : Number(cur || 0) + Number(v || 0); break;
        case 'subtract': case 'sub': nv = Number(cur || 0) - Number(v || 0); break;
        case 'multiply': nv = Number(cur || 0) * Number(v || 0); break;
        case 'divide': nv = Number(cur || 0) / Number(v || 1); break;
        case 'modulus': nv = Number(cur || 0) % Number(v || 1); break;
        default: warn('op ' + a.operator); nv = v;
      }
      setVar(s, name, nv); return;
    }
    case 'exe_actiongroup': {
      if (a.id.startsWith('_children.')) {
        const g = a.id.slice(10);
        childrenOf(scope).list.forEach(c => { if (c.groups[g]) act({ kind: 'exe_actiongroup', id: g, scopeRef: { type: 'string', value: '_this' } }, c, ctx); });
        return;
      }
      if (a.scopeRef && a.scopeRef.value === '_children') {
        childrenOf(scope).list.forEach(c => act({ ...a, scopeRef: { type: 'string', value: '_this' } }, c, ctx));
        return;
      }
      const f = lookupGroup(a.id, scope);
      if (!f) { warn('group ' + a.id); return; }
      let exec = a.scopeRef ? objRef(a.scopeRef.value, scope) : (f.owner && f.owner !== PLAYER ? f.owner : scope);
      if (a.id.includes('.') && !a.scopeRef && f.owner === PLAYER) exec = scope;
      run(f.g.actions, exec || scope, ctx); return;
    }
    case 'if_action':
      run(cond(a.condition && a.condition.statement, scope, ctx) ? a.thenActions : a.elseActions, scope, ctx); return;
    case 'foreach':
      for (const it of a.iterables) {
        const vr = {};
        it.valueref.forEach(r => vr[r.name] = r.type === 'var' ? readRef(r.value, 'var', scope) : r.value);
        run(a.actions, scope, { ...(ctx || {}), vr });
      }
      return;
    case 'show': { const o = objRef(a.objRef.value, scope); if (o) show(o, a); return; }
    case 'hide': { const o = objRef(a.objRef.value, scope); if (o) hide(o, a); return; }
    case 'setobjstate': { const o = objRef(a.objRef.value, scope); if (o) setState(o, value(a.stateRef, scope, ctx)); return; }
    case 'set_enabled': { const o = objRef(a.objRef.value, scope); if (o) setEnabled(o, value(a.enabled, scope, ctx)); return; }
    case 'show_slidelayer': { const l = objRef(a.objRef.value, scope); if (l) showLayer(l, a); return; }
    case 'hide_slidelayer': { const l = layerOf(objRef(a.objRef.value, scope)); if (l) hideLayer(l); return; }
    case 'exe_animation': { const o = objRef(a.objRef.value, scope); if (o) playAnim(o, a.id, value(a.reverse, scope)); return; }
    case 'gotoplay': return go(a.objRef.value);
    case 'history_prev': case 'trigger_prev_slide': if (P.homeJump) { P.homeJump = false; return load(P.lib[0], true); } return back();
    case 'trigger_next_slide': return next();
    case 'exe_javascript': return runJS(a.id);
    case 'eval_interaction': return evalInteraction(findById(a.id.split('.').pop()));
    case 'addchoiceresponse': { const i = findById(a.interactionId); if (i) i.responses.push(a.value); return; }
    case 'show_prompt': return prompt(a);
    case 'setfocus': { const o = findById(value(a.value, scope)); if (o && o.el) setTimeout(() => o.el.focus({ preventScroll: true }), 50); return; }
    case 'pause_animations': { const t = objRef(a.objRef && a.objRef.value, scope); pauseTimeline(t && t.kind === 'layer' ? t : layerOf(t)); return; }
    case 'resume_timeline': { const t = objRef(a.objRef && a.objRef.value, scope); resumeTimeline(t && t.kind === 'layer' ? t : layerOf(t)); return; }
    case 'set_course_status': case 'enable_frame_control':
    case 'enable_window_control': case 'set_frame_layout': case 'set_window_control_layout': case 'media': return;
  }
  warn('action ' + a.kind);
}

/* ---------- events ---------- */
function fire(scope, kind, filter) {
  for (const e of scope.events || []) if (e.kind === kind && (!filter || filter(e))) run(e.actions, scope);
}
function holders() {
  const S = P.slide; const out = [S.scope];
  Object.values(S.layers).forEach(l => out.push(l));
  S.all.forEach(o => out.push(o));
  return out;
}
function varChanged(scope, name) {
  if (!P.slide) return;
  for (const h of holders()) {
    for (const e of h.events || []) {
      if (e.kind !== 'onvarchanged') continue;
      const { scope: s, last } = walkPath(e.varname, h);
      if (s === scope && last.replace(/^#/, '') === name) run(e.actions, h);
    }
  }
}

/* ---------- rendering ---------- */
function el(tag, cls) { const d = document.createElement(tag); if (cls) d.className = cls; return d; }
function buildObj(o, parent, layer, into) {
  const S = P.slide;
  let s = S.objs[o.id];
  const merged = s && s.data.k === 'stategroup';
  if (!merged) {
    s = mkScope('obj', o, parent); s.layer = layer; s.states = o.states;
    S.objs[o.id] = s; S.all.push(s);
  } else {
    s.states = o.states; s.stateData = o; s.stateVis = null; // stategroup's main shape
  }
  const d = el('div', 'o');
  d.style.cssText = `left:${o.x}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;transform-origin:${o.ox ?? o.w / 2}px ${o.oy ?? o.h / 2}px`;
  if (o.rot) d.style.rotate = o.rot + 'deg';
  if (o.alpha !== undefined && o.alpha !== 100) d.style.opacity = o.alpha / 100;
  if (o.clip) d.style.overflow = 'hidden';
  const vis = el('div', 'vis'); vis.innerHTML = varText(o.v); d.appendChild(vis);
  if (merged) { s.stateVis = vis; d.classList.add('main'); }
  else { s.el = d; s.vis = vis; d.dataset.modelId = o.id; d.dataset.acc = o.acc || ''; }
  if (o.k === 'webobject' && o.web && o.web.id) webObject(o, vis);
  else if (o.k === 'webobject' || o.k === 'video' || o.k === 'textinput') placeholder(o, vis);
  (o.kids || []).forEach(k => buildObj(k, s, layer, d));
  into.appendChild(d);
  if (!merged) wire(s);
  return s;
}
// Storyline web object: the published folder's index.html runs in an iframe; it reaches the course through parent.GetPlayer()
function webObject(o, vis) {
  const f = document.createElement('iframe');
  f.src = (P.webBase || 'webobjects/') + o.web.id + '/index.html';
  f.title = (P.webTitles && P.webTitles[o.web.id]) || 'Interactive content';
  f.setAttribute('loading', 'eager');
  f.style.cssText = `position:absolute;inset:0;width:${o.w}px;height:${o.h}px;border:0;background:transparent`;
  f.addEventListener('load', () => { if (P.onWebObject) try { P.onWebObject(f, o); } catch (e) {} });
  vis.appendChild(f);
}
function placeholder(o, vis) {
  const p = el('div', 'ph'); p.textContent = { webobject: 'Web object', video: 'Video', textinput: 'Text entry' }[o.k];
  vis.appendChild(p);
}
function wire(s) {
  const d = s.el, evs = s.events.map(e => e.kind);
  const click = evs.includes('onrelease') || evs.includes('onclick') || evs.includes('onpress');
  if (click) {
    d.classList.add('hit');
    const go = (ev) => { if (!s.enabled) return; ev.stopPropagation(); s.visited = true; fire(s, 'onpress'); fire(s, 'onrelease'); fire(s, 'onclick'); };
    d.addEventListener('click', go);
    // every clickable object is a keyboard control (Storyline left the nav discs, arrows and dots out of its focus order)
    d.tabIndex = 0; d.setAttribute('role', s.data.acc === 'checkbox' ? 'checkbox' : 'button');
    s.interactive = true;
    d.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go(ev); } });
  }
  // Storyline: a disabled object gets no hover events (no hover state, no hover-grow JS).
  const over = () => { if (!s.enabled || s.hovering) return; s.hovering = true; fire(s, 'onrollover'); };
  const out = () => { if (!s.hovering) return; s.hovering = false; fire(s, 'onrollout'); };
  if (evs.includes('onrollover')) {
    d.classList.add('hov');
    d.addEventListener('pointerenter', over); d.addEventListener('focus', over);
  }
  if (evs.includes('onrollout')) { d.addEventListener('pointerleave', out); d.addEventListener('blur', out); }
}
function setState(s, name) {
  const states = s.states || {};
  if (name && name !== '_default' && states[name] === undefined) return;
  s.wantState = name || '_default';
  if (!s.stateQueued) { s.stateQueued = true; queueMicrotask(() => applyState(s)); }
}
function applyState(s) {
  s.stateQueued = false;
  const target = s.stateVis || s.vis; if (!target) return;
  const name = s.wantState;
  if (s.curState === name || (!s.curState && name === '_default')) return;
  s.curState = name;
  target.innerHTML = varText(name === '_default' ? (s.stateData || s.data).v : s.states[name]);
  target.querySelectorAll('svg').forEach(v => v.setAttribute('aria-hidden', 'true'));
  if (s.el) { s.el.dataset.state = name; if (s.interactive) { if (/Current/.test(name)) s.el.setAttribute('aria-current', 'step'); else s.el.removeAttribute('aria-current'); } }
}
function setEnabled(s, on) {
  if (on && s.enabled === false && P.slide && P.slide.started && /next screen/.test(s.name || '')) announce('Forward arrow unlocked. Select the forward arrow to continue.');
  s.enabled = !!on;
  if (!on && s.hovering && s.el) { s.hovering = false; (s.jsAnims || []).forEach(a => a.cancel()); s.jsAnims = []; }
  if (s.el) { s.el.classList.toggle('off', !on); s.el.setAttribute('aria-disabled', on ? 'false' : 'true'); }
}
function layerOf(s) { while (s && s.kind !== 'layer') s = s.parent; return s; }

/* ---------- accessibility ---------- */
const JUNK = /^(oval|rectangle|rounded rectangle|freeform|line|group|picture|shape|wipeoverlay)\b|\.(png|jpe?g|svg|gif|webp)$/i;
const meaningful = (t) => { t = (t || '').replace(/\s+/g, ' ').trim(); return t && !JUNK.test(t) ? t : ''; };
const sentence = (t) => (t === t.toUpperCase() && /[A-Z]{3}/.test(t)) ? t.charAt(0) + t.slice(1).toLowerCase() : t;
function prettyFile(t) {
  const m = (t || '').match(/^(?:UI_)?(.+?)(?:_?Icon)?\.(png|jpe?g|svg|gif|webp)$/i);
  return m ? m[1].replace(/[_-]+/g, ' ').trim() : '';
}
function textOf(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
function onStage(o) { const d = o.data; return !(d.x + d.w <= 0 || d.x >= 1280 || d.y + d.h <= 0 || d.y >= 720); }
// accessible name: course label map > own alt > own text > state shape alt > child alt/text > child image file name
function deriveName(s) {
  const map = P.labels && P.labels[P.slide.id];
  if (map && map[s.id]) return map[s.id];
  const d = s.data;
  let n = meaningful(d.alt) || meaningful(textOf(s.vis));
  if (!n && s.stateData) n = meaningful(s.stateData.alt);
  if (!n) for (const k of d.kids || []) { n = meaningful(k.alt); if (n) break; }
  if (!n) n = meaningful(textOf(s.el));
  if (!n) for (const k of d.kids || []) { n = prettyFile(k.alt); if (n) break; }
  if (!n) n = layerName(d);
  n = sentence(n || '');
  const shell = d.x <= 0 || d.x >= 1200;   // discs on the stage edge vs arrows inside a panel
  if (/^(back|previous)$/i.test(n)) n = shell ? 'Back, previous screen' : 'Previous step';
  else if (/^forward$/i.test(n)) n = 'Forward, next screen';
  else if (/^next$/i.test(n)) n = shell ? 'Forward, next screen' : 'Next step';
  return n;
}
// a button that opens a layer is named after that layer's heading
function layerName(d) {
  const ids = []; const walk = (acts) => (acts || []).forEach(a => { if (a.kind === 'show_slidelayer') ids.push(a.id || a.objRef && a.objRef.value); walk(a.thenActions); walk(a.elseActions); walk(a.actions); });
  (d.events || []).filter(e => e.kind === 'onrelease').forEach(e => walk(e.actions));
  for (const id of ids) {
    const L = P.slide.data.layers.find(l => l.id === (id || '').split('.').pop()); if (!L) continue;
    let best = '', rank = 9;
    const scan = (objs) => (objs || []).forEach(o => { const m = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/.exec(o.v || ''); if (m && +m[1] < rank) { const t = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); if (t) { rank = +m[1]; best = t; } } scan(o.kids); });
    scan(L.objs); if (best) return best;
  }
  return '';
}
function labelOf(s) {
  let n = s.name || '';
  if (s.viewed) n += ', viewed';
  return n;
}
function updateLabel(s) { if (s.el && s.interactive) { s.el.setAttribute('aria-label', labelOf(s) || 'Button'); } }
function a11yLayer(ls) {
  const S = P.slide;
  const objs = S.all.filter(o => o.layer === ls);
  // pagination dots: unnamed round buttons in a row become 'Step n of N'
  const dots = objs.filter(o => o.interactive && /^oval/i.test(o.data.alt || '') && !textOf(o.vis)).sort((a, b) => a.data.x - b.data.x || a.data.y - b.data.y);
  dots.forEach((o, i) => { o.name = `Go to step ${i + 1} of ${dots.length}`; });
  for (const o of objs) {
    o.el.querySelectorAll(':scope > .vis svg').forEach(v => v.setAttribute('aria-hidden', 'true'));
    o.el.querySelectorAll('.mk').forEach(v => v.setAttribute('aria-hidden', 'true'));
    if (o.parent === ls && !onStage(o)) { o.el.setAttribute('aria-hidden', 'true'); o.el.inert = true; continue; }
    if (o.interactive) {
      if (!o.name) o.name = deriveName(o);
      updateLabel(o);
      if (o.data.acc === 'checkbox') o.el.setAttribute('aria-checked', String(!!o.vars._checked));
      // the label carries the name: hide the visual copy of the text from screen readers
      o.el.querySelectorAll(':scope > .vis').forEach(v => v.setAttribute('aria-hidden', 'true'));
    } else if (!textOf(o.vis) && !(o.data.kids || []).length) {
      o.vis.setAttribute('aria-hidden', 'true');   // shapes and images whose 'alt' is a file name are decorative
    }
  }
  // focus order: Storyline's tab order (paint order kept with z-index), untabbed objects after in paint order
  const top = [...ls.dom.children];
  top.forEach((el, i) => { el.style.zIndex = i + 1; });
  const fix = (P.tabOrder && P.tabOrder[S.id]) || [];
  // reading order inside a layer: text and images first, then controls (title, body, instruction, buttons), each in Storyline tab order
  const sc = (el) => { const o = S.objs[el.dataset.modelId]; if (!o) return 3e6; const ctl = o.interactive || !!o.el.querySelector('[role=button],[role=checkbox]'); if (fix.includes(o.id)) return 1e5 + fix.indexOf(o.id); const t = o.data.tab; return (ctl ? 2e5 : 0) + (o.interactive && deriveName(o) === 'Home' ? 5e5 : 0) + ((typeof t === 'number' && t >= 0) ? t : 1e4 + Number(el.style.zIndex)); };
  top.slice().sort((a, b) => sc(a) - sc(b)).forEach(el => ls.dom.appendChild(el));
  ls.isNav = objs.some(o => o.interactive && /next screen/.test(o.name || ''));
  orderLayers();
}
// reading order of layers: base, then content layers in course order, navigation layer last
function orderLayers() {
  const S = P.slide; const idx = (id) => S.data.layers.findIndex(l => (l.id || 'base') === id);
  // a base layer without a heading (the heading lives on a layer) reads after the content layers
  const baseHead = S.layers.base && [...S.layers.base.dom.querySelectorAll('h1')].some(h => !h.closest('[aria-hidden=true]'));
  const rank = (el) => { const l = S.layers[el.dataset.layer]; return l && l.base ? (baseHead ? -1 : 5e3) : (l && l.isNav ? 1e4 : idx(el.dataset.layer)); };
  const els = [...S.root.children].filter(el => el.dataset.layer), want = els.slice().sort((a, b) => rank(a) - rank(b));
  if (want.every((el, i) => el === els[i])) return;
  const f = document.activeElement;   // moving a node blurs it: put focus back
  want.forEach(el => S.root.appendChild(el));
  if (f && f !== document.activeElement && S.root.contains(f)) f.focus({ preventScroll: true });
}
function announce(t) { if (P.announce && t) P.announce(t); }

/* ---------- variable text ---------- */
function fmt(v) { return v === undefined ? '' : String(v); }
function varText(html) {
  if (!html || html.indexOf('%') < 0) return html;
  return html.replace(/%([A-Za-z0-9_.#]+)%/g, (m, n) => {
    const { scope: s, last } = walkPath(n, P.slide.scope);
    return `<span class="vt" data-vt="${n}">${fmt(getVar(s, last.replace(/^#/, '')))}</span>`;
  });
}
function refreshVarText() {
  if (!P.stage) return;
  P.stage.querySelectorAll('.vt').forEach(sp => {
    const { scope: s, last } = walkPath(sp.dataset.vt, P.slide.scope);
    sp.textContent = fmt(getVar(s, last.replace(/^#/, '')));
  });
}

/* ---------- animation ---------- */
const num = (v, d) => (typeof v === 'string' && v.startsWith('$')) ? d : Number(v);
function tweenAnims(s, anim, reverse, exit) {
  const d = s.el, o = s.data, list = [], extra = [];
  for (const tw of anim.tweens || []) {
    const opt = { delay: tw.time || 0, duration: tw.duration, fill: 'both' };
    if (tw.position) {
      // anchors are absolute, or '$RawXPos'/'$XPos' (the object's own position) plus a dx/dy offset
      const p = tw.position, a = p.path[0].anchora, b = p.path[p.path.length - 1].anchorb;
      const ax = (pt, k, base) => num(pt[k], base) + Number(pt['d' + k] || 0);
      const fx = ax(a, 'x', o.x) - o.x, fy = ax(a, 'y', o.y) - o.y, tx = ax(b, 'x', o.x) - o.x, ty = ax(b, 'y', o.y) - o.y;
      list.push([[{ translate: `${fx}px ${fy}px` }, { translate: `${tx}px ${ty}px` }], { ...opt, easing: ease(p) }]);
    }
    if (tw.alpha) {
      const seg = tw.alpha.path[0], base = (o.alpha ?? 100) / 100;
      list.push([[{ opacity: Number(seg.start) / 100 * base }, { opacity: Number(seg.end) / 100 * base }], { ...opt, easing: ease(tw.alpha) }]);
    }
    if (tw.scale) {
      const seg = tw.scale.path[0];
      const sx = num(seg.startx, 100) + Number(seg.dsx || 0), sy = num(seg.starty, 100) + Number(seg.dsy || 0);
      const ex = Number(seg.endx) + Number(seg.dex || 0), ey = Number(seg.endy) + Number(seg.dey || 0);
      list.push([[{ scale: `${sx / 100} ${sy / 100}` }, { scale: `${ex / 100} ${ey / 100}` }], { ...opt, easing: ease(tw.scale) }]);
    }
    if (tw.mask && tw.mask.type === 'wipe') {
      // fixed-pixel margins keep strokes (and zero-height lines) from being trimmed by the end clip
      const M = '-60px', F = 'calc(100% + 60px)';
      const dir = (tw.mask.settings || []).find(x => x.name === 'direction')?.value || 'fromleft';
      const hidden = { fromleft: `inset(${M} ${F} ${M} ${M})`, fromright: `inset(${M} ${M} ${M} ${F})`, fromtop: `inset(${M} ${M} ${F} ${M})`, frombottom: `inset(${F} ${M} ${M} ${M})` }[dir] || `inset(${M} ${F} ${M} ${M})`;
      const kf = [{ clipPath: hidden }, { clipPath: `inset(${M} ${M} ${M} ${M})` }];
      list.push([exit ? kf.reverse() : kf, { ...opt, easing: ease(tw.mask) }]);
    } else if (tw.mask && tw.mask.type === 'wheel') {
      // Storyline 'wheel': clockwise sweep from 12 o'clock, drawn with an animated conic mask
      const kf = [{ '--sl-sweep': '0deg' }, { '--sl-sweep': '360deg' }];
      d.classList.add('wheel');
      const a = d.animate(exit ? kf.slice().reverse() : kf, { ...opt, easing: ease(tw.mask) });
      a.finished.then(() => { if (!exit) d.classList.remove('wheel'); }, () => d.classList.remove('wheel'));
      list.push(null); extra.push(a);
    } else if (tw.mask) warn('mask ' + tw.mask.type);
  }
  return list.filter(Boolean).map(([kf, op]) => d.animate(reverse ? kf.slice().reverse() : kf, op)).concat(extra);
}
function playAnim(s, id, reverse, exit) {
  if (P.debug && P.watch === s.id) console.log('ANIM', s.id, id, new Error().stack.split('\n').slice(2,7).join(' | '));
  const anim = (s.data.animations || []).find(x => x.id === id);
  if (!anim || !s.el || P.reduced) { done(); return []; }
  const runs = tweenAnims(s, anim, reverse, exit);
  s.anims = (s.anims || []).concat(runs);
  Promise.all(runs.map(r => r.finished)).then(done, () => {});
  function done() {
    if (!P.slide) return;
    // the 'animation completes' trigger belongs to the animated object itself
    fire(s, 'onanimationcomplete', e => e.id === id && !!e.reverse === !!reverse);
  }
  return runs;
}
function show(s, a) {
  if (!s.el) return;
  if (P.debug && P.watch === s.id) console.log('SHOW', s.id, new Error().stack.split('\n').slice(2,8).join(' | '));
  const was = s.visible && !s.el.hidden;
  if (was) return;   // Storyline: showing an object that is already visible does nothing (no entrance replay)
  s.visible = true; s.el.hidden = false;
  queueMicrotask(() => propChanged(s, 'OnStage'));
  (s.anims || []).forEach(x => x.cancel()); s.anims = [];
  if (a && a.transition === 'custom' && a.animationId) playAnim(s, a.animationId, a.reverse, false);
  if (!was) appeared(s);
}
// Storyline 'property changed' trigger: fires when an object's OnStage (visibility) changes
function propChanged(s, prop) {
  if (!P.slide) return;
  if (prop === 'OnStage' && s.visible && s.data.k === 'stategroup') { for (let p = s.parent; p && p.kind === 'obj'; p = p.parent) if (p.interactive) { if (!p.viewed && p.visited) { p.viewed = true; updateLabel(p); } break; } }
  for (const h of holders()) for (const e of h.events || []) {
    if (e.kind !== 'onpropchanged' || e.propname !== prop) continue;
    const ref = e.objRef && (typeof e.objRef === 'string' ? e.objRef : e.objRef.value);
    const target = (!ref || ref === '_this') ? h : findById(String(ref).split('.').pop());
    if (target === s) run(e.actions, h);
  }
}
function appeared(s) {
  fire(s, 'ontransitionin');
  s.all ? 0 : 0;
  P.slide.all.filter(c => c.parent === s && c.visible).forEach(appeared);
}
function hide(s, a) {
  if (!s.el) return;
  if (P.debug && P.watch === s.id) console.log('HIDE', s.id, new Error().stack.split('\n').slice(2,8).join(' | '));
  const wasOn = s.visible && !s.el.hidden;
  const fin = () => { const had = s.el.contains(document.activeElement); s.visible = false; s.el.hidden = true; if (had) rescueFocus(s.el); (s.anims || []).forEach(x => x.cancel()); s.anims = []; if (wasOn) propChanged(s, 'OnStage'); };
  if (a && a.transition === 'custom' && a.animationId && !P.reduced) {
    const runs = playAnim(s, a.animationId, a.reverse, true);
    s.visible = false;
    if (runs.length) Promise.all(runs.map(r => r.finished)).then(fin, () => {}); else fin();
  } else fin();
}

/* ---------- layers & timeline ---------- */
function timelineTargets(L) {
  const ids = new Set();
  for (const e of (L.tl && L.tl.events) || []) for (const a of e.actions || []) if (a.kind === 'show' && a.objRef) ids.add(a.objRef.value.split('.').pop());
  return ids;
}
function buildLayer(L) {
  const S = P.slide;
  const old = S.layers[L.id];
  if (old && old.dom) { old.dom.remove(); S.all = S.all.filter(o => layerOf(o) !== old); Object.keys(S.objs).forEach(k => { if (layerOf(S.objs[k]) === old) delete S.objs[k]; }); }
  const ls = mkScope('layer', L, S.scope); ls.base = L.base; ls.L = L;
  ls.events = L.events || []; S.layers[L.id] = ls;
  const dom = el('div', 'layer'); dom.dataset.layer = L.id; ls.dom = dom; ls.el = dom;
  const targets = timelineTargets(L);
  L.objs.forEach(o => buildObj(o, ls, ls, dom));
  // Storyline: a layer's top-level objects appear only via their timeline start; objects with none are 'initially hidden'.
  // ...and state groups (objects with custom state visuals) start hidden at any depth until shown.
  S.all.filter(o => o.layer === ls && (targets.has(o.id) || o.parent === ls || o.data.k === 'stategroup')).forEach(o => { o.visible = false; o.el.hidden = true; });
  dom.style.zIndex = 0;
  S.root.appendChild(dom);
  a11yLayer(ls);
  return ls;
}
function startTimeline(ls) {
  const S = P.slide;
  stopTimeline(ls);
  S.all.filter(o => o.layer === ls && o.parent === ls && o.visible).forEach(appeared);
  const tl = ls.L.tl || {};
  ls.clock = { evs: (tl.events || []).filter(e => e.kind === 'ontimelinetick').sort((a, b) => a.time - b.time),
    i: 0, dur: tl.duration || 0, t0: performance.now(), at: 0, paused: false, done: false, timer: null, S };
  // Storyline order: objects at time 0 appear first, then "when the timeline starts" triggers run
  const c = ls.clock;
  while (c.i < c.evs.length && c.evs[c.i].time <= 0 && !c.paused) runUntilPause(c.evs[c.i++].actions, ls, c);
  if (!ls.base) fire(ls, 'onslidestart');
  tick(ls);
}
function stopTimeline(ls) { if (ls.clock) { clearTimeout(ls.clock.timer); ls.clock.done = true; } }
function tick(ls) {
  const c = ls.clock; if (!c || c.done || c.paused || P.slide !== c.S || !ls.visible) return;
  c.at = performance.now() - c.t0;
  if (c.pending) { const rest = c.pending; c.pending = null; if (runUntilPause(rest, ls, c)) return; }
  while (c.i < c.evs.length && c.evs[c.i].time <= c.at + 1) {
    const e = c.evs[c.i++];
    if (runUntilPause(e.actions, ls, c)) return;
    if (c.done) return;
  }
  if (c.i < c.evs.length) { c.timer = setTimeout(() => tick(ls), Math.max(0, c.evs[c.i].time - c.at)); return; }
  if (c.at + 1 >= c.dur) { c.done = true; fire(ls, 'ontimelinecomplete'); return; }
  c.timer = setTimeout(() => tick(ls), c.dur - c.at);
}
// A cue-point pause stops the timeline mid-tick: later actions at the same time wait for the resume.
function runUntilPause(actions, ls, c) {
  for (let k = 0; k < actions.length; k++) {
    run([actions[k]], ls);
    if (c.paused) { c.pending = actions.slice(k + 1); return true; }
  }
  return false;
}
function pauseTimeline(ls) {
  const c = ls && ls.clock; if (!c || c.paused || c.done) return;
  c.at = performance.now() - c.t0; c.paused = true; clearTimeout(c.timer);
}
function resumeTimeline(ls) {
  const c = ls && ls.clock; if (!c || !c.paused) return;
  c.paused = false; c.t0 = performance.now() - c.at; tick(ls);
}
function showLayer(ls, a) {
  const S = P.slide; const L = ls.L || ls.data;
  if (a && a.hideOthers === 'always') Object.values(S.layers).forEach(o => { if (!o.base && o !== ls && o.visible) hideLayer(o); });
  if (ls.visible && ls.shown) { raise(ls); return; }
  const fresh = !L.resume || !ls.shown ? buildLayer(L) : ls;
  raise(fresh);
  fresh.visible = true; fresh.shown = true; fresh.dom.hidden = false;
  fire(fresh, 'ontransitionin');
  startTimeline(fresh);
  if (P.onLayer) try {
    let best = null, size = 0;   // the layer's heading = its largest text
    fresh.dom.querySelectorAll('.tx > *').forEach(b => {
      const t = b.textContent.trim(), f = parseFloat(b.style.fontSize) || 0;
      if (f > size && t.length >= 4 && !b.querySelector('.vt') && !/Trigger/.test(t)) { size = f; best = b; }
    });
    P.onLayer(fresh.id, best ? best.textContent.trim() : '');
    if (best && !fresh.isNav && P.slide.started) announce(best.textContent.trim());
  } catch (e) {}
  fire(fresh, 'ontransitionincomplete');
}
// Storyline player rule: active layers stack in the order they were last shown; showing a visible layer again brings it to the top.
function raise(ls) {
  const S = P.slide; S.active = (S.active || []).filter(x => x.id !== ls.id); S.active.push(ls); restack();
}
function restack() { P.slide.active.forEach((l, i) => { l.dom.style.zIndex = i + 1; }); }
// focus never drops to the page when the focused control disappears: next control in reading order, else the heading
function rescueFocus(from) {
  setTimeout(() => {
    if (document.activeElement && document.activeElement !== document.body && P.slide.root.contains(document.activeElement) && !document.activeElement.closest('[hidden]')) return;
    const all = [...P.slide.root.querySelectorAll('[tabindex="0"]')].filter(e => !e.closest('[hidden],[inert],[aria-hidden=true]') && e.offsetParent);
    const after = all.find(e => from.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) || all[0];
    const h = P.slide.root.querySelector('[tabindex="-1"]');
    (after || h) && (after || h).focus({ preventScroll: true });
  }, 50);
}
function hideLayer(ls) {
  if (!ls || ls.base) return;
  P.slide.active = (P.slide.active || []).filter(x => x.id !== ls.id); restack();
  const had = ls.dom.contains(document.activeElement);
  ls.visible = false; ls.dom.hidden = true; stopTimeline(ls);
  if (had) rescueFocus(ls.dom);
  fire(ls, 'ontransitionout');
}

/* ---------- interactions ---------- */
function evalInteraction(it) {
  if (!it) return;
  it.responses = []; run(it.data.responseDefinition && it.data.responseDefinition.actions, P.slide.scope);
  it.attempts = (it.attempts || 0) + 1;
  const got = new Set(it.responses);
  let hit = null;
  for (const ans of it.data.answers || []) {
    const sts = (ans.evaluate && ans.evaluate.statements) || [];
    if (sts.some(s => s.kind === 'other')) { hit = hit || null; continue; }
    const want = new Set(sts.filter(s => s.kind === 'equals').map(s => s.choiceid));
    if (want.size === got.size && [...want].every(x => got.has(x))) { hit = ans; break; }
  }
  if (!hit) hit = (it.data.answers || []).find(a => (a.evaluate.statements || []).some(s => s.kind === 'other'));
  if (!hit) return;
  it.status = hit.status;
  if (P.onDecision) try {
    const label = (id) => ((it.data.choices || []).find(c => 'choices.' + c.id === id) || {}).lmstext || id;
    P.onDecision({ verb: 'answered', object: P.slide.data.title, response: it.responses.map(label).map(t => t.trim()).join(' | '),
      success: hit.status === 'correct', attempt: it.attempts });
  } catch (e) {}
  run(hit.actions, P.slide.scope);
}
function prompt() {
  const S = P.slide; const d = el('div', 'prompt');
  d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = '<div class="pbox"><p>You must answer the question before continuing.</p><button type="button">OK</button></div>';
  const back = document.activeElement;
  S.root.appendChild(d); const b = d.querySelector('button');
  b.onclick = () => { d.remove(); if (back && back.focus) back.focus(); };
  d.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); if (e.key === 'Escape') b.click(); } });
  announce('You must answer the question before continuing.'); b.focus();
}

/* ---------- JS triggers ---------- */
function runJS(id) {
  try { if (window.ExecuteScript) window.ExecuteScript(id); } catch (e) { log('script', id, e.message); }
}
function playerShim() {
  return {
    GetVar: (n) => P.pvars[n], SetVar: (n, v) => setVar(PLAYER, n, v),
    object: (id) => {
      const s = findById(id); const d = s && s.el;
      return d ? {
        animate: (kf, op) => { const a = d.animate(kf, op); (s.jsAnims = s.jsAnims || []).push(a); return a; },
        get x() { return s.data.x; }, get y() { return s.data.y; }, get width() { return s.data.w; }, get height() { return s.data.h; },
        set state(v) { setState(s, v); },
      } : { animate: () => ({ finished: Promise.resolve(), cancel() {} }) };
    },
    addForTriggers: () => {}, once: () => {}, addToTimeline: () => {}, update: () => {}, slideWidth: 1280, slideHeight: 720,
    pointerX: () => 0, pointerY: () => 0, showPointer: () => {}, hidePointer: () => {}, getKeyDown: () => false, keydown: () => {}, keyup: () => {},
  };
}

/* ---------- navigation ---------- */
function courseOrder() { return Object.keys(P.course.slideMap); }
function go(ref) {
  P.navAt = performance.now();
  const target = ref.split('.').pop();
  if (P.lib.includes(target)) return load(target, true);
  const order = courseOrder(), cur = order.indexOf(P.slide.id), t = order.indexOf(target);
  const i = P.lib.indexOf(P.slide.id);
  if (t > cur) return load(P.lib[(i + 1) % P.lib.length], true);
  return load(P.lib[(i - 1 + P.lib.length) % P.lib.length], true);
}
function next() {
  P.navAt = performance.now(); const i = P.lib.indexOf(P.slide.id); load(P.lib[(i + 1) % P.lib.length], true); }
function back() {
  P.navAt = performance.now();
  const prev = P.hist.pop();
  if (prev) return load(prev, false);
  const i = P.lib.indexOf(P.slide.id); load(P.lib[(i - 1 + P.lib.length) % P.lib.length], false);
}

async function fetchSlide(id) {
  if (!P.cache[id]) P.cache[id] = fetch(P.base + 'slides/' + id + '.json').then(r => r.json());
  return P.cache[id];
}
async function load(id, push) {
  const data = await fetchSlide(id);
  if (P.slide) {
    if (push) P.hist.push(P.slide.id);
    fire(P.slide.scope, 'ontransitionout');
    Object.values(P.slide.layers).forEach(stopTimeline);
  }
  P.stage.innerHTML = '';
  const root = el('div', 'slide'); root.style.background = data.bg; P.stage.appendChild(root);
  const S = { id, data, root, objs: {}, layers: {}, inter: {}, all: [] };
  S.scope = mkScope('slide', data, null); S.scope.events = data.events || [];
  (data.layers || []).forEach(L => Object.assign(S.scope.groups, L.actionGroups || {}));
  P.slide = S;
  (data.interactions || []).forEach(it => { S.inter[it.id] = { kind: 'inter', id: it.id, data: it, responses: [], vars: {}, events: [] }; });
  fire(S.scope, 'onbeforeslidein');
  const base = data.layers.find(l => l.base);
  const bs = buildLayer(base); bs.visible = true; bs.shown = true;
  data.layers.filter(l => !l.base).forEach(L => { const ls = buildLayer(L); ls.visible = false; ls.dom.hidden = true; });
  fire(S.scope, 'ontransitionin');
  startTimeline(bs);
  fire(S.scope, 'onslidestart');
  fire(S.scope, 'ontransitionincomplete');
  S.started = true;
  if (P.onSlide) P.onSlide(id, data);
  // focus moves to the screen's main heading after each transition (so screen readers start at the top)
  setTimeout(() => {
    if (P.slide !== S || !P.focusOnLoad) return;
    const ok = (e) => e.offsetParent && e.textContent.trim() && !e.closest('[aria-hidden=true],[hidden],[inert]');
    let h = [...root.querySelectorAll('.layer:not([hidden]) h1, .layer:not([hidden]) h2')].find(ok);
    if (!h) { h = [...root.querySelectorAll('.layer:not([hidden]) .tx > *')].find(ok); if (h) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '1'); } }
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }, 900);
}

try { CSS.registerProperty({ name: '--sl-sweep', syntax: '<angle>', inherits: false, initialValue: '360deg' }); } catch (e) {}
P.init = async function (opts) {
  Object.assign(P, opts);
  P.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  P.course = await fetch(P.base + 'course.json').then(r => r.json());
  (P.course.variables || []).forEach(v => P.pvars[v.name] = v.value);
  window.GetPlayer = playerShim;
  window.DS = window.DS || { appState: { onToggleVolume() {} } };
  ['InitExecuteScripts', 'InitUserScripts'].forEach(f => { try { window[f] && window[f](); } catch (e) { log(f, e); } });
};
P.load = (id) => { P.hist = []; return load(id, false); };
P.restart = () => P.slide && P.load(P.slide.id);
P.next = () => next();
// Library 'Home': play the course's own back wipe, then land on the first template
P.home = () => {
  if (!P.slide || P.slide.id === P.lib[0]) return;
  P.homeJump = true;
  const dir = P.pvars.transition_direction_BACK;
  if (dir !== undefined && P.pvars.transition !== dir) setVar(PLAYER, 'transition', dir);
  else { P.homeJump = false; load(P.lib[0], true); }
  setTimeout(() => { if (P.homeJump) { P.homeJump = false; load(P.lib[0], true); } }, 2500);
};
P.vars = PLAYER;
P.objState = (id) => { const o = findById(id); return o ? { state: o.curState || '_default', enabled: o.enabled, visible: o.visible } : null; };
})();
