import GaugeCard from "./components/GaugeCard";
import PredictionCard from "./components/PredictionCard";
import TrendChart from "./components/TrendChart";

export default function DashboardPage() {

  const trendData = [
    { day: "Mon", moisture: 61, rain: 20, temp: 30 },
    { day: "Tue", moisture: 58, rain: 10, temp: 32 },
    { day: "Wed", moisture: 55, rain: 30, temp: 31 },
    { day: "Thu", moisture: 50, rain: 15, temp: 33 },
    { day: "Fri", moisture: 45, rain: 40, temp: 34 },
    { day: "Sat", moisture: 48, rain: 25, temp: 32 },
    { day: "Sun", moisture: 52, rain: 10, temp: 30 }
  ];

  const gaugeCards = [
    {
      title: "Soil Moisture",
      value: 65,
      unit: "%",
      icon: "water_drop",
      insight: "Within optimal range",
      action: "No irrigation needed"
    },
    {
      title: "Irrigation Level",
      value: 42,
      unit: "%",
      icon: "water",
      insight: "Below peak demand threshold",
      action: "Refill tank soon"
    },
    {
      title: "Sensor Health",
      value: 92,
      unit: "%",
      icon: "sensors",
      insight: "All systems stable",
      action: "Inspect 1 node"
    }
  ];

  const predictionCards = [
    {
      title: "Crop Yield Prediction",
      model: "LSTM / XGBoost",
      type: "Regression",
      value: "14.5",
      unit: "Tons",
      trend: "↑ 8% increase",
      insight: "Weather conditions are favorable",
      action: "Maintain irrigation schedule",
      icon: "agriculture",
      highlight: true
    },
    {
      title: "Irrigation Optimization",
      model: "XGBoost + Rules",
      type: "Optimization",
      value: "06:00",
      unit: "AM",
      trend: "Next cycle planned",
      insight: "Moisture drops expected overnight",
      action: "Water early morning",
      icon: "water_drop"
    },
    {
      title: "Disease Risk Prediction",
      model: "CNN (ResNet-50)",
      type: "Vision",
      value: "Low",
      unit: "Risk",
      trend: "Stable",
      insight: "No stress detected in crops",
      action: "Continue monitoring",
      icon: "psychiatry"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-6 space-y-10">

      {/* Header */}
      <h1 className="text-2xl font-bold text-on-surface">
        Smart Farm Analytics
      </h1>

      {/* GAUGES */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase text-on-surface-variant">
          Live Monitoring
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {gaugeCards.map((item) => (
            <GaugeCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      {/* TREND CHART (NOW REAL COMPONENT) */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase text-on-surface-variant">
          7-Day Environmental Trends
        </h2>

        <TrendChart data={trendData} />
      </section>

      {/* PREDICTIONS */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase text-on-surface-variant">
          AI Predictions
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {predictionCards.map((item) => (
            <PredictionCard key={item.title} {...item} />
          ))}
        </div>
      </section>

    </div>
  );
}