import React, { useMemo, useState } from 'react';
import { useBackend } from '../context/BackendContext';

export default function Irrigation() {
  const { irrigationZones, triggerIrrigation, connected } = useBackend();
  const [busyZone, setBusyZone] = useState(null);

  const zones = useMemo(
    () => (irrigationZones || []).slice().sort((a, b) => a.id - b.id),
    [irrigationZones]
  );

  const onToggle = async (zone) => {
    try {
      setBusyZone(zone.id);
      await triggerIrrigation({ zoneId: zone.id, action: 'TOGGLE', reason: 'web' });
    } finally {
      setBusyZone(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Irrigation Control</h2>
          <p className="text-xs text-on-surface-variant mt-1">
            Live sync: {connected ? 'connected' : 'offline'} (updates via Socket.IO)
          </p>
        </div>
      </div>

      <section className="bg-white rounded-[20px] p-6 border border-zinc-100 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-on-surface">Zones</h3>
          <span className="text-[10px] font-bold bg-surface-container-high text-on-surface-variant px-2 py-1 rounded-full uppercase tracking-wider">
            {zones.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
          {zones.map((z) => {
            const isActive = z.status === 'active';
            return (
              <div key={z.id} className="rounded-2xl border border-zinc-100 p-5 bg-surface-container-low">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-on-surface">{z.name}</h4>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Moisture: <span className="font-bold text-on-surface">{z.moisture}%</span>
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Duration: <span className="font-bold text-on-surface">{z.duration}m</span>
                    </p>
                    <p className="text-xs text-on-surface-variant mt-1">
                      Last watered: <span className="font-bold text-on-surface">{z.last_watered}</span>
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                      isActive ? 'bg-green-50 text-green-700' : 'bg-zinc-200 text-zinc-700'
                    }`}
                  >
                    {isActive ? 'active' : 'idle'}
                  </span>
                </div>

                <button
                  onClick={() => onToggle(z)}
                  disabled={busyZone === z.id}
                  className={`mt-4 w-full py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-red-600 hover:bg-red-700 text-white'
                      : 'bg-[#24A159] hover:bg-[#1d8a4b] text-white'
                  } disabled:opacity-60 disabled:cursor-not-allowed`}
                >
                  {busyZone === z.id ? 'Working…' : isActive ? 'Stop irrigation' : 'Start irrigation'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

