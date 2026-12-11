import { useQuery } from "@tanstack/react-query";

import {
  Package,
  Wallet,
  TrendingDown,
  IndianRupee,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

import { getDashboard } from "../../api/dashboard.api";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import { formatCurrency } from "../../utils/formatCurrency";

export default function Dashboard() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboard,
  });

  if (isLoading) {
    return <div>Loading dashboard...</div>;
  }

  if (isError || !data) {
    return (
      <div>
        <p>Unable to load dashboard.</p>
        <button onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Asset Dashboard
        </h1>

        <p className="text-slate-500 mt-1">
          Overview of your organization's financial assets
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Assets"
          value={data.totalAssets}
          icon={Package}
        />

        <StatCard
          title="Total Purchase Value"
          value={formatCurrency(data.totalPurchaseValue)}
          icon={Wallet}
        />

        <StatCard
          title="Accumulated Depreciation"
          value={formatCurrency(
            data.totalAccumulatedDepreciation
          )}
          icon={TrendingDown}
        />

        <StatCard
          title="Net Book Value"
          value={formatCurrency(data.totalNetBookValue)}
          icon={IndianRupee}
        />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="font-semibold mb-6">
          Asset Value by Category
        </h2>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data.categorySummary}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis dataKey="name" />
            <YAxis />

            <Tooltip
              formatter={(value) =>
                formatCurrency(Number(value))
              }
            />

            <Legend />

            <Bar
              dataKey="purchaseValue"
              name="Purchase Value"
              fill="#2563eb"
              radius={[4, 4, 0, 0]}
            />

            <Bar
              dataKey="netBookValue"
              name="Net Book Value"
              fill="#93c5fd"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h2 className="font-semibold mb-4">
          Recent Assets
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="p-4">Asset Code</th>
                <th className="p-4">Asset Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Purchase Cost</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {data.recentAssets.map((asset) => (
                <tr
                  key={asset.id}
                  className="border-b border-slate-100"
                >
                  <td className="p-4">
                    {asset.assetCode}
                  </td>

                  <td className="p-4">{asset.name}</td>

                  <td className="p-4">
                    {asset.category?.name}
                  </td>

                  <td className="p-4">
                    {formatCurrency(asset.purchaseCost)}
                  </td>

                  <td className="p-4">
                    <StatusBadge status={asset.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}