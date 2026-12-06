export default function Navbar({ onBookClick }) {
  return (
    <header className="w-full bg-[#BCD4CC] border-b border-[#002F45]/10">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">
        <a
          href="#home"
          className="text-2xl font-extrabold tracking-tight text-[#002F45]"
        >
          Sahulat
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm 
        font-semibold text-[#002F45]">
            <a href="#" className="hover:opacity-75 transition">
               Home
          </a>
          <a href="#about" className="hover:opacity-75 transition">
            About
          </a>
          <a href="#services" className="hover:opacity-75 transition">
            Services
          </a>
          <a href="#contact" className="hover:opacity-75 transition">
            Contact
          </a>
        </nav>

        <button
          type="button"
          onClick={onBookClick}
          className="bg-[#E3A750] hover:bg-[#d6983f] text-[#002F45] font-bold text-sm px-6 py-2.5 rounded-full shadow-xs transition cursor-pointer"
        >
          Book now
        </button>
      </div>
    </header>
  );
}