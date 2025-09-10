"use client";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/api";

const schema = z.object({
  name: z.string().min(2),
  price: z.coerce.number().positive(),
  description: z.string().optional(),
  category: z.string().optional(),
  imageUrl: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function NewDishPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const params = useParams();
  const restaurantId = params?.id as string;
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [preview, setPreview] = useState<string>(
    "https://source.unsplash.com/400x250/?food,dish"
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/categories");
      setCategories(data || []);
    })();
  }, []);

  const upload = async (file?: File) => {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    const form = new FormData();
    form.append("file", file);
    if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
    const { data } = await api.post("/upload/image", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    setValue("imageUrl", data.url, { shouldDirty: true });
  };

  const onSubmit = async (values: FormValues) => {
    if (!token) return router.push("/login");
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    await api.post("/dishes", { ...values, restaurant: restaurantId });
    router.push(`/dashboard/owner/restaurants/${restaurantId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-white py-10 px-4">
      <div className="max-w-xl mx-auto bg-white/90 backdrop-blur-md shadow-lg rounded-2xl p-8 border border-pink-100">
        <h1 className="text-3xl font-bold text-[#d70f64] mb-6 text-center">
         Add New Dish
        </h1>

        {/* Image Preview */}
        <div className="mb-6">
          <img
            src={preview}
            alt="Dish Preview"
            className="w-full h-52 object-cover rounded-2xl border border-pink-200 shadow-sm"
          />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Dish Name
            </label>
            <input
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Price (Rs)
            </label>
            <input
              type="number"
              step="any"
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("price", { valueAsNumber: true })}
            />
            {errors.price && (
              <p className="text-red-500 text-xs mt-1">{errors.price.message as any}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              rows={3}
              {...register("description")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Category
            </label>
            <select
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#d70f64] focus:border-[#d70f64] transition"
              {...register("category")}
            >
              <option value="">Select</option>
              {categories.map((c: any) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Upload Image
            </label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 w-full text-sm"
              onChange={(e) => upload(e.target.files?.[0])}
            />
            <input type="hidden" {...register("imageUrl")} />
          </div>

          <button
            disabled={isSubmitting}
            className="w-full bg-[#d70f64] hover:bg-[#b50d52] text-white py-3 rounded-xl text-lg font-semibold transition shadow-md"
          >
            {isSubmitting ? "Creating..." : "Create Dish"}
          </button>
        </form>
      </div>
    </div>
  );
}
