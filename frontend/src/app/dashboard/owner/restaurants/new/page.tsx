"use client";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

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

export default function NewRestaurantPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [categories, setCategories] = useState<any[]>([]);
  const router = useRouter();
  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    (async () => {
      const { data } = await api.get('/categories');
      setCategories(data || []);
    })();
  }, []);

  const onSubmit = async (values: FormValues) => {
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
    await api.post("/restaurants", payload);
    router.push("/dashboard/owner/restaurants");
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-[#d70f64] mb-4">Add Restaurant</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Name</label>
          <input className="mt-1 w-full border rounded px-3 py-2" {...register("name")} />
          {errors.name && <p className="text-red-500 text-sm">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Description</label>
          <textarea className="mt-1 w-full border rounded px-3 py-2" {...register("description")} />
        </div>
        <div>
          <label className="block text-sm font-medium">Logo</label>
          <input type="file" accept="image/*" className="mt-1 w-full" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const form = new FormData();
            form.append('file', file);
            if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
            const { data } = await api.post('/upload/image', form, { headers: { 'Content-Type': 'multipart/form-data' } });
            setValue('logoUrl', data.url, { shouldDirty: true });
          }} />
          <input type="hidden" {...register("logoUrl")} />
          {errors.logoUrl && <p className="text-red-500 text-sm">{errors.logoUrl.message as any}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium">Address</label>
          <input className="mt-1 w-full border rounded px-3 py-2" {...register("address")} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Latitude</label>
            <input type="number" step="any" className="mt-1 w-full border rounded px-3 py-2" {...register("latitude", { valueAsNumber: true })} />
          </div>
          <div>
            <label className="block text-sm font-medium">Longitude</label>
            <input type="number" step="any" className="mt-1 w-full border rounded px-3 py-2" {...register("longitude", { valueAsNumber: true })} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input id="isOpen" type="checkbox" {...register("isOpen")} />
          <label htmlFor="isOpen" className="text-sm">Open</label>
        </div>
        <div>
          <label className="block text-sm font-medium">Categories</label>
          <select multiple className="mt-1 w-full border rounded px-3 py-2" {...register("categories")}> 
            {categories.map((c: any) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>
        <button disabled={isSubmitting} className="bg-[#d70f64] text-white px-5 py-2 rounded">Create</button>
      </form>
    </div>
  );
}



