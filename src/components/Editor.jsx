import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createMeasurer, createScroller } from '../lib/measure';
import { playSound } from '../lib/audio';
import Carriage, { Flash, carriageGeometry } from './Carriage';
import { STOCKS, byId } from '../lib/finishes';

const FADE = {
  none: null,
  soft: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 19%, rgba(0,0,0,1) 100%)',
  deep: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 5%, rgba(0,0,0,1) 36%, rgba(0,0,0,1) 100%)',
};

export default function Editor({ prefs, doc, apiRef, onTextChange, onActivity, onOpenStudio }) {
  const pageRef = useRef(null);
  const scrollRef = useRef(null);
  const taRef = useRef(null);
  const mirrorRef = useRef(null);
  const columnRef = useRef(null);

  const measure = useMemo(() => createMeasurer(), []);
  const scrollTo = useMemo(() => createScroller(), []);

  const [page, setPage] = useState({ w: 0, h: 0 });
  const [caret, setCaret] = useState(null);
  const [focused, setFocused] = useState(false);
  const [striking, setStriking] = useState(false);
  const [strikeSeq, setStrikeSeq] = useState(0);

  const bell = useRef({ line: -1, rung: false });
  const strikeTimer = useRef(0);
  const flushTimer = useRef(0);
  const lastEmitted = useRef('');

  const anchorPx = Math.round(page.h * prefs.anchor);

  /* ------------------------------------------------------- text plumbing */

  const emit = useCallback(
    (immediate = false) => {
      const ta = taRef.current;
      if (!ta) return;
      const value = ta.value;
      if (value === lastEmitted.current) return;
      const send = () => {
        lastEmitted.current = value;
        onTextChange(value);
      };
      clearTimeout(flushTimer.current);
      if (immediate) send();
      else flushTimer.current = setTimeout(send, 260);
    },
    [onTextChange],
  );

  const sync = useCallback(
    ({ animate = true, ring = false } = {}) => {
      const ta = taRef.current;
      const mirror = mirrorRef.current;
      const scroller = scrollRef.current;
      if (!ta || !mirror || !scroller) return null;

      const m = measure(ta, mirror);
      if (!m) return null;

      ta.style.height = `${Math.max(m.lineHeight, m.contentHeight)}px`;

      // where the caret sits across the page, for the carriage to follow
      let carriageX = m.left;
      const pageEl = pageRef.current;
      if (pageEl) {
        carriageX = ta.getBoundingClientRect().left - pageEl.getBoundingClientRect().left + m.left;
      }
      setCaret({ ...m, carriageX });
      scrollTo(scroller, m.top, animate ? 110 : 0);

      if (m.lineIndex !== bell.current.line) bell.current = { line: m.lineIndex, rung: false };
      if (ring && prefs.marginBell && !bell.current.rung && m.column >= prefs.measure - 8) {
        bell.current.rung = true;
        playSound('bell', 0, prefs.volume * 0.45);
      }
      return m;
    },
    [measure, scrollTo, prefs.marginBell, prefs.measure, prefs.volume],
  );

  /* ------------------------------------------------------------- effects */

  useLayoutEffect(() => {
    const el = pageRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(() => setPage({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setPage({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    measure.reset();
    const id = requestAnimationFrame(() => sync({ animate: false }));
    return () => cancelAnimationFrame(id);
  }, [measure, sync, prefs.typeSize, prefs.leading, prefs.measure, anchorPx, page.h, page.w]);

  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.value = doc.text || '';
    lastEmitted.current = ta.value;
    measure.reset();
    bell.current = { line: -1, rung: false };
    const end = ta.value.length;
    try {
      ta.setSelectionRange(end, end);
    } catch {
      /* ignore */
    }
    sync({ animate: false });
    if (navigator.userActivation?.hasBeenActive !== false) {
      ta.focus({ preventScroll: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.id]);

  useEffect(
    () => () => {
      clearTimeout(flushTimer.current);
      clearTimeout(strikeTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!apiRef) return undefined;
    apiRef.current = {
      focus: () => taRef.current?.focus({ preventScroll: true }),
      getText: () => taRef.current?.value ?? '',
      flush: () => emit(true),
      setText: (value) => {
        const ta = taRef.current;
        if (!ta) return;
        ta.value = value;
        measure.reset();
        sync({ animate: false });
        emit(true);
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, emit, measure, sync]);

  useEffect(() => {
    const onKey = (e) => {
      const ta = taRef.current;
      if (!ta || document.activeElement === ta) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.length !== 1 && e.key !== 'Enter') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'SELECT') return;
      ta.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ------------------------------------------------------------ handlers */

  const strike = useCallback(() => {
    setStriking(true);
    clearTimeout(strikeTimer.current);
    strikeTimer.current = setTimeout(() => setStriking(false), 700);
    onActivity?.();
  }, [onActivity]);

  const refuse = useCallback(() => {
    if (prefs.sound) playSound('jam', 0, prefs.volume);
    const col = columnRef.current;
    if (!col) return;
    col.classList.remove('nudge');
    void col.offsetWidth;
    col.classList.add('nudge');
  }, [prefs.sound, prefs.volume]);

  const onKeyDown = useCallback(
    (e) => {
      const k = e.key;
      const mod = e.metaKey || e.ctrlKey;

      if (prefs.compose) {
        const undoing = mod && (k === 'z' || k === 'Z' || k === 'y');
        const cutting = mod && (k === 'x' || k === 'X');
        if (k === 'Backspace' || k === 'Delete' || undoing || cutting) {
          e.preventDefault();
          refuse();
          return;
        }
      }

      if (mod || e.altKey) return;

      strike();
      if (k.length === 1) setStrikeSeq((n) => n + 1);
      if (!prefs.sound) return;

      if (k === 'Backspace' || k === 'Delete') playSound('backspace', 0, prefs.volume);
      else if (k === 'Enter') playSound('return', 0, prefs.volume);
      else if (k === ' ') playSound('space', 0, prefs.volume);
      else if (k.length === 1) playSound('key', k.charCodeAt(0), prefs.volume);
    },
    [prefs.compose, prefs.sound, prefs.volume, refuse, strike],
  );

  const onInput = useCallback(() => {
    sync({ ring: true });
    emit();
  }, [emit, sync]);

  const onSelectionChange = useCallback(() => {
    if (striking) return;
    sync({ animate: true });
  }, [striking, sync]);

  const onSurfaceMouseDown = useCallback((e) => {
    if (e.target === taRef.current) return;
    e.preventDefault();
    taRef.current?.focus({ preventScroll: true });
  }, []);

  /* -------------------------------------------------------------- render */

  const typeStyle = {
    '--type-size': `${prefs.typeSize}px`,
    '--type-leading': prefs.leading,
  };

  const mask = FADE[prefs.fade];
  const lineHeight = caret?.lineHeight ?? prefs.typeSize * prefs.leading;
  const { railY } = carriageGeometry(prefs.typeSize, anchorPx, lineHeight);
  const carriageX = caret?.carriageX ?? 0;

  return (
    <div ref={pageRef} className="absolute inset-0">
      {/* the paper, and the light falling on it */}
      <div className="absolute inset-0 overflow-hidden" style={{ background: 'var(--sheet)' }}>
        <div className="tooth pointer-events-none absolute inset-0" />
        {prefs.carriage && prefs.flash ? (
          <Flash
            x={carriageX}
            railY={railY}
            strength={prefs.flashStrength}
            width={page.w}
            darkPaper={!!byId(STOCKS, prefs.stock).dark}
          />
        ) : null}
      </div>

      {/* the writing */}
      <div
        ref={scrollRef}
        onMouseDown={onSurfaceMouseDown}
        className="no-scrollbar absolute inset-0 z-10 overflow-y-auto overflow-x-hidden"
        style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
      >
        <div style={{ paddingTop: anchorPx, paddingBottom: Math.max(0, page.h - anchorPx) }}>
          <div
            ref={columnRef}
            className="relative mx-auto px-6"
            style={{
              width: `min(100% - 2rem, calc(${prefs.measure} * (1ch + 0.012em) + 3rem + 2px))`,
              fontSize: 'var(--type-size)',
              ...typeStyle,
            }}
          >
            <div className="relative">
              <textarea
                ref={taRef}
                onKeyDown={onKeyDown}
                onInput={onInput}
                onSelect={onSelectionChange}
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  emit(true);
                }}
                className={`type-metrics editor${prefs.carriage ? '' : ' native-caret'}`}
                spellCheck="false"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="sentences"
                placeholder="The rain was heavy…"
                aria-label="Your page"
              />

              {!prefs.carriage && caret && focused ? (
                <div
                  className={`caret${striking ? '' : ' blink'}`}
                  style={{
                    width: `${Math.max(7, caret.charWidth)}px`,
                    height: '2px',
                    transform: `translate(${caret.left}px, ${
                      caret.top + (caret.lineHeight - prefs.typeSize) / 2 + prefs.typeSize * 0.88
                    }px)`,
                  }}
                />
              ) : null}

              <div ref={mirrorRef} className="type-metrics mirror" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* the hardware, over the page and never scrolling */}
      {prefs.carriage && page.h > 0 ? (
        <Carriage
          x={carriageX}
          anchor={anchorPx}
          lineHeight={lineHeight}
          typeSize={prefs.typeSize}
          prefs={prefs}
          striking={striking}
          strikeSeq={strikeSeq}
          focused={focused}
          onOpenStudio={onOpenStudio}
          overhang={26}
        />
      ) : null}
    </div>
  );
}
