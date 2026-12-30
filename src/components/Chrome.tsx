"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const links = [
  ["/work", "Work"], ["/services", "Services"], ["/company", "Company"],
] as const;

export function Wordmark() {
  return <Link href="/" className="wordmark" aria-label="Texense home">Texense<span>.</span></Link>;
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);
  return <header className="site-header">
    <div className="header-inner">
      <Wordmark />
      <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation" id="main-navigation">
        {links.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname.startsWith(href) ? "page" : undefined}>{label}</Link>)}
        <Link href="/contact" className="mobile-contact" onClick={() => setOpen(false)}>Start a project <ArrowUpRight size={16}/></Link>
      </nav>
      <Link className="header-cta" href="/contact">Start a project <ArrowUpRight size={17} strokeWidth={1.8}/></Link>
      <button className="menu-toggle" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
    </div>
  </header>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="footer-main">
      <Wordmark />
      <nav aria-label="Footer navigation">
        {links.map(([href, label]) => <Link href={href} key={href}>{label}</Link>)}
        <Link href="/insights">Insights</Link><Link href="/contact">Contact</Link>
      </nav>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} Texense</span><span>Design methodology by <a href="https://github.com/heydamir/unslop" target="_blank" rel="noreferrer">Damir Sokolovsky / Unslop</a> · CC BY 4.0</span></div>
  </footer>;
}

export function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return <div className="section-label"><span className="label-index">{index}</span><span className="label-rule"/>{children}</div>;
}
