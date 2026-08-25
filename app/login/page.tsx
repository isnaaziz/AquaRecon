import { signIn } from "@/app/actions/auth";

const FEATURES = [
  "Akses data terisolasi dan aman berdasarkan peran masing-masing",
  "Perhitungan selisih, toleransi, dan mortalitas secara otomatis",
  "Setiap perubahan data tercatat dalam sistem riwayat yang transparan",
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-bg relative overflow-hidden font-body">
      {/* Decorative background blurs for the right side */}
      <div className="absolute top-[-10%] left-[40%] w-[40%] h-[40%] bg-accent/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      {/* LEFT SIDE: Branding & Features */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#1A2E44] via-primary to-[#22394F] text-bg px-16 py-16 relative overflow-hidden shadow-2xl z-10">
        {/* Decorative background blurs for the blue section */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-accent/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4 pointer-events-none" />

        <div className="relative z-10 mt-4">
          <div className="inline-flex items-center px-3.5 py-1.5 mb-8 rounded-full bg-accent/10 border border-accent/20 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-accent mr-2.5 shadow-[0_0_8px_rgba(201,166,107,0.8)] animate-pulse" />
            <p className="text-[11px] font-bold tracking-[.25em] uppercase text-accent">
              AquaRecon
            </p>
          </div>
          <h1 className="font-display text-[3.25rem] leading-[1.15] max-w-lg font-black tracking-tight mb-6">
            Satu platform untuk,<br />
            semua catatan<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-white/90 to-white/60">pengiriman ikan.</span>
          </h1>
          <p className="text-[16px] leading-relaxed text-white/80 max-w-md font-light">
            Platform terintegrasi untuk melacak pergerakan ikan hidup dari Farm KJA hingga Cold Storage. Memastikan akurasi data antar tim dengan kontrol akses yang ketat.
          </p>
        </div>

        <div className="relative z-10 mb-4">
          <ul className="space-y-6">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-4 text-[15px] text-white/80 group">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mt-0.5 group-hover:bg-accent/20 group-hover:border-accent/30 transition-all duration-300 shadow-[0_0_10px_rgba(255,255,255,0.05)] group-hover:shadow-[0_0_15px_rgba(201,166,107,0.2)]">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-accent opacity-80 group-hover:opacity-100 transition-opacity">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="leading-snug group-hover:text-white transition-colors duration-300">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* RIGHT SIDE: Login Form */}
      <div className="flex items-center justify-center px-6 py-16 relative z-10">
        <div className="w-full max-w-[420px]">
          {/* Mobile Header */}
          <div className="lg:hidden mb-10 text-center">
            <div className="inline-flex items-center px-3 py-1 mb-5 rounded-full bg-primary/10 border border-primary/10">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mr-2" />
              <p className="text-[11px] font-bold tracking-[.2em] uppercase text-primary">
                Portal Terintegrasi
              </p>
            </div>
            <h1 className="font-display text-3xl leading-tight font-black text-text tracking-tight">AquaRecon</h1>
          </div>

          <div className="mb-10">
            <h2 className="font-display text-[2rem] leading-tight mb-2.5 font-extrabold text-text tracking-tight">Selamat Datang 👋</h2>
            <p className="text-[15px] text-text-2/90 font-medium">
              Silakan masuk ke akun Anda untuk melanjutkan.
            </p>
          </div>

          <form action={signIn} className="bg-white/80 backdrop-blur-2xl border border-white/60 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)] rounded-[28px] p-8 md:p-10 transition-all duration-300 hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)]">
            <div className="space-y-5">
              <div className="relative group">
                <label className="block text-[13px] font-bold text-text mb-2 ml-1" htmlFor="email">
                  Alamat Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors">
                      <rect width="20" height="16" x="2" y="4" rx="2"></rect>
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
                    </svg>
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nama@perusahaan.com"
                    className="w-full text-left pl-11 pr-4 py-3.5 bg-gray-50/80 border border-gray-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white transition-all duration-300 text-[14.5px] placeholder:text-gray-400 text-text font-medium"
                  />
                </div>
              </div>

              <div className="relative group">
                <div className="flex justify-between items-center mb-2 ml-1">
                  <label className="block text-[13px] font-bold text-text" htmlFor="password">
                    Kata Sandi
                  </label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors">
                      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    placeholder="••••••••"
                    autoComplete="current-password"
                    className="w-full text-left pl-11 pr-4 py-3.5 bg-gray-50/80 border border-gray-200/80 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary focus:bg-white transition-all duration-300 text-[14.5px] placeholder:text-gray-400 text-text font-medium"
                  />
                </div>
              </div>
            </div>

            {error ? (
              <div className="mt-6 p-4 rounded-2xl bg-terracotta/10 border border-terracotta/20 text-terracotta text-[13.5px] font-semibold flex items-start gap-3 animate-in fade-in slide-in-from-top-2">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 flex-shrink-0 mt-0.5">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <p className="leading-snug">{error}</p>
              </div>
            ) : null}

            <button
              type="submit"
              className="w-full mt-8 text-[15px] font-bold tracking-wide py-4 rounded-2xl bg-gradient-to-r from-primary to-[#1f354d] text-white hover:shadow-[0_10px_25px_rgb(44,74,107,0.3)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-md transition-all duration-300 flex justify-center items-center gap-2.5 overflow-hidden relative group"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
              <span className="relative z-10">Masuk ke Sistem</span>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 relative z-10 transition-transform duration-300 group-hover:translate-x-1.5">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

