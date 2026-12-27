export function Section({ title, children }) {
  return (
    <section className="px-6 py-5">
      <h3 className="mb-4 text-[10px] uppercase tracking-[0.22em] text-[var(--ink-soft)]">{title}</h3>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function Row({ label, hint, children, align = 'center' }) {
  return (
    <div className={`flex ${align === 'top' ? 'items-start' : 'items-center'} justify-between gap-5`}>
      <div className="min-w-0">
        <div className="text-[13px] text-[var(--ink)]">{label}</div>
        {hint ? <div className="mt-0.5 text-[11px] leading-snug text-[var(--ink-soft)]">{hint}</div> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative h-[20px] w-[34px] rounded-full border transition-colors duration-200"
      style={{
        borderColor: checked ? 'var(--accent)' : 'var(--rule)',
        background: checked ? 'color-mix(in srgb, var(--accent) 18%, transparent)' : 'transparent',
      }}
    >
      <span
        className="absolute top-[2.5px] h-[13px] w-[13px] rounded-full transition-all duration-200"
        style={{
          left: checked ? '17px' : '3px',
          background: checked ? 'var(--accent)' : 'var(--ink-soft)',
        }}
      />
    </button>
  );
}

export function Range({ value, min, max, step = 1, onChange, format }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-[116px]"
      />
      <span className="w-[42px] text-right text-[11px] tabular-nums text-[var(--ink-soft)]">
        {format ? format(value) : value}
      </span>
    </div>
  );
}

export function Segmented({ value, options, onChange }) {
  return (
    <div
      className="flex overflow-hidden rounded-[8px] border"
      style={{ borderColor: 'var(--rule)' }}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className="px-2.5 py-1 text-[11px] transition-colors duration-150"
            style={{
              background: on ? 'color-mix(in srgb, var(--ink) 9%, transparent)' : 'transparent',
              color: on ? 'var(--ink)' : 'var(--ink-soft)',
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Sheet({ side = 'right', open, onClose, title, children, footer }) {
  const edge = side === 'right' ? 'right-0 border-l' : 'left-0 border-r';
  const hidden = side === 'right' ? 'translate-x-full' : '-translate-x-full';
  return (
    <>
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        style={{ background: 'color-mix(in srgb, var(--paper) 55%, transparent)' }}
      />
      <aside
        className={`panel fixed top-0 z-50 flex h-full w-[min(92vw,340px)] flex-col ${edge} transition-transform duration-[380ms] ${
          open ? 'translate-x-0' : hidden
        }`}
        style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
        aria-hidden={!open}
      >
        <header className="flex items-center justify-between px-6 pb-4 pt-6">
          <h2 className="text-[11px] uppercase tracking-[0.24em] text-[var(--ink-mid)]">{title}</h2>
          <button type="button" onClick={onClose} className="ghost-btn p-1.5" aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        <div className="hairline mx-6 h-px" />
        <div className="no-scrollbar flex-1 overflow-y-auto pb-6">{children}</div>
        {footer ? (
          <>
            <div className="hairline mx-6 h-px" />
            <div className="px-6 py-4">{footer}</div>
          </>
        ) : null}
      </aside>
    </>
  );
}
