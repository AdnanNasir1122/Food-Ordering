"use client";
import { useParams, useRouter } from "next/navigation";
import { useForm, type SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  logoUrl: z.string().optional(),
  address: z.string().optional(),
  latitude: z.coerce.number().optional(),
  longitude: z.coerce.number().optional(),
  isOpen: z.boolean().optional(),
  categories: z.array(z.string()).optional(),
});
type FormValues = z.infer<typeof schema>;

export default function EditRestaurantPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    (async () => {
      const { data } = await api.get(`/restaurants/mine`);
      const item = (data || []).find((r: any) => r._id === id) || {};
      setValue("name", item.name || "");
      setValue("description", item.description || "");
      setValue("logoUrl", item.logoUrl || "");
      setValue("address", item.address || "");
      const lat = item?.location?.coordinates?.[1];
      const lng = item?.location?.coordinates?.[0];
      if (lat != null) setValue("latitude", lat);
      if (lng != null) setValue("longitude", lng);
      setValue("isOpen", !!item.isOpen);
      setValue(
        "categories",
        (item.categories || []).map((c: any) => c._id || c)
      );
    })();
  }, [id, setValue]);

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/categories");
      setCategories(data || []);
    })();
  }, []);

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    if (!token) return router.push("/login");
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    const payload: any = {
      name: values.name,
      description: values.description,
      logoUrl: values.logoUrl || undefined,
      address: values.address,
      isOpen: values.isOpen,
      categories: values.categories || [],
    };
    if (values.latitude != null && values.longitude != null) {
      payload.location = { type: "Point", coordinates: [values.longitude, values.latitude] };
    }
    await api.put(`/restaurants/${id}`, payload);
    router.push("/dashboard/owner/restaurants");
  };

  const del = async () => {
    if (!token) return router.push("/login");
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    await api.delete(`/restaurants/${id}`);
    router.push("/dashboard/owner/restaurants");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-white py-10 px-4">
      <div className="max-w-xl mx-auto bg-white/90 backdrop-blur-md shadow-lg rounded-2xl p-8 border border-pink-100">
        <h1 className="text-3xl font-bold text-[#d70f64] mb-6 text-center">
          🍽 Edit Restaurant
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("name")}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("description")}
            />
          </div>

          {/* Logo */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Logo</label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 w-full text-sm"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const form = new FormData();
                form.append("file", file);
                const { data } = await api.post("/upload/image", form, {
                  headers: { "Content-Type": "multipart/form-data" },
                });
                setValue("logoUrl", data.url, { shouldDirty: true });
              }}
            />
            <input type="hidden" {...register("logoUrl")} />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <input
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("address")}
            />
          </div>

          {/* Latitude & Longitude */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Latitude</label>
              <input
                type="number"
                step="any"
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
                {...register("latitude", { valueAsNumber: true })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Longitude</label>
              <input
                type="number"
                step="any"
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
                {...register("longitude", { valueAsNumber: true })}
              />
            </div>
          </div>

          {/* Is Open */}
          <div className="flex items-center gap-2">
            <input id="isOpen" type="checkbox" {...register("isOpen")} className="h-4 w-4 text-[#d70f64] focus:ring-[#d70f64]" />
            <label htmlFor="isOpen" className="text-sm text-gray-700">Open</label>
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Categories</label>
            <select
              multiple
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("categories")}
            >
              {categories.map((c: any) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 mt-4">
            <button
              disabled={isSubmitting}
              className="flex-1 bg-[#d70f64] hover:bg-[#b50d52] text-white py-2 rounded-xl font-medium transition shadow"
            >
              Save
            </button>
            <button
              type="button"
              onClick={del}
              className="flex-1 border border-red-600 text-red-600 py-2 rounded-xl hover:bg-red-50 transition font-medium"
            >
              Delete
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
