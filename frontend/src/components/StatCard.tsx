import type { LucideIcon } from "lucide-react";

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
}: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">
          {title}
        </p>

        <div className="bg-blue-50 p-3 rounded-lg">
          <Icon size={22} className="text-blue-700" />
        </div>
      </div>

      <h2 className="text-2xl font-bold mt-4">
        {value}
      </h2>
    </div>
  );
}