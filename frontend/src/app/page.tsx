export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-[#d70f64] text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 flex flex-col md:flex-row items-center gap-10">
          {/* Text Content */}
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
              Craving something delicious? Food delivered fast.
            </h1>
            <p className="mt-4 text-white/90">
              Discover top restaurants nearby, order in a few clicks, and track your meal in real-time.
            </p>
            <div className="mt-6 flex gap-4 flex-wrap">
              <a
                href="/register"
                className="bg-white text-[#d70f64] px-6 py-3 rounded-md font-semibold shadow hover:bg-gray-100 transition"
              >
                Get Started
              </a>
              <a
                href="/restaurants"
                className="border border-white/80 px-6 py-3 rounded-md font-semibold hover:bg-white/10 transition"
              >
                Browse Restaurants
              </a>
            </div>
          </div>

          {/* Hero Image / Placeholder */}
          <div className="flex-1 flex justify-center">
            <div className="w-full max-w-md h-64 bg-white/20 rounded-2xl flex items-center justify-center text-white font-semibold text-lg">
              
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow p-6 text-center hover:shadow-lg transition">
          <h3 className="font-semibold mb-2 text-[#d70f64]">Browse</h3>
          <p className="text-gray-600">Find restaurants, cuisines, and dishes you love.</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6 text-center hover:shadow-lg transition">
          <h3 className="font-semibold mb-2 text-[#d70f64]">Order</h3>
          <p className="text-gray-600">Add items to your cart and checkout securely in seconds.</p>
        </div>
        <div className="bg-white rounded-xl shadow p-6 text-center hover:shadow-lg transition">
          <h3 className="font-semibold mb-2 text-[#d70f64]">Track</h3>
          <p className="text-gray-600">Track your order live and get updates in real-time.</p>
        </div>
      </section>

      {/* Optional Section: Why choose FoodPanda */}
      <section className="bg-[#fff0f6] py-16">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-extrabold text-[#d70f64] mb-6">Why Choose FoodPanda?</h2>
          <p className="text-gray-700 max-w-2xl mx-auto mb-8">
            Fast delivery, a wide variety of restaurants, secure payments, and a seamless experience every time you order.
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            <div className="bg-white rounded-xl shadow p-6 w-60 hover:shadow-lg transition">
              <h4 className="font-semibold text-[#d70f64] mb-1">Fast Delivery</h4>
              <p className="text-gray-600 text-sm">Get your food in record time.</p>
            </div>
            <div className="bg-white rounded-xl shadow p-6 w-60 hover:shadow-lg transition">
              <h4 className="font-semibold text-[#d70f64] mb-1">Top Restaurants</h4>
              <p className="text-gray-600 text-sm">Choose from your favorite eateries.</p>
            </div>
            <div className="bg-white rounded-xl shadow p-6 w-60 hover:shadow-lg transition">
              <h4 className="font-semibold text-[#d70f64] mb-1">Easy Payments</h4>
              <p className="text-gray-600 text-sm">Pay securely via multiple options.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
