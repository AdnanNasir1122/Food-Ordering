"use client";
import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { api } from "@/lib/api";

export default function RiderLocationPage() {
  const { data: session } = useSession();
  const token = (session as any)?.accessToken as string | undefined;
  const [orderId, setOrderId] = useState("");
  const [running, setRunning] = useState(false);
  const watchId = useRef<number | null>(null);
  const intervalId = useRef<any>(null);
  const lastPos = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!token) return;
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  }, [token]);

  const start = () => {
    if (!token || !orderId) return;
    if (!navigator.geolocation) return;
    setRunning(true);
    watchId.current = navigator.geolocation.watchPosition((pos) => {
      lastPos.current = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    });
    intervalId.current = setInterval(async () => {
      if (!lastPos.current) return;
      try {
        await api.post('/riders/location', { orderId, lat: lastPos.current.lat, lng: lastPos.current.lng });
      } catch {}
    }, 8000);
  };

  const stop = () => {
    setRunning(false);
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    if (intervalId.current) clearInterval(intervalId.current);
  };

  if (!token) return <div className="p-6">Please sign in.</div>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-[#d70f64] mb-4">Share Live Location</h1>
      <div className="space-y-3 bg-white border rounded p-4">
        <div>
          <label className="block text-sm font-medium">Order ID</label>
          <input value={orderId} onChange={(e) => setOrderId(e.target.value)} className="mt-1 w-full border rounded px-3 py-2" placeholder="Paste order id" />
        </div>
        <div className="flex gap-3">
          <button disabled={running || !orderId} onClick={start} className="bg-[#d70f64] text-white px-4 py-2 rounded">Start</button>
          <button disabled={!running} onClick={stop} className="border px-4 py-2 rounded">Stop</button>
        </div>
        <div className="text-sm text-gray-600">Location is sent every ~8 seconds when running.</div>
      </div>
    </div>
  );
}


