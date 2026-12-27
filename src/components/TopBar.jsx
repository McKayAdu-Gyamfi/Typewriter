import Icon from './Icons';

export default function TopBar({
  words,
  hidden,
  prefs,
  title,
  onToggleSound,
  onToggleFlash,
  onOpenSettings,
  onOpenLibrary,
  onToggleCompose,
}) {
  const cls = `chrome${hidden ? ' chrome-hidden' : ''}`;

  return (
    <>
      <div className={`${cls} pointer-events-none chrome-top safe-top absolute left-0 top-0 z-30 flex items-center gap-2 p-5`}>
        <button
          type="button"
          onClick={onOpenLibrary}
          className="ghost-btn pointer-events-auto p-1.5"
          aria-label="Your pages"
          title="Your pages"
        >
          <Icon name="pages" />
        </button>
        <span className="max-w-[34vw] truncate text-[11px] tracking-wide text-[var(--ink-soft)]">
          {title}
        </span>
      </div>

      <div className={`${cls} pointer-events-none chrome-top safe-top absolute right-0 top-0 z-30 flex flex-col items-end gap-2.5 p-5`}>
        <div className="flex items-center gap-2.5">
          <span className="text-[11px] tabular-nums tracking-wide text-[var(--ink-soft)]">
            {words.toLocaleString()} {words === 1 ? 'word' : 'words'}
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            className="ghost-btn pointer-events-auto p-1.5"
            aria-label={prefs.sound ? 'Mute the keys' : 'Unmute the keys'}
            title={prefs.sound ? 'Mute the keys' : 'Unmute the keys'}
          >
            <Icon name={prefs.sound ? 'volume' : 'volumeOff'} />
          </button>
          <button
            type="button"
            onClick={onToggleFlash}
            className="ghost-btn pointer-events-auto p-1.5"
            aria-label={prefs.flash ? 'Turn the flash off' : 'Turn the flash on'}
            title={prefs.flash ? 'Turn the flash off' : 'Turn the flash on'}
          >
            <Icon name={prefs.flash ? 'flash' : 'flashOff'} />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="ghost-btn pointer-events-auto p-1.5"
            aria-label="Settings"
            title="Settings"
          >
            <Icon name="sliders" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleCompose}
          data-on={prefs.compose}
          className="ghost-btn pointer-events-auto flex items-center gap-1.5 px-1.5 py-1 text-[11px] tracking-wide"
          title={
            prefs.compose
              ? 'Compose mode on — the carriage will not go back'
              : 'Compose mode off — you may revise freely'
          }
        >
          <span>compose</span>
          <Icon name="pencil" size={13} />
        </button>
      </div>
    </>
  );
}
