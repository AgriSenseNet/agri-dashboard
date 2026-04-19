"use client";

import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

export default function GaugeCard({
  title,
  value = 0,
  unit = "%",
  insight = "No gauge insight available.",
  action = "No action recommendation available.",
  icon = "speed"
}) {
  const numericValue = Number.isFinite(value) ? value : 0;
  const safeValue = Math.max(0, Math.min(100, numericValue));

  return (
    <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 flex flex-col justify-between min-h-[180px] relative overflow-hidden group transition-all duration-300 hover:border-[#24A159]/30 hover:shadow-md">

      {/* Background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "110px" }}>
          {icon}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start relative z-10">
        <h4 className="text-sm font-bold text-on-surface">{title}</h4>

        <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md uppercase">
          Gauge
        </span>
      </div>

      {/* Gauge */}
      <div className="w-24 h-24 mx-auto my-2 relative z-10">
        <CircularProgressbar
          value={safeValue}
          text={`${safeValue}${unit}`}
          styles={buildStyles({
            pathColor: safeValue > 60 ? "#24A159" : "#f59e0b",
            textColor: "#111",
            trailColor: "#e5e7eb"
          })}
        />
      </div>

      {/* Info */}
      <div className="text-center space-y-1 relative z-10">
        <p className="text-[10px] text-on-surface-variant">Insight: {insight}</p>
        <p className="text-[10px] text-amber-600 font-medium">Action: {action}</p>
      </div>

    </div>
  );
}