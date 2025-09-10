"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { signIn } from "next-auth/react";

const schema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email(),
  password: z.string().min(6, "Minimum 6 characters"),
  role: z.enum(["customer", "owner", "rider", "admin"]).default("customer"),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setError(null);
    try {
      await api.post("/auth/register", { ...values });
      await signIn("credentials", { email: values.email, password: values.password, redirect: true, callbackUrl: "/" });
    } catch (e: any) {
      setError(e?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50 p-4">
      <div className="flex flex-col md:flex-row w-full max-w-4xl bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-[#d70f64]">
        
        {/* Left Hero */}
        <div className="hidden md:flex flex-1 bg-[#d70f64] items-center justify-center p-10">
          <div className="text-white text-center">
            <h2 className="text-3xl font-extrabold mb-4">Hungry? Order now!</h2>
            <p className="text-white/90">Join FoodPanda and get your favorite meals delivered fast and fresh.</p>
          </div>
        </div>

        {/* Right Form */}
        <div className="flex-1 p-10">
          <h1 className="text-2xl font-bold text-[#d70f64] mb-2">Create your account</h1>
          <p className="text-gray-600 mb-6">Sign up to start ordering delicious food.</p>

          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded mb-4">{error}</div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input
                {...register("name")}
                placeholder="John Doe"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
              />
              {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <select
                {...register("role")}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
                defaultValue="customer"
              >
                <option value="customer">Customer</option>
                <option value="owner">Restaurant Owner</option>
                <option value="rider">Rider</option>
                <option value="admin">Admin</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">Choose your role to access the appropriate dashboard.</p>
              {errors.role && <p className="text-red-500 text-sm mt-1">{String(errors.role.message)}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#d70f64] text-white rounded-lg font-semibold hover:bg-[#b80d4f] transition"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-sm mt-4 text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="text-[#d70f64] underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
