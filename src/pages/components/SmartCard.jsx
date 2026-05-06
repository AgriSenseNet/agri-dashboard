"use client";

import { useEffect, useRef, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

export default function SmartCard({
  title,
  mainValue,
  unit,
  status,
  insight,
  action,
  severity = "good",
  icon = "insights",

 
  chartData = null,
  chartKey = "value",
  showChart = false
}) {
  const chartRef = useRef(null);
  const [chartWidth, setChartWidth] = useState(0);

  const severityColors = {
    good: "#24A159",
    warning: "#F59E0B",
    critical: "#EF4444",
    info: "#3B82F6"
  };

  const color = severityColors[severity] || severityColors.good;

  useEffect(() => {
    if (!showChart || !chartRef.current) return;

    const updateWidth = () => {
      setChartWidth(Math.max(1, Math.floor(chartRef.current?.clientWidth || 0)));
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(chartRef.current);

    return () => observer.disconnect();
  }, [showChart]);

  return (
    <div className="
      bg-white border border-zinc-100
      rounded-2xl p-4
      relative overflow-hidden
      shadow-sm hover:shadow-md
      transition-all duration-300
      group
    ">

      {/* BACKGROUND ICON */}
      <div className="
        absolute -right-4 -bottom-4
        opacity-[0.05]
        group-hover:scale-110
        transition-transform duration-500
        text-[#24A159]
      ">
        <span className="material-symbols-outlined" style={{ fontSize: "120px" }}>
          {icon}
        </span>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-start relative z-10">
        <h3 className="text-sm font-bold text-gray-800">
          {title}
        </h3>

        <span
          className="text-[9px] font-bold uppercase px-2 py-1 rounded-md"
          style={{
            backgroundColor: `${color}15`,
            color: color
          }}
        >
          {severity}
        </span>
      </div>

      {/* MAIN VALUE */}
      <div className="mt-4 relative z-10">

        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-black" style={{ color }}>
            {mainValue}
          </span>

          {unit && (
            <span className="text-sm text-gray-600 font-medium">
              {unit}
            </span>
          )}
        </div>

        {/* STATUS */}
        {status && (
          <p className="text-xs font-semibold text-gray-700 mt-1">
            {status}
          </p>
        )}

        {/* INSIGHT */}
        {insight && (
          <p className="text-[10px] text-gray-500 mt-2">
            🧠 {insight}
          </p>
        )}

        {/* ACTION */}
        {action && (
          <p className="text-[10px] mt-2 font-semibold text-amber-600">
            💡 {action}
          </p>
        )}

        {/* ================= CHART SECTION  ================= */}
        {showChart && chartData && (
          <div ref={chartRef} className="h-40 w-full min-w-0 mt-4">
            {chartWidth > 1 && (
              <LineChart width={chartWidth} height={160} data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" fontSize={10} />
                <YAxis fontSize={10} />
                <Tooltip />

                <Line
                  type="monotone"
                  dataKey={chartKey}
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
