import React, { useState } from 'react';

export default function Sensors() {
  const [activeNode, setActiveNode] = useState(1);

  const nodes = [
    {
      id: 1,
      name: 'ESP32 Node 01',
      status: 'Active',
      signal: 'Good',
      battery: 'Backup Enabled',
      lastUpdate: '2 minutes ago',
      sensors: {
        bme280: { temp: '24.2°C', humidity: '55%', pressure: '1012 hPa' },
        dht22: { temp: '23.8°C', humidity: '56%' },
        ds18b20: { temp: '18.4°C', label: 'Soil Temp' },
        hcsr04: { distance: '45 cm', label: 'Water Level' },
        rain: { status: 'Dry', label: 'No Rain' },
        soil: { moisture: '42%', label: 'Optimal' },
      },
      metadata: {
        connectivity: 'Wi-Fi / MQTT',
        deviceType: 'ESP 32',
        powerSource: 'Solar + Li-Ion',
        radioQuality: 'Good (-65 dBm)',
      }
    },
    {
      id: 2,
      name: 'ESP32 Node 02',
      status: 'Active',
      signal: 'Excellent',
      battery: 'Backup Enabled',
      lastUpdate: '5 minutes ago',
      sensors: {
        bme280: { temp: '25.1°C', humidity: '52%', pressure: '1010 hPa' },
        dht22: { temp: '24.9°C', humidity: '53%' },
        ds18b20: { temp: '19.1°C', label: 'Soil Temp' },
        hcsr04: { distance: '22 cm', label: 'Water Level' },
        rain: { status: 'Dry', label: 'No Rain' },
        soil: { moisture: '38%', label: 'Needs Water Soon' },
      },
      metadata: {
        connectivity: 'Wi-Fi / MQTT',
        deviceType: 'ESP 32',
        powerSource: 'Solar + Li-Ion',
        radioQuality: 'Excellent (-50 dBm)',
      }
    }
  ];

  const activeData = nodes.find(n => n.id === activeNode);

  return (
    <div className="flex flex-col gap-6 max-w-[1600px] mx-auto w-full pb-24 lg:pb-6 font-['Inter']">
      
      {/* Top Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Devices */}
        <div className="bg-[#24A159] text-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-[#24A159]">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-90">Total Devices</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold">2 <span className="text-base font-medium opacity-90 mx-1">ESP32 Sets</span></h2>
            <p className="text-xs mt-1 opacity-80">Monitoring soil and environment in real time</p>
          </div>
        </div>

        {/* Device Status */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Device Status</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">0 <span className="text-base font-medium text-on-surface-variant mx-1">Issues</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">All nodes transmitting nominally</p>
          </div>
        </div>

        {/* Signal Quality */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Signal Quality</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">85<span className="text-2xl">%</span> <span className="text-base font-medium text-on-surface-variant mx-1">Good</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Stable Wi-Fi network connection</p>
          </div>
        </div>

        {/* Power Status */}
        <div className="bg-white rounded-[20px] p-5 flex flex-col justify-between shadow-sm border border-zinc-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Power Status</p>
          <div className="mt-4">
            <h2 className="text-3xl font-bold text-on-surface">2<span className="text-2xl text-on-surface-variant font-medium">/2</span></h2>
            <p className="text-xs mt-1 text-on-surface-variant">Battery backup & solar enabled</p>
          </div>
        </div>
      </div>

      {/* Main Layout Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Device List */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-lg font-bold text-on-surface">Device List</h3>
            <button className="bg-zinc-800 hover:bg-black text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-sm">add</span>
              Add Device Set
            </button>
          </div>

          {/* Node Cards */}
          <div className="flex flex-col gap-3">
            {nodes.map(node => (
              <div 
                key={node.id} 
                onClick={() => setActiveNode(node.id)}
                className={`bg-white rounded-[16px] p-4 cursor-pointer transition-all border ${activeNode === node.id ? 'border-[#24A159] ring-1 ring-[#24A159]/20 shadow-md transform scale-[1.01]' : 'border-zinc-100 shadow-sm hover:border-zinc-300'}`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className={`font-bold ${activeNode === node.id ? 'text-[#24A159]' : 'text-on-surface'}`}>{node.name}</h4>
                  <button className="text-on-surface-variant hover:text-on-surface transition-colors">
                    <span className="material-symbols-outlined text-lg">more_horiz</span>
                  </button>
                </div>
                
                <div className="flex flex-col gap-1.5 text-xs text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${node.status === 'Active' ? 'bg-[#24A159]' : 'bg-red-500'}`}></div>
                    <span className="font-semibold w-14">Status:</span> {node.status}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px]">wifi</span>
                    <span className="font-semibold w-10">Signal:</span> {node.signal}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px]">battery_charging_full</span>
                    <span className="font-semibold w-10">Battery:</span> {node.battery}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-end gap-1.5 text-[10px] text-zinc-400">
                  <span className="material-symbols-outlined text-[12px]">update</span>
                  Last Update {node.lastUpdate}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Node Details */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-[20px] border border-zinc-100 shadow-sm overflow-hidden flex flex-col">
          
          {/* Header */}
          <div className="p-5 border-b border-zinc-100 flex justify-between items-center">
            <h3 className="text-xl font-bold text-on-surface">{activeData.name} Overview</h3>
            <button className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center hover:bg-surface-container transition-colors border border-zinc-200">
              <span className="material-symbols-outlined text-sm text-on-surface-variant">more_horiz</span>
            </button>
          </div>

          {/* Large Image / Representation */}
          <div className="w-full h-[240px] bg-gradient-to-br from-green-50 to-emerald-100/50 flex flex-col items-center justify-center relative border-b border-zinc-100">
            <div className="absolute top-4 left-4 bg-white/70 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-800 shadow-sm border border-emerald-100/50">
              Online • Transmitting
            </div>
            
            {/* Abstract ESP32 Node Representation */}
            <div className="w-32 h-40 bg-zinc-800 rounded-lg shadow-xl shadow-[#24A159]/10 p-3 flex flex-col justify-between border border-zinc-700 relative group">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-1.5 h-12 bg-zinc-400 rounded-t-full"></div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="w-full h-8 bg-zinc-700 rounded flex items-center justify-center text-[10px] text-zinc-400 font-mono">BME280</div>
                <div className="w-full h-8 bg-zinc-700 rounded flex items-center justify-center text-[10px] text-zinc-400 font-mono">DHT22</div>
                <div className="w-full h-8 bg-zinc-700 rounded flex items-center justify-center text-[10px] text-zinc-400 font-mono text-center leading-tight">DS18<br/>B20</div>
                <div className="w-full h-8 bg-zinc-700 rounded flex items-center justify-center text-[10px] text-zinc-400 font-mono">HCSR04</div>
                <div className="w-full h-8 bg-[#24A159]/80 rounded flex justify-center items-center"><div className="w-2 h-2 rounded-full bg-green-300 animate-pulse"></div></div>
                <div className="w-full h-8 bg-cyan-600/50 rounded flex items-center justify-center text-[10px] text-zinc-200"><span className="material-symbols-outlined text-[14px]">water_drop</span></div>
              </div>
              <div className="text-center font-mono text-zinc-500 text-[9px] mt-1 tracking-widest text-shadow-sm">ESP32</div>
            </div>
            <p className="mt-6 text-sm text-emerald-900/60 font-medium tracking-wide">Multi-Sensor Microcontroller Unit</p>
          </div>

          <div className="p-6 flex-1 flex flex-col">
            <div className="mb-4">
              <h4 className="font-bold text-on-surface mb-1">Attached Sensors Data</h4>
              <p className="text-xs text-on-surface-variant">Real-time readings from {activeData.name}</p>
            </div>
            
            {/* Sensor Details Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              
              {/* BME280 */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex flex-col gap-2 relative overflow-hidden group">
                <div className="absolute right-0 bottom-0 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-300 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>device_thermostat</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface">BME280</span>
                  <span className="text-[9px] font-bold bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded tracking-wide">I2C</span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-on-surface-variant break-words">
                  <div><span className="font-semibold text-on-surface">Temp:</span> <br/>{activeData.sensors.bme280.temp}</div>
                  <div><span className="font-semibold text-on-surface">Hum:</span> <br/>{activeData.sensors.bme280.humidity}</div>
                  <div className="col-span-2 mt-0.5"><span className="font-semibold text-on-surface">Pres:</span> {activeData.sensors.bme280.pressure}</div>
                </div>
              </div>

              {/* DHT22 */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex flex-col gap-2 relative overflow-hidden group">
                 <div className="absolute right-0 bottom-0 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-300 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>thermostat_auto</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface">DHT22</span>
                  <span className="text-[9px] font-bold bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded tracking-wide">DIGITAL</span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-on-surface-variant">
                  <div><span className="font-semibold text-on-surface">Temp:</span> <br/>{activeData.sensors.dht22.temp}</div>
                  <div><span className="font-semibold text-on-surface">Hum:</span> <br/>{activeData.sensors.dht22.humidity}</div>
                </div>
              </div>

              {/* DS18B20 */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex flex-col gap-2 relative overflow-hidden group">
                 <div className="absolute right-0 bottom-0 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-300 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>thermometer</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface">DS18B20</span>
                  <span className="text-[9px] font-bold bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded tracking-wide">1-WIRE</span>
                </div>
                <div className="flex flex-col text-[11px] text-on-surface-variant">
                  <span className="font-semibold text-on-surface">{activeData.sensors.ds18b20.label}</span>
                  <span className="text-lg font-bold text-emerald-700 mt-0.5">{activeData.sensors.ds18b20.temp}</span>
                </div>
              </div>

              {/* HC-SR04 */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex flex-col gap-2 relative overflow-hidden group">
                 <div className="absolute right-0 bottom-0 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-300 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>settings_input_antenna</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface">HC-SR04</span>
                  <span className="text-[9px] font-bold bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded tracking-wide">ULTRASONIC</span>
                </div>
                <div className="flex flex-col text-[11px] text-on-surface-variant">
                  <span className="font-semibold text-on-surface">{activeData.sensors.hcsr04.label}</span>
                  <span className="text-lg font-bold text-sky-600 mt-0.5">{activeData.sensors.hcsr04.distance}</span>
                </div>
              </div>

              {/* Rain Sensor */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex flex-col gap-2 relative overflow-hidden group">
                 <div className="absolute right-0 bottom-0 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-300 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>rainy</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface">Rain Sensor</span>
                  <span className="text-[9px] font-bold bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded tracking-wide">ANALOG</span>
                </div>
                <div className="flex flex-col text-[11px] text-on-surface-variant">
                  <span className="font-semibold text-on-surface">{activeData.sensors.rain.label}</span>
                  <span className="text-lg font-bold text-[#24A159] mt-0.5">{activeData.sensors.rain.status}</span>
                </div>
              </div>

              {/* Soil Moisture */}
              <div className="bg-zinc-50 rounded-xl p-3 border border-zinc-100 flex flex-col gap-2 relative overflow-hidden group">
                 <div className="absolute right-0 bottom-0 opacity-[0.03] transform group-hover:scale-110 transition-transform duration-300 pointer-events-none">
                  <span className="material-symbols-outlined" style={{ fontSize: '80px' }}>water_drop</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-on-surface">Soil Moisture</span>
                  <span className="text-[9px] font-bold bg-zinc-200 text-zinc-600 px-1.5 py-0.5 rounded tracking-wide">ANALOG</span>
                </div>
                <div className="flex flex-col text-[11px] text-on-surface-variant">
                  <span className="font-semibold text-on-surface">{activeData.sensors.soil.label}</span>
                  <span className="text-lg font-bold text-amber-600 mt-0.5">{activeData.sensors.soil.moisture}</span>
                </div>
              </div>

            </div>

            {/* Bottom Metadata row */}
            <div className="mt-auto grid grid-cols-2 md:grid-cols-4 gap-2 border-t border-zinc-100 pt-5">
              <div className="bg-zinc-50 rounded-lg p-2.5 flex flex-col gap-1 border border-zinc-100">
                <span className="text-[10px] text-on-surface-variant">Connectivity</span>
                <span className="text-xs font-bold text-on-surface">{activeData.metadata.connectivity}</span>
              </div>
              <div className="bg-zinc-50 rounded-lg p-2.5 flex flex-col gap-1 border border-zinc-100">
                <span className="text-[10px] text-on-surface-variant">Device Type</span>
                <span className="text-xs font-bold text-on-surface">{activeData.metadata.deviceType}</span>
              </div>
              <div className="bg-zinc-50 rounded-lg p-2.5 flex flex-col gap-1 border border-zinc-100">
                <span className="text-[10px] text-on-surface-variant">Power Source</span>
                <span className="text-xs font-bold text-on-surface">{activeData.metadata.powerSource}</span>
              </div>
              <div className="bg-zinc-50 rounded-lg p-2.5 flex flex-col gap-1 border border-zinc-100">
                <span className="text-[10px] text-on-surface-variant">Radio Quality</span>
                <span className="text-xs font-bold text-on-surface line-clamp-1" title={activeData.metadata.radioQuality}>{activeData.metadata.radioQuality}</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
