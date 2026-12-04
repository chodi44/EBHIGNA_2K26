import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlobalChrome } from "./components/GlobalChrome";
import { SiteHeader } from "./components/SiteHeader";
import { HomePage } from "./pages/HomePage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { EventRegisterPage } from "./pages/EventRegisterPage";
import { TeamPage } from "./pages/TeamPage";
import { GalleryPage } from "./pages/GalleryPage";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }
  // On fresh load/reload at the homepage, clear any leftover section hash (e.g. /#events) immediately
  if (window.location.pathname === "/" && window.location.hash) {
    window.history.replaceState(null, "", "/");
  }
}

function computeScrollPercent() {
  if (typeof window === "undefined") {
    return 0;
  }
  const y = window.scrollY;
  const vh = Math.max(1, window.innerHeight);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  return Math.min(1, Math.max(0, y / maxScroll));
}

function AppShell() {
  const location = useLocation();
  const { pathname, state } = location;
  const isHome = pathname === "/";

  const [scrollPercent, setScrollPercent] = useState(computeScrollPercent);
  const prevPathnameRef = useRef(pathname);
  const isInitialMountRef = useRef(true);
  const handledNavStampRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Synchronously reset scroll before browser paint on homepage load/reload or route switch
  useLayoutEffect(() => {
    const isRouteSwitch = prevPathnameRef.current !== pathname;
    const isInitialHomeLoad = isInitialMountRef.current && isHome;

    if (isInitialHomeLoad) {
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
      // Clear any persisted router state (e.g. { scrollTo: 'events' } left before F5 refresh)
      if ((state as { scrollTo?: string } | null)?.scrollTo) {
        window.history.replaceState(null, "", "/");
      }
    }

    if (isRouteSwitch || isInitialHomeLoad) {
      document.documentElement.classList.remove("lenis-stopped");
      window.scrollTo({ top: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      setScrollPercent(0);
    }
  }, [isHome, pathname, state]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let rafId = 0;

    // Only use Lenis smooth-wheel on HomePage; subpages (including Google Form embeds) use native scrolling
    if (!mq.matches && isHome) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    } else {
      document.documentElement.classList.remove("lenis", "lenis-smooth", "lenis-stopped");
    }

    const onScroll = () => {
      setScrollPercent(computeScrollPercent());
    };

    const onScrollTop = () => {
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: false });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    onScroll();
    let mounted = true;
    document.fonts?.ready?.then(() => {
      if (!mounted) return;
      ScrollTrigger.refresh();
      onScroll();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("ebhigna:scroll-top", onScrollTop);

    return () => {
      mounted = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis?.destroy();
      if (lenisRef.current === lenis) {
        lenisRef.current = null;
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("ebhigna:scroll-top", onScrollTop);
    };
  }, [isHome]);

  useEffect(() => {
    const navState = state as { scrollTo?: string; navStamp?: number } | null;
    const scrollTargetId = navState?.scrollTo;
    const navStamp = navState?.navStamp ?? null;

    if (
      !isInitialMountRef.current &&
      isHome &&
      scrollTargetId &&
      navStamp !== null &&
      handledNavStampRef.current !== navStamp
    ) {
      handledNavStampRef.current = navStamp;
      const target = document.getElementById(scrollTargetId);
      // Clear history state immediately so a later browser refresh starts at the hero
      window.history.replaceState(null, "", "/");
      if (target) {
        requestAnimationFrame(() => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(target);
          } else {
            target.scrollIntoView({ behavior: "smooth" });
          }
        });
      }
    } else if (prevPathnameRef.current !== pathname) {
      window.scrollTo({ top: 0, behavior: "auto" });
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
      setScrollPercent(0);
    }

    isInitialMountRef.current = false;
    prevPathnameRef.current = pathname;
  }, [isHome, pathname, state]);

  return (
    <div className="relative min-h-screen bg-[#05070D] text-[#F5F5F5]">
      <a
        href="#main-content"
        className="fixed -top-24 left-4 z-[200] bg-[#2563FF] px-4 py-2 font-mono text-[11px] text-white focus:top-4"
      >
        SKIP TO CONTENT
      </a>

      <GlobalChrome scrollPercent={scrollPercent} />
      <SiteHeader />

      <main id="main-content" className="relative z-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/events/:slug" element={<EventDetailPage />} />
          <Route path="/events/:slug/register" element={<EventRegisterPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <footer className="relative z-10 border-t border-[#27272A] bg-[#05070D] px-5 py-9 md:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center rounded-[3px] bg-[#F5F5F5] px-2.5 py-1">
              <img
                src="/assets/pragati-university-logo.png"
                alt="Pragati University official logo"
                className="h-7 w-auto object-contain sm:h-8"
              />
            </span>
            <span className="h-8 w-px bg-[#27272A]" aria-hidden="true" />
            <img
              src="/assets/metaverse-logo.png"
              alt="Metaverse Club — Pragati University official logo"
              className="h-9 w-9 object-contain sm:h-10 sm:w-10"
            />
          </div>

          <div className="flex flex-col gap-1 font-mono text-[11px] tracking-[0.08em] text-[#A1A1AA] md:text-right">
            <span className="text-[#F5F5F5]">PRAGATI UNIVERSITY · DEPARTMENT OF CSE (AI)</span>
            <span>
              RULES, TIMINGS & VENUE DETAILS TO BE ANNOUNCED · STRIDES 2K27 · EBHIGNA
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
