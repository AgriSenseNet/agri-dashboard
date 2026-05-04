
// CROP YIELD PREDICTION

export function mapYieldPrediction(data) {
  const goodYield = data.predicted_yield_kg_per_ha > 5000;

  return {
    title: "Crop Yield Prediction",
    mainValue: data.predicted_yield_kg_per_ha ?? 0,
    unit: "kg/ha",

    status: goodYield ? "Good Harvest Expected" : "Yield Risk",

    insight: goodYield
      ? "Weather and soil conditions are favorable"
      : "Environmental stress may reduce yield",

    action: goodYield
      ? "Maintain current irrigation schedule"
      : "Improve irrigation and monitor crop health",

    severity: goodYield ? "good" : "warning",
    icon: "agriculture"
  };
}


// IRRIGATION OPTIMIZATION

export function mapIrrigation(data) {
  const irrigate = data.irrigate_now;

  return {
    title: "Irrigation Recommendation",
    mainValue: data.water_volume_mm ?? 0,
    unit: "mm",

    status: irrigate ? "Irrigation Required" : "No Irrigation Needed",

    insight: data.top_3_reasons?.join(", ") || "No major issues detected",

    action: irrigate
      ? "Start irrigation at 6AM"
      : "No watering required today",

    severity: irrigate ? "warning" : "good",
    icon: "water_drop"
  };
}



// CROP GROWTH STAGE

export function mapGrowthStage(data) {
  return {
    title: "Crop Growth Stage",
    mainValue: data.current_stage || "Unknown",
    unit: "",

    status: "Growth Tracking",

    insight: `Crop is currently in ${data.current_stage} stage`,

    action: `Next stage in ${data.days_to_next_stage} days`,

    severity: "info",
    icon: "eco"
  };
}



// SENSOR ANOMALY

export function mapAnomaly(data) {
  const score = data.anomaly_score ?? 0;

  const level =
    score < 0.3 ? "good" :
    score < 0.7 ? "warning" :
    "critical";

  return {
    title: "Sensor Health",
    mainValue: score,
    unit: "score",

    status:
      level === "good"
        ? "All Sensors Healthy"
        : level === "warning"
        ? "Needs Monitoring"
        : "Critical Issue",

    insight: `Type: ${data.anomaly_type}`,

    action:
      level === "good"
        ? "No action required"
        : "Inspect sensor immediately",

    severity: level,
    icon: "warning"
  };
}


// WATER STRESS / ET

export function mapET(data) {
  const stressIndex = Number(data.water_stress_index ?? 0);
  const et0 = data.et0_mm_per_day;
  const highStress = stressIndex > 0.7;
  const stressBand = (data.stress_band || (highStress ? "high" : "normal")).toString();

  return {
    title: "ET & Water Stress",
    mainValue: et0 ?? stressIndex,
    unit: et0 != null ? "mm/day" : "index",

    status: `Stress Band: ${stressBand}`,

    insight: `ET0 ${et0 ?? "n/a"} mm/day | Stress Index ${stressIndex.toFixed(2)}`,

    action: highStress || stressBand.toLowerCase() === "high"
      ? "Increase irrigation by 10-15% and monitor root-zone moisture"
      : "Maintain current irrigation schedule",

    severity: highStress ? "warning" : "good",
    icon: "water"
  };
}


// NDVI (SATELLITE)

export function mapNDVI(data) {
  const lowStressZones = data.low_stress_zones || [];
  const lowStressCount = lowStressZones.length;
  const hasNdviMap = Boolean(data.ndvi_map);
  const overpass = data.overpass_timestamp || "n/a";
  const hasCoverage = hasNdviMap || lowStressCount > 0;

  return {
    title: "Crop Health (Satellite)",
    mainValue: lowStressCount,
    unit: "zones",

    status: hasCoverage ? `Overpass: ${overpass}` : "No NDVI data",

    insight: hasNdviMap
      ? "NDVI map received and ready for zone review"
      : "NDVI map missing; using zone list only",

    action: lowStressCount > 0
      ? `Inspect ${lowStressCount} low-stress zone(s) in ndvi_map`
      : "No low-stress zones detected",

    ndviMapUrl: hasNdviMap ? data.ndvi_map : null,

    severity: hasCoverage ? "info" : "warning",
    icon: "satellite_alt"
  };
}