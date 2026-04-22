"use client";

export default function AIInsightCard({
  title,
  value,
  unit,
  confidence,
  insight,
  action,
  stage,
  kc,
  icon = "insights"
}) {
  return (
    <div className="bg-white border border-zinc-100 rounded-2xl p-4 relative overflow-hidden shadow-sm">

      {/* background icon */}
      <div className="absolute -right-5 -bottom-5 opacity-[0.05]">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "110px" }}>
          {icon}
        </span>
      </div>

      {/* title */}
      <h3 className="text-sm font-bold">{title}</h3>

      {/* main value */}
      <div className="mt-2 flex items-baseline gap-1">
        <span className="text-2xl font-black">{value}</span>
        <span className="text-sm text-gray-600">{unit}</span>
      </div>

      {/* optional stage (growth stage etc.) */}
      {stage && (
        <p className="text-xs text-indigo-600 font-medium mt-1">
          🌱 Stage: {stage}
        </p>
      )}

      {/* confidence */}
      {confidence && (
        <p className="text-[10px] text-gray-500 mt-1">
          Confidence: {confidence}%
        </p>
      )}

      {/* AI explanation */}
      <p className="text-[10px] mt-2 text-gray-600">
        🧠 {insight}
      </p>

      {/* farmer action */}
      <p className="text-[10px] mt-2 font-semibold text-amber-600">
        💡 {action}
      </p>
      {kc !== undefined && (
  <p className="text-[10px] mt-2 font-semibold text-sky-600">
    💧 Kc Coefficient: {kc}
  </p>
)}

    </div>
  );
}