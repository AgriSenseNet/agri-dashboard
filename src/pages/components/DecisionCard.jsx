"use client";

export default function DecisionCard({
  title,
  decision,
  value,
  unit,
  reasonSummary,
  action,
  icon = "water_drop"
}) {
  return (
    <div className="bg-white border border-zinc-100 rounded-2xl p-4 shadow-sm relative overflow-hidden group hover:border-[#24A159]/30 transition-all">

      {/* background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.06] group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "120px" }}>
          {icon}
        </span>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-start relative z-10">
        <h3 className="text-sm font-bold text-on-surface">{title}</h3>

        <span className="text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded-md uppercase">
          Decision
        </span>
      </div>

      {/* MAIN DECISION */}
      <p className="text-lg font-black mt-2 text-[#24A159] relative z-10">
        {decision}
      </p>

      {/* VALUE  */}
      {value && (
        <p className="text-xs text-on-surface-variant relative z-10">
          {value} {unit}
        </p>
      )}

      {/*  REASON  */}
      {reasonSummary && (
        <p className="text-[10px] mt-2 text-gray-600 relative z-10">
          🧠 {reasonSummary}
        </p>
      )}

      {/* ACTION */}
      <p className="text-[10px] mt-2 font-semibold text-amber-600 relative z-10">
        💡 {action}
      </p>

    </div>
  );
}