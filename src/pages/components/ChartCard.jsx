"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function ChartCard({
  title,
  data = [],
  dataKey = "value",
  icon = "show_chart",
  insight = "No trend insight provided yet.",
  action = "No action recommendation available."
}) {
  const chartData = data.length > 0 ? data : [
    { day: "Mon", value: 0 },
    { day: "Tue", value: 0 },
    { day: "Wed", value: 0 }
  ];

  return (
    <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[220px] relative overflow-hidden group transition-all duration-300 hover:border-[#24A159]/30 hover:shadow-md">

      {/* Background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "110px" }}>
          {icon}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center relative z-10">
        <h4 className="text-sm font-bold text-on-surface">{title}</h4>

        <span className="text-[9px] font-bold bg-sky-50 text-sky-700 px-2 py-1 rounded-md uppercase">
          Trend
        </span>
      </div>

      {/* Chart */}
      <div className="h-32 mt-3 relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="day" hide />
            <YAxis hide />
            <Tooltip />
            <Line
              type="monotone"
              dataKey={dataKey}
              stroke="#24A159"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Info */}
      <div className="space-y-1 mt-2 relative z-10">
        <p className="text-[10px] text-on-surface-variant">Insight: {insight}</p>
        <p className="text-[10px] text-amber-600 font-medium">Action: {action}</p>
      </div>

    </div>
  );
}