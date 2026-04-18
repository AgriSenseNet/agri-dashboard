import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <main className="flex min-h-screen w-full">
      {/* Left Panel: Login Form */}
      <section className="w-full lg:w-1/2 bg-surface-container-low flex flex-col p-8 lg:p-12 relative">
        {/* Brand Anchor */}
        <div className="flex items-center gap-3 mb-auto">
          <div className="w-10 h-10 bg-primary flex items-center justify-center rounded-xl shadow-sm">
            <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>eco</span>
          </div>
          <span className="text-xl font-extrabold tracking-tight text-on-surface">Clinical Vitality</span>
        </div>

        {/* Login Card Container */}
        <div className="w-full max-w-md mx-auto my-auto">
          <div className="bg-surface-container-lowest rounded-[20px] p-10 shadow-[0px_4px_20px_rgba(0,0,0,0.04)]">
            <div className="mb-10">
              <h1 className="text-3xl font-bold tracking-tight text-on-surface mb-2">Welcome Back</h1>
              <p className="text-on-surface-variant font-medium">Access your greenhouse laboratory metrics.</p>
            </div>

            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant ml-1">Email Address</label>
                <div className="relative group">
                  <input className="w-full bg-surface-container-highest border-none rounded-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary transition-all" placeholder="manager@farm.alpha" type="email" />
                  <span className="material-symbols-outlined absolute right-4 top-4 text-outline group-focus-within:text-primary">mail</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="block text-xs font-bold uppercase tracking-widest text-on-surface-variant">Password</label>
                  <a className="text-xs font-semibold text-primary hover:underline" href="#">Forgot?</a>
                </div>
                <div className="relative group">
                  <input className="w-full bg-surface-container-highest border-none rounded-xl px-4 py-4 text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary transition-all" placeholder="••••••••" type="password" />
                  <span className="material-symbols-outlined absolute right-4 top-4 text-outline group-focus-within:text-primary">lock</span>
                </div>
              </div>

              <div className="flex items-center gap-2 px-1">
                <input className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary bg-surface-container-highest" id="remember" type="checkbox" />
                <label className="text-sm font-medium text-on-surface-variant" htmlFor="remember">Maintain active session</label>
              </div>

              <Link to="/dashboard" className="w-full bg-gradient-to-br from-primary to-primary-container text-on-primary font-bold py-4 rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all flex items-center justify-center gap-2 group block text-center">
                <span>Initialize Dashboard</span>
                <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
            </form>

            <div className="mt-8 pt-8 border-t border-outline-variant/15 text-center">
              <p className="text-sm text-on-surface-variant">
                  New facility setup? <a className="text-primary font-bold hover:underline" href="#">Request Access</a>
              </p>
            </div>
          </div>
        </div>

        {/* Footer Text */}
        <div className="mt-auto pt-8 text-center lg:text-left">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-outline">
              Precision Agriculture Standard v4.2.0
          </p>
        </div>
      </section>

      {/* Right Panel: Visual Brand Story */}
      <section className="hidden lg:block w-1/2 relative bg-surface-dim overflow-hidden">
        <img alt="High-tech hydroponic greenhouse" className="absolute inset-0 w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBinQHpBJgFNJt2WRdsYu8Y9KT0Yt4GF5dy9v2DzhiYJSyKtaOXiZyrMSVu80g05ZKnOX5R_tPhZtSNW88XPyFTnTOlNtjNt0t4Rf9CW5d2RungV4qbYrKVRiJEzc3nJj1ms6Y8cL3YLeNOocyuQwHZ1tARhB88y2MTytXKo2nXQFuCOw7S6NfvVq9ly7SW_U7s-inKvwoJch5nZi3FqcqTifYAZZvGAQAdXtnJSnnkqB5GhqNL_fktZxOjWevaSRtRxn99KiQjqg" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/20 to-transparent"></div>

        <div className="absolute bottom-0 left-0 right-0 p-16 pb-24">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-on-primary animate-pulse"></div>
              <span className="text-on-primary font-bold text-xs uppercase tracking-widest opacity-80">Telemetry Live</span>
            </div>
            <h2 className="text-6xl font-extrabold text-on-primary leading-tight tracking-tighter mb-8">
                Seamless Device <br /> Control
            </h2>
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <div className="h-1.5 w-10 bg-on-primary rounded-full"></div>
                <div className="h-1.5 w-2 bg-on-primary/40 rounded-full"></div>
                <div className="h-1.5 w-2 bg-on-primary/40 rounded-full"></div>
              </div>
              <div className="flex gap-4">
                <button className="w-12 h-12 rounded-full border border-on-primary/20 flex items-center justify-center text-on-primary hover:bg-on-primary/10 transition-colors">
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button className="w-12 h-12 rounded-full border border-on-primary/20 flex items-center justify-center text-on-primary hover:bg-on-primary/10 transition-colors">
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-12 right-12 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-on-primary flex flex-col gap-1">
          <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Current Yield Opt</span>
          <span className="text-4xl font-extrabold tracking-tighter">98.4%</span>
          <div className="flex items-center gap-2 mt-2">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span className="text-xs font-semibold">+2.1% from baseline</span>
          </div>
        </div>
      </section>
    </main>
  );
}
