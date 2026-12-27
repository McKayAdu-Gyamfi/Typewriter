export default function Toast({ toast, onAction }) {
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center p-7">
      <div className="toast rise pointer-events-auto flex items-center gap-4 rounded-[10px] px-4 py-2.5 text-[12px] text-[var(--ink-mid)]">
        <span>{toast.message}</span>
        {toast.action ? (
          <button
            type="button"
            onClick={onAction}
            className="tracking-wide underline-offset-4 hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            {toast.action}
          </button>
        ) : null}
      </div>
    </div>
  );
}
