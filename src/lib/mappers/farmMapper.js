// Adapters between the backend `/api/predictions/snapshot` response shape and
// the SmartCard props consumed by the dashboard page.
//
// Snapshot shape (per field):
//   yield:        { predicted_value, metadata: { lower_bound, upper_bound, crop_type, model_version, unit } }
//   growth_stage: { predicted_value, predicted_label, metadata: { kc_coefficient, ... } }
//   irrigation:   { predicted_value (mm), predicted_label ('IRRIGATE'|'HOLD'), metadata: { reason, probability, inputs } }
//   water_stress: { predicted_value (WSI 0-1), metadata: { etc_mm_per_day, et0_mm_per_day, stress_band } }
//   moisture_forecast: { '24': {...}, '48': {...}, '72': {...} }
//   anomalies:    [{ id, severity, anomaly_score, anomaly_type, value, sensor_type, ts }]

const fmtNum = (v, dec = 2) =>
  v == null || Number.isNaN(Number(v)) ? null : Number(v).toFixed(dec);

const HEALTHY_PLACEHOLDER = {
  title: 'Awaiting Prediction',
  mainValue: '—',
  unit: '',
  status: 'No data yet',
  insight: 'The next cron run will populate this card.',
  action: 'Check back shortly.',
  severity: 'info',
  icon: 'schedule',
};

// CROP YIELD PREDICTION ────────────────────────────────────────────────────────
export function mapYieldPrediction(pred) {
  if (!pred) return { ...HEALTHY_PLACEHOLDER, title: 'Crop Yield Prediction', icon: 'agriculture' };
  const meta = pred.metadata || {};
  const value = Number(pred.predicted_value ?? 0);
  const unit = meta.unit === 'kg_per_ha' ? 'kg/ha' : meta.unit || 'kg/ha';
  const lower = meta.lower_bound;
  const upper = meta.upper_bound;
  const good = value > 5000;

  return {
    title: 'Crop Yield Prediction',
    mainValue: fmtNum(value, 0),
    unit,
    status: good ? 'Good harvest expected' : 'Yield risk',
    insight: lower != null && upper != null
      ? `95% CI: ${fmtNum(lower, 0)} – ${fmtNum(upper, 0)} ${unit}`
      : `Crop: ${meta.crop_type || 'unknown'} · model ${meta.model_version || 'n/a'}`,
    action: good ? 'Maintain current irrigation schedule' : 'Improve irrigation and monitor crop health',
    severity: good ? 'good' : 'warning',
    icon: 'agriculture',
  };
}

// CROP GROWTH STAGE ───────────────────────────────────────────────────────────
export function mapGrowthStage(pred) {
  if (!pred) return { ...HEALTHY_PLACEHOLDER, title: 'Crop Growth Stage', icon: 'eco' };
  const stage = pred.predicted_label || 'Unknown';
  const meta = pred.metadata || {};
  const kc = meta.kc_coefficient ?? meta.kc;

  return {
    title: 'Crop Growth Stage',
    mainValue: stage,
    unit: '',
    status: 'Growth tracking',
    insight: kc != null
      ? `Kc coefficient ${Number(kc).toFixed(2)} — drives ETc and irrigation`
      : `Crop is currently in the ${stage} stage`,
    action: meta.next_stage
      ? `Next stage: ${meta.next_stage}`
      : 'Monitor canopy and water uptake',
    severity: 'info',
    icon: 'eco',
  };
}

// IRRIGATION OPTIMIZATION ─────────────────────────────────────────────────────
export function mapIrrigation(pred) {
  if (!pred) return { ...HEALTHY_PLACEHOLDER, title: 'Irrigation Recommendation', icon: 'water_drop' };
  const action = (pred.predicted_label || '').toUpperCase();
  const volume = Number(pred.predicted_value ?? 0);
  const irrigate = action === 'IRRIGATE' && volume > 0;
  const meta = pred.metadata || {};
  const reason = (meta.reason || '').replace(/_/g, ' ').toLowerCase();
  const prob = meta.probability;

  return {
    title: 'Irrigation Recommendation',
    mainValue: fmtNum(volume, 1) ?? 0,
    unit: 'mm',
    status: irrigate ? 'Irrigation required' : 'No irrigation needed',
    insight: prob != null
      ? `Probability ${(prob * 100).toFixed(0)}% · ${reason || 'ml decision'}`
      : reason || 'No major issues detected',
    action: irrigate ? 'Start irrigation at 06:00' : 'No watering required today',
    severity: irrigate ? 'warning' : 'good',
    icon: 'water_drop',
  };
}

