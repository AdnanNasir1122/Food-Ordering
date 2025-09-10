"use client";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { api, setAuthToken } from "@/lib/api";
import { useEffect as useEffectAlias } from "react";
import { getSocket } from "@/lib/socket";

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [users, setUsers] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);
  const [all, setAll] = useState<any[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
  const loading = useMemo(() => status === "loading", [status]);

  useEffect(() => {
    if (!token) return;
    setAuthToken(token);
    (async () => {
      const [u, p, a] = await Promise.all([
        api.get(`/admin/users`).then(r => r.data),
        api.get(`/admin/restaurants/pending`).then(r => r.data),
        api.get(`/admin/restaurants`).then(r => r.data),
      ]);
      setUsers(u);
      setPending(p);
      setAll(a);
    })();
  }, [token]);

  useEffectAlias(() => {
    if (!token) return;
    const s = getSocket();
    const handler = () => {
      (async () => {
        const [p, a] = await Promise.all([
          api.get(`/admin/restaurants/pending`).then(r => r.data),
          api.get(`/admin/restaurants`).then(r => r.data),
        ]);
        setPending(p);
        setAll(a);
      })();
    };
    s.on('restaurant:created', handler);
    return () => {
      s.off('restaurant:created', handler);
    };
  }, [token]);

  const act = async (id: string, action: "approve" | "reject") => {
    if (!token) return;
    setAuthToken(token);
    await api.patch(`/admin/restaurants/${id}/${action}`);
    setPending(prev => prev.filter(r => r._id !== id));
    setAll(prev => prev.map(r => r._id === id ? { ...r, isApproved: action === "approve" } : r));
  };

  const delRestaurant = async (id: string) => {
    if (!token) return;
    setAuthToken(token);
    await api.delete(`/admin/restaurants/${id}`);
    setAll(prev => prev.filter(r => r._id !== id));
    setPending(prev => prev.filter(r => r._id !== id));
  };

  const delUser = async (id: string) => {
    if (!token) return;
    setAuthToken(token);
    await api.delete(`/admin/users/${id}`);
    setUsers(prev => prev.filter(u => u._id !== id));
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!token) return <div className="p-6">Please sign in.</div>;

  const filteredRestaurants = all.filter(r => {
    if (filter === "all") return true;
    if (filter === "pending") return !r.isApproved;
    if (filter === "approved") return r.isApproved;
    return true;
  });

  const origin = process.env.NEXT_PUBLIC_API_ORIGIN || 'http://localhost:5000';

  return (
    <div
      className="min-h-screen p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/1.jpg')" }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-[#d70f64]">Admin Dashboard</h1>

        {/* Filters */}
        <div className="flex gap-3 mb-4">
          {["all", "pending", "approved"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-md font-medium ${
                filter === f ? "bg-[#d70f64] text-white" : "bg-white text-gray-700 border border-[#d70f64]"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Restaurant Cards */}
        <section>
          <h2 className="text-xl font-semibold mb-3 text-[#d70f64]">Restaurants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRestaurants.map(r => {
              const logo = r?.logoUrl && r.logoUrl.startsWith('/') ? `${origin}${r.logoUrl}` : r.logoUrl;
              return (
                <div key={r._id} className="bg-white border-2 border-[#d70f64] rounded-xl p-4 shadow-md flex flex-col justify-between">
                  {logo && <img src={logo} alt={r.name} className="h-16 w-16 rounded object-cover mb-2" />}
                  <div className="font-semibold text-lg">{r.name}</div>
                  <div className="text-sm text-gray-600">{r.address}</div>
                  <div className="mt-2 flex gap-2 flex-wrap">
                    {!r.isApproved && (
                      <>
                        <button onClick={() => act(r._id, "approve")} className="bg-green-600 text-white px-3 py-1 rounded-md">Approve</button>
                        <button onClick={() => act(r._id, "reject")} className="bg-red-600 text-white px-3 py-1 rounded-md">Reject</button>
                      </>
                    )}
                    <button onClick={() => delRestaurant(r._id)} className="border border-gray-300 px-3 py-1 rounded-md">Delete</button>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100">{r.isApproved ? "Approved" : "Pending"}</span>
                  </div>
                </div>
              );
            })}
            {filteredRestaurants.length === 0 && (
              <div className="text-gray-500 col-span-full text-center">No restaurants to display.</div>
            )}
          </div>
        </section>

        {/* Users */}
        <section>
          <h2 className="text-xl font-semibold mb-3 text-[#d70f64]">Users</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(u => (
              <div key={u._id} className="bg-white border-2 border-[#d70f64] rounded-xl p-4 shadow-md flex flex-col justify-between">
                <div className="font-semibold">{u.name} <span className="text-xs text-gray-500">({u.role})</span></div>
                <div className="text-sm text-gray-600">{u.email}</div>
                <div className="mt-2">
                  <button onClick={() => delUser(u._id)} className="border border-gray-300 px-3 py-1 rounded-md">Delete</button>
                </div>
              </div>
            ))}
            {users.length === 0 && <div className="text-gray-500 col-span-full text-center">No users.</div>}
          </div>
        </section>

        {/* Pending Restaurants (optional detailed view) */}
        {pending.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-3 text-[#d70f64]">Pending Restaurants</h2>
            <div className="space-y-3">
              {pending.map(r => (
                <div key={r._id} className="bg-white border-2 border-[#d70f64] rounded-xl p-4 shadow-md flex flex-col md:flex-row justify-between gap-4">
                  {r.logoUrl && <img src={r.logoUrl.startsWith('/') ? `${origin}${r.logoUrl}` : r.logoUrl} alt={r.name} className="h-16 w-16 rounded object-cover" />}
                  <div className="flex-1">
                    <div className="font-semibold text-lg">{r.name}</div>
                    <div className="text-sm text-gray-600">{r.description}</div>
                    <div className="text-sm text-gray-600">Address: {r.address}</div>
                    <div className="text-xs text-gray-500">Location: [{r?.location?.coordinates?.[1] ?? 0}, {r?.location?.coordinates?.[0] ?? 0}]</div>
                  </div>
                  <div className="flex gap-2 mt-2 md:mt-0">
                    <button onClick={() => act(r._id, "approve")} className="bg-green-600 text-white px-3 py-1 rounded-md">Approve</button>
                    <button onClick={() => act(r._id, "reject")} className="bg-red-600 text-white px-3 py-1 rounded-md">Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}