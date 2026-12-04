import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const NAV_LINKS = [
  { label: "Home", hash: "#hero" },
  { label: "About", hash: "#about" },
  { label: "Events", hash: "#events" },
  { label: "Team", hash: "#team" },
  { label: "Gallery", hash: "#gallery" },
  { label: "Contact", hash: "#contact" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const handleNav = (hash: string) => {
    setMenuOpen(false);
    const id = hash.replace(/^#/, "");
    if (location.pathname !== "/") {
      navigate("/", {
        state: id && id !== "hero" ? { scrollTo: id, navStamp: Date.now() } : undefined,
      });
      return;
    }
    if (window.location.hash) {
      window.history.replaceState(null, "", "/");
    }
    if (!id || id === "hero") {
      window.dispatchEvent(new CustomEvent("ebhigna:scroll-top"));
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    } else {
      window.dispatchEvent(new CustomEvent("ebhigna:scroll-top"));
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-[100] bg-gradient-to-b from-[#05070D]/95 via-[#05070D]/70 to-transparent px-4 py-3 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
          {/* Left: Pragati University + Metaverse Club official logos separated by a subtle vertical divider */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav("#hero");
            }}
            aria-label="Pragati University and Metaverse Club — EBHIGNA 2K27 Home"
            className="flex shrink-0 items-center gap-2.5 sm:gap-3.5 focus-visible:outline-2 focus-visible:outline-[#2563FF]"
          >
            <span className="inline-flex items-center rounded-[3px] bg-[#F5F5F5] px-2 py-1">
              <img
                src="/assets/pragati-university-logo.png"
                alt="Pragati University official logo"
                width={180}
                height={62}
                className="h-6 w-auto object-contain sm:h-8"
              />
            </span>
            <span className="h-7 w-px bg-[#27272A] sm:h-9" aria-hidden="true" />
            <img
              src="/assets/metaverse-logo.png"
              alt="Metaverse Club — Pragati University official logo"
              width={40}
              height={40}
              className="h-8 w-8 object-contain sm:h-10 sm:w-10"
            />
          </a>

          {/* Desktop Navigation (>= 800px) */}
          <nav aria-label="Primary" className="hidden min-[800px]:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <a
                key={item.hash}
                href={`/${item.hash}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.hash);
                }}
                className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Mobile Menu Toggle (< 800px) */}
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="min-[800px]:hidden relative z-[125] border border-[#27272A] bg-[#111111] px-3.5 py-2 font-mono text-[11px] tracking-[0.08em] text-[#F5F5F5] cursor-pointer"
          >
            {menuOpen ? "CLOSE" : "MENU"}
          </button>
        </div>
      </header>

      {/* Full-screen Mobile Menu sliding down from top */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-0 z-[115] min-[800px]:hidden overflow-y-auto bg-[#080808] px-6 pt-24 pb-10 transition-transform duration-300 ease-out ${
          menuOpen ? "translate-y-0 visible" : "-translate-y-full invisible pointer-events-none"
        }`}
      >
        <nav aria-label="Mobile links" className="flex flex-col border-t border-[#27272A]">
          {NAV_LINKS.map((item, idx) => (
            <a
              key={item.hash}
              href={`/${item.hash}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.hash);
              }}
              className="flex items-center justify-between border-b border-[#27272A] py-4 font-display text-[44px] leading-none font-bold tracking-[-0.03em] text-[#F5F5F5] hover:text-[#2563FF]"
            >
              <span>{item.label}</span>
              <span className="font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA]">
                0{idx + 1}
              </span>
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}
