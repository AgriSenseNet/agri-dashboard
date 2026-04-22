"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Area,
  AreaChart
} from "recharts";

export default function ForecastCard({
  title,
  data,
  suggestion,
  dataKey = "value",
  icon = "timeline"
}) {
  return (
    <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 relative overflow-hidden group hover:border-[#24A159]/30 hover:shadow-md transition-all duration-300">

      {/* Background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
        <span
          className="material-symbols-outlined text-[#24A159]"
          style={{ fontSize: "110px" }}
        >
          {icon}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-3 relative z-10">
        <h3 className="text-sm font-bold text-on-surface">{title}</h3>

        <span className="text-[9px] font-bold bg-green-50 text-green-700 px-2 py-1 rounded-md uppercase">
          Forecast
        </span>
      </div>

      {/* AI suggestion */}
      {suggestion && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 mb-3 text-[11px] text-amber-700 relative z-10">
          💡 {suggestion}
        </div>
      )}

      {/* Chart */}
      <div className="h-44 relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="forecastGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#24A159" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#24A159" stopOpacity={0.03} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

            <XAxis
              dataKey="day"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "none",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                fontSize: "12px"
              }}
            />

            <Area
              type="monotone"
              dataKey={dataKey}
              stroke="none"
              fill="url(#forecastGradient)"
            />

            <Line
              type="monotone"
              dataKey={dataKey}
              stroke="#24A159"
              strokeWidth={3}
              dot={{ r: 3 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}