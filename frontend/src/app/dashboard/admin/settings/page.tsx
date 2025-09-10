"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { api, setAuthToken } from "@/lib/api";

export default function AdminSettingsPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [deliveryFee, setDeliveryFee] = useState<number>(50);
  const [serviceFeePercent, setServiceFeePercent] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    setAuthToken(token);
    (async () => {
      const { data } = await api.get("/analytics/admin/settings");
      setDeliveryFee(data.deliveryFee ?? 50);
      setServiceFeePercent(data.serviceFeePercent ?? 0);
    })();
  }, [token]);

  const save = async () => {
    if (!token) return;
    setSaving(true);
    try {
      setAuthToken(token);
      await api.patch("/analytics/admin/settings", { deliveryFee, serviceFeePercent });
      alert("Settings saved successfully!");
    } finally {
      setSaving(false);
    }
  };

  if (!token) return <div className="p-6">Please sign in.</div>;

  return (
    <div
      className="min-h-screen p-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/1.jpg')" }}
    >
      <div className="max-w-xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold text-[#d70f64] mb-4">Fees & Settings</h1>

        <div className="bg-white border-2 border-[#d70f64] rounded-xl p-6 shadow-md space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Delivery Fee</label>
            <input
              type="number"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(Number(e.target.value) || 0)}
              className="mt-1 w-full border-2 border-[#d70f64] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Service Fee (%)</label>
            <input
              type="number"
              value={serviceFeePercent}
              onChange={(e) => setServiceFeePercent(Number(e.target.value) || 0)}
              className="mt-1 w-full border-2 border-[#d70f64] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#d70f64]"
            />
          </div>

          <button
            disabled={saving}
            onClick={save}
            className="bg-[#d70f64] text-white px-5 py-2 rounded-lg hover:bg-[#b80d4f] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
