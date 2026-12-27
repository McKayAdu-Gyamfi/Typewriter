import { Sheet } from './Controls';
import Icon from './Icons';
import { countWords, formatDate } from '../lib/store';

export default function LibraryPanel({ open, onClose, docs, activeId, onSelect, onNew, onDelete, onExport }) {
  const ordered = [...docs].sort((a, b) => b.updated - a.updated);

  return (
    <Sheet
      side="left"
      open={open}
      onClose={onClose}
      title="Your pages"
      footer={
        <button
          type="button"
          onClick={onNew}
          className="ghost-btn flex w-full items-center justify-center gap-2 py-2 text-[11px] tracking-wide"
        >
          <Icon name="plus" size={13} />
          <span>a fresh page</span>
        </button>
      }
    >
      <ul className="px-3 py-3">
        {ordered.map((d) => {
          const active = d.id === activeId;
          const words = countWords(d.text);
          return (
            <li key={d.id}>
              <div
                className="group flex items-start gap-2 rounded-[9px] px-3 py-2.5 transition-colors duration-150"
                style={{
                  background: active ? 'color-mix(in srgb, var(--ink) 7%, transparent)' : 'transparent',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(d.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div
                    className="truncate text-[13px]"
                    style={{ color: active ? 'var(--ink)' : 'var(--ink-mid)' }}
                  >
                    {d.title || 'Untitled'}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[10px] text-[var(--ink-soft)]">
                    <span className="tabular-nums">{words.toLocaleString()} words</span>
                    <span className="opacity-40">·</span>
                    <span>{formatDate(d.updated)}</span>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => onExport(d)}
                    className="ghost-btn p-1.5"
                    aria-label={`Export ${d.title}`}
                    title="Export"
                  >
                    <Icon name="download" size={13} />
                  </button>
                  {docs.length > 1 ? (
                    <button
                      type="button"
                      onClick={() => onDelete(d.id)}
                      className="ghost-btn p-1.5"
                      aria-label={`Delete ${d.title}`}
                      title="Delete"
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}
