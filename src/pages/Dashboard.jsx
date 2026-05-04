import React from 'react';
import { useNavigate } from 'react-router-dom';
import { activeAlerts } from '../data/alerts';

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4">

      {/* ====== ROW 1: Weather + Mini Map + Irrigation ====== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Weather Card (5 cols) */}
        <section className="lg:col-span-5 bg-white rounded-[20px] p-6 flex flex-col gap-5">
          {/* Top row: location + date */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2 text-on-surface-variant text-sm">
              <span className="material-symbols-outlined text-sm">location_on</span>
              <span className="font-medium">Weilburg, Germany</span>
            </div>
            <span className="text-on-surface-variant text-xs font-medium">Tue, 10 September 2024 &nbsp; 09:37 AM</span>
          </div>

          {/* Temperature + Weather Info */}
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0">
              <div className="flex items-start gap-1">
                <span className="text-6xl font-bold tracking-tighter text-on-surface">24</span>
                <span className="text-2xl font-medium text-on-surface-variant mt-2">°C</span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-400 text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
              </div>
              <p className="text-sm font-semibold text-on-surface mt-2">Sunny</p>
              <p className="text-xs text-on-surface-variant mt-1">H:46°C &nbsp; L:52°C</p>
            </div>

            {/* Weather Details Grid */}
            <div className="flex-1 grid grid-cols-2 gap-3 mt-2">
              <div className="bg-zinc-50 rounded-xl p-3 flex flex-col">
                <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Wind Speed</span>
                <span className="text-lg font-bold text-on-surface mt-1">2 <span className="text-xs font-normal text-on-surface-variant">m/s</span></span>
              </div>
              <div className="bg-zinc-50 rounded-xl p-3 flex flex-col">
                <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Humidity</span>
                <span className="text-lg font-bold text-on-surface mt-1">82<span className="text-xs font-normal text-on-surface-variant">%</span></span>
              </div>
              <div className="bg-zinc-50 rounded-xl p-3 flex flex-col">
                <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">Pressure</span>
                <span className="text-lg font-bold text-on-surface mt-1">1013 <span className="text-xs font-normal text-on-surface-variant">hPa</span></span>
              </div>
              <div className="bg-zinc-50 rounded-xl p-3 flex flex-col">
                <span className="text-[10px] text-on-surface-variant uppercase font-medium tracking-wider">UV Index</span>
                <span className="text-lg font-bold text-on-surface mt-1">5 <span className="text-xs font-normal text-on-surface-variant">Moderate</span></span>
              </div>
            </div>
          </div>
        </section>

        {/* Mini Satellite Map Card (4 cols) */}
        <section className="lg:col-span-4 bg-white rounded-[20px] overflow-hidden relative min-h-[260px]">
          <div className="absolute inset-0 z-0">
            <img className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDuEk2xIB0yUWn0WraarWIpzRcgHgVe6ASSiU7FSv1cSbpKp44cm0JTsFLLDnQH6WayEpbzcCe6DkcBMtfT0dDUUEiQ7lqjs1veu52pYFKIgRsl5jS1iGz979cmFpFyDaIxz7wKP6IcMesabJA0vQaYaTEnXhTZIEdheK0MMQ1THvdReMzfAbsRNvgiLAzf0VkVHY0ltCNOK7hMA6wvK_7uvGbDTXPRvaUVRIY32QGR3WUcEi1eUXQOkQP5wtPXyVLji-LcPhIsmw" alt="Satellite farm view" />
          </div>

          {/* NDVI Overlay */}
          <svg className="absolute inset-0 w-full h-full z-[1]" preserveAspectRatio="none" viewBox="0 0 1000 1000">
            <polygon className="stroke-[#d97706] stroke-[3]" points="200,100 680,80 700,580 220,600" fill="rgba(217,119,6,0.35)" />
            <polygon className="stroke-[#16a34a]/60 stroke-[2]" points="720,50 950,40 960,400 740,380" fill="rgba(22,163,74,0.15)" />
          </svg>

          {/* Area Labels */}
          <div className="absolute inset-0 z-[2] pointer-events-none">
            <div className="absolute top-[30%] left-[35%] flex flex-col items-center pointer-events-auto">
              <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-lg px-2.5 py-1 text-[10px] font-bold text-on-surface border border-zinc-200">Area 1</div>
            </div>
            <div className="absolute top-[20%] right-[8%] pointer-events-auto">
              <div className="bg-white/90 backdrop-blur-sm shadow-md rounded-lg px-2.5 py-1 text-[10px] font-bold text-on-surface border border-zinc-200">Area 2</div>
            </div>
          </div>

          {/* Map header */}
          <div className="absolute top-3 left-3 z-10 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-lg">
            <p className="text-xs font-bold text-on-surface">Sensor Areas</p>
          </div>

          {/* Expand button */}
          <button onClick={() => navigate('/map')} className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-white transition-colors">
            <span className="material-symbols-outlined text-on-surface-variant text-sm">open_in_new</span>
          </button>
        </section>

        {/* Irrigation Control Panel (3 cols) */}
        <section
          onClick={() => navigate('/irrigation')}
          className="lg:col-span-3 bg-white rounded-[20px] p-5 flex flex-col cursor-pointer hover:ring-2 hover:ring-primary/20 transition-all group"
        >
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-sky-100 flex items-center justify-center">
                <span className="material-symbols-outlined text-sky-600 text-lg">water</span>
              </div>
              <h3 className="text-base font-bold text-on-surface">Irrigation</h3>
            </div>
            <button className="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
              <span className="material-symbols-outlined text-sm text-on-surface-variant group-hover:text-white">open_in_new</span>
            </button>
          </div>

          {/* Mini area status */}
          <div className="space-y-2.5 flex-1">
            <div className="flex items-center justify-between bg-zinc-50 rounded-xl px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#24A159]"></span>
                <span className="text-xs font-semibold text-on-surface">Spinach Garden</span>
              </div>
              <span className="text-xs font-bold text-[#24A159]">42%</span>
            </div>
            <div className="flex items-center justify-between bg-zinc-50 rounded-xl px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span className="text-xs font-semibold text-on-surface">Tomato Section</span>
              </div>
              <span className="text-xs font-bold text-amber-500">58%</span>
            </div>
            <div className="flex items-center justify-between bg-zinc-50 rounded-xl px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#24A159]"></span>
                <span className="text-xs font-semibold text-on-surface">Herb Beds</span>
              </div>
              <span className="text-xs font-bold text-[#24A159]">71%</span>
            </div>
            <div className="flex items-center justify-between bg-zinc-50 rounded-xl px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                <span className="text-xs font-semibold text-on-surface">Root Vegetables</span>
              </div>
              <span className="text-xs font-bold text-red-500">35%</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
            <span className="text-[10px] text-on-surface-variant font-medium">Tap to manage zones</span>
            <span className="material-symbols-outlined text-primary text-sm group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
          </div>
        </section>
      </div>

      {/* ====== ROW 2: Sensor Cards + Device Status + Alerts ====== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* Sensor Data Cards (6 cols — 3×2 grid) */}
        <div className="lg:col-span-6 grid grid-cols-3 gap-3">

          {/* Temperature - Green highlight */}
          <div className="bg-[#24A159] text-white rounded-[20px] p-4 flex flex-col justify-between min-h-[160px] relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
              <span className="material-symbols-outlined" style={{ fontSize: '90px' }}>thermostat</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-lg">thermostat</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider mt-2 opacity-90">Temperature</p>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black tracking-tighter">24</span>
                <span className="text-lg font-semibold">°C</span>
              </div>
              <p className="text-[10px] mt-1 opacity-80 leading-relaxed">Maintain between 15°C and 25°C</p>
            </div>
          </div>

          {/* Humidity */}
          <div className="bg-white rounded-[20px] p-4 flex flex-col justify-between min-h-[160px] relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.04] pointer-events-none text-on-surface">
              <span className="material-symbols-outlined" style={{ fontSize: '90px' }}>humidity_percentage</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">humidity_percentage</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mt-2">Humidity</p>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black tracking-tighter text-on-surface">82</span>
                <span className="text-lg font-semibold text-on-surface-variant">%</span>
              </div>
              <p className="text-[10px] mt-1 text-on-surface-variant leading-relaxed">Sufficient to prevent mold growth</p>
            </div>
          </div>

          {/* Wind */}
          <div className="bg-white rounded-[20px] p-4 flex flex-col justify-between min-h-[160px] relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.04] pointer-events-none text-on-surface">
              <span className="material-symbols-outlined" style={{ fontSize: '90px' }}>air</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">air</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mt-2">Wind</p>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black tracking-tighter text-on-surface">2</span>
                <span className="text-lg font-semibold text-on-surface-variant">m/s</span>
              </div>
              <p className="text-[10px] mt-1 text-on-surface-variant leading-relaxed">Adequate airflow for crop health</p>
            </div>
          </div>

          {/* Soil Moisture */}
          <div className="bg-white rounded-[20px] p-4 flex flex-col justify-between min-h-[160px] relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.04] pointer-events-none text-on-surface">
              <span className="material-symbols-outlined" style={{ fontSize: '90px' }}>water_drop</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">water_drop</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mt-2">Soil Moisture</p>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black tracking-tighter text-on-surface">65</span>
                <span className="text-lg font-semibold text-on-surface-variant">%</span>
              </div>
              <p className="text-[10px] mt-1 text-on-surface-variant leading-relaxed">Keep within 50–70% for optimal crops</p>
            </div>
          </div>

          {/* Water Consumed */}
          <div className="bg-white rounded-[20px] p-4 flex flex-col justify-between min-h-[160px] relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.04] pointer-events-none text-on-surface">
              <span className="material-symbols-outlined" style={{ fontSize: '90px' }}>local_drink</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">local_drink</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mt-2">Water Consumed</p>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black tracking-tighter text-on-surface">128</span>
                <span className="text-lg font-semibold text-on-surface-variant">L</span>
              </div>
              <p className="text-[10px] mt-1 text-on-surface-variant leading-relaxed">Daily water usage across all zones</p>
            </div>
          </div>

          {/* Pressure */}
          <div className="bg-white rounded-[20px] p-4 flex flex-col justify-between min-h-[160px] relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-[0.04] pointer-events-none text-on-surface">
              <span className="material-symbols-outlined" style={{ fontSize: '90px' }}>speed</span>
            </div>
            <div className="flex justify-between items-start">
              <span className="material-symbols-outlined text-on-surface-variant text-lg">speed</span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant mt-2">Pressure</p>
            <div className="mt-auto">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black tracking-tighter text-on-surface">1013</span>
                <span className="text-sm font-semibold text-on-surface-variant">hPa</span>
              </div>
              <p className="text-[10px] mt-1 text-on-surface-variant leading-relaxed">Stable barometric pressure</p>
            </div>
          </div>
        </div>

        {/* Device Status (3 cols) */}
        <section className="lg:col-span-3 bg-white rounded-[20px] p-5 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-on-surface">Devices</h3>
            <span className="text-[10px] font-bold bg-[#24A159]/10 text-[#24A159] px-2 py-0.5 rounded-full uppercase tracking-wider">2 Online</span>
          </div>

          <div className="space-y-3 flex-1">
            {/* ESP32 Node 01 */}
            <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
              <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-sm">memory</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-on-surface">ESP32 Node 01</p>
                <p className="text-[10px] text-on-surface-variant mt-0.5">6 sensors • Wi-Fi</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="w-2 h-2 rounded-full bg-[#24A159]"></span>
                <span className="text-[9px] text-on-surface-variant">2m ago</span>
              </div>
            </div>

            {/* ESP32 Node 02 */}
            <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
              <div className="w-9 h-9 rounded-lg bg-zinc-800 flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-sm">memory</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-on-surface">ESP32 Node 02</p>
                <p className="text-[10px] text-on-surface-variant mt-0.5">6 sensors • Wi-Fi</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="w-2 h-2 rounded-full bg-[#24A159]"></span>
                <span className="text-[9px] text-on-surface-variant">5m ago</span>
              </div>
            </div>

            {/* Signal Quality */}
            <div className="bg-zinc-50 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-sm">wifi</span>
                <span className="text-xs font-semibold text-on-surface">Signal Quality</span>
              </div>
              <span className="text-xs font-bold text-[#24A159]">85%</span>
            </div>

            {/* Power Status */}
            <div className="bg-zinc-50 rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant text-sm">battery_charging_full</span>
                <span className="text-xs font-semibold text-on-surface">Power Status</span>
              </div>
              <span className="text-xs font-bold text-[#24A159]">Solar + Battery</span>
            </div>
          </div>

          <button onClick={() => navigate('/sensors')} className="mt-3 w-full py-2 rounded-xl bg-surface-container-high text-xs font-bold text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-sm">sensors</span>
            View All Sensors
          </button>
        </section>

        {/* Alerts Section (3 cols) */}
        <section className="lg:col-span-3 bg-white rounded-[20px] p-5 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-bold text-on-surface">Alerts</h3>
            <span className="text-[10px] font-bold bg-red-50 text-red-600 px-2 py-0.5 rounded-full uppercase tracking-wider">{activeAlerts.length} Active</span>
          </div>

          <div className="space-y-3 flex-1">
            {/* Alert 1 */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/60 border border-amber-100">
              <span className="material-symbols-outlined text-amber-500 text-base mt-0.5">warning</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-on-surface">High Temperature</p>
                <p className="text-[10px] text-on-surface-variant mt-0.5">Area 2 – Exceeded 38°C</p>
                <p className="text-[9px] text-on-surface-variant font-medium mt-1">Today, 02:15 PM</p>
              </div>
            </div>

            {/* Alert 2 */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50/60 border border-red-100">
              <span className="material-symbols-outlined text-red-500 text-base mt-0.5">error</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-on-surface">Low Moisture</p>
                <p className="text-[10px] text-on-surface-variant mt-0.5">Area 4 – Below 30%</p>
                <p className="text-[9px] text-on-surface-variant font-medium mt-1">Today, 11:42 AM</p>
              </div>
            </div>

            {/* Alert 3 */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-green-50/60 border border-green-100">
              <span className="material-symbols-outlined text-[#24A159] text-base mt-0.5">check_circle</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-on-surface">Irrigation Complete</p>
                <p className="text-[10px] text-on-surface-variant mt-0.5">Area 1 – 15 min cycle done</p>
                <p className="text-[9px] text-on-surface-variant font-medium mt-1">Today, 09:30 AM</p>
              </div>
            </div>

            {/* Alert 4 */}
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50/60 border border-amber-100">
              <span className="material-symbols-outlined text-amber-500 text-base mt-0.5">wifi_tethering_error</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-on-surface">Signal Degraded</p>
                <p className="text-[10px] text-on-surface-variant mt-0.5">North Sector – Intermittent</p>
                <p className="text-[9px] text-on-surface-variant font-medium mt-1">Yesterday, 06:18 PM</p>
              </div>
            </div>
          </div>

          <button onClick={() => navigate('/alerts')} className="mt-3 w-full py-2 rounded-xl bg-surface-container-high text-xs font-bold text-on-surface hover:bg-surface-container transition-colors flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-sm">notification_important</span>
            View All Alerts
          </button>
        </section>
      </div>
    </div>
  );
}
