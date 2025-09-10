"use client";
import Image from "next/image";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/store/cart";

export default function Navbar() {
  const { data: session } = useSession();
  const role = (session as any)?.role as string | undefined;
  const name = session?.user?.name;
  const cartCount = useCart(s => s.items.reduce((a, i) => a + i.quantity, 0));

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          
          <span className="font-extrabold text-[#d70f64] text-xl">FoodPanda</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/restaurants" className="hover:text-[#d70f64] transition-colors">Restaurants</Link>

          {!role && (
            <>
              <Link href="/login" className="hover:text-[#d70f64] transition-colors">Login</Link>
              <Link href="/register" className="hover:text-[#d70f64] transition-colors">Register</Link>
            </>
          )}

          {role === 'owner' && (
            <>
              <Link href="/dashboard/owner" className="hover:text-[#d70f64] transition-colors">Dashboard</Link>
              <Link href="/dashboard/owner/restaurants" className="hover:text-[#d70f64] transition-colors">My Restaurants</Link>
              <Link href="/dashboard/owner/orders" className="hover:text-[#d70f64] transition-colors">Orders</Link>
              <Link href="/dashboard/owner/profile" className="hover:text-[#d70f64] transition-colors">Profile</Link>
            </>
          )}

          {role === 'customer' && (
            <>
              <Link href="/dashboard/customer/orders" className="hover:text-[#d70f64] transition-colors">My Orders</Link>
            </>
          )}

          {role === 'rider' && (
            <>
              <Link href="/dashboard/rider" className="hover:text-[#d70f64] transition-colors">Dashboard</Link>
              <Link href="/dashboard/rider/profile" className="hover:text-[#d70f64] transition-colors">Profile</Link>
            </>
          )}

          {role === 'admin' && (
            <>
              <Link href="/dashboard/admin" className="hover:text-[#d70f64] transition-colors">Admin</Link>
              <Link href="/dashboard/admin/categories" className="hover:text-[#d70f64] transition-colors">Categories</Link>
              <Link href="/dashboard/admin/settings" className="hover:text-[#d70f64] transition-colors">Settings</Link>
            </>
          )}

          {/* Cart for customer */}
          {role === 'customer' && (
            <Link href="/cart" className="relative hover:text-[#d70f64] transition-colors">
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-[#d70f64] text-white text-xs rounded-full px-1.5">{cartCount}</span>
              )}
            </Link>
          )}

          {/* User info & logout */}
          {role && <span className="text-gray-600">{name} · {role}</span>}
          {role && <button onClick={() => signOut({ callbackUrl: "/" })} className="text-[#d70f64] font-medium hover:underline">Logout</button>}
        </nav>
      </div>
    </header>
  );
}
