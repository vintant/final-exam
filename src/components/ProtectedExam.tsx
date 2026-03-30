"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

// Runs at document level so it fires regardless of which element is focused.
function handleGlobalKey(e: globalThis.KeyboardEvent) {
  const key = e.key.toLowerCase();
  const meta = e.metaKey;   // Cmd on macOS
  const ctrl = e.ctrlKey;
  const alt  = e.altKey;
  const shift = e.shiftKey;
  const mod  = meta || ctrl;

  // ── DevTools ──────────────────────────────────────────────
  // F12
  if (key === "f12") { e.preventDefault(); return; }
  // Ctrl+Shift+I / J / C  (Chrome/Firefox/Edge – Windows/Linux)
  if (ctrl && shift && ["i", "j", "c"].includes(key)) { e.preventDefault(); return; }
  // Cmd+Option+I / J / C  (Chrome/Safari – macOS)
  if (meta && alt && ["i", "j", "c"].includes(key)) { e.preventDefault(); return; }
  // View source: Ctrl+U / Cmd+U
  if (mod && key === "u") { e.preventDefault(); return; }

  // ── Copy / paste / select-all ─────────────────────────────
  if (mod && ["c", "v", "x", "a", "s", "p"].includes(key)) { e.preventDefault(); return; }

  // ── Screenshots – macOS ───────────────────────────────────
  // Cmd+Shift+3/4/5/6  (save to file)
  if (meta && shift && ["3", "4", "5", "6"].includes(key)) { e.preventDefault(); return; }
  // Cmd+Ctrl+Shift+3/4  (save to clipboard)
  if (meta && ctrl && shift && ["3", "4"].includes(key)) { e.preventDefault(); return; }

  // ── Screenshots – Windows ─────────────────────────────────
  // PrintScreen / Alt+PrintScreen
  // (Win+PrintScreen and Win+Shift+S are OS-level and cannot be intercepted)
  if (e.key === "PrintScreen") { e.preventDefault(); return; }
}

const DEVTOOLS_THRESHOLD = 200; // px

type Props = {
  children: ReactNode;
  title?: string;
};

export function ProtectedExam({ children, title = "Final Exam" }: Props) {
  const [devToolsOpen, setDevToolsOpen] = useState(false);

  // Global keyboard blocker
  useEffect(() => {
    document.addEventListener("keydown", handleGlobalKey, true);
    return () => document.removeEventListener("keydown", handleGlobalKey, true);
  }, []);

  // DevTools size-based detection (covers docked devtools)
  useEffect(() => {
    const check = () => {
      const dw = window.outerWidth  - window.innerWidth;
      const dh = window.outerHeight - window.innerHeight;
      setDevToolsOpen(dw > DEVTOOLS_THRESHOLD || dh > DEVTOOLS_THRESHOLD);
    };
    check();
    const id = setInterval(check, 1000);
    window.addEventListener("resize", check);
    return () => { clearInterval(id); window.removeEventListener("resize", check); };
  }, []);

  const stop = useCallback((e: React.SyntheticEvent) => e.preventDefault(), []);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      {/* <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        Vùng dưới chặn chọn chữ, copy/cut/paste và menu chuột phải trên nội dung đề.
        Các phím tắt DevTools và chụp màn hình đã bị chặn ở cấp trình duyệt.
        Chụp màn hình qua OS (Win+Shift+S, camera ngoài) không thể chặn triệt để.
      </p> */}
      <h1 className="mb-6 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
        {title}
      </h1>

      {/* Exam content – hidden when DevTools is detected */}
      <div className="relative">
        <div
          role="region"
          aria-label="Nội dung đề thi"
          className="exam-protected select-none rounded-lg border border-zinc-200 bg-zinc-50 p-6 text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          style={devToolsOpen ? { filter: "blur(12px)" } : undefined}
          onCopy={stop}
          onCut={stop}
          onPaste={stop}
          onContextMenu={stop}
          onDragStart={stop}
        >
          {children}
        </div>

        {devToolsOpen && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-zinc-900/80">
            <p className="text-center text-lg font-semibold text-white px-6">
              Vui lòng đóng DevTools để xem nội dung đề thi.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
