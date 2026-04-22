"use client";

export default function DecisionCard({
  title,
  decision,
  volume,
  unit,
  reasons = [],
  action,
  icon = "water_drop"
}) {
  return (
    <div className="bg-white border border-zinc-100 rounded-2xl p-4 relative overflow-hidden">

      <div className="absolute -right-5 -bottom-5 opacity-[0.05]">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "110px" }}>
          {icon}
        </span>
      </div>

      <h3 className="text-sm font-bold">{title}</h3>

      {/* decision */}
      <div className="mt-2">
        <span className="text-xl font-black">
          {decision}
        </span>
      </div>

      {/* volume */}
      {volume && (
        <p className="text-sm text-gray-700 mt-1">
          💧 {volume} {unit}
        </p>
      )}

      {/* reasons */}
      {reasons.length > 0 && (
        <ul className="text-[10px] mt-2 text-gray-500 list-disc ml-4">
          {reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}

      {/* action */}
      <p className="text-[10px] mt-2 text-amber-600 font-medium">
        💡 {action}
      </p>

    </div>
  );
}