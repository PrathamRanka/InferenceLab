"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  { href: "/learn", label: "Learn" },
  { href: "/gpu", label: "GPU systems" },
  { href: "/kernels", label: "Kernels" },
  { href: "/serving/lab", label: "Serving" },
  { href: "/optimization", label: "Optimization" },
  { href: "/community-labs", label: "Community" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <div className="site-frame">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="app-header">
        <div className="app-header-inner">
          <Link
            href="/"
            className="app-brand"
            aria-label="InferenceLab home"
            onClick={() => setMenuOpen(false)}
          >
            <span className="app-brand-symbol" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              inference<span>lab</span>
            </span>
          </Link>
          <nav
            id="primary-navigation"
            className={`app-nav ${menuOpen ? "is-open" : ""}`}
            aria-label="Primary navigation"
          >
            {links.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/simulator"
              className="app-nav-secondary"
              onClick={() => setMenuOpen(false)}
            >
              Architecture explorer
            </Link>
          </nav>
          <div className="app-header-actions">
            <span className="browser-note">
              <i /> Runs in your browser
            </span>
            <Link
              href="/playground"
              className="app-cta"
              onClick={() => setMenuOpen(false)}
            >
              Open playground <ArrowUpRight size={14} />
            </Link>
            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
      <div className="app-content">
        <div id="main-content">{children}</div>
      </div>
      <footer className="app-footer">
        <div className="app-footer-inner">
          <Link href="/" className="app-brand app-brand-footer">
            <span className="app-brand-symbol" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>
              inference<span>lab</span>
            </span>
          </Link>
          <p>Understand the systems behind every token.</p>
          <div className="app-footer-links">
            <Link href="/learn">Learning path</Link>
            <Link href="/playground">Experiments</Link>
            <Link
              href="https://github.com/PrathamRanka/InferenceLab"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight size={12} />
            </Link>
          </div>
          <span className="app-footer-meta">Browser-first · Open learning</span>
        </div>
      </footer>
    </div>
  );
}
