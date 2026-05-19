export default function Footer() {
  return (
    <footer className="border-t border-black/5 bg-[#F2F0EA] py-16 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="relative w-7 h-7 rounded-full border border-[#1E3A8A]/40 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-[#1E3A8A]" />
            </div>
            <span className="font-serif text-lg tracking-wide text-[#0F1115]">CircleMeet</span>
          </div>
          <p className="text-sm text-black/50 max-w-sm leading-relaxed">
            The world's personal communication identity platform. A quieter, more deliberate way to meet the few who matter.
          </p>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#1E3A8A] mb-4">Product</p>
          <ul className="space-y-2.5 text-sm text-black/60">
            <li><a href="#features" className="hover:text-[#0F1115]">Features</a></li>
            <li><a href="#pricing" className="hover:text-[#0F1115]">Pricing</a></li>
            <li><a href="/p/rachel" className="hover:text-[#0F1115]">A live profile</a></li>
          </ul>
        </div>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#1E3A8A] mb-4">Company</p>
          <ul className="space-y-2.5 text-sm text-black/60">
            <li><a href="#" className="hover:text-[#0F1115]">About</a></li>
            <li><a href="#" className="hover:text-[#0F1115]">Press</a></li>
            <li><a href="#" className="hover:text-[#0F1115]">Contact</a></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-black/40">
        <span>© {new Date().getFullYear()} CircleMeet. Crafted for the few.</span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-black/70">Privacy</a>
          <a href="#" className="hover:text-black/70">Terms</a>
          <a href="#" className="hover:text-black/70">Status</a>
        </div>
      </div>
    </footer>
  );
}
