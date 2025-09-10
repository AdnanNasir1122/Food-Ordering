// components/Footer.tsx
import Image from "next/image";
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-[#d70f64] text-white mt-12">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Image src="/logo.png" alt="FoodPanda" width={32} height={32} />
            <span className="font-bold text-xl">FoodPanda</span>
          </div>
          <p className="text-white/90 text-sm">
            Your favorite food delivered fast. Discover restaurants near you and order online in minutes.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold mb-3">Quick Links</h3>
          <ul className="space-y-2 text-white/90 text-sm">
            <li><a href="/restaurants" className="hover:underline">Restaurants</a></li>
            <li><a href="/offers" className="hover:underline">Offers</a></li>
            <li><a href="/about" className="hover:underline">About Us</a></li>
            <li><a href="/contact" className="hover:underline">Contact</a></li>
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h3 className="font-semibold mb-3">Legal</h3>
          <ul className="space-y-2 text-white/90 text-sm">
            <li><a href="/privacy" className="hover:underline">Privacy Policy</a></li>
            <li><a href="/terms" className="hover:underline">Terms of Service</a></li>
            <li><a href="/faq" className="hover:underline">FAQ</a></li>
          </ul>
        </div>

        {/* Social + Contact */}
        <div className="space-y-3">
          <h3 className="font-semibold mb-3">Connect with us</h3>
          <div className="flex gap-3 text-white/90">
            <a href="#" className="hover:text-white"><FaFacebookF /></a>
            <a href="#" className="hover:text-white"><FaTwitter /></a>
            <a href="#" className="hover:text-white"><FaInstagram /></a>
            <a href="#" className="hover:text-white"><FaLinkedinIn /></a>
          </div>
          <p className="text-white/90 text-sm mt-3">Email: support@foodpanda.com</p>
          <p className="text-white/90 text-sm">Phone: +92 300 1234567</p>
        </div>

      </div>

      {/* Bottom */}
      <div className="border-t border-white/20 mt-6 py-4 text-center text-white/80 text-sm">
        &copy; {new Date().getFullYear()} FoodPanda. All rights reserved.
      </div>
    </footer>
  );
}
