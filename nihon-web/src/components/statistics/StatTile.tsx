/** One headline number on the statistics page: an icon, what it counts, and the count in its colour. */
export function StatTile({ icon, label, value, valueClass }: { icon: string; label: string; value: string | number; valueClass: string }) {
  return <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm text-center">
    <div aria-hidden="true" className="text-3xl mb-2">{icon}</div>
    <div className="text-sm font-medium text-gray-500">{label}</div>
    <div className={`text-3xl font-extrabold mt-1 ${valueClass}`}>{value}</div>
  </div>;
}
