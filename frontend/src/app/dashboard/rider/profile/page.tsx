"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { api } from "@/lib/api";

interface RiderProfile {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  vehicleInfo?: string;
}

export default function RiderProfile() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<RiderProfile>();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/login");
      return;
    }
    if ((session as any)?.role !== "rider") {
      router.push("/");
      return;
    }
  }, [session, status, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = (session as any)?.accessToken;
        if (!token) return;

        api.defaults.headers.common.Authorization = `Bearer ${token}`;
        const response = await api.get("/users/me");
        setProfile(response.data);

        setValue("name", response.data.name);
        setValue("email", response.data.email);
        setValue("phone", response.data.phone || "");
        setValue("address", response.data.address || "");
        setValue("vehicleInfo", response.data.vehicleInfo || "");
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      } finally {
        setLoading(false);
      }
    };

    if (session) fetchProfile();
  }, [session, setValue]);

  const onSubmit = async (data: RiderProfile) => {
    try {
      setSaving(true);
      const token = (session as any)?.accessToken;
      if (!token) return;

      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      const response = await api.patch("/users/me", data);
      setProfile(response.data);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Failed to update profile:", error);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (status === "loading" || loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div
      className="p-6 min-h-screen bg-cover bg-center"
      style={{ backgroundImage: "url('/1.jpg')" }}
    >
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-6 bg-white bg-opacity-90 rounded-xl p-6 shadow-lg border-2 border-[#d70f64]">
        {/* Left Profile Card */}
        <div className="bg-white bg-opacity-90 rounded-xl shadow-md p-6 flex flex-col items-center w-full md:w-1/3 border-2 border-[#d70f64]">
          <div className="w-24 h-24 rounded-full overflow-hidden mb-4">
            <img
              src={profile?.avatarUrl || "/default-avatar.png"}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="text-xl font-semibold text-gray-800">{profile?.name}</h2>
          <p className="text-gray-500 text-sm">{profile?.email}</p>
          <p className="text-gray-500 text-sm mt-2">{profile?.phone ? `📞 ${profile.phone}` : ""}</p>
          <p className="text-gray-500 text-sm mt-1">{profile?.vehicleInfo ? `🚗 ${profile.vehicleInfo}` : ""}</p>
          <p className="text-gray-500 text-sm mt-1 text-center">{profile?.address}</p>
        </div>

        {/* Right Form */}
        <div className="flex-1 border-2 border-[#d70f64] rounded-xl p-6 bg-white bg-opacity-90 shadow-md">
          <h1 className="text-2xl font-bold text-[#d70f64] mb-6">Edit Profile</h1>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  {...register("name", { required: "Name is required" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  {...register("email")}
                  type="email"
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-200 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  {...register("phone")}
                  type="tel"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Information</label>
                <input
                  {...register("vehicleInfo")}
                  placeholder="e.g., Honda Activa - KA01AB1234"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea
                {...register("address")}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
                placeholder="Your delivery area or home address"
              />
            </div>

            <div className="flex justify-end space-x-4 mt-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-[#d70f64] text-white rounded-md hover:bg-[#b80d4f] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
