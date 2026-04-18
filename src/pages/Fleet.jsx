import React from 'react';

export default function Fleet() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

        {/* ====== PREDICTIONS AREA (Left, 8 cols) ====== */}
        <section className="lg:col-span-8 flex flex-col gap-4">

          {/* Predictions Header Card */}
          <div className="bg-white rounded-[20px] p-6">
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-xl">query_stats</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-on-surface tracking-tight">Predictions</h2>
                  <p className="text-xs text-on-surface-variant mt-0.5">AI-powered crop & environment forecasts</p>
                </div>
              </div>
              <button className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-sm text-on-surface-variant">tune</span>
              </button>
            </div>

            {/* AI Engine Models Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              
              {/* 1. Crop Yield Prediction */}
              <div className="bg-[#24A159] text-white rounded-2xl p-4 flex flex-col justify-between min-h-[150px] relative overflow-hidden group">
                <div className="absolute -right-4 -bottom-4 opacity-10 transform group-hover:scale-110 transition-transform duration-500 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>agriculture</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold">Crop Yield Prediction</h4>
                    <span className="text-[10px] font-medium opacity-80 mt-0.5 tracking-tight">LSTM / XGBoost</span>
                  </div>
                  <span className="text-[9px] font-bold bg-white/20 px-2 py-1 rounded-md uppercase tracking-wider">Regression</span>
                </div>
                <div className="mt-auto relative z-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black tracking-tighter">14.5</span>
                    <span className="text-sm font-semibold opacity-90">Tons</span>
                  </div>
                  <p className="text-[10px] mt-1 opacity-90 font-medium">Predicted harvest quantity</p>
                </div>
              </div>

              {/* 2. Irrigation Optimization */}
              <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[150px] relative overflow-hidden group hover:border-[#24A159]/30 transition-colors">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-500 pointer-events-none text-[#24A159]">
                  <span className="material-symbols-outlined" style={{ fontSize: '120px', fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-on-surface">Irrigation Optimization</h4>
                    <span className="text-[10px] font-medium text-on-surface-variant opacity-80 mt-0.5 tracking-tight">XGBoost + Rule Engine</span>
                  </div>
                  <span className="text-[9px] font-bold bg-sky-50 text-sky-700 px-2 py-1 rounded-md uppercase tracking-wider">Optimization</span>
                </div>
                <div className="mt-auto relative z-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black tracking-tighter text-on-surface">06:00</span>
                    <span className="text-sm font-semibold text-on-surface-variant">AM</span>
                  </div>
                  <p className="text-[10px] mt-1 text-on-surface-variant font-medium">Optimal watering schedule generated</p>
                </div>
              </div>

              {/* 3. Soil Moisture Forecasting */}
              <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[150px] relative overflow-hidden group hover:border-[#24A159]/30 transition-colors">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-500 pointer-events-none text-[#24A159]">
                  <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>timeline</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-on-surface">Soil Moisture Forecast</h4>
                    <span className="text-[10px] font-medium text-on-surface-variant opacity-80 mt-0.5 tracking-tight">LSTM / ARIMA</span>
                  </div>
                  <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md uppercase tracking-wider">Time-Series</span>
                </div>
                <div className="mt-auto relative z-10">
                  <div className="flex flex-col justify-start">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-black tracking-tighter text-amber-500">45</span>
                      <span className="text-sm font-semibold text-on-surface-variant">%</span>
                    </div>
                  </div>
                  <p className="text-[10px] mt-1 text-on-surface-variant font-medium">Predicted significant drop in 24h</p>
                </div>
              </div>

              {/* 4. Sensor Anomaly Detection */}
              <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[150px] relative overflow-hidden group hover:border-[#24A159]/30 transition-colors">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-500 pointer-events-none text-[#24A159]">
                  <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>sensors</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-on-surface">Anomaly Detection</h4>
                    <span className="text-[10px] font-medium text-on-surface-variant opacity-80 mt-0.5 tracking-tight">Isolation Forest / Autoencoder</span>
                  </div>
                  <span className="text-[9px] font-bold bg-rose-50 text-rose-700 px-2 py-1 rounded-md uppercase tracking-wider">Anomaly</span>
                </div>
                <div className="mt-auto relative z-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black tracking-tighter text-[#24A159]">0</span>
                    <span className="text-sm font-semibold text-on-surface-variant">Issues</span>
                  </div>
                  <p className="text-[10px] mt-1 text-on-surface-variant font-medium">No faulty or drifting sensors detected</p>
                </div>
              </div>

              {/* 5. Plant Disease & Stress */}
              <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[150px] relative overflow-hidden group hover:border-[#24A159]/30 transition-colors">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-500 pointer-events-none text-[#24A159]">
                  <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>psychiatry</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-on-surface">Stress Detection</h4>
                    <span className="text-[10px] font-medium text-on-surface-variant opacity-80 mt-0.5 tracking-tight">CNN (ResNet-50)</span>
                  </div>
                  <span className="text-[9px] font-bold bg-fuchsia-50 text-fuchsia-700 px-2 py-1 rounded-md uppercase tracking-wider">Vision (CV)</span>
                </div>
                <div className="mt-auto relative z-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black tracking-tighter text-on-surface">Low</span>
                    <span className="text-sm font-semibold text-on-surface-variant">Stress</span>
                  </div>
                  <p className="text-[10px] mt-1 text-on-surface-variant font-medium">Imagery shows healthy crop vitality</p>
                </div>
              </div>

              {/* 6. Evapotranspiration (ET) */}
              <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[150px] relative overflow-hidden group hover:border-[#24A159]/30 transition-colors">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-500 pointer-events-none text-[#24A159]">
                  <span className="material-symbols-outlined" style={{ fontSize: '120px' }}>water</span>
                </div>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-on-surface">ET Estimation</h4>
                    <span className="text-[10px] font-medium text-on-surface-variant opacity-80 mt-0.5 tracking-tight">Penman-Monteith + Ridge</span>
                  </div>
                  <span className="text-[9px] font-bold bg-teal-50 text-teal-700 px-2 py-1 rounded-md uppercase tracking-wider">Physics + ML</span>
                </div>
                <div className="mt-auto relative z-10">
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black tracking-tighter text-on-surface">3.2</span>
                    <span className="text-sm font-semibold text-on-surface-variant">mm/d</span>
                  </div>
                  <p className="text-[10px] mt-1 text-on-surface-variant font-medium">Calculated baseline water loss</p>
                </div>
              </div>

            </div>
          </div>

          {/* Prediction Trend Chart */}
          <div className="bg-white rounded-[20px] p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-5 gap-3">
              <h3 className="text-lg font-bold text-on-surface">7-Day Forecast Trend</h3>
              <div className="flex flex-wrap gap-2 items-center">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high border border-outline-variant/10">
                  <span className="w-2 h-2 rounded-full bg-primary"></span>
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Moisture</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high border border-outline-variant/10">
                  <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Rainfall</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high border border-outline-variant/10">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span className="text-[10px] font-bold uppercase tracking-tighter">Temperature</span>
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="flex gap-3">
              <div className="flex flex-col justify-between text-[10px] text-on-surface-variant font-medium pr-1 py-1">
                <span>100</span>
                <span>80</span>
                <span>60</span>
                <span>40</span>
                <span>20</span>
                <span>0</span>
              </div>
              <div className="flex-1 relative h-48">
                <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 200">
                  {/* Grid lines */}
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="0" y2="0" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="40" y2="40" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="80" y2="80" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="120" y2="120" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="160" y2="160" />
                  <line className="stroke-zinc-100 stroke-1" x1="0" x2="1000" y1="200" y2="200" />

                  {/* Moisture fill + line */}
                  <path d="M0,120 Q70,100 140,110 T280,90 T420,100 T560,70 T700,85 T840,60 T1000,75 V200 H0 Z" fill="rgba(0,106,54,0.08)" />
                  <path d="M0,120 Q70,100 140,110 T280,90 T420,100 T560,70 T700,85 T840,60 T1000,75" fill="none" className="stroke-primary stroke-[2.5]" strokeLinecap="round" />

                  {/* Rainfall fill + line */}
                  <path d="M0,170 Q80,180 160,140 T320,150 T480,80 T640,100 T800,90 T1000,60 V200 H0 Z" fill="rgba(56,189,248,0.08)" />
                  <path d="M0,170 Q80,180 160,140 T320,150 T480,80 T640,100 T800,90 T1000,60" fill="none" className="stroke-sky-400 stroke-2" strokeLinecap="round" />

                  {/* Temperature line */}
                  <path d="M0,100 Q100,90 200,105 T400,95 T600,110 T800,100 T1000,108" fill="none" className="stroke-amber-400 stroke-2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between mt-2 text-[9px] text-on-surface-variant font-medium pl-8">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
            </div>
          </div>
        </section>

        {/* ====== ALERTS SECTION (Right, 4 cols) ====== */}
        <section className="lg:col-span-4 flex flex-col gap-4">

          {/* Critical Alerts Card */}
          <div className="bg-[#24A159] rounded-[20px] p-6 text-white">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold">Critical Alerts</h3>
              <span className="bg-white/25 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">3 Active</span>
            </div>
            <p className="text-xs opacity-80 mb-5">Real-time farm monitoring notifications</p>

            <div className="space-y-3">
              {/* Alert 1 */}
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-medium opacity-70 uppercase tracking-wider">Plant Health</p>
                  <p className="text-sm font-bold mt-0.5">Monitors crop vitality and growth.</p>
                </div>
                <span className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="material-symbols-outlined text-xs">check</span>
                </span>
              </div>

              {/* Alert 2 */}
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-medium opacity-70 uppercase tracking-wider">Soil Moisture</p>
                  <p className="text-sm font-bold mt-0.5">Tracks water levels in soil.</p>
                </div>
                <span className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="material-symbols-outlined text-xs">check</span>
                </span>
              </div>

              {/* Alert 3 */}
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>science</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-medium opacity-70 uppercase tracking-wider">Low pH</p>
                  <p className="text-sm font-bold mt-0.5">Acidic soil limits nutrients.</p>
                </div>
                <span className="w-6 h-6 rounded-full bg-red-400/60 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="material-symbols-outlined text-xs">close</span>
                </span>
              </div>
            </div>
          </div>

          {/* Other Alerts */}
          <div className="bg-white rounded-[20px] p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-on-surface">Recent Alerts</h3>
              <button className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors">
                <span className="material-symbols-outlined text-sm text-on-surface-variant">filter_list</span>
              </button>
            </div>

            <div className="space-y-3">
              {/* Alert item 1 */}
              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0"></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-on-surface">High Temperature Warning</p>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Area 2 – Temperature exceeded 38°C threshold</p>
                  <p className="text-[10px] text-on-surface-variant font-medium mt-1">Today, 02:15 PM</p>
                </div>
                <span className="material-symbols-outlined text-amber-500 text-sm mt-0.5">warning</span>
              </div>

              {/* Alert item 2 */}
              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0"></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-on-surface">Low Moisture – Immediate Action</p>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Area 4 – Soil moisture dropped below 30%</p>
                  <p className="text-[10px] text-on-surface-variant font-medium mt-1">Today, 11:42 AM</p>
                </div>
                <span className="material-symbols-outlined text-red-500 text-sm mt-0.5">error</span>
              </div>

              {/* Alert item 3 */}
              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer">
                <span className="w-2.5 h-2.5 rounded-full bg-[#24A159] mt-1.5 flex-shrink-0"></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-on-surface">Irrigation Cycle Complete</p>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Area 1 – 15 min watering cycle finished</p>
                  <p className="text-[10px] text-on-surface-variant font-medium mt-1">Today, 09:30 AM</p>
                </div>
                <span className="material-symbols-outlined text-[#24A159] text-sm mt-0.5">check_circle</span>
              </div>

              {/* Alert item 4 */}
              <div className="flex items-start gap-3 p-3 rounded-xl hover:bg-surface-container-low transition-colors cursor-pointer">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0"></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-on-surface">Sensor Signal Degraded</p>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">North Sector – Humidity sensor intermittent</p>
                  <p className="text-[10px] text-on-surface-variant font-medium mt-1">Yesterday, 06:18 PM</p>
                </div>
                <span className="material-symbols-outlined text-amber-500 text-sm mt-0.5">wifi_tethering_error</span>
              </div>
            </div>
          </div>
        </section>
      </div>
  );
}
