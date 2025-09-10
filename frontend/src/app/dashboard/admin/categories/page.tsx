"use client";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { api, setAuthToken } from "@/lib/api";

export default function AdminCategoriesPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [list, setList] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    const data = (await api.get("/categories")).data;
    setList(data);
  };

  useEffect(() => {
    if (!token) return;
    setAuthToken(token);
    load();
  }, [token]);

  const add = async () => {
    if (!token || !name.trim()) return;
    try {
      setLoading(true);
      setAuthToken(token);
      await api.post("/categories", { name, icon });
      setName("");
      setIcon("");
      await load();
    } finally {
      setLoading(false);
    }
  };

  if (!token) return <div className="p-6">Please sign in.</div>;

  return (
    <div
      className="min-h-screen p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/1.jpg')" }}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-[#d70f64] mb-4">Categories</h1>

        {/* Add Category */}
        <div className="bg-white border-2 border-[#d70f64] rounded-xl p-6 shadow-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="border-2 border-[#d70f64] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
            />
            <input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="Icon (optional)"
              className="border-2 border-[#d70f64] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
            />
            <button
              disabled={loading}
              onClick={add}
              className="bg-[#d70f64] text-white px-4 py-2 rounded-lg hover:bg-[#b80d4f] disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Category"}
            </button>
          </div>
        </div>

        {/* Category List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((c) => (
            <div
              key={c._id}
              className="bg-white border-2 border-[#d70f64] rounded-xl p-4 shadow-md flex flex-col justify-between"
            >
              <div>
                <div className="font-semibold text-lg">{c.name}</div>
                {c.icon && <div className="text-sm text-gray-500 mt-1">{c.icon}</div>}
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 mt-2 w-fit">
                Active
              </span>
            </div>
          ))}
          {list.length === 0 && (
            <div className="text-gray-500 col-span-full text-center py-6">
              No categories available
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
