"use client";

export default function AlertCard({
  title,
  deviceId,
  anomalyScore,
  type,
  action,
  icon = "warning"
}) {
  const isHealthy = type === "Healthy";
  const isWarning = type === "Signal Drift" || type === "Warning";

  const color = isHealthy
    ? "text-[#24A159]"
    : isWarning
    ? "text-amber-500"
    : "text-red-500";

  const badge = isHealthy
    ? "bg-green-50 text-green-700"
    : isWarning
    ? "bg-amber-50 text-amber-700"
    : "bg-red-50 text-red-700";

  const statusText = isHealthy
    ? "All systems operating normally"
    : isWarning
    ? "Some sensors need attention"
    : "Critical issue detected";

  return (
    <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 relative overflow-hidden group hover:border-[#24A159]/30 transition-all duration-300">

      {/* background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
        <span
          className="material-symbols-outlined text-[#24A159]"
          style={{ fontSize: "120px", fontVariationSettings: "'FILL' 1" }}
        >
          {icon}
        </span>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-start relative z-10">
        <div>
          <h3 className="text-sm font-bold text-on-surface">{title}</h3>

          <p className="text-[10px] text-on-surface-variant mt-0.5">
            Device: {deviceId}
          </p>
        </div>

        <span className={`text-[9px] font-bold px-2 py-1 rounded-md uppercase ${badge}`}>
          {type}
        </span>
      </div>

      {/* CONTENT */}
      <div className="mt-4 relative z-10 space-y-2">

        {/* STATUS */}
        <p className={`text-xs font-semibold ${color}`}>
          {statusText}
        </p>

        {/* SCORE  */}
        <div className="flex items-baseline gap-2">
          <span className={`text-lg font-black ${color}`}>
            {anomalyScore}
          </span>
          <span className="text-[10px] text-on-surface-variant">
            system health score
          </span>
        </div>

        {/* ACTION  */}
        <div className="bg-amber-50 border border-amber-100 rounded-xl p-2">
          <p className="text-[10px] font-semibold text-amber-700">
            💡 {action}
          </p>
        </div>

      </div>
    </div>
  );
}