export default function StatusCard({ title, status, icon }) {
  const color =
    status === "Good"
      ? "text-[#24A159]"
      : status === "Warning"
      ? "text-amber-500"
      : "text-red-500";

  return (
    <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-4 relative overflow-hidden group hover:border-[#24A159]/30 transition-all duration-300">

      {/* Background icon */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.05] group-hover:scale-110 transition-transform duration-500">
        <span className="material-symbols-outlined text-[#24A159]" style={{ fontSize: "120px" }}>
          {icon}
        </span>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start relative z-10">
        <h4 className="text-sm font-bold text-on-surface">{title}</h4>
        <span className="text-[9px] font-bold bg-rose-50 text-rose-700 px-2 py-1 rounded-md uppercase">
          Status
        </span>
      </div>

      {/* Status */}
      <div className="mt-4 relative z-10">
        <span className={`text-2xl font-black ${color}`}>
          {status}
        </span>
        <p className="text-[10px] text-on-surface-variant mt-1">
          System condition
        </p>
      </div>
    </div>
  );
}