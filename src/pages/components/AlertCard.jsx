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

  const bgColor = isHealthy
    ? "bg-green-50 border-green-200"
    : isWarning
    ? "bg-amber-50 border-amber-200"
    : "bg-red-50 border-red-200";

  const textColor = isHealthy
    ? "text-green-600"
    : isWarning
    ? "text-amber-600"
    : "text-red-600";

  return (
    <div
      className={`${bgColor} border rounded-2xl p-4 relative overflow-hidden group transition-all duration-300`}
    >
      {/* Background Icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.06] group-hover:scale-110 transition-transform duration-500">
        <span
          className={`material-symbols-outlined ${textColor}`}
          style={{ fontSize: "110px" }}
        >
          {icon}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start relative z-10">
        <h3 className="text-sm font-bold text-on-surface">{title}</h3>

        <span
          className={`material-symbols-outlined ${textColor}`}
        >
          {icon}
        </span>
      </div>

      {/* Info */}
      <div className="mt-3 space-y-1 relative z-10">
        <p className="text-xs text-on-surface-variant">
          📟 Device: <span className="font-medium">{deviceId}</span>
        </p>

        <p className={`text-xs font-medium ${textColor}`}>
          ⚠ Type: {type}
        </p>

        <p className="text-xs font-semibold text-on-surface">
          Score: {anomalyScore}
        </p>

        <p className="text-[10px] mt-2 text-amber-600 font-medium">
          💡 {action}
        </p>
      </div>
    </div>
  );
}