import { createContext, useEffect, useState } from 'react';

export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext.Provider value={setToast}>
      {children}
      {toast && (
        <div className="fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-md items-start gap-3 rounded-xl bg-slate-900 p-4 text-sm text-white shadow-lg sm:inset-x-auto sm:right-6">
          <p role={toast.kind === 'error' ? 'alert' : 'status'} className="flex-1">{toast.message}</p>
          <button type="button" className="rounded px-1 text-slate-300 hover:text-white" onClick={() => setToast(null)}>
            Dismiss
          </button>
        </div>
      )}
    </ToastContext.Provider>
  );
}
