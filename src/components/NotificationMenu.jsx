import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { severityStyles } from '../data/alerts';
import { useBackend } from '../context/BackendContext';

export default function NotificationMenu() {
  const [open, setOpen] = useState(false);
  const { alerts } = useBackend();
  const activeAlerts = useMemo(
    () => (alerts || []).filter((a) => a?.read === false),
    [alerts]
  );
  const criticalCount = useMemo(
    () => activeAlerts.filter((alert) => alert.severity === 'high').length,
    [activeAlerts]
  );

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((current) => !current)}
        className="relative w-10 h-10 rounded-xl flex items-center justify-center hover:bg-surface-container-high transition-colors"
        title="Notifications"
        aria-expanded={open}
        aria-label="Open notifications"
      >
        <span className="material-symbols-outlined text-on-surface-variant text-xl">notifications</span>
        {activeAlerts.length > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-red-500 text-white border-2 border-white text-[10px] font-bold flex items-center justify-center">
            {activeAlerts.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-[min(92vw,380px)] bg-white border border-zinc-100 rounded-2xl shadow-2xl shadow-zinc-900/10 p-4 z-50">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-sm font-bold text-on-surface">Notifications</h3>
              <p className="text-[10px] text-on-surface-variant mt-0.5">
                {criticalCount} critical alert{criticalCount === 1 ? '' : 's'} need attention
              </p>
            </div>
            <span className="text-[10px] font-bold bg-red-50 text-red-600 px-2 py-1 rounded-full uppercase tracking-wider">
              {activeAlerts.length} Active
            </span>
          </div>

          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {activeAlerts.slice(0, 4).map((alert) => {
              const severity = alert.severity === 'high' ? 'critical' : (alert.severity || 'warning');
              const style = severityStyles[severity] || severityStyles.warning;

              return (
                <div key={alert.id} className={`flex items-start gap-3 p-3 rounded-xl border ${style.soft}`}>
                  <span className={`material-symbols-outlined text-base mt-0.5 ${style.icon}`}>{alert.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-on-surface truncate">{alert.type}</p>
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${style.dot}`}></span>
                    </div>
                    <p className="text-[10px] text-on-surface-variant mt-0.5 line-clamp-2">{alert.message}</p>
                    <p className="text-[9px] text-on-surface-variant font-medium mt-1">{alert.zone || 'farm'}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            to="/alerts"
            onClick={() => setOpen(false)}
            className="mt-3 w-full py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-black transition-colors flex items-center justify-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">notification_important</span>
            Open Alert Center
          </Link>
        </div>
      )}
    </div>
  );
}
