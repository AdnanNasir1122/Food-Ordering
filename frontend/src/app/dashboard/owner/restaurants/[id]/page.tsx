import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";

export default async function OwnerRestaurantDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  const token = (session as any)?.accessToken as string | undefined;
  if (!token) return <div className="p-6">Please sign in.</div>;

  const { id } = await params;
  const base = process.env.API_BASE_URL || "http://localhost:5000/api";

  const [r, dishes] = await Promise.all([
    fetch(`${base}/restaurants/mine`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((list) => (list || []).find((x: any) => x._id === id) || {}),
    fetch(`${base}/dishes?restaurant=${id}`, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => res.json()),
  ]);

  return (
    <div
      className="p-6 max-w-7xl mx-auto min-h-screen"
      style={{
        backgroundImage: "url('/1.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-bold text-[#d70f64]">{r.name}</h1>
        <div className="flex gap-3 flex-wrap">
          <Link
            href={`/dashboard/owner/restaurants/${r._id}/dishes/new`}
            className="bg-[#d70f64] text-white px-4 py-2 rounded-lg shadow hover:bg-[#b30c50] transition"
          >
            Add Dish
          </Link>
          <Link
            href={`/dashboard/owner/restaurants/${r._id}/edit`}
            className="bg-[#d70f64] text-white px-4 py-2 rounded-lg shadow hover:bg-[#b30c50] transition"
          >
            Edit
          </Link>
        </div>
      </div>

      {/* Description */}
      <p className="text-gray-700 bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-md mb-4">
        {r.description}
      </p>

      {/* Status */}
      <div className="mb-6 text-sm font-medium">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            r.isApproved
              ? "bg-green-100 text-green-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {r.isApproved ? "Approved" : "Pending approval"}
        </span>
      </div>

      {/* Menu Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Menu</h2>

        {!dishes || dishes.length === 0 ? (
          <div className="text-sm text-gray-600 bg-white/80 backdrop-blur-md p-4 rounded-xl shadow-md">
            No dishes yet. Use <strong>Add Dish</strong> to create one.
          </div>
        ) : (
          <div className="flex flex-wrap gap-6">
            {dishes.map((d: any) => (
              <div
                key={d._id}
                className="bg-white/90 backdrop-blur-md border border-[#d70f64] rounded-2xl shadow-md w-72 p-5 flex flex-col justify-between hover:shadow-lg transition"
              >
                <div>
                  <div className="font-semibold text-lg text-gray-800">
                    {d.name}
                  </div>
                  <div className="text-[#d70f64] font-bold text-base mt-2">
                    Rs {d.price}
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t text-xs text-gray-500">
                  Dish ID: {d._id.slice(-6)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
