import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, Instagram, Linkedin, Facebook, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/couloir-vert-logo.png.asset.json";

const links = [
  { to: "/", label: "Accueil" },
  { to: "/le-couloir-vert", label: "Le Couloir Vert" },
  { to: "/priorites", label: "Nos priorités" },
  { to: "/territoires", label: "Les territoires" },
  { to: "/gouvernance", label: "Gouvernance" },
  { to: "/actualites", label: "Actualités" },
  { to: "/documentation", label: "Documentation" },
  { to: "/participer", label: "Participer" },
] as const;
export function Brand() {
  return (
    <Link to="/" className="brand">
      <img src={logo.url} alt="Logo Couloir Vert" />
      <div>
        <strong>
          COULOIR VERT
          <br />
          KIVU-KINSHASA
        </strong>
        <span>Paix · Développement · Nature</span>
      </div>
    </Link>
  );
}
export function SiteHeader() {
  const assistantPage = useRouterState({
    select: (state) => state.location.pathname.startsWith("/assistant"),
  });
  const [open, setOpen] = useState(false);
  return (
    <header className={assistantPage ? "site-header assistant-header" : "site-header"}>
      <Brand />
      <nav className="nav" aria-label="Navigation principale">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            activeOptions={{ exact: true }}
            className={link.to === "/participer" ? "contact-nav" : ""}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="language-control" aria-label="Langue">
        <Button variant="ghost" size="sm" aria-pressed={true} title="Français">
          FR
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled
          title="English — contenus en attente de validation"
        >
          EN
        </Button>
      </div>
      <Button
        variant="heroOutline"
        size="icon"
        className="menu-toggle"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </Button>
      {open && (
        <nav className="mobile-nav" aria-label="Navigation mobile">
          {links.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
export function AssistantEntry() {
  const assistantPage = useRouterState({
    select: (state) => state.location.pathname.startsWith("/assistant"),
  });
  if (assistantPage) return null;
  return (
    <Button asChild variant="secondary" className="assistant-entry">
      <Link to="/questions">
        <MessageCircle /> Poser une question
      </Link>
    </Button>
  );
}
const socialLinks = [
  {
    label: "X",
    href: "https://x.com/CouloirVertKK",
    icon: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.6 5.5 22H2.4l7.9-9L.8 2h6.5l4.4 6.8L18.9 2Zm-1.1 18h1.7L6.4 4H4.6l13.2 16Z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/couloirvertkivukinshasa/",
    icon: Instagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/couloir-vert-kivu-kinshasa",
    icon: Linkedin,
  },
  { label: "Facebook", href: "https://www.facebook.com/couloirvertkivukinshasa", icon: Facebook },
];
export function SiteFooter() {
  return (
    <footer className="site-footer flex-wrap gap-6">
      <Brand />
      <div className="footer-links">
        {links.map((link) => (
          <Link key={link.to} to={link.to}>
            {link.label}
          </Link>
        ))}
      </div>
      <div>
        <nav className="mb-3 flex gap-2" aria-label="Réseaux sociaux">
          {socialLinks.map(({ label, href, icon: Icon }) => (
            <Button
              key={label}
              asChild
              variant="ghost"
              size="icon"
              className="text-hero-foreground"
            >
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (nouvel onglet)`}
                title={label}
              >
                <Icon />
              </a>
            </Button>
          ))}
        </nav>
        <Link to="/administration">Espace rédaction</Link>
        <Link to="/questions" className="ml-4">
          Poser une question
        </Link>
        <p>couloirvert.org © 2026</p>
      </div>
    </footer>
  );
}
