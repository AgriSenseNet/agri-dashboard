import { useMemo, useState } from 'react';
import { useBackend } from '../context/BackendContext';

const SEVERITY_STYLE = {
  high: {
    label: 'Critical',
    iconName: 'error',
    iconColor: 'text-red-500',
    badge: 'bg-red-100 text-red-700',
    dot: 'bg-red-500',
    iconBg: 'bg-red-100',
    countColor: 'text-red-500',
  },
  medium: {
    label: 'Warning',
    iconName: 'warning',
    iconColor: 'text-amber-500',
    badge: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-400',
    iconBg: 'bg-amber-100',
    countColor: 'text-amber-500',
  },
  low: {
    label: 'Info',
    iconName: 'info',
    iconColor: 'text-sky-500',
    badge: 'bg-sky-100 text-sky-700',
    dot: 'bg-sky-400',
    iconBg: 'bg-sky-100',
    countColor: 'text-sky-500',
  },
};

const DEFAULT_STYLE = SEVERITY_STYLE.medium;

const fmtType = (type) =>
  type ? type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Alert';

const fmtZone = (zone) =>
  zone ? zone.replace(/^zone(\d+)$/i, 'Zone $1') : 'Farm';

const relTime = (tsMs) => {
  if (!tsMs) return '—';
  const s = Math.floor((Date.now() - tsMs) / 1000);
  if (s < 10)    return 'just now';
  if (s < 60)    return `${s}s ago`;
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(tsMs).toLocaleDateString();
};

export default function Alerts() {
<<<<<<< HEAD
=======
  const [filter, setFilter] = useState('all');
  const [renderNow] = useState(() => Date.now());
>>>>>>> e48bfeb07b5f0ece4356843985aca55aa079cafd
  const { alerts } = useBackend();
  const [filter, setFilter] = useState('all');

  const allAlerts  = useMemo(() => alerts || [], [alerts]);
  const pendingCount  = useMemo(() => allAlerts.filter((a) => !a.read).length, [allAlerts]);
  const criticalCount = useMemo(() => allAlerts.filter((a) => a.severity === 'high').length, [allAlerts]);
  const warningCount  = useMemo(() => allAlerts.filter((a) => a.severity === 'medium').length, [allAlerts]);
  const infoCount     = useMemo(() => allAlerts.filter((a) => a.severity === 'low').length, [allAlerts]);

  const visible = useMemo(() => {
    if (filter === 'pending')  return allAlerts.filter((a) => !a.read);
    if (filter === 'critical') return allAlerts.filter((a) => a.severity === 'high');
    if (filter === 'warning')  return allAlerts.filter((a) => a.severity === 'medium');
    if (filter === 'info')     return allAlerts.filter((a) => a.severity === 'low');
    return allAlerts;
  }, [filter, allAlerts]);

  const PAGE_FILTERS = [
    { id: 'all',      label: 'All Alerts', sub: 'All events',               count: allAlerts.length,  dot: null,            countColor: 'text-white' },
    { id: 'pending',  label: 'Pending',    sub: 'Unread notifications',      count: pendingCount,      dot: pendingCount > 0 ? 'bg-[#24A159] animate-pulse' : 'bg-zinc-300', countColor: pendingCount > 0 ? 'text-[#24A159]' : 'text-on-surface' },
    { id: 'critical', label: 'Critical',   sub: 'Immediate action needed',   count: criticalCount,     dot: 'bg-red-500',    countColor: 'text-red-500'   },
    { id: 'warning',  label: 'Warnings',   sub: 'Monitor before escalation', count: warningCount,      dot: 'bg-amber-400',  countColor: 'text-amber-500' },
    { id: 'info',     label: 'Info',       sub: 'Low priority events',       count: infoCount,         dot: 'bg-sky-400',    countColor: 'text-sky-500'   },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6 font-['Inter']">

      {/* Page-level filter cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {PAGE_FILTERS.map((f) => {
          const isActive = filter === f.id;
          return (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-[20px] p-5 flex flex-col justify-between shadow-sm text-left transition-all border ${
                f.id === 'all'
                  ? isActive
                    ? 'bg-[#24A159] border-[#24A159] shadow-md'
                    : 'bg-white border-zinc-100 hover:ring-2 hover:ring-[#24A159]/20'
                  : isActive
                    ? 'bg-zinc-900 border-zinc-900 shadow-md'
                    : 'bg-white border-zinc-100 hover:ring-2 hover:ring-zinc-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {f.dot && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${f.dot}`}></span>}
                <p className={`text-xs font-semibold uppercase tracking-wider ${
                  isActive ? 'text-white opacity-90' : 'text-on-surface-variant'
                }`}>{f.label}</p>
              </div>
              <div className="mt-4">
                <h2 className={`text-3xl font-bold ${isActive ? 'text-white' : f.countColor}`}>{f.count}</h2>
                <p className={`text-xs mt-1 ${isActive ? 'text-white opacity-75' : 'text-on-surface-variant'}`}>{f.sub}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Alert Center */}
      <section className="bg-white rounded-[20px] p-6 border border-zinc-100 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
            <span className="material-symbols-outlined text-red-500 text-xl">notification_important</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-on-surface tracking-tight">Alert Center</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Real-time events from sensor thresholds and system rules
            </p>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center mb-4">
              <span className="material-symbols-outlined text-2xl text-zinc-300">notifications_off</span>
            </div>
            <p className="text-sm font-semibold text-on-surface">No alerts</p>
            <p className="text-xs text-on-surface-variant mt-1">
              {filter === 'all' ? 'All systems nominal — no events recorded.' : `No ${filter} alerts at this time.`}
            </p>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-zinc-100">
            {visible.map((alert) => {
              const style = SEVERITY_STYLE[alert.severity] || DEFAULT_STYLE;
              return (
                <div key={alert.id} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
                  <div className={`w-9 h-9 rounded-xl ${style.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                    <span className={`material-symbols-outlined text-lg ${style.iconColor}`}>
                      {style.iconName}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${style.badge}`}>
                        {style.label}
                      </span>
                      <h3 className="text-sm font-bold text-on-surface">{fmtType(alert.type)}</h3>
                      {!alert.read && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase bg-zinc-900 text-white">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">{alert.message}</p>
                  </div>

                  <div className="flex-shrink-0 text-right hidden sm:flex flex-col items-end gap-1">
                    <span className="text-xs font-semibold text-on-surface">{fmtZone(alert.zone)}</span>
                    <span className="text-[11px] text-on-surface-variant flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">schedule</span>
                      {relTime(alert.ts)}
                    </span>
                  </div>
                </div>
<<<<<<< HEAD
              );
            })}
          </div>
        )}
=======

                <div className="mt-4 pt-4 border-t border-white/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                    {new Date(alert.ts || renderNow).toLocaleString()}
                  </div>
                  <button className="px-4 py-2 rounded-xl bg-white text-xs font-bold text-on-surface hover:bg-surface-container-low transition-colors border border-white/80">
                    {alert.action}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
>>>>>>> e48bfeb07b5f0ece4356843985aca55aa079cafd
      </section>
    </div>
  );
}
