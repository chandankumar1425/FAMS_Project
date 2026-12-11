import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";

import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { categoryApi } from "../../api/category.api";
import type { CategoryInput } from "../../api/category.api";
import type { Category } from "../../types";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";
import axios from "axios";
const initialForm: CategoryInput = {
  name: "",
  description: "",
  defaultUsefulLife: 5,
};

export default function Categories() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const canEdit =
    user?.role === "ADMIN" ||
    user?.role === "FINANCE_MANAGER";

  const canDelete = user?.role === "ADMIN" 

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: categoryApi.getAll,
  });

  const [deleteCategory, setDeleteCategory] =
    useState<Category | null>(null);

  const mutation = useMutation({
    mutationFn: (values: CategoryInput) =>
      editId
        ? categoryApi.update(editId, values)
        : categoryApi.create(values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["categories"],
      });

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      });

      toast.success("Category saved successfully");

      setOpen(false);
    },

    onError: (error) => {
      console.error("Category save error:", error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
          error.message ||
          "Unable to save category"
        );
      } else {
        toast.error("Something went wrong");
      }
    },
  });

  const deleteMutation = useMutation({
  mutationFn: (id: string) => categoryApi.delete(id),

  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["categories"],
    });

    queryClient.invalidateQueries({
      queryKey: ["dashboard"],
    });

    queryClient.invalidateQueries({
      queryKey: ["audit-logs"],
    });

    toast.success("Category deleted successfully");

    setDeleteCategory(null);
  },

  onError: (error) => {
    console.error("Category delete error:", error);

    if (axios.isAxiosError(error)) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete category"
      );
    } else {
      toast.error("Something went wrong");
    }
  },
});

  const handleEdit = (category: Category) => {
    setEditId(category.id);

    setForm({
      name: category.name,
      description: category.description,
      defaultUsefulLife: category.defaultUsefulLife,
    });

    setOpen(true);
  };

  const columns: GridColDef<Category>[] = [
    {
      field: "name",
      headerName: "Category Name",
      flex: 1,
      minWidth: 160,
    },
    {
      field: "description",
      headerName: "Description",
      flex: 1,
      minWidth: 200,
    },
    {
      field: "defaultUsefulLife",
      headerName: "Useful Life (Years)",
      width: 180,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: canDelete ? 180 : 120,
      sortable: false,
      renderCell: ({ row }) =>
        (canEdit || canDelete) ? (
          <>
            {canEdit && (
              <Button onClick={() => handleEdit(row)}>
                Edit
              </Button>
            )}
            {canDelete && (
              <Button color="error" onClick={() => setDeleteCategory(row)}>
                Delete
              </Button>
            )}
          </>
        ) : null,
    },
  ];

  const handleSave = () => {
    if (
      !form.name.trim() ||
      !Number.isInteger(form.defaultUsefulLife) ||
      form.defaultUsefulLife <= 0
    ) {
      toast.error("Enter valid category details");
      return;
    }

    mutation.mutate(form);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">
            Asset Categories
          </h1>

          <p className="text-slate-500">
            Manage asset classifications
          </p>
        </div>

        {canEdit && (
          <Button
            variant="contained"
            onClick={() => {
              setEditId(null);
              setForm(initialForm);
              setOpen(true);
            }}
          >
            Add Category
          </Button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <TextField
          size="small"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {isError && (
          <p className="text-red-600">
            Failed to load categories.
          </p>
        )}

        <div className="mt-5" style={{ height: 500 }}>
          <DataGrid
            rows={data.filter((item) =>
              item.name
                .toLowerCase()
                .includes(search.toLowerCase())
            )}
            columns={columns}
            loading={isLoading}
            disableRowSelectionOnClick
            pageSizeOptions={[5, 10, 25]}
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

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          {editId ? "Edit Category" : "Add Category"}
        </DialogTitle>

        <DialogContent>
          <div className="space-y-5 pt-3">
            <TextField
              label="Category Name"
              fullWidth
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({
                  ...form,
                  description: e.target.value,
                })
              }
            />

            <TextField
              label="Default Useful Life (Years)"
              type="number"
              fullWidth
              value={form.defaultUsefulLife}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultUsefulLife: Number(e.target.value),
                })
              }
            />
          </div>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={mutation.isPending}
            onClick={handleSave}
          >
            {mutation.isPending ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={Boolean(deleteCategory)}
        onClose={() => setDeleteCategory(null)}
      >
        <DialogTitle>Delete Category</DialogTitle>
        <DialogContent>
          Are you sure you want to delete {deleteCategory?.name}?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteCategory(null)}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (deleteCategory) deleteMutation.mutate(deleteCategory.id);
            }}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}