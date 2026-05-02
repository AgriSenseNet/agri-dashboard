"use client";

import SmartCard from "./components/SmartCard";

import {
  mapYieldPrediction,
  mapIrrigation,
  mapGrowthStage,
  mapAnomaly,
  mapET,
  mapNDVI
} from "../lib/mappers/farmMapper";

export default function DashboardPage() {


  // RAW ML OUTPUT
 

  const mlYield = {
    predicted_yield_kg_per_ha: 5200,
    confidence_interval: 87
  };

  const mlGrowth = {
    current_stage: "Vegetative",
    days_to_next_stage: 5,
    kc_coefficient: 0.85
  };

  const mlIrrigation = {
    irrigate_now: true,
    water_volume_mm: 12,
    top_3_reasons: [
      "Soil moisture dropping",
      "No rain forecast",
      "High temperature expected"
    ]
  };

  const mlAnomaly = {
    device_id: "Sensor-04",
    anomaly_score: 0.92,
    anomaly_type: "Signal Drift"
  };

  const mlET = {
    et0_mm_per_day: 4.2,
    water_stress_index: 0.78,
    stress_band: "high"
  };

  const mlNDVI = {
    ndvi_map: "s3://ml-output/ndvi/field-7/2026-05-02.png",
    low_stress_zones: [1, 2],
    overpass_timestamp: "2026-05-02T06:12:00Z"
  };



  const aiInsights = [
    mapYieldPrediction(mlYield),
    mapGrowthStage(mlGrowth)
  ];

  const decisions = [
    mapIrrigation(mlIrrigation),
    mapET(mlET)
  ];

  const alerts = [
    mapAnomaly(mlAnomaly)
  ];

  const satellite = [
    mapNDVI(mlNDVI)
  ];

  const forecasts = [
    {
      title: "Soil Moisture Forecast",
      mainValue: "Dropping",
      unit: "",
      status: "5-day trend declining",
      insight: "Soil moisture is gradually decreasing",
      action: "Increase irrigation in next 48h",
      severity: "warning",
      icon: "timeline",
      showChart: true,
      chartKey: "value",
      chartData: [
        { day: "Mon", value: 60 },
        { day: "Tue", value: 56 },
        { day: "Wed", value: 52 },
        { day: "Thu", value: 47 },
        { day: "Fri", value: 42 }
      ]
    }
  ];

  // ALERT LOGIC


  const problematicAlerts = alerts.filter(
    (a) => a.severity !== "good"
  );

  const allHealthy = problematicAlerts.length === 0;



  return (
    <div className="min-h-screen bg-surface p-4">

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">

        {/* LEFT SIDE */}
        <div className="xl:col-span-8 flex flex-col gap-4">

          {/* HEADER */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
            <h1 className="text-xl font-bold text-on-surface tracking-tight">
              Smart Farm Dashboard
            </h1>
            <p className="text-xs text-on-surface-variant mt-1">
              AI-powered farming insights
            </p>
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
            <h2 className="text-sm font-bold text-on-surface mb-3">
              Recommendations
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {decisions.map((item, i) => (
                <SmartCard key={i} {...item} />
              ))}
            </div>
          </div>

          {/* FORECAST */}
          <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
            <h2 className="text-sm font-bold text-on-surface mb-3">
              Forecast
            </h2>

            <div className="grid grid-cols-1 gap-3">
              {forecasts.map((item, i) => (
                <SmartCard key={i} {...item} />
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="xl:col-span-4 flex flex-col gap-4">

          {/* SYSTEM STATUS */}
          {allHealthy ? (
            <div className="bg-primary text-on-primary rounded-[20px] p-4 shadow-sm">
              <h2 className="text-sm font-bold mb-2">
                System Status
              </h2>

              <div className="space-y-2 text-xs">
                <div className="bg-white/20 rounded-xl p-2">
                  All systems operating normally
                </div>
                <div className="bg-white/20 rounded-xl p-2">
                  Soil moisture stable
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-[20px] p-4 border border-outline-variant/10 shadow-sm">
              <h2 className="text-sm font-bold text-on-surface mb-3">
                Active Alerts ({problematicAlerts.length})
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
            <h2 className="text-sm font-bold text-on-surface mb-3">
              Satellite View
            </h2>

            <div className="space-y-3">
              {satellite.map((item, i) => (
                item.ndviMapUrl ? (
                  <a
                    key={i}
                    href={item.ndviMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                    title="Open NDVI map"
                  >
                    <SmartCard
                      {...item}
                      action={`${item.action} | Tap to open NDVI map`}
                    />
                  </a>
                ) : (
                  <SmartCard key={i} {...item} />
                )
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}