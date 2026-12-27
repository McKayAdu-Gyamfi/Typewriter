import { useMemo, useState } from 'react';
import { PUCKS, PUCK_GROUPS, RAILS, STOCKS, TINTS, byId, faceStyle } from '../lib/finishes';
import { Range, Toggle } from './Controls';

/* ----------------------------------------------------------- swatch art */

function RailSwatch({ finish }) {
  return (
    <div className="relative h-[13px] w-full">
      <div
        className="absolute inset-x-[7px] top-1/2 h-[9px] -translate-y-1/2 rounded-full"
        style={{
          background: finish.background,
          boxShadow: finish.glow
            ? `${finish.glow}, inset 0 -1px 2px rgba(0,0,0,0.4)`
            : 'inset 0 -1px 2px rgba(0,0,0,0.35)',
        }}
      />
      <span className="swatch-cap" style={{ left: 0, background: finish.background }} />
      <span className="swatch-cap" style={{ right: 0, background: finish.background }} />
    </div>
  );
}

function PuckSwatch({ finish, tint }) {
  const face = faceStyle(finish, tint);
  return (
    <div
      className="relative h-[26px] w-[48px] overflow-hidden rounded-[12px]"
      style={{
        ...face,
        boxShadow: finish.glow
          ? `${finish.glow}, inset 0 1px 0 rgba(255,255,255,0.28)`
          : 'inset 0 1px 0 rgba(255,255,255,0.24), 0 3px 8px -4px rgba(0,0,0,0.6)',
      }}
    >
      {face['--tint'] ? (
        <span className="puck-tint rounded-[12px]" style={{ background: face['--tint'] }} />
      ) : null}
      <span className="puck-sheen rounded-[12px]" />
      {finish.glass ? <span className="puck-glass rounded-[12px]" /> : null}
    </div>
  );
}

/* ------------------------------------------------------------- preview */

