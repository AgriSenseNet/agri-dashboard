"use client";

export default function PredictionCard({
  title,
  model = "Model pending",
  type = "Prediction",
  value = "N/A",
  unit = "",
  trend = "No trend yet",
  insight = "No insight available.",
  action = "No recommendation available.",
  icon = "insights",
  highlight = false
}) {
  return (
    <div
      className={`
        rounded-2xl p-4 flex flex-col justify-between min-h-[160px]
        relative overflow-hidden group transition-all duration-300
        ${highlight
          ? "bg-gradient-to-br from-[#24A159] to-[#1b7a44] text-white"
          : "bg-white border border-zinc-100 shadow-sm hover:border-[#24A159]/30 hover:shadow-md"
        }
      `}
    >
      {/* Background Icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.08] group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined" style={{ fontSize: "110px" }}>
          {icon}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start relative z-10">
        <div>
          <h4 className="text-sm font-bold">{title}</h4>
          <p className="text-[10px] opacity-70 mt-0.5">{model}</p>
        </div>

        <span className="text-[9px] font-bold bg-black/10 px-2 py-1 rounded-md uppercase">
          {type}
        </span>
      </div>

      {/* Content */}
      <div className="mt-auto relative z-10 space-y-1">

        {/* Value */}
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-black">{value}</span>
          <span className="text-sm">{unit}</span>
        </div>

        {/* Trend */}
        <p className={`text-[10px] font-semibold ${highlight ? "text-white/90" : "text-[#24A159]"}`}>
          {trend}
        </p>

        {/* Insight */}
        <p className="text-[10px] opacity-80">Insight: {insight}</p>

        {/* Action */}
        <p className={`text-[10px] font-medium ${highlight ? "text-amber-100" : "text-amber-600"}`}>
          Action: {action}
        </p>

      </div>
    </div>
  );
}