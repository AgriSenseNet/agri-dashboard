import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const FARM_CENTER = [6.7953, 79.9002];
const FARM_ZOOM   = 16;

const SATELLITE_TILE = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

// Zone 1 — building cluster (lower-left of view)
const ZONE1_BOUNDS = [[6.7934, 79.8978], [6.7949, 79.8996]];

// Zone 2 — green / vegetated area (upper-right of view)
const ZONE2_BOUNDS = [[6.7957, 79.9001], [6.7978, 79.9028]];

function addZoneRect(map, bounds, color, label) {
  const rect = L.rectangle(bounds, {
    color,
    weight: 2.5,
    dashArray: '8 5',
    fillColor: color,
    fillOpacity: 0.12,
  }).addTo(map);

  // Label in the centre of the rectangle
  const center = rect.getBounds().getCenter();
  L.marker(center, {
    icon: L.divIcon({
      className: '',
      html: `<div style="
        background:${color};
        color:#fff;
        font-size:10px;
        font-weight:800;
        font-family:system-ui,sans-serif;
        padding:2px 7px;
        border-radius:20px;
        white-space:nowrap;
        box-shadow:0 1px 4px rgba(0,0,0,.35);
        letter-spacing:.3px;
      ">${label}</div>`,
      iconAnchor: [30, 10],
    }),
  }).addTo(map);
}

export default function TerrainMap({ children }) {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);

  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: FARM_CENTER,
      zoom: FARM_ZOOM,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer(SATELLITE_TILE, { maxZoom: 19 }).addTo(map);

    L.control.attribution({ position: 'bottomright', prefix: false })
      .addAttribution('© Esri')
      .addTo(map);

    addZoneRect(map, ZONE1_BOUNDS, '#f59e0b', 'Zone 1');
    addZoneRect(map, ZONE2_BOUNDS, '#22c55e', 'Zone 2');

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="absolute inset-0 z-[400] pointer-events-none">
        {children}
      </div>
    </div>
  );
}
