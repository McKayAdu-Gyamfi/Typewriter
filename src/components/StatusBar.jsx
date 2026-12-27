import { formatClock } from '../lib/store';

export default function StatusBar({ hidden, words, sessionWords, elapsed, goal, saved }) {
  const minutes = elapsed / 60000;
  const wpm = minutes > 0.25 ? Math.round(sessionWords / minutes) : null;
  const progress = goal > 0 ? Math.min(1, sessionWords / goal) : 0;
  const hit = goal > 0 && sessionWords >= goal;

  return (
    <div
      className={`chrome${hidden ? ' chrome-hidden' : ''} pointer-events-none safe-bottom absolute inset-x-0 bottom-0 z-30 flex justify-center p-5`}
    >
      <div className="flex items-center gap-4 text-[11px] tabular-nums text-[var(--ink-soft)]">
        {goal > 0 ? (
          <span className="flex items-center gap-2">
            <span
              className="relative block h-[2px] w-[56px] overflow-hidden rounded-full"
              style={{ background: 'var(--rule)' }}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-500"
                style={{
                  width: `${progress * 100}%`,
                  background: hit ? 'var(--accent)' : 'var(--ink-soft)',
                }}
              />
            </span>
            <span style={hit ? { color: 'var(--accent)' } : undefined}>
              {sessionWords.toLocaleString()}/{goal.toLocaleString()}
            </span>
          </span>
        ) : (
          <span>{words.toLocaleString()} words</span>
        )}

        <span className="opacity-40">·</span>
        <span>{formatClock(elapsed)}</span>

        {wpm != null ? (
          <>
            <span className="opacity-40">·</span>
            <span>{wpm} wpm</span>
          </>
        ) : null}

        <span className="opacity-40">·</span>
        <span className="transition-opacity duration-500" style={{ opacity: saved ? 0.55 : 1 }}>
          {saved ? 'saved' : 'typing…'}
        </span>
      </div>
    </div>
  );
}