// SENSOR ANOMALY ──────────────────────────────────────────────────────────────
export function mapAnomaly(anomaly) {
  if (!anomaly) {
    return {
      title: 'Sensor Health',
      mainValue: '0.00',
      unit: 'score',
      status: 'All sensors healthy',
      insight: 'No anomalies in the last 24h',
      action: 'No action required',
      severity: 'good',
      icon: 'check_circle',
    };
  }
  const score = Number(anomaly.raw_score ?? anomaly.anomaly_score ?? 0);
  const level = score < 0.3 ? 'good' : score < 0.7 ? 'warning' : 'critical';

  return {
    title: 'Sensor Health',
    mainValue: fmtNum(score, 2) ?? '0.00',
    unit: 'score',
    status: level === 'good'
      ? 'All Sensors Healthy'
      : level === 'warning' ? 'Needs Monitoring' : 'Critical Issue',
    insight: `Type: ${anomaly.type || anomaly.anomaly_type || 'unknown'} · ${anomaly.device_id || anomaly.zone || ''}`,
    action: level === 'good' ? 'No action required' : 'Inspect sensor immediately',
    severity: level,
    icon: 'warning',
  };
}

// WATER STRESS / ET ───────────────────────────────────────────────────────────
export function mapET(pred) {
  if (!pred) return { ...HEALTHY_PLACEHOLDER, title: 'ET & Water Stress', icon: 'water' };
  const meta = pred.metadata || {};
  const stressIndex = Number(pred.predicted_value ?? 0);
  const et0 = meta.et0_mm_per_day;
  const etc = meta.etc_mm_per_day;
  const stressBand = (meta.stress_band || (stressIndex > 0.7 ? 'high' : stressIndex > 0.4 ? 'medium' : 'low')).toString();
  const highStress = stressBand.toLowerCase() === 'high' || stressIndex > 0.7;

  return {
    title: 'ET & Water Stress',
    mainValue: et0 != null ? fmtNum(et0, 2) : fmtNum(stressIndex, 2),
    unit: et0 != null ? 'mm/day' : 'index',
    status: `Stress band: ${stressBand}`,
    insight: et0 != null && etc != null
      ? `ET0 ${fmtNum(et0, 2)} · ETc ${fmtNum(etc, 2)} mm/day · WSI ${fmtNum(stressIndex, 2)}`
      : `Water stress index ${fmtNum(stressIndex, 2)}`,
    action: highStress
      ? 'Increase irrigation by 10-15% and monitor root-zone moisture'
      : 'Maintain current irrigation schedule',
    severity: highStress ? 'warning' : 'good',
    icon: 'water',
  };
}

// MOISTURE FORECAST ───────────────────────────────────────────────────────────
export function mapMoistureForecast(horizons) {
  const h24 = horizons?.['24'];
  const h48 = horizons?.['48'];
  const h72 = horizons?.['72'];

  if (!h24 && !h48 && !h72) {
    return {
      title: 'Soil Moisture Forecast',
      mainValue: '—',
      unit: '',
      status: 'No forecast yet',
      insight: 'Hourly cron will populate this card.',
      action: 'Check back shortly.',
      severity: 'info',
      icon: 'timeline',
      showChart: false,
      chartData: [],
    };
  }

  const points = [];
  if (h24) points.push({ day: '+24h', value: Number(h24.predicted_value) });
  if (h48) points.push({ day: '+48h', value: Number(h48.predicted_value) });
  if (h72) points.push({ day: '+72h', value: Number(h72.predicted_value) });

  const trend = points.length >= 2 && points[points.length - 1].value < points[0].value;
  return {
    title: 'Soil Moisture Forecast',
    mainValue: points.length > 0 ? fmtNum(points[points.length - 1].value, 1) : '—',
    unit: '%',
    status: trend ? '5-day trend declining' : 'Holding steady',
    insight: 'LSTM forecast (24h / 48h / 72h horizons)',
    action: trend ? 'Increase irrigation in next 48h' : 'No immediate action',
    severity: trend ? 'warning' : 'good',
    icon: 'timeline',
    showChart: true,
    chartKey: 'value',
    chartData: points,
  };
}

// NDVI (SATELLITE) — left as a placeholder until the satellite cron lands ─────
export function mapNDVI(data) {
  if (!data) {
    return {
      title: 'Crop Health (Satellite)',
      mainValue: 0,
      unit: 'zones',
      status: 'No NDVI data',
      insight: 'Satellite cron pipeline not yet integrated',
      action: '—',
      severity: 'info',
      icon: 'satellite_alt',
      ndviMapUrl: null,
    };
  }
  const lowStressZones = data.low_stress_zones || [];
  const hasNdvi = Boolean(data.ndvi_map);
  return {
    title: 'Crop Health (Satellite)',
    mainValue: lowStressZones.length,
    unit: 'zones',
    status: hasNdvi ? `Overpass: ${data.overpass_timestamp || 'n/a'}` : 'No NDVI data',
    insight: hasNdvi ? 'NDVI map received and ready for zone review' : 'NDVI map missing; using zone list only',
    action: lowStressZones.length > 0
      ? `Inspect ${lowStressZones.length} low-stress zone(s) in ndvi_map`
      : 'No low-stress zones detected',
    ndviMapUrl: hasNdvi ? data.ndvi_map : null,
    severity: hasNdvi ? 'info' : 'warning',
    icon: 'satellite_alt',
  };
}