function Preview({ prefs, label }) {
  const rail = byId(RAILS, prefs.rail);
  const puck = byId(PUCKS, prefs.puck);
  const stock = byId(STOCKS, prefs.stock);
  const face = faceStyle(puck, prefs.puckTint);

  return (
    <div className="preview-case flex flex-col items-center gap-3 rounded-[12px] px-5 py-6">
      <div className="flex w-full items-center gap-3 px-1">
        <span className="h-px flex-1" style={{ background: 'var(--rule)' }} />
        <span className="text-[10px] uppercase tracking-[0.3em] text-[var(--ink-soft)]">studio</span>
        <span className="h-px flex-1" style={{ background: 'var(--rule)' }} />
      </div>

      <div
        className="preview-sheet relative w-full overflow-visible"
        style={{ aspectRatio: '8.5 / 11', background: stock.sheet }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="tooth absolute inset-0" style={{ '--tooth': stock.tooth }} />
          {prefs.flash ? (
            <>
              <div
                className="flash-shade"
                style={{
                  background: `rgba(46,36,20,${(0.3 * prefs.flashStrength).toFixed(3)})`,
                }}
              />
              <div className="flash" style={{ left: '50%', top: '56%', opacity: prefs.flashStrength }}>
                <span className="flash-beam" style={{ left: -119, top: -147, width: 238, height: 147 }} />
                <span className="flash-bloom" style={{ left: -37, top: -24, width: 74, height: 38 }} />
              </div>
            </>
          ) : null}
        </div>

        <p
          className="absolute inset-x-[13%] top-[16%] text-[7px] leading-[2]"
          style={{ color: stock.ink, fontFamily: 'var(--font-type)' }}
        >
          The first time he found me, I was in my wedding dress. The second time was at
        </p>

        {/* the assembly, overhanging the sheet exactly as it does on the page */}
        <div className="absolute inset-x-[-9%] top-[56%]">
          <div
            className="h-[7px] w-full rounded-full"
            style={{
              background: rail.background,
              boxShadow: rail.glow ? rail.glow : 'inset 0 -1px 2px rgba(0,0,0,0.35)',
            }}
          />
        </div>
        <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-[45%]">
          <div
            className="relative h-[19px] w-[38px] overflow-hidden rounded-[9px]"
            style={{
              ...face,
              boxShadow: puck.glow
                ? `${puck.glow}, inset 0 1px 0 rgba(255,255,255,0.3)`
                : 'inset 0 1px 0 rgba(255,255,255,0.26), 0 4px 9px -4px rgba(0,0,0,0.6)',
            }}
          >
            {face['--tint'] ? (
              <span className="puck-tint rounded-[9px]" style={{ background: face['--tint'] }} />
            ) : null}
            <span className="puck-sheen rounded-[9px]" />
            {puck.glass ? <span className="puck-glass rounded-[9px]" /> : null}
          </div>
        </div>
        <div
          className="absolute left-1/2 w-[2px] -translate-x-1/2"
          style={{ top: '48%', height: '8%', background: stock.ink, opacity: 0.5 }}
        />
      </div>

      <div className="text-center">
        <div className="text-[9px] uppercase tracking-[0.26em] text-[var(--ink-soft)]">live preview</div>
        <div className="studio-serif mt-1 text-[16px] italic text-[var(--ink)]">{label}</div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- studio */

const TABS = [
  { id: 'puck', label: 'Puck' },
  { id: 'rail', label: 'Ink rail' },
  { id: 'paper', label: 'Paper' },
];

export default function Studio({ open, onClose, prefs, set }) {
  const [tab, setTab] = useState('puck');

  const label = useMemo(() => {
    if (tab === 'rail') return byId(RAILS, prefs.rail).name;
    if (tab === 'paper') return byId(STOCKS, prefs.stock).name;
    return byId(PUCKS, prefs.puck).name;
  }, [tab, prefs.puck, prefs.rail, prefs.stock]);

  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-[55] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ background: 'rgba(12,10,8,0.55)', backdropFilter: 'blur(3px)' }}
      />

      <div
        className={`fixed inset-0 z-[56] flex items-center justify-center p-4 transition-all duration-[360ms] ${
          open ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.22,1,0.36,1)' }}
        aria-hidden={!open}
      >
        <div
          className="panel flex max-h-full w-[min(100%,860px)] overflow-hidden rounded-[14px] border"
          onClick={(e) => e.stopPropagation()}
        >
          {/* preview rail */}
          <div className="hidden w-[270px] shrink-0 border-r p-5 md:block" style={{ borderColor: 'var(--rule)' }}>
            <Preview prefs={prefs} label={label} />
          </div>

          {/* controls */}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex items-center justify-between px-6 pb-3 pt-5">
              <h2 className="studio-serif text-[19px] tracking-tight text-[var(--ink)]">Typewriter studio</h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-[7px] px-3 py-1.5 text-[12px] text-white transition-opacity hover:opacity-90"
                style={{ background: 'var(--accent)' }}
              >
                Done
              </button>
            </header>

            <nav className="flex gap-5 px-6" style={{ borderBottom: '1px solid var(--rule)' }}>
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className="relative pb-2.5 text-[12px] transition-colors"
                  style={{ color: tab === t.id ? 'var(--ink)' : 'var(--ink-soft)' }}
                >
                  {t.label}
                  {tab === t.id ? (
                    <span
                      className="absolute inset-x-0 -bottom-px h-[1.5px]"
                      style={{ background: 'var(--ink)' }}
                    />
                  ) : null}
                </button>
              ))}
            </nav>

            <div className="no-scrollbar flex-1 overflow-y-auto px-6 py-5">
              {tab === 'puck' ? (
                <div className="space-y-6">
                  {PUCK_GROUPS.map((group) => (
                    <div key={group}>
                      <h3 className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[var(--ink-soft)]">
                        {group}
                      </h3>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2">
                        {PUCKS.filter((p) => p.group === group).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => set({ puck: p.id })}
                            className="finish-cell"
                            data-on={prefs.puck === p.id}
                          >
                            <PuckSwatch finish={p} tint={prefs.puckTint} />
                            <span className="finish-name">{p.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div>
                    <h3 className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[var(--ink-soft)]">
                      Puck colour
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {TINTS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          title={t.name}
                          aria-label={t.name}
                          onClick={() => set({ puckTint: t.id })}
                          className="tint-dot"
                          data-on={prefs.puckTint === t.id}
                          style={{
                            background: t.color ?? 'transparent',
                            borderColor: t.color ? 'transparent' : 'var(--ink-soft)',
                          }}
                        >
                          {t.color ? null : <span className="tint-slash" />}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 border-t pt-5" style={{ borderColor: 'var(--rule)' }}>
                    <div className="flex items-center justify-between gap-5">
                      <div>
                        <div className="text-[13px]">The flash</div>
                        <div className="mt-0.5 text-[11px] text-[var(--ink-soft)]">
                          A lamp on the puck, throwing light up the page.
                        </div>
                      </div>
                      <Toggle
                        checked={prefs.flash}
                        onChange={(v) => set({ flash: v })}
                        label="The flash"
                      />
                    </div>
                    {prefs.flash ? (
                      <div className="flex items-center justify-between gap-5">
                        <div className="text-[13px]">Brightness</div>
                        <Range
                          value={prefs.flashStrength}
                          min={0.15}
                          max={1}
                          step={0.05}
                          onChange={(v) => set({ flashStrength: v })}
                          format={(v) => `${Math.round(v * 100)}%`}
                        />
                      </div>
                    ) : null}
                    <div className="flex items-center justify-between gap-5">
                      <div>
                        <div className="text-[13px]">Show the carriage</div>
                        <div className="mt-0.5 text-[11px] text-[var(--ink-soft)]">
                          Off leaves a plain caret and an empty page.
                        </div>
                      </div>
                      <Toggle
                        checked={prefs.carriage}
                        onChange={(v) => set({ carriage: v })}
                        label="Show the carriage"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              {tab === 'rail' ? (
                <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2">
                  {RAILS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => set({ rail: r.id })}
                      className="finish-cell"
                      data-on={prefs.rail === r.id}
                    >
                      <RailSwatch finish={r} />
                      <span className="finish-name">{r.name}</span>
                    </button>
                  ))}
                </div>
              ) : null}

              {tab === 'paper' ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="mb-3 text-[10px] uppercase tracking-[0.22em] text-[var(--ink-soft)]">
                      Stock
                    </h3>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
                      {STOCKS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => set({ stock: s.id })}
                          className="finish-cell"
                          data-on={prefs.stock === s.id}
                        >
                          <span
                            className="block h-[30px] w-full rounded-[3px] border"
                            style={{ background: s.sheet, borderColor: 'rgba(0,0,0,0.14)' }}
                          />
                          <span className="finish-name">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 border-t pt-5" style={{ borderColor: 'var(--rule)' }}>
                    <div className="flex items-center justify-between gap-5">
                      <div>
                        <div className="text-[13px]">Paper width</div>
                        <div className="mt-0.5 text-[11px] text-[var(--ink-soft)]">
                          Characters to a line, as a typewriter sets its margins.
                        </div>
                      </div>
                      <Range
                        value={prefs.measure}
                        min={40}
                        max={96}
                        step={1}
                        onChange={(v) => set({ measure: v })}
                      />
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
