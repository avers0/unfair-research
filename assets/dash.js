// Tiny stand-in for the Claude artifact "dash" runtime so the pages run on any static host.
(function () {
  const BASE = (document.currentScript && document.currentScript.dataset.base) || 'data/';
  const dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  const colors = dark
    ? ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263']
    : ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  const cache = {}, calcs = {}, draws = new Map();
  let ver = 0, queued = false;

  function load(id) {
    if (calcs[id]) return compute(id);
    if (!cache[id]) {
      cache[id] = {status: 'loading', data: []};
      d3.csv(BASE + id + '.csv')
        .then((rows) => { cache[id] = {status: 'ok', data: rows}; ver++; redrawAll(); })
        .catch((e) => { console.error('dataset ' + id, e); cache[id] = {status: 'error', data: []}; ver++; redrawAll(); });
    }
    return cache[id];
  }
  function compute(id) {
    const c = calcs[id];
    const ins = c.inputs.map(load);
    if (ins.some((s) => s.status === 'error')) return {status: 'error', data: []};
    if (ins.some((s) => s.status === 'loading')) return {status: 'loading', data: []};
    if (c.ver !== ver) {
      try { c.out = {status: 'ok', data: c.fn(...ins.map((s) => s.data))}; }
      catch (e) { console.error('calc ' + id, e); c.out = {status: 'error', data: []}; }
      c.ver = ver;
    }
    return c.out;
  }
  function run(name) {
    const fn = draws.get(name);
    if (!fn) return;
    document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
      try { fn(el); } catch (e) { console.error('draw ' + name, e); }
    });
  }
  function redrawAll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; draws.forEach((_, n) => run(n)); });
  }
  window.dash = {
    colors,
    data: (id) => load(id),
    calc(id, spec) { calcs[id] = {inputs: spec.inputs || [], fn: spec.fn, ver: -1}; redrawAll(); },
    draw(name, fn) { if (fn) { draws.set(name, fn); redrawAll(); } else run(name); },
  };
  let rt, lastW = innerWidth;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== lastW) { lastW = innerWidth; redrawAll(); } }, 200); });
})();
