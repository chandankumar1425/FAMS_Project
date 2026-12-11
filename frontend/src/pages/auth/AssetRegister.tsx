import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { Plus } from "lucide-react";

import { assetApi } from "../../api/asset.api";
import { formatCurrency } from "../../utils/formatCurrency";
import StatusBadge from "../../components/StatusBadge";
import { useAuth } from "../../context/AuthContext";
import type { Asset } from "../../types";

export default function AssetRegister() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["assets"],
    queryFn: assetApi.getAll,
  });

  const filteredAssets = data.filter((asset) => {
    const matchesSearch =
      `${asset.name} ${asset.assetCode}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      !status || asset.status === status;

    return matchesSearch && matchesStatus;
  });

  const columns: GridColDef<Asset>[] = [
    {
      field: "assetCode",
      headerName: "Asset Code",
      width: 130,
    },
    {
      field: "name",
      headerName: "Asset Name",
      flex: 1,
      minWidth: 180,
    },
    {
      field: "category",
      headerName: "Category",
      width: 160,
      renderCell: ({ row }) => row.category?.name,
    },
    {
      field: "purchaseDate",
      headerName: "Purchase Date",
      width: 140,
      renderCell: ({ row }) =>
        row.purchaseDate.slice(0, 10),
    },
    {
      field: "purchaseCost",
      headerName: "Purchase Cost",
      width: 150,
      renderCell: ({ row }) =>
        formatCurrency(row.purchaseCost),
    },
    {
      field: "status",
      headerName: "Status",
      width: 140,
      renderCell: ({ row }) => (
        <StatusBadge status={row.status} />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      renderCell: ({ row }) => (
        <button
          className="text-blue-700 font-medium"
          onClick={() => navigate(`/assets/${row.id}`)}
        >
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Asset Register
          </h1>

          <p className="text-slate-500">
            Manage all registered financial assets
          </p>
        </div>

        {user?.role === "ACCOUNTANT" && (
          <button
            onClick={() => navigate("/assets/create")}
            className="flex gap-2 items-center bg-blue-700 text-white rounded-lg px-4 py-3"
          >
            <Plus size={18} />
            Register Asset
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex flex-wrap gap-3 mb-5">
          <input
            placeholder="Search by asset name or code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-slate-300 rounded-lg p-3"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border border-slate-300 rounded-lg p-3"
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="DISPOSED">Disposed</option>
          </select>
        </div>

        {isError && (
          <p className="text-red-600">
            Failed to load assets.
          </p>
        )}

        <div style={{ height: 550 }}>
          <DataGrid
            rows={filteredAssets}
            columns={columns}
            loading={isLoading}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 10,
                  page: 0,
                },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}