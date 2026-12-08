import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight, Building2, Menu, Truck, Utensils, X } from "lucide-react";
import Brand from "../Components/Common/Brand";
import volunteers from "../assets/community-volunteers.webp";
import volunteersSmall from "../assets/community-volunteers-720.webp";
import hero from "../assets/produce-handoff-1100.webp";
import heroMedium from "../assets/produce-handoff-800.webp";
import heroSmall from "../assets/produce-handoff-600.webp";

const sections = [
  { label: "How it works", href: "#how-it-works" },
  { label: "About", href: "#about" },
  { label: "Our impact", href: "#impact" },
];

const roles = [
  {
    role: "donor",
    icon: Utensils,
    title: "Donate food",
    description: "List surplus food and set a pickup window that works for you.",
    label: "Register as a donor",
  },
  {
    role: "ngo",
    icon: Building2,
    title: "Coordinate as an NGO",
    description: "Find local donations, request pickups, and record the meals you distribute.",
    label: "Join as an NGO",
  },
  {
    role: "volunteer",
    icon: Truck,
    title: "Volunteer",
    description: "Collect donated food and help get it to people in your community.",
    label: "Become a volunteer",
  },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="kb-landing">
      <a className="kb-skip-link" href="#landing-content">Skip to content</a>
      <header className="landing-header">
        <nav className="landing-wrap landing-nav" aria-label="Main navigation">
          <Brand />
          <div className="landing-nav-links">
            {sections.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </div>
          <div className="landing-nav-actions">
            <Link to="/login">Sign in</Link>
            <Link className="kb-button kb-button-ink" to="/register">Get started <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <button
            type="button"
            className="kb-icon-button landing-menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-links"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
        <nav className="landing-mobile-links" id="landing-mobile-links" aria-label="Mobile navigation" hidden={!menuOpen} inert={!menuOpen}>
          {sections.map(({ href, label }) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
          <Link to="/login">Sign in</Link>
          <Link className="kb-button kb-button-ink" to="/register">Get started <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </nav>
      </header>

      <main id="landing-content" tabIndex={-1}>
        <section className="landing-wrap landing-hero">
          <div className="landing-hero-copy">
            <p className="landing-eyebrow">Local food rescue</p>
            <h1>Good food.<br /> <em>Better shared.</em></h1>
            <p className="landing-intro">KindBites connects food donors, NGOs, and volunteers to get surplus food to people in their community.</p>
            <div className="landing-hero-actions">
              <Link className="kb-button kb-button-primary" to="/register">Get involved <ArrowUpRight size={20} aria-hidden="true" /></Link>
              <a className="landing-text-link" href="#how-it-works">How it works <ArrowDown size={18} aria-hidden="true" /></a>
            </div>
          </div>
          <div className="landing-hero-photo">
            <img
              src={hero}
              srcSet={heroSmall + " 600w, " + heroMedium + " 800w, " + hero + " 1100w"}
              sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1250px) 44vw, 530px"
              width="1100"
              height="1375"
              alt="Two volunteers passing a wooden crate of fresh produce"
              fetchPriority="high"
            />
          </div>
        </section>

        <section id="how-it-works" className="landing-band">
          <div className="landing-wrap">
            <div className="landing-section-heading">
              <h2>How it works</h2>
              <p>Find the role that fits how you want to help.</p>
            </div>
            <div className="landing-roles">
              {roles.map(({ role, icon: Icon, title, description, label }) => (
                <Link key={role} className="landing-role" to={"/register?role=" + role}>
                  <span className="landing-role-icon" aria-hidden="true"><Icon size={26} /></span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <span className="landing-role-cta">
                    <span>{label}</span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="landing-wrap landing-about">
          <img
            src={volunteers}
            srcSet={volunteersSmall + " 720w, " + volunteers + " 850w"}
            sizes="(max-width: 700px) calc(100vw - 40px), (max-width: 1220px) 44vw, 550px"
            width="850"
            height="567"
            alt="Volunteers unloading boxes of food"
            loading="lazy"
            decoding="async"
          />
          <div>
            <h2>From surplus to supper.</h2>
            <p>KindBites brings donors, NGOs, and volunteers into one place. Donors can track pickup requests, and collection teams can record what they distribute.</p>
            <Link className="kb-button" to="/login">Sign in to your workspace <ArrowRight size={19} aria-hidden="true" /></Link>
          </div>
        </section>

        <section id="impact" className="landing-impact">
          <div className="landing-wrap">
            <div>
              <h2>Less waste. More meals.</h2>
              <p>Each pickup keeps good food in use and helps local organizations reach more people.</p>
            </div>
            <Link className="kb-button kb-button-primary" to="/register">Join KindBites <ArrowUpRight size={20} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>

      <footer className="landing-wrap landing-footer">
        <Brand />
        <nav aria-label="Footer navigation">
          {sections.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          <Link to="/login">Sign in</Link>
        </nav>
      </footer>
    </div>
  );
}
