import { Range, Row, Section, Segmented, Sheet, Toggle } from './Controls';
import { DEFAULT_PREFS } from '../lib/store';
import Icon from './Icons';

const AMBIENCE = [
  { value: 'none', label: 'Off' },
  { value: 'rain', label: 'Rain' },
  { value: 'fire', label: 'Fire' },
  { value: 'wind', label: 'Wind' },
];

export default function SettingsPanel({ open, onClose, prefs, set, onReset, onOpenStudio }) {
  const pct = (v) => `${Math.round(v * 100)}%`;

  return (
    <Sheet
      side="right"
      open={open}
      onClose={onClose}
      title="The machine"
      footer={
        <button
          type="button"
          onClick={onReset}
          className="ghost-btn w-full py-2 text-[11px] tracking-wide"
        >
          restore factory settings
        </button>
      }
    >
      <Section title="Sound">
        <Row label="Key sounds" hint="A typebar, a frame, and the thud of the platen.">
          <Toggle checked={prefs.sound} onChange={(v) => set({ sound: v })} label="Key sounds" />
        </Row>
        <Row label="Volume">
          <Range
            value={prefs.volume}
            min={0}
            max={1.2}
            step={0.05}
            onChange={(v) => set({ volume: v })}
            format={pct}
          />
        </Row>
        <Row label="Margin bell" hint="Rings eight characters from the right edge.">
          <Toggle
            checked={prefs.marginBell}
            onChange={(v) => set({ marginBell: v })}
            label="Margin bell"
          />
        </Row>
        <Row label="Ambience" align="top">
          <Segmented
            value={prefs.ambience}
            options={AMBIENCE}
            onChange={(v) => set({ ambience: v })}
          />
        </Row>
        {prefs.ambience !== 'none' ? (
          <Row label="Ambience level">
            <Range
              value={prefs.ambienceLevel}
              min={0}
              max={1}
              step={0.05}
              onChange={(v) => set({ ambienceLevel: v })}
              format={pct}
            />
          </Row>
        ) : null}
      </Section>

      <div className="hairline mx-6 h-px" />

      <Section title="The machine">
        <button
          type="button"
          onClick={onOpenStudio}
          className="studio-link flex w-full items-center justify-between gap-4 rounded-[10px] px-4 py-3 text-left"
        >
          <span>
            <span className="block text-[13px] text-[var(--ink)]">Typewriter studio</span>
            <span className="mt-0.5 block text-[11px] text-[var(--ink-soft)]">
              The puck, the ink rail, the paper and the flash.
            </span>
          </span>
          <Icon name="pencil" size={15} />
        </button>
        <Row label="The flash" hint="The lamp on the puck.">
          <Toggle checked={prefs.flash} onChange={(v) => set({ flash: v })} label="The flash" />
        </Row>
      </Section>

      <div className="hairline mx-6 h-px" />

      <Section title="The page">
        <Row label="Type size">
          <Range
            value={prefs.typeSize}
            min={13}
            max={26}
            step={1}
            onChange={(v) => set({ typeSize: v })}
            format={(v) => `${v}px`}
          />
        </Row>
        <Row label="Leading">
          <Range
            value={prefs.leading}
            min={1.4}
            max={2.6}
            step={0.1}
            onChange={(v) => set({ leading: v })}
            format={(v) => v.toFixed(1)}
          />
        </Row>
      </Section>

      <div className="hairline mx-6 h-px" />

      <Section title="Writing">
        <Row
          label="Live line"
          hint="Where the line you are typing sits on the screen. The page moves; your eyes do not."
        >
          <Range
            value={prefs.anchor}
            min={0.35}
            max={0.9}
            step={0.01}
            onChange={(v) => set({ anchor: v })}
            format={pct}
          />
        </Row>
        <Row
          label="Compose mode"
          hint="Forward only. No backspace, no undo — the way a real one works."
        >
          <Toggle
            checked={prefs.compose}
            onChange={(v) => set({ compose: v })}
            label="Compose mode"
          />
        </Row>
        <Row label="Session goal" hint="Words in this sitting. Zero to turn it off.">
          <Range
            value={prefs.goal}
            min={0}
            max={3000}
            step={50}
            onChange={(v) => set({ goal: v })}
          />
        </Row>
      </Section>

      <div className="hairline mx-6 h-px" />

      <Section title="Keys">
        <dl className="space-y-2 text-[11px] text-[var(--ink-soft)]">
          {[
            ['Ctrl S', 'export this page'],
            ['Ctrl N', 'a fresh page'],
            ['Ctrl ,', 'settings'],
            ['Ctrl /', 'your pages'],
            ['Ctrl T', 'typewriter studio'],
            ['Ctrl E', 'compose mode'],
            ['Esc', 'close, then hide the furniture'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="tracking-wide text-[var(--ink-mid)]">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <p className="px-6 pt-2 text-[10px] leading-relaxed text-[var(--ink-soft)]">
        Everything you write stays in this browser. Defaults: {DEFAULT_PREFS.measure} characters,{' '}
        {DEFAULT_PREFS.typeSize}px, live line at {Math.round(DEFAULT_PREFS.anchor * 100)}%.
      </p>
      <div className="h-2" />
    </Sheet>
  );
}
