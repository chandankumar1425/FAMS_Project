import type { AssetStatus } from "../../types";

const styles = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  DISPOSED: "bg-slate-200 text-slate-700",
};

export default function StatusBadge({
  status,
}: {
  status: AssetStatus;
}) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}