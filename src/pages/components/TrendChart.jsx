"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

export default function TrendChart({ data = [] }) {
  return (
    <div className="bg-white rounded-[20px] p-6 shadow-sm border border-zinc-100">

      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-lg font-bold text-on-surface">
          7-Day Forecast Trend
        </h3>

        {/* Legend */}
        <div className="flex gap-3 text-[10px] font-bold uppercase">
          <span className="flex items-center gap-1 text-green-600">
            <span className="w-2 h-2 bg-green-600 rounded-full"></span>
            Moisture
          </span>

          <span className="flex items-center gap-1 text-sky-500">
            <span className="w-2 h-2 bg-sky-400 rounded-full"></span>
            Rain
          </span>

          <span className="flex items-center gap-1 text-amber-500">
            <span className="w-2 h-2 bg-amber-400 rounded-full"></span>
            Temp
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>

            {/* X Axis */}
            <XAxis dataKey="day" />

            {/* Y Axis */}
            <YAxis />

            {/* Tooltip on hover */}
            <Tooltip />

            {/* Lines */}
            <Line
              type="monotone"
              dataKey="moisture"
              stroke="#24A159"
              strokeWidth={2}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="rain"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="temp"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
            />

            <Legend />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}