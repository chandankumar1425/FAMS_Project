import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BarChart3, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof schema>;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data.email, data.password);
      toast.success("Login successful");
      navigate("/", { replace: true });
    } catch {
      toast.error("Unable to login. Check your credentials.");
    }
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <div className="hidden md:flex flex-col justify-between bg-[#12233d] text-white p-12">
        <div className="flex items-center gap-3">
          <BarChart3 size={32} />
          <h1 className="text-3xl font-bold">FAMS</h1>
        </div>

        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Manage your assets.
            <br />
            Simplify your finances.
          </h2>

          <p className="mt-5 text-slate-300">
            Financial Asset Management System
            for ABC Private Limited.
          </p>
        </div>

        <p className="text-sm text-slate-400">
          Secure • Reliable • Transparent
        </p>
      </div>

      <div className="flex items-center justify-center bg-white p-8">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-md space-y-6"
        >
          <div>
            <h2 className="text-3xl font-bold">
              Welcome back
            </h2>

            <p className="text-slate-500 mt-2">
              Sign in to access your workspace.
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">
              Email address
            </label>

            <input
              {...register("email")}
              type="email"
              placeholder="Enter your email"
              className="w-full border border-slate-300 rounded-lg p-3 mt-2"
            />

            <p className="text-red-500 text-sm mt-1">
              {errors.email?.message}
            </p>
          </div>

          <div>
            <label className="text-sm font-medium">
              Password
            </label>

            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="w-full border border-slate-300 rounded-lg p-3 pr-12 mt-2"
              />

              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-5"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <p className="text-red-500 text-sm">
              {errors.password?.message}
            </p>
          </div>

          <button
            disabled={isSubmitting}
            className="w-full bg-blue-700 text-white rounded-lg p-3 font-medium hover:bg-blue-800"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}