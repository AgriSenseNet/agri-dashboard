import { useMemo, useState } from 'react';
import { alerts, activeAlerts, severityStyles } from '../data/alerts';

const filters = ['all', 'active', 'critical', 'warning', 'resolved'];

export default function Alerts() {
  const [filter, setFilter] = useState('all');

  const visibleAlerts = useMemo(() => {
    if (filter === 'all') return alerts;
    if (filter === 'active') return alerts.filter((alert) => alert.status === 'active');
    if (filter === 'resolved') return alerts.filter((alert) => alert.status === 'resolved');
    return alerts.filter((alert) => alert.severity === filter);
  }, [filter]);

  const criticalCount = activeAlerts.filter((alert) => alert.severity === 'critical').length;
  const warningCount = activeAlerts.filter((alert) => alert.severity === 'warning').length;
  const resolvedCount = alerts.filter((alert) => alert.status === 'resolved').length;

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <section className="bg-[#24A159] text-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-90">Active Alerts</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold">{activeAlerts.length}</h2>
            <p className="text-xs mt-1 opacity-80">Current notifications from sensors and controls</p>
          </div>
        </section>

        <section className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Critical</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-red-500">{criticalCount}</h2>
            <p className="text-xs mt-1 text-on-surface-variant">Requires immediate action</p>
          </div>
        </section>

        <section className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Warnings</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-amber-500">{warningCount}</h2>
            <p className="text-xs mt-1 text-on-surface-variant">Monitor before escalation</p>
          </div>
        </section>

        <section className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Resolved Today</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">{resolvedCount}</h2>
            <p className="text-xs mt-1 text-on-surface-variant">Closed notification events</p>
          </div>
        </section>
      </div>

      <section className="bg-white rounded-[20px] p-6 border border-zinc-100 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <span className="material-symbols-outlined text-red-500 text-xl">notification_important</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-on-surface tracking-tight">Alert Center</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">Review farm events, severity, sources, and response actions</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-3 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
                  filter === item
                    ? 'bg-zinc-900 text-white'
                    : 'bg-surface-container-high text-on-surface hover:bg-surface-container'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {visibleAlerts.map((alert) => {
            const style = severityStyles[alert.severity];

            return (
              <article key={alert.id} className={`rounded-2xl border p-5 ${style.soft}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center flex-shrink-0">
                      <span className={`material-symbols-outlined text-xl ${style.icon}`}>{alert.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-on-surface">{alert.title}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${style.badge}`}>
                          {style.label}
                        </span>
                      </div>
                      <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">{alert.message}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-5">
                  <div className="bg-white/70 rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Area</span>
                    <p className="text-xs font-bold text-on-surface mt-1">{alert.area}</p>
                  </div>
                  <div className="bg-white/70 rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Reading</span>
                    <p className="text-xs font-bold text-on-surface mt-1">{alert.value}</p>
                  </div>
                  <div className="bg-white/70 rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Threshold</span>
                    <p className="text-xs font-bold text-on-surface mt-1">{alert.threshold}</p>
                  </div>
                  <div className="bg-white/70 rounded-xl p-3">
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Source</span>
                    <p className="text-xs font-bold text-on-surface mt-1">{alert.source}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                    {alert.time}
                  </div>
                  <button className="px-4 py-2 rounded-xl bg-white text-xs font-bold text-on-surface hover:bg-surface-container-low transition-colors border border-white/80">
                    {alert.action}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
