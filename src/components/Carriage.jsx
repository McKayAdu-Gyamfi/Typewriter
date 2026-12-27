import { useEffect, useRef, useState } from 'react';
import { PUCKS, RAILS, byId, faceStyle } from '../lib/finishes';

/**
 * The carriage: an ink rail across the page, a puck riding it, and the type
 * guide standing on the puck pointing at the character about to land.
 *
 * It never moves vertically — the paper goes up, the carriage stays put.
 * Horizontally it tracks the caret: one hard step per character, and a long
 * sweep home when the line breaks.
 */

export function carriageGeometry(typeSize, anchor, lineHeight) {
  const puckH = Math.round(typeSize * 1.62);
  const puckW = Math.round(typeSize * 3.6);
  const railH = Math.max(5, Math.round(typeSize * 0.44));
  const railY = Math.round(anchor + lineHeight + railH * 0.7 + 6);
  const guideTop = Math.round(anchor + lineHeight * 0.18);
  return { puckH, puckW, railH, railY, guideTop };
}

/**
 * The lamp on the puck. Light has no edges, so this is two soft radials — a
 * tight bloom at the puck and a taller one spreading up the page — scaled to
 * the sheet so a letter and a full-bleed page are lit the same way.
 */
export function Flash({ x, railY, strength = 0.7, width = 800, darkPaper = false }) {
  // A beam, not a pool: the apex sits on the puck and opens about 39° to each
  // side, so the V reaches nearly the full width of the page by the top.
  // The light only throws about half way up the page, and it has no end — it
  // just runs out. The clip-path triangle is half again as tall as the light
  // actually reaches, so the gradient dies before the clip does and the top of
  // the beam is soft while the sides near the puck stay crisp.
  const reach = Math.max(150, Math.round(railY * 0.56));
  const h = Math.round(reach * 1.5);
  const w = Math.round(h * 1.62);
  const bloomW = Math.round(h * 0.52);
  const bloomH = Math.round(h * 0.28);

  // Everything outside the beam falls into shade, near enough evenly — that
  // contrast is most of what reads as light on pale paper. Dark stock has
  // nothing to dim.
  const shade = darkPaper ? 0 : 0.36 * strength;
  const dim = (a) => `rgba(46,36,20,${(shade * a).toFixed(3)})`;

  return (
    <>
      {shade > 0 ? (
        <div
          className="flash-shade"
          style={{
            background: `linear-gradient(to bottom, ${dim(1)} 0%, ${dim(0.92)} 40%, ${dim(
              0.84,
            )} 72%, ${dim(0.88)} 100%)`,
          }}
        />
      ) : null}

      <div className="flash" style={{ transform: `translateX(${x}px)`, top: railY, opacity: strength }}>
        <span className="flash-beam" style={{ width: w, height: h, left: -w / 2, top: -h }} />
        <span
          className="flash-bloom"
          style={{ width: bloomW, height: bloomH, left: -bloomW / 2, top: -Math.round(bloomH * 0.62) }}
        />
      </div>
    </>
  );
}

export default function Carriage({
  x,
  anchor,
  lineHeight,
  typeSize,
  prefs,
  striking,
  strikeSeq = 0,
  focused,
  onOpenStudio,
  overhang = 26,
}) {
  const lastX = useRef(x);
  const guideRef = useRef(null);
  const [sweeping, setSweeping] = useState(false);

  // One jab of the typebar per character. Restarting a CSS animation needs the
  // class taken off and a reflow forced before it goes back on.
  useEffect(() => {
    const el = guideRef.current;
    if (!el || !strikeSeq) return;
    el.classList.remove('striking');
    void el.offsetWidth;
    el.classList.add('striking');
  }, [strikeSeq]);
  const { puckH, puckW, railH, railY, guideTop } = carriageGeometry(typeSize, anchor, lineHeight);

  useEffect(() => {
    const delta = Math.abs(x - lastX.current);
    lastX.current = x;
    if (delta > typeSize * 2.2) {
      setSweeping(true);
      const id = setTimeout(() => setSweeping(false), 280);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [x, typeSize]);

  const rail = byId(RAILS, prefs.rail);
  const puck = byId(PUCKS, prefs.puck);
  const puckFace = faceStyle(puck, prefs.puckTint);
  const tint = puckFace['--tint'];

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <div
        className="absolute"
        style={{ left: -overhang, right: -overhang, top: railY - railH / 2, height: railH }}
      >
        <div
          className="h-full w-full"
          style={{
            background: rail.background,
            borderRadius: railH,
            boxShadow: rail.glow
              ? `${rail.glow}, inset 0 -1px 2px rgba(0,0,0,0.45)`
              : '0 3px 8px -3px rgba(0,0,0,0.5), inset 0 -1px 2px rgba(0,0,0,0.38)',
          }}
        />
        <span className="rail-cap" style={{ left: -railH * 0.22, height: railH * 1.6, width: railH * 0.72, background: rail.background }} />
        <span className="rail-cap" style={{ right: -railH * 0.22, height: railH * 1.6, width: railH * 0.72, background: rail.background }} />
      </div>

      <div
        className={`guide${sweeping ? ' sweeping' : ''}`}
        style={{ transform: `translateX(${x}px)`, top: guideTop, height: railY - guideTop }}
      >
        <div ref={guideRef} className="guide-inner">
          <span
            className={`guide-bar${focused && !striking ? ' breathing' : ''}`}
            style={{ width: Math.round(typeSize * 0.64) }}
          />
          <span className="guide-post" />
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenStudio}
        tabIndex={-1}
        aria-label="Open the typewriter studio"
        title="Typewriter studio"
        className={`puck pointer-events-auto${sweeping ? ' sweeping' : ''}${striking ? ' struck' : ''}`}
        style={{
          transform: `translateX(${x}px)`,
          top: railY - puckH / 2,
          width: puckW,
          height: puckH,
          marginLeft: -puckW / 2,
          borderRadius: puckH / 2.1,
        }}
      >
        <span
          className="puck-face"
          style={{
            ...puckFace,
            borderRadius: puckH / 2.1,
            boxShadow: puck.glow
              ? `${puck.glow}, inset 0 1px 0 rgba(255,255,255,0.3), 0 5px 12px -5px rgba(0,0,0,0.65)`
              : 'inset 0 1px 0 rgba(255,255,255,0.26), 0 5px 12px -5px rgba(0,0,0,0.65)',
          }}
        >
          {tint ? <span className="puck-tint" style={{ background: tint, borderRadius: puckH / 2.1 }} /> : null}
          <span className="puck-sheen" style={{ borderRadius: puckH / 2.1 }} />
          {puck.glass ? <span className="puck-glass" style={{ borderRadius: puckH / 2.1 }} /> : null}
          <span className="puck-dots" style={{ gap: Math.max(2, Math.round(typeSize * 0.16)) }}>
            <i />
            <i />
            <i />
          </span>
        </span>
      </button>
    </div>
  );
}
