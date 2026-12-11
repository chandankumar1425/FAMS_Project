import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { assetApi } from "../../api/asset.api";
import { categoryApi } from "../../api/category.api";
import { formatCurrency } from "../../utils/formatCurrency";

const schema = z
  .object({
    assetCode: z.string().min(1, "Asset code is required"),
    name: z.string().min(1, "Asset name is required"),
    categoryId: z.string().min(1, "Select a category"),
    purchaseDate: z.string().min(1, "Select purchase date"),
    purchaseCost: z.number().positive(),
    capitalizationDate: z.string().min(1),
    residualValue: z.number().min(0),
    usefulLife: z.number().int().positive(),
    depreciationMethod: z.literal("STRAIGHT_LINE"),
  })
  .refine(
    (data) => data.residualValue <= data.purchaseCost,
    {
      message: "Residual value cannot exceed purchase cost",
      path: ["residualValue"],
    }
  )
  .refine(
    (data) =>
      data.capitalizationDate >= data.purchaseDate,
    {
      message: "Capitalization date cannot precede purchase date",
      path: ["capitalizationDate"],
    }
  );

type FormData = z.infer<typeof schema>;

const inputClass =
  "w-full border border-slate-300 rounded-lg p-3 mt-2";

export default function CreateAsset() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      purchaseCost: 0,
      residualValue: 0,
      usefulLife: 5,
      depreciationMethod: "STRAIGHT_LINE",
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: categoryApi.getAll,
  });

  const mutation = useMutation({
    mutationFn: assetApi.create,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["assets"],
      });

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      });

      toast.success("Asset submitted for approval");
      navigate("/assets");
    },

    onError: () => {
      toast.error("Unable to register asset");
    },
  });

  const purchaseCost = watch("purchaseCost");
  const residualValue = watch("residualValue");
  const usefulLife = watch("usefulLife");

  const annual =
    usefulLife > 0
      ? Math.max(0, purchaseCost - residualValue) /
        usefulLife
      : 0;

  const fields = [
    {
      name: "assetCode",
      label: "Asset Code",
      type: "text",
    },
    {
      name: "name",
      label: "Asset Name",
      type: "text",
    },
    {
      name: "purchaseDate",
      label: "Purchase Date",
      type: "date",
    },
    {
      name: "capitalizationDate",
      label: "Capitalization Date",
      type: "date",
    },
    {
      name: "purchaseCost",
      label: "Purchase Cost (₹)",
      type: "number",
    },
    {
      name: "residualValue",
      label: "Residual Value (₹)",
      type: "number",
    },
    {
      name: "usefulLife",
      label: "Useful Life (Years)",
      type: "number",
    },
  ] as const;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">
        Register New Asset
      </h1>

      <form
        onSubmit={handleSubmit((data) =>
          mutation.mutate(data)
        )}
        className="bg-white rounded-xl border border-slate-200 p-6"
      >
        <div className="grid md:grid-cols-2 gap-5">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="text-sm font-medium">
                {field.label}
              </label>

              <input
                type={field.type}
                step={
                  field.type === "number"
                    ? "any"
                    : undefined
                }
                {...register(field.name, {
                  valueAsNumber: field.type === "number",
                })}
                className={inputClass}
              />

              <p className="text-sm text-red-500">
                {errors[field.name]?.message}
              </p>
            </div>
          ))}

          <div>
            <label className="text-sm font-medium">
              Asset Category
            </label>

            <select
              {...register("categoryId", {
                onChange: (e) => {
                  const category = categories.find(
                    (item) => item.id === e.target.value
                  );

                  if (category) {
                    setValue(
                      "usefulLife",
                      category.defaultUsefulLife
                    );
                  }
                },
              })}
              className={inputClass}
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>

            <p className="text-red-500 text-sm">
              {errors.categoryId?.message}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">
              Depreciation Method
            </label>

            <select
              {...register("depreciationMethod")}
              className={inputClass}
            >
              <option value="STRAIGHT_LINE">
                Straight Line Method
              </option>
            </select>
          </div>
        </div>

        <div className="mt-8 bg-blue-50 rounded-xl p-5">
          <h2 className="font-semibold mb-4">
            Depreciation Preview
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-500">
                Annual Depreciation
              </p>

              <p className="text-xl font-bold">
                {formatCurrency(annual || 0)}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Monthly Depreciation
              </p>

              <p className="text-xl font-bold">
                {formatCurrency(annual / 12 || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={() => navigate("/assets")}
            className="border rounded-lg px-5 py-3"
          >
            Cancel
          </button>

          <button
            disabled={mutation.isPending}
            className="bg-blue-700 text-white rounded-lg px-5 py-3"
          >
            {mutation.isPending
              ? "Submitting..."
              : "Submit for Approval"}
          </button>
        </div>
      </form>
    </div>
  );
}