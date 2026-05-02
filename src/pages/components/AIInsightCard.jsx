"use client";

export default function AIInsightCard({
  title,
  stage,
  value,
  unit,
  insight,
  action,
  icon = "insights"
}) {
  return (
    <div className="bg-white border border-zinc-100 rounded-2xl p-4 relative overflow-hidden group">

      {/* background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "120px" }}>
          {icon}
        </span>
      </div>

      {/* HEADER */}
      <div className="relative z-10">
        <h3 className="text-sm font-bold text-on-surface">{title}</h3>

        {/* optional stage */}
        {stage && (
          <p className="text-[10px] text-indigo-600 font-medium mt-1">
            🌱 {stage}
          </p>
        )}
      </div>

      {/* MAIN VALUE */}
      <div className="mt-3 relative z-10">
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-black text-[#24A159]">
            {value}
          </span>
          <span className="text-sm text-on-surface-variant">{unit}</span>
        </div>

        {/* INSIGHT  */}
        <p className="text-[10px] mt-2 text-gray-600">
          🧠 {insight}
        </p>

        {/* ACTION  */}
        <p className="text-[10px] mt-2 font-semibold text-amber-600">
          💡 {action}
        </p>
      </div>
    </div>
  );
}