export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#050505] py-16 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="relative w-7 h-7 rounded-full border border-[#C5A059]/40 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
            </div>
            <span className="font-serif text-lg tracking-wide text-white">CircleMeet</span>
          </div>
          <p className="text-sm text-white/50 max-w-sm leading-relaxed">
            The world's personal communication identity platform. A quieter, more deliberate way to meet the few who matter.
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059] mb-4">Product</p>
          <ul className="space-y-2.5 text-sm text-white/60">
            <li><a href="#features" className="hover:text-white">Features</a></li>
            <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
            <li><a href="/p/ajay" className="hover:text-white">A live profile</a></li>
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#C5A059] mb-4">Company</p>
          <ul className="space-y-2.5 text-sm text-white/60">
            <li><a href="#" className="hover:text-white">About</a></li>
            <li><a href="#" className="hover:text-white">Press</a></li>
            <li><a href="#" className="hover:text-white">Contact</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-white/40">
        <span>© {new Date().getFullYear()} CircleMeet. Crafted for the few.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white/70">Privacy</a>
          <a href="#" className="hover:text-white/70">Terms</a>
          <a href="#" className="hover:text-white/70">Status</a>
        </div>
      </div>
    </footer>
  );
}
