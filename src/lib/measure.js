/**
 * Finding the caret.
 *
 * A <textarea> will not tell you where its caret is on screen, so we keep an
 * invisible twin ("the mirror") with byte-identical typography and ask the
 * browser to lay out the text for us. The trick that keeps this fast on a
 * 100,000-word manuscript: the mirror only ever holds ONE paragraph. The
 * wrapped-line count of every other paragraph is cached and only recomputed
 * when that paragraph's text actually changes.
 */

export function createMeasurer() {
  let cachedParas = [];
  let cachedCounts = [];
  let cachedWidth = -1;
  let cachedFont = '';
  let cachedCharWidth = 0;

  function reset() {
    cachedParas = [];
    cachedCounts = [];
    cachedWidth = -1;
    cachedFont = '';
    cachedCharWidth = 0;
  }

  function measure(textarea, mirror) {
    if (!textarea || !mirror) return null;

    const cs = getComputedStyle(textarea);
    const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.5;
    const width = textarea.clientWidth;
    if (!width || !lineHeight) return null;

    const fontKey = `${cs.fontSize}|${cs.fontFamily}|${cs.letterSpacing}|${cs.lineHeight}`;
    if (width !== cachedWidth || fontKey !== cachedFont) {
      cachedParas = [];
      cachedCounts = [];
      cachedWidth = width;
      cachedFont = fontKey;
      cachedCharWidth = 0;
    }

    mirror.style.width = `${width}px`;

    if (!cachedCharWidth) {
      mirror.textContent = '';
      const probe = document.createElement('span');
      probe.textContent = '0'.repeat(10);
      mirror.appendChild(probe);
      cachedCharWidth = probe.getBoundingClientRect().width / 10 || 1;
      mirror.textContent = '';
    }

    const value = textarea.value;
    const paras = value.split('\n');
    const counts = new Array(paras.length);

    for (let i = 0; i < paras.length; i++) {
      if (cachedParas[i] === paras[i] && cachedCounts[i] != null) {
        counts[i] = cachedCounts[i];
        continue;
      }
      mirror.textContent = paras[i].length ? paras[i] : ' ';
      counts[i] = Math.max(1, Math.round(mirror.offsetHeight / lineHeight));
    }

    cachedParas = paras;
    cachedCounts = counts;

    let totalLines = 0;
    for (let i = 0; i < counts.length; i++) totalLines += counts[i];

    // Which paragraph is the caret in, and how far into it?
    const pos = textarea.selectionEnd ?? value.length;
    let index = 0;
    let consumed = 0;
    while (index < paras.length - 1 && consumed + paras[index].length < pos) {
      consumed += paras[index].length + 1;
      index += 1;
    }
    const offset = Math.max(0, Math.min(paras[index].length, pos - consumed));

    let linesBefore = 0;
    for (let i = 0; i < index; i++) linesBefore += counts[i];

    const head = paras[index].slice(0, offset);
    const tail = paras[index].slice(offset);

    mirror.textContent = '';
    if (head) mirror.appendChild(document.createTextNode(head));
    const marker = document.createElement('span');
    marker.textContent = '\u200b';
    mirror.appendChild(marker);
    mirror.appendChild(document.createTextNode(tail.length ? tail : '\u200b'));

    const markerTop = marker.offsetTop;
    const markerLeft = marker.offsetLeft;

    return {
      top: linesBefore * lineHeight + markerTop,
      left: markerLeft,
      lineHeight,
      charWidth: cachedCharWidth,
      lineIndex: linesBefore + Math.round(markerTop / lineHeight),
      column: Math.round(markerLeft / cachedCharWidth),
      totalLines,
      contentHeight: totalLines * lineHeight,
    };
  }

  measure.reset = reset;
  return measure;
}

/**
 * Advancing the platen.
 *
 * A line break should feel like the carriage stepping, not like a browser
 * smooth-scroll, so the tween is short and eased out. Anything bigger than a
 * few lines (a click into another paragraph, a paste) just snaps.
 */
export function createScroller() {
  let raf = 0;

  function cancel() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function to(el, target, duration = 110) {
    if (!el) return;
    cancel();
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    const dest = Math.max(0, Math.min(max, target));
    const from = el.scrollTop;
    const delta = dest - from;

    if (Math.abs(delta) < 0.6) {
      el.scrollTop = dest;
      return;
    }
    if (duration <= 0 || Math.abs(delta) > 2600) {
      el.scrollTop = dest;
      return;
    }

    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.scrollTop = from + delta * eased;
      if (p < 1) raf = requestAnimationFrame(step);
      else raf = 0;
    };
    raf = requestAnimationFrame(step);
  }

  to.cancel = cancel;
  return to;
}
