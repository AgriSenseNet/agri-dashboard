"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

export default function ForecastCard({
  title,
  data,
  suggestion,
  insight,
  action,
  icon = "timeline"
}) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-zinc-100 relative overflow-hidden group">

      {/* background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "120px" }}>
          {icon}
        </span>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-start mb-3 relative z-10">
        <h3 className="text-sm font-bold text-on-surface">{title}</h3>
      </div>

      {/*  INSIGHT  */}
      {insight && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl p-2 mb-2 text-[11px] font-medium relative z-10">
          🧠 {insight}
        </div>
      )}

      {/* FARMER ACTION  */}
      {action && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-2 mb-3 text-[11px] font-semibold relative z-10">
          💡 {action}
        </div>
      )}

      {/* suggestion  */}
      {suggestion && (
        <p className="text-[10px] text-gray-500 mb-2 relative z-10">
          {suggestion}
        </p>
      )}

      {/* CHART */}
      <div className="h-44 w-full min-w-0 relative z-10">
        <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" fontSize={10} />
            <YAxis fontSize={10} />
            <Tooltip />

            <Line
              type="monotone"
              dataKey="value"
              stroke="#24A159"
              strokeWidth={3}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
