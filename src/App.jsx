import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Editor from './components/Editor';
import TopBar from './components/TopBar';
import StatusBar from './components/StatusBar';
import SettingsPanel from './components/SettingsPanel';
import LibraryPanel from './components/LibraryPanel';
import Studio from './components/Studio';
import Toast from './components/Toast';
import { STOCKS, byId } from './lib/finishes';
import { initAudio, setAmbience, setAmbienceLevel } from './lib/audio';
import {
  DEFAULT_PREFS,
  countWords,
  deriveTitle,
  loadDocs,
  loadPrefs,
  newDoc,
  savePrefs,
  saveDocs,
} from './lib/store';

const IDLE_MS = 120000; // stop the session clock after two minutes of nothing

// The paper decides the mood of the furniture around it.
const UI_THEME = {
  ivory: 'paper',
  bone: 'paper',
  onion: 'paper',
  manila: 'sepia',
  kraft: 'sepia',
  carbon: 'night',
};

export default function App() {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [docs, setDocs] = useState(loadDocs);
  const [activeId, setActiveId] = useState(() => docs[0].id);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [saved, setSaved] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [sessionWords, setSessionWords] = useState(0);
  const [toast, setToast] = useState(null);
  const [printJob, setPrintJob] = useState(null);

  const editorApi = useRef(null);
  const toastTimer = useRef(0);
  const hideTimer = useRef(0);
  const savedTimer = useRef(0);
  const hasTyped = useRef(false);
  const lastActivity = useRef(0);
  const session = useRef({ accumulated: 0, baseline: null });

  const doc = useMemo(
    () => docs.find((d) => d.id === activeId) ?? docs[0],
    [docs, activeId],
  );
  const words = useMemo(() => countWords(doc.text), [doc.text]);

  /* ---------------------------------------------------------- preferences */

  const set = useCallback((patch) => {
    setPrefs((p) => {
      const next = { ...p, ...patch };
      savePrefs(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const stock = byId(STOCKS, prefs.stock);
    const root = document.documentElement;
    root.dataset.theme = UI_THEME[stock.id] ?? 'paper';
    root.style.setProperty('--sheet', stock.sheet);
    root.style.setProperty('--ink', stock.ink);
    root.style.setProperty('--tooth', String(stock.tooth));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', stock.sheet);
  }, [prefs.stock]);

  /* --------------------------------------------------------------- audio */

  useEffect(() => {
    const wake = () => initAudio();
    window.addEventListener('keydown', wake, { capture: true });
    window.addEventListener('pointerdown', wake, { capture: true });
    return () => {
      window.removeEventListener('keydown', wake, { capture: true });
      window.removeEventListener('pointerdown', wake, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (!prefs.sound) {
      setAmbience('none');
      return;
    }
    setAmbience(prefs.ambience, prefs.ambienceLevel);
  }, [prefs.ambience, prefs.sound]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setAmbienceLevel(prefs.ambienceLevel);
  }, [prefs.ambienceLevel]);

  /* ------------------------------------------------------------ the page */

  const persist = useCallback(
    (text) => {
      setDocs((list) => {
        const next = list.map((d) =>
          d.id === activeId
            ? { ...d, text, title: deriveTitle(text), updated: Date.now() }
            : d,
        );
        saveDocs(next);
        return next;
      });
      clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setSaved(true), 420);
    },
    [activeId],
  );

  const onTextChange = useCallback(
    (text) => {
      if (session.current.baseline == null) session.current.baseline = 0;
      persist(text);
      const total =
        session.current.accumulated +
        Math.max(0, countWords(text) - session.current.baseline);
      setSessionWords(total);
    },
    [persist],
  );

  const onActivity = useCallback(() => {
    hasTyped.current = true;
    lastActivity.current = Date.now();
    setSaved(false);
    setChromeVisible(false);
    if (session.current.baseline == null) {
      session.current.baseline = countWords(doc.text);
    }
  }, [doc.text]);

  // The session clock only runs while you are actually at the keys.
  useEffect(() => {
    const id = setInterval(() => {
      if (!hasTyped.current) return;
      if (Date.now() - lastActivity.current > IDLE_MS) return;
      setElapsed((e) => e + 1000);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  /* --------------------------------------------------------- the furniture */

  const panelOpen = settingsOpen || libraryOpen || studioOpen;

  const openStudio = useCallback(() => {
    setSettingsOpen(false);
    setLibraryOpen(false);
    setStudioOpen(true);
  }, []);

  useEffect(() => {
    const onMove = () => {
      setChromeVisible(true);
      clearTimeout(hideTimer.current);
      if (!hasTyped.current) return;
      hideTimer.current = setTimeout(() => setChromeVisible(false), 2600);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchstart', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchstart', onMove);
      clearTimeout(hideTimer.current);
    };
  }, []);

  /* -------------------------------------------------------------- actions */

  const say = useCallback((message, action = null, onAction = null) => {
    clearTimeout(toastTimer.current);
    setToast({ message, action, onAction });
    toastTimer.current = setTimeout(() => setToast(null), action ? 6500 : 2600);
  }, []);

  // The export is a print: the exact text, laid out on the exact sheet you were
  // writing on (same paper, ink, type size, leading and measure), so what comes
  // out — on paper or as a PDF — is the page itself, not a plain-text stand-in.
  const exportDoc = useCallback(
    (d) => {
      const text = d.text ?? '';
      if (!text.trim()) {
        say('Nothing on the page yet.');
        return;
      }
      setPrintJob({ text });
    },
    [say],
  );

  useEffect(() => {
    if (!printJob) return undefined;
    // Two frames: one to commit the export sheet into the DOM, one to let the
    // browser finish layout and paint before the print snapshot is taken.
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        window.print();
      });
    });
    const clear = () => setPrintJob(null);
    window.addEventListener('afterprint', clear);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.removeEventListener('afterprint', clear);
    };
  }, [printJob]);

  const createDoc = useCallback(() => {
    editorApi.current?.flush();
    const fresh = newDoc();
    setDocs((list) => {
      const next = [fresh, ...list];
      saveDocs(next);
      return next;
    });
    // carry the session across, banking what the old page earned
    const current = countWords(doc.text);
    if (session.current.baseline != null) {
      session.current.accumulated += Math.max(0, current - session.current.baseline);
    }
    session.current.baseline = 0;
    setActiveId(fresh.id);
    setLibraryOpen(false);
  }, [doc.text]);

  const selectDoc = useCallback(
    (id) => {
      if (id === activeId) {
        setLibraryOpen(false);
        return;
      }
      editorApi.current?.flush();
      const current = countWords(doc.text);
      if (session.current.baseline != null) {
        session.current.accumulated += Math.max(0, current - session.current.baseline);
      }
      const target = docs.find((d) => d.id === id);
      session.current.baseline = countWords(target?.text ?? '');
      setActiveId(id);
      setLibraryOpen(false);
    },
    [activeId, doc.text, docs],
  );

  const restoreDoc = useCallback((removed) => {
    setDocs((list) => {
      if (list.some((d) => d.id === removed.id)) return list;
      const next = [removed, ...list];
      saveDocs(next);
      return next;
    });
    setActiveId(removed.id);
    setToast(null);
  }, []);

  const deleteDoc = useCallback(
    (id) => {
      const removed = docs.find((d) => d.id === id);
      setDocs((list) => {
        if (list.length <= 1) return list;
        const next = list.filter((d) => d.id !== id);
        saveDocs(next);
        if (id === activeId) setActiveId(next[0].id);
        return next;
      });
      if (removed && docs.length > 1) {
        say(`Took away “${removed.title || 'Untitled'}”`, 'put it back', () => restoreDoc(removed));
      }
    },
    [activeId, docs, restoreDoc, say],
  );

  const resetPrefs = useCallback(() => {
    savePrefs(DEFAULT_PREFS);
    setPrefs(DEFAULT_PREFS);
  }, []);

  /* ------------------------------------------------------------ shortcuts */

  useEffect(() => {
    const onKey = (e) => {
      const mod = e.metaKey || e.ctrlKey;

      if (e.key === 'Escape') {
        if (panelOpen) {
          setSettingsOpen(false);
          setLibraryOpen(false);
          setStudioOpen(false);
          editorApi.current?.focus();
        } else {
          setChromeVisible((v) => !v);
        }
        return;
      }

      if (!mod) return;
      const k = e.key.toLowerCase();

      if (k === 's') {
        e.preventDefault();
        editorApi.current?.flush();
        exportDoc({ ...doc, text: editorApi.current?.getText() ?? doc.text });
      } else if (k === 'n') {
        e.preventDefault();
        createDoc();
      } else if (k === ',') {
        e.preventDefault();
        setLibraryOpen(false);
        setSettingsOpen((v) => !v);
      } else if (k === '/') {
        e.preventDefault();
        setSettingsOpen(false);
        setLibraryOpen((v) => !v);
      } else if (k === 'e') {
        e.preventDefault();
        set({ compose: !prefs.compose });
      } else if (k === 't') {
        e.preventDefault();
        setStudioOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [createDoc, doc, exportDoc, panelOpen, prefs.compose, set]);

  useEffect(() => {
    const flush = () => editorApi.current?.flush();
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', flush);
    // A republish reloads the page under the writer; commit before it does.
    window.claude?.hot?.snapshot?.(() => {
      flush();
      return {};
    });
    return () => {
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', flush);
      clearTimeout(toastTimer.current);
    };
  }, []);

  /* --------------------------------------------------------------- render */

  const hidden = !chromeVisible && !panelOpen;

  return (
    <>
    <main className="surface relative h-full w-full overflow-hidden">
      <Editor
        prefs={prefs}
        doc={doc}
        apiRef={editorApi}
        onTextChange={onTextChange}
        onActivity={onActivity}
        onOpenStudio={openStudio}
      />

      <TopBar
        words={words}
        hidden={hidden}
        prefs={prefs}
        title={doc.title || 'Untitled'}
        onToggleSound={() => set({ sound: !prefs.sound })}
        onToggleFlash={() => set({ flash: !prefs.flash })}
        onOpenSettings={() => {
          setLibraryOpen(false);
          setSettingsOpen(true);
        }}
        onOpenLibrary={() => {
          setSettingsOpen(false);
          setLibraryOpen(true);
        }}
        onToggleCompose={() => set({ compose: !prefs.compose })}
      />

      <StatusBar
        hidden={hidden}
        words={words}
        sessionWords={sessionWords}
        elapsed={elapsed}
        goal={prefs.goal}
        saved={saved}
      />

      <SettingsPanel
        open={settingsOpen}
        onClose={() => {
          setSettingsOpen(false);
          editorApi.current?.focus();
        }}
        prefs={prefs}
        set={set}
        onReset={resetPrefs}
        onOpenStudio={openStudio}
      />

      <Studio
        open={studioOpen}
        onClose={() => {
          setStudioOpen(false);
          editorApi.current?.focus();
        }}
        prefs={prefs}
        set={set}
      />

      <LibraryPanel
        open={libraryOpen}
        onClose={() => {
          setLibraryOpen(false);
          editorApi.current?.focus();
        }}
        docs={docs}
        activeId={activeId}
        onSelect={selectDoc}
        onNew={createDoc}
        onDelete={deleteDoc}
        onExport={exportDoc}
      />

      <Toast
        toast={toast}
        onAction={() => {
          toast?.onAction?.();
        }}
      />
    </main>

    {/* Invisible on screen; this is what the browser's print/PDF sees — the
        exact text, on a page styled exactly like the one you were writing on. */}
    {printJob ? (
      <div className="export-sheet" style={{ background: 'var(--sheet)', color: 'var(--ink)' }}>
        <div className="relative">
          <div
            className="tooth pointer-events-none absolute inset-0"
            data-dark={byId(STOCKS, prefs.stock).dark ? 'true' : undefined}
          />
          <div
            className="relative mx-auto px-6 py-16"
            style={{
              width: `min(100% - 2rem, calc(${prefs.measure} * (1ch + 0.012em) + 3rem + 2px))`,
              fontSize: 'var(--type-size)',
              '--type-size': `${prefs.typeSize}px`,
              '--type-leading': prefs.leading,
            }}
          >
            <div className="type-metrics">{printJob.text}</div>
          </div>
        </div>
      </div>
    ) : null}
    </>
  );
}
