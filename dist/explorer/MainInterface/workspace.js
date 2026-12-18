(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const key = 'serpentshaper:draft:v1';

  function history({read, restore, valid}) {
    const past = [], future = [];
    let current = JSON.stringify(read()), group = null;
    const status = el('draft-status');
    const buttons = () => {
      el('undo').disabled = !past.length;
      el('redo').disabled = !future.length;
    };
    function save() {
      buttons();
      const state = JSON.parse(current);
      const empty = !state.species && Object.values(state.values).every(v => v === null);
      try {
        if (empty) localStorage.removeItem(key);
        else localStorage.setItem(key, current);
        status.textContent = empty ? '' : 'Saved locally';
      } catch {
        status.textContent = 'Session only';
      }
    }
    function commit(field = null) {
      const next = JSON.stringify(read());
      if (next === current) return;
      if (!field || group !== field) past.push(current);
      if (past.length > 60) past.shift();
      future.length = 0;
      group = field;
      current = next;
      save();
    }
    function move(from, to) {
      if (!from.length) return;
      group = null;
      to.push(current);
      current = from.pop();
      restore(JSON.parse(current));
      save();
    }
    el('undo').onclick = () => move(past, future);
    el('redo').onclick = () => move(future, past);
    document.addEventListener('keydown', event => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey ||
          event.target.closest('input:not([type=range]),textarea,select,[contenteditable]')) return;
      const k = event.key.toLowerCase();
      if (k !== 'z' && k !== 'y') return;
      event.preventDefault();
      el(k === 'y' || event.shiftKey ? 'redo' : 'undo').click();
    });
    try {
      const draft = JSON.parse(localStorage.getItem(key));
      if (draft && valid(draft)) {
        restore(draft);
        current = JSON.stringify(read());
        status.textContent = 'Draft restored';
      }
    } catch { status.textContent = 'Draft unavailable'; }
    buttons();
    return {commit, end: () => { group = null; }};
  }

  function viewer() {
    const stage = el('viewport'), drawing = el('drawing');
    let scale = 1, x = 0, y = 0, drag = null, enabled = false, exporting = false;
    function paint() {
      const dx = stage.clientWidth * (scale - 1) / 2;
      const dy = stage.clientHeight * (scale - 1) / 2;
      x = Math.min(dx, Math.max(-dx, x));
      y = Math.min(dy, Math.max(-dy, y));
      drawing.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
      stage.classList.toggle('pannable', scale > 1);
      el('fit').textContent = Math.round(scale * 100) + '%';
      el('fit').disabled = el('zoom-out').disabled = !enabled || scale === 1;
      el('zoom-in').disabled = !enabled || scale >= 4;
      el('png').disabled = exporting || !enabled;
    }
    function reset() { scale = 1; x = y = 0; drag = null; paint(); }
    el('zoom-in').onclick = () => { scale = Math.min(4, scale + 0.5); paint(); };
    el('zoom-out').onclick = () => { scale = Math.max(1, scale - 0.5); paint(); };
    el('fit').onclick = reset;
    stage.onpointerdown = e => {
      if (scale <= 1 || e.button !== 0 || !e.isPrimary) return;
      stage.setPointerCapture(e.pointerId);
      drag = {id:e.pointerId, x:e.clientX-x, y:e.clientY-y};
    };
    stage.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      x = e.clientX - drag.x;
      y = e.clientY - drag.y;
      paint();
    };
    stage.onlostpointercapture = () => { drag = null; };
    window.addEventListener('resize', paint);
    const caption = 'SerpentShaper · Experimental illustration only · Not a biological prediction';
    function download(blob, ext) {
      const link = document.createElement('a');
      link.download = 'serpentshaper-concept.' + ext;
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    }
    async function exportArt(format) {
      const root = drawing.querySelector('svg')?.cloneNode(true);
      if (!root) return;
      el('export-error').textContent = '';
      const box = root.viewBox.baseVal;
      const width = box.width || 1000, height = box.height || 1000;
      const foot = width * 0.05;
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', box.x + width / 2);
      label.setAttribute('y', box.y + height + foot * 0.67);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', width / 50);
      label.setAttribute('font-family', 'sans-serif');
      label.setAttribute('fill', '#849a85');
      label.textContent = caption;
      root.append(label);
      root.setAttribute('viewBox', [box.x, box.y, width, height + foot].join(' '));
      root.setAttribute('width', 2000);
      root.setAttribute('height', Math.round(2000 * (height + foot) / width));
      const blob = new Blob([new XMLSerializer().serializeToString(root)], {type:'image/svg+xml'});
      if (format === 'svg') return download(blob, format);
      const url = URL.createObjectURL(blob);
      exporting = true;
      paint();
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext('2d').drawImage(image, 0, 0);
        const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!png) throw new Error('PNG encoding failed');
        download(png, format);
      } catch {
        el('export-error').textContent = 'Unable to create a PNG. Try downloading the SVG.';
      } finally {
        URL.revokeObjectURL(url);
        exporting = false;
        paint();
      }
    }
    el('download').onclick = () => exportArt('svg');
    el('png').onclick = () => exportArt('png');
    return {reset, update(visible) { enabled = visible; if (!visible) reset(); else paint(); }};
  }
  window.SerpentWorkspace = {history, viewer};
})();
