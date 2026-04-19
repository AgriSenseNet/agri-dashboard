import ChartCard from "./components/ChartCard";
import GaugeCard from "./components/GaugeCard";
import PredictionCard from "./components/PredictionCard";

export default function DashboardPage() {
  const trendCards = [
    {
      title: "Crop Yield Trend",
      icon: "agriculture",
      insight: "Yield is trending up week over week",
      action: "Keep nutrient schedule unchanged",
      data: [
        { day: "Mon", value: 28 },
        { day: "Tue", value: 31 },
        { day: "Wed", value: 33 },
        { day: "Thu", value: 35 },
        { day: "Fri", value: 38 }
      ]
    },
    {
      title: "ET Forecast",
      icon: "water",
      insight: "Evapotranspiration increases in hotter hours",
      action: "Shift watering to early morning",
      data: [
        { day: "Mon", value: 2.6 },
        { day: "Tue", value: 2.9 },
        { day: "Wed", value: 3.0 },
        { day: "Thu", value: 3.2 },
        { day: "Fri", value: 3.3 }
      ]
    },
    {
      title: "Soil Moisture Forecast",
      icon: "timeline",
      insight: "Soil moisture is dropping in the next 24h",
      action: "Increase irrigation by one short cycle",
      data: [
        { day: "Mon", value: 61 },
        { day: "Tue", value: 58 },
        { day: "Wed", value: 55 },
        { day: "Thu", value: 50 },
        { day: "Fri", value: 45 }
      ]
    }
  ];

  const gaugeCards = [
    {
      title: "Soil Moisture",
      value: 65,
      unit: "%",
      icon: "water_drop",
      insight: "Within the target operating range",
      action: "No immediate intervention needed"
    },
    {
      title: "Irrigation Level",
      value: 42,
      unit: "%",
      icon: "water",
      insight: "Current level below tomorrow peak demand",
      action: "Refill tank during off-peak hours"
    },
    {
      title: "Sensor Health",
      value: 92,
      unit: "%",
      icon: "sensors",
      insight: "Most sensors are reporting consistently",
      action: "Inspect two unstable nodes"
    }
  ];

  const predictionCards = [
    {
      title: "Crop Yield Prediction",
      model: "LSTM / XGBoost",
      type: "Regression",
      value: "14.5",
      unit: "Tons",
      trend: "Up 8% vs last season",
      insight: "Favorable weather supports crop growth",
      action: "Maintain current irrigation and nutrient plan",
      icon: "agriculture",
      highlight: true
    },
    {
      title: "Irrigation Optimization",
      model: "XGBoost + Rules",
      type: "Optimization",
      value: "06:00",
      unit: "AM",
      trend: "Next cycle scheduled",
      insight: "Soil moisture dips in the next 12 hours",
      action: "Water early to reduce evaporation loss",
      icon: "water_drop"
    },
    {
      title: "Disease Risk Prediction",
      model: "CNN (ResNet-50)",
      type: "Vision",
      value: "Low",
      unit: "Risk",
      trend: "Stable",
      insight: "Leaf texture and color remain healthy",
      action: "Continue routine monitoring",
      icon: "psychiatry"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100 p-6 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-on-surface">Smart Farm Analytics</h1>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
          Gauge Monitoring
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {gaugeCards.map((item) => (
            <GaugeCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
          Trend Charts
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {trendCards.map((item) => (
            <ChartCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
          Prediction Insights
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