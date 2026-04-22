"use client";

import AIInsightCard from "./components/AIInsightCard";
import DecisionCard from "./components/DecisionCard";
import ForecastCard from "./components/ForecastCard";
import AlertCard from "./components/AlertCard";

export default function DashboardPage() {
  const aiInsights = [
    {
      title: "Crop Yield Prediction",
      value: 5200,
      unit: "kg/ha",
      confidence: 87,
      insight: "Stable weather improves yield",
      action: "Maintain irrigation schedule",
      icon: "agriculture"
    },
    {
      title: "Growth Stage",
      value: 5,
      unit: "days",
      kc: 0.85,
      stage: "Vegetative",
      insight: "Crop nearing flowering stage",
      action: "Increase nutrients",
      icon: "eco"
    }
  ];

  const decisions = [
    {
      title: "Irrigation Optimization",
      decision: "Irrigate Now",
      volume: 12,
      unit: "mm",
      reasons: [
        "Soil moisture dropping",
        "No rain forecast",
        "High temperature expected"
      ],
      action: "Start watering at 6AM",
      icon: "water_drop"
    },
    {
      title: "ET & Water Stress",
      decision: "Medium Stress",
      volume: 4.2,
      unit: "mm/day",
      reasons: [
        "High evapotranspiration",
        "Low soil moisture"
      ],
      action: "Increase irrigation by 15%",
      icon: "water"
    }
  ];

  const forecasts = [
    {
      title: "Soil Moisture Forecast",
      suggestion: "Increase irrigation in next 48h",
      icon: "timeline",
      data: [
        { day: "Mon", value: 60 },
        { day: "Tue", value: 55 },
        { day: "Wed", value: 50 }
      ]
    }
  ];

  const alerts = [
    {
      title: "Sensor Anomaly",
      deviceId: "Sensor-04",
      anomalyScore: 0.82,
      type: "Signal Drift",
      action: "Inspect sensor immediately",
      icon: "warning"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-6 space-y-8">

      {/* AI Insights */}
      <section>
        <h2 className="text-xl font-bold mb-4">AI Insights</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {aiInsights.map((item) => (
            <AIInsightCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      {/* Decisions */}
      <section>
        <h2 className="text-xl font-bold mb-4">Decisions</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4">
          {decisions.map((item) => (
            <DecisionCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      {/* Forecasts */}
      <section>
        <h2 className="text-xl font-bold mb-4">Forecasts</h2>

        <div className="grid grid-cols-1 gap-4">
          {forecasts.map((item) => (
            <ForecastCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      {/* Alerts */}
      <section>
        <h2 className="text-xl font-bold mb-4">Alerts</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((item) => (
            <AlertCard key={item.title} {...item} />
          ))}
        </div>
      </section>

    </div>
  );
}