"use client";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import Link from "next/link";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    const res = await signIn("credentials", { redirect: true, callbackUrl: "/", ...values });
    setLoading(false);
    return res;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-pink-50 p-4">
      <div className="flex flex-col md:flex-row w-full max-w-3xl bg-white rounded-3xl shadow-xl overflow-hidden border-4 border-[#d70f64]">

        {/* Left Hero */}
        <div className="hidden md:flex flex-1 bg-[#d70f64] items-center justify-center p-10">
          <div className="text-white text-center">
            <h2 className="text-3xl font-extrabold mb-4">Welcome Back!</h2>
            <p className="text-white/90">Sign in and get your favorite meals delivered fast and fresh.</p>
          </div>
        </div>

        {/* Right Form */}
        <div className="flex-1 p-10">
          <h1 className="text-2xl font-bold text-[#d70f64] mb-2">Sign in</h1>
          <p className="text-gray-600 mb-6">Enter your email and password to continue.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#d70f64] text-white rounded-lg font-semibold hover:bg-[#b80d4f] transition"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="text-sm mt-4 text-gray-600">
            No account?{" "}
            <Link href="/register" className="text-[#d70f64] underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}




