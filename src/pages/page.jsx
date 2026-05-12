"use client";

import { useEffect, useMemo, useState } from "react";
import SmartCard from "./components/SmartCard";
import { api } from "../services/api";
import {
  mapYieldPrediction,
  mapIrrigation,
  mapGrowthStage,
  mapAnomaly,
  mapET,
  mapMoistureForecast,
  mapNDVI,
} from "../lib/mappers/farmMapper";

const ZONES = [
  { key: "zone1", label: "Zone 1" },
  { key: "zone2", label: "Zone 2" },
];

const POLL_MS = 60_000;

export default function DashboardPage() {
  const [zone, setZone] = useState("zone1");
  const [snapshot, setSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await api.getPredictionsSnapshot(zone);
        if (cancelled) return;
        setSnapshot(data);
        setError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (cancelled) return;
        setError(err?.message || "Failed to load predictions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    setLoading(true);
    load();
    const id = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [zone]);

  const aiInsights = useMemo(() => [
    mapYieldPrediction(snapshot?.yield),
    mapGrowthStage(snapshot?.growth_stage),
  ], [snapshot]);

  const decisions = useMemo(() => [
    mapIrrigation(snapshot?.irrigation),
    mapET(snapshot?.water_stress),
  ], [snapshot]);

  const alerts = useMemo(() => {
    const list = snapshot?.anomalies || [];
    if (list.length === 0) return [mapAnomaly(null)];
    // Show the most recent anomaly with the highest score
    const sorted = list.slice().sort((a, b) =>
      Number(b.anomaly_score ?? b.raw_score ?? 0) - Number(a.anomaly_score ?? a.raw_score ?? 0)
    );
    return [mapAnomaly(sorted[0])];
  }, [snapshot]);

  const satellite = useMemo(() => [mapNDVI(snapshot?.ndvi || null)], [snapshot]);
  const forecasts = useMemo(() => [mapMoistureForecast(snapshot?.moisture_forecast)], [snapshot]);

  const problematicAlerts = alerts.filter((a) => a.severity !== "good");
  const allHealthy = problematicAlerts.length === 0;

  return (
    <div className="min-h-screen bg-surface p-4">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LEFT SIDE */}
        <div className="xl:col-span-8 flex flex-col gap-4">

          {/* HEADER */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-on-surface tracking-tight">
                Smart Farm Dashboard
              </h1>
              <p className="text-xs text-on-surface-variant mt-1">
                AI-powered farming insights · {lastUpdated ? `updated ${lastUpdated.toLocaleTimeString()}` : "loading…"}
                {error ? <span className="text-red-500 ml-2">· {error}</span> : null}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-surface-container-high rounded-xl p-1">
              {ZONES.map(z => (
                <button
                  key={z.key}
                  onClick={() => setZone(z.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    zone === z.key
                      ? "bg-[#24A159] text-white"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>

          {/* AI INSIGHTS */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
            <h2 className="text-sm font-bold text-on-surface mb-3">AI Insights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiInsights.map((item, i) => (
                <SmartCard key={i} {...item} />
              ))}
            </div>
          </div>

          {/* DECISIONS */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
            <h2 className="text-sm font-bold text-on-surface mb-3">Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {decisions.map((item, i) => (
                <SmartCard key={i} {...item} />
              ))}
            </div>
          </div>

          {/* FORECAST */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
            <h2 className="text-sm font-bold text-on-surface mb-3">Forecast</h2>
            <div className="grid grid-cols-1 gap-3">
              {forecasts.map((item, i) => (
                <SmartCard key={i} {...item} />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          {/* SYSTEM STATUS / ANOMALY ALERTS */}
          {allHealthy ? (
            <div className="bg-primary text-on-primary rounded-[20px] p-4 shadow-sm">
              <h2 className="text-sm font-bold mb-2">System Status</h2>
              <div className="space-y-2 text-xs">
                <div className="bg-white/20 rounded-xl p-2">All systems operating normally</div>
                <div className="bg-white/20 rounded-xl p-2">
                  No anomalies in the last 24h
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
              <h2 className="text-sm font-bold text-on-surface mb-3">
                Active Anomalies ({problematicAlerts.length})
              </h2>
              <div className="space-y-3">
                {problematicAlerts.map((item, i) => (
                  <SmartCard key={i} {...item} />
                ))}
              </div>
            </div>
          )}

          {/* SATELLITE */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
            <h2 className="text-sm font-bold text-on-surface mb-3">Satellite View</h2>
            <div className="space-y-3">
              {satellite.map((item, i) =>
                item.ndviMapUrl ? (
                  <a
                    key={i}
                    href={item.ndviMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                    title="Open NDVI map"
                  >
                    <SmartCard {...item} action={`${item.action} | Tap to open NDVI map`} />
                  </a>
                ) : (
                  <SmartCard key={i} {...item} />
                )
              )}
            </div>
          </div>

          {/* Loading hint */}
          {loading && !snapshot && (
            <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm text-xs text-on-surface-variant">
              Loading predictions from the inference pipeline…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
