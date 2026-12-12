import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  Headset,
  Laptop,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import AcademicWidget from "./components/AcademicWidget";
import HeroPortrait from "./components/HeroPortrait";
import Navbar, { FloatingControls, type Theme } from "./components/Navbar";
import ParticleFluidCanvas from "./components/ParticleFluidCanvas";
import ScrambleGridCanvas from "./components/ScrambleGridCanvas";
import { useTextScramble } from "./hooks/useTextScramble";
import { EDUCATION, PROFILE, SKILL_GROUPS } from "./resume";

const THEME_STORAGE_KEY = "golla_portfolio_theme";

const INQUIRY_TOPICS = [
  "IT Customer Service Associate Role",
  "Service Desk Non-Voice Interview",
  "General Portfolio Inquiry",
] as const;

const SKILL_META = [
  {
    num: "01",
    Icon: Headset,
    description:
      "Diagnosing and resolving queries across email, chat, and web channels with accurate logging and SLA adherence.",
  },
  {
    num: "02",
    Icon: Laptop,
    description:
      "Daily proficiency with productivity suites, core computer fundamentals, and fast, accurate written documentation.",
  },
  {
    num: "03",
    Icon: Sparkles,
    description:
      "Clear written communication, structured problem solving, teamwork, and readiness for rotational shifts.",
  },
] as const;

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

export default function App({ initialTheme }: { initialTheme?: Theme }) {
  const [theme, setTheme] = useState<Theme>(
    () => initialTheme ?? getInitialTheme()
  );
  const [motionPaused, setMotionPaused] = useState(false);
  const [topic, setTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage may be disabled in private browsing; state still updates cleanly.
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-motion-paused",
      String(motionPaused)
    );
  }, [motionPaused]);

  useTextScramble("app-shell", motionPaused);

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
    topic
  )}&body=${encodeURIComponent(
    note.trim() ||
      `Hi ${PROFILE.name},\n\nI would like to connect regarding ${topic}.`
  )}`;

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable; direct mailto link remains active.
    }
  }

  return (
    <div
      data-theme={theme}
      data-motion-paused={String(motionPaused)}
      className="min-h-screen w-full relative overflow-x-clip text-[var(--text-primary)]"
    >
      {/* Animated Background Circle Orbs, GPU Particle Fluid Cloud & Scramble Grid */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <div
          className="bg-gradient-layer fixed inset-0 pointer-events-none"
          style={{ zIndex: 0 }}
        >
          <div className="bg-orb bg-orb-1" />
          <div className="bg-orb bg-orb-2" />
          <div className="bg-orb bg-orb-3" />
        </div>
        <ParticleFluidCanvas theme={theme} motionPaused={motionPaused} />
        <ScrambleGridCanvas theme={theme} motionPaused={motionPaused} />
      </div>

      <FloatingControls
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === "dark" ? "light" : "dark"))
        }
        motionPaused={motionPaused}
        onToggleMotion={() => setMotionPaused((prev) => !prev)}
      />

      <div id="app-shell" className="relative z-10">
        {/* Hero Section */}
        <section
          id="home"
          className="min-h-screen w-full flex flex-col justify-between relative overflow-x-hidden bg-transparent z-10"
        >
          <Navbar />

          <div className="flex-grow flex flex-col items-center justify-center gap-5 sm:gap-6 relative w-full overflow-hidden px-[clamp(14px,2vw,28px)] py-6">
            <div className="w-full overflow-hidden select-none">
              <h1
                className="font-black uppercase tracking-tight leading-[0.94] w-full text-center select-none pointer-events-none"
                style={{ fontSize: "clamp(2.1rem, 7.6vw, 96px)" }}
              >
                <span className="hero-heading block">{PROFILE.firstName}</span>
                <span className="hero-heading block">{PROFILE.lastName}</span>
              </h1>
            </div>

            <div className="z-20">
              <HeroPortrait theme={theme} motionPaused={motionPaused} />
            </div>
          </div>

          <div className="w-full px-[clamp(14px,2vw,28px)] pb-7 sm:pb-8 md:pb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6 z-20">
            <p
              className="ios-glass-card px-5 py-3.5 text-[var(--text-primary)] font-medium uppercase tracking-wide leading-snug text-left max-w-[280px] sm:max-w-[340px] md:max-w-[400px]"
              style={{ fontSize: "clamp(0.75rem, 1.2vw, 1.05rem)" }}
            >
              {PROFILE.targetRole} · {PROFILE.targetRoleDetail}
            </p>

            <div className="flex flex-col items-start md:items-end gap-3 w-full md:w-auto">
              <a
                href="#contact"
                className="ios-cta rounded-full font-semibold uppercase tracking-widest transition-transform duration-200 hover:scale-105 active:scale-95 px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4 text-xs sm:text-sm md:text-base cursor-pointer min-h-[44px] inline-flex items-center"
              >
                Contact Me
              </a>

              <div className="flex flex-wrap gap-2.5 max-w-2xl md:justify-end">
                <a
                  href="#skills"
                  className="ios-glass-pill px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-[11px] sm:text-xs uppercase tracking-widest font-semibold cursor-pointer select-none min-h-[44px] inline-flex items-center hover:scale-[1.03] transition-transform"
                >
                  Skills
                </a>
                <a
                  href="#education"
                  className="ios-glass-pill px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-[11px] sm:text-xs uppercase tracking-widest font-semibold cursor-pointer select-none min-h-[44px] inline-flex items-center hover:scale-[1.03] transition-transform"
                >
                  Education
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-glass-pill px-5 py-2.5 sm:px-6 sm:py-3 rounded-full text-[11px] sm:text-xs uppercase tracking-widest font-semibold cursor-pointer select-none min-h-[44px] inline-flex items-center gap-1.5 hover:scale-[1.03] transition-transform"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* About / Summary Section */}
        <section
          id="about"
          className="relative min-h-[75vh] w-full flex flex-col justify-center items-center bg-transparent z-10 px-[clamp(14px,2vw,28px)] py-20 overflow-hidden border-t border-[var(--divider)]"
        >
          <div className="flex flex-col items-center w-full text-center z-10">
            <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-center text-[3.5rem] sm:text-[12vw] md:text-[150px] mb-0 select-none pointer-events-none">
              About
            </h2>

            <div className="mt-10 sm:mt-14 md:mt-16 w-full flex justify-center">
              <div className="ios-glass-card px-6 py-8 sm:px-10 sm:py-10 max-w-3xl w-full text-left sm:text-center">
                <p className="text-[var(--text-primary)] font-medium leading-relaxed text-[1.05rem] sm:text-[1.2rem] md:text-[1.35rem]">
                  {PROFILE.summary}
                </p>

                <div className="mt-6 flex flex-wrap justify-start sm:justify-center gap-2.5">
                  <span className="ios-glass-pill px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                    {PROFILE.location}
                  </span>
                  <span className="ios-glass-pill px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider tabular-nums">
                    B.Tech CSE · 8.54 CGPA
                  </span>
                  <span className="ios-glass-pill px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
                    Adaptable to Rotational Shifts
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-12 sm:mt-16">
              <a
                href="#contact"
                className="ios-cta rounded-full font-semibold uppercase tracking-widest transition-transform duration-200 hover:scale-105 active:scale-95 px-8 py-3 sm:px-10 sm:py-3.5 text-xs sm:text-sm cursor-pointer min-h-[44px] inline-flex items-center"
              >
                Get In Touch
              </a>
            </div>
          </div>
        </section>

        {/* Skills Matrix Section */}
        <section
          id="skills"
          className="w-full px-[clamp(14px,2vw,28px)] py-20 sm:py-24 md:py-28 relative z-20"
        >
          <div className="w-full ios-glass-card p-6 sm:p-10 md:p-14 flex flex-col">
            <h2 className="hero-heading font-black uppercase text-center text-[3.5rem] sm:text-[12vw] md:text-[150px] leading-none mb-12 sm:mb-16 md:mb-24 select-none pointer-events-none">
              Skills
            </h2>

            <div className="flex flex-col border-t border-[var(--divider)]">
              {SKILL_GROUPS.map((group, idx) => {
                const { num, Icon, description } = SKILL_META[idx];
                return (
                  <div
                    key={group.category}
                    className="border-b border-[var(--divider)]"
                  >
                    <div className="grid grid-cols-[60px_1fr] sm:grid-cols-[100px_1fr] md:grid-cols-[160px_1fr] items-start gap-6 sm:gap-10 md:gap-16 py-8 sm:py-10 md:py-12">
                      <div className="font-black leading-none text-[var(--text-primary)] flex flex-col gap-2 select-none">
                        <span style={{ fontSize: "clamp(2.5rem, 8vw, 130px)" }}>
                          {num}
                        </span>
                        <div className="flex items-center gap-2 mt-1 pl-1">
                          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--accent)]" />
                        </div>
                      </div>

                      <div className="flex flex-col gap-4">
                        <h3
                          className="font-semibold uppercase text-[var(--text-primary)] tracking-wide"
                          style={{ fontSize: "clamp(1.2rem, 2.4vw, 2.3rem)" }}
                        >
                          {group.category}
                        </h3>

                        <p
                          className="font-normal leading-relaxed text-[var(--text-secondary)] max-w-2xl text-left"
                          style={{ fontSize: "clamp(0.85rem, 1.5vw, 1.1rem)" }}
                        >
                          {description}
                        </p>

                        <div className="flex flex-wrap gap-2.5 mt-3">
                          {group.items.map((item) => (
                            <span
                              key={item}
                              className="ios-glass-pill px-4 py-2 text-xs sm:text-sm font-medium uppercase tracking-wider rounded-full hover:bg-[var(--accent)] hover:text-[var(--accent-text)] hover:border-transparent transition-colors duration-200 cursor-default"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Education Section */}
        <section
          id="education"
          className="w-full px-[clamp(14px,2vw,28px)] py-20 sm:py-24 relative z-20 border-t border-[var(--divider)]"
        >
          <h2 className="hero-heading font-black uppercase text-center text-[3rem] sm:text-[10vw] md:text-[130px] leading-none mb-12 sm:mb-16 select-none pointer-events-none">
            Education
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
              {EDUCATION.map((edu) => (
                <div
                  key={edu.degree}
                  className="ios-glass-card relative group overflow-hidden p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                >
                  <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold uppercase tracking-wide text-[var(--text-primary)]">
                      {edu.degree}
                    </h3>
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {edu.institution}, {edu.location}
                    </p>
                  </div>
                  <span className="ios-glass-pill self-start sm:self-center shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold text-[var(--accent)] tabular-nums">
                    {edu.scoreLabel}
                  </span>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5">
              <AcademicWidget />
            </div>
          </div>
        </section>

        {/* Connect & Resources Cards */}
        <section
          id="links"
          className="bg-transparent w-full pt-16 sm:pt-20 md:pt-24 pb-16 overflow-hidden border-t border-[var(--divider)] relative z-10"
        >
          <div className="w-full px-[clamp(14px,2vw,28px)] flex flex-col items-center">
            <div className="text-center mb-12">
              <h2 className="text-[var(--text-muted)] font-semibold uppercase tracking-widest text-xs sm:text-sm mb-3">
                Connect &amp; Resources
              </h2>
              <p className="text-[var(--text-primary)] font-bold text-xl sm:text-2xl uppercase tracking-wide">
                Direct Profiles &amp; Contact
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
              <a
                href={`mailto:${PROFILE.email}`}
                className="ios-glass-card relative group overflow-hidden p-6 flex flex-col justify-between h-48 cursor-pointer hover:-translate-y-1 transition-transform"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                <div className="flex justify-between items-start">
                  <Mail className="w-6 h-6 text-[var(--accent)]" />
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    Email
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 truncate">
                    {PROFILE.email}
                  </p>
                </div>
              </a>

              <a
                href={`tel:${PROFILE.phone}`}
                className="ios-glass-card relative group overflow-hidden p-6 flex flex-col justify-between h-48 cursor-pointer hover:-translate-y-1 transition-transform"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                <div className="flex justify-between items-start">
                  <Phone className="w-6 h-6 text-[var(--accent)]" />
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    Phone
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
                    {PROFILE.phone}
                  </p>
                </div>
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ios-glass-card relative group overflow-hidden p-6 flex flex-col justify-between h-48 cursor-pointer hover:-translate-y-1 transition-transform"
              >
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#0077B5] to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                <div className="flex justify-between items-start">
                  <span className="text-sm font-black tracking-tight text-[#0077B5]">
                    in
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[#0077B5] transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    LinkedIn
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 truncate">
                    {PROFILE.linkedinDisplay}
                  </p>
                </div>
              </a>

              <div className="ios-glass-card relative group overflow-hidden p-6 flex flex-col justify-between h-48">
                <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                <div className="flex justify-between items-start">
                  <MapPin className="w-6 h-6 text-[var(--accent)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    Location
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {PROFILE.location}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Footer Section */}
        <footer
          id="contact"
          className="bg-transparent text-[var(--text-primary)] px-[clamp(14px,2vw,28px)] pt-20 pb-10 relative z-20 border-t border-[var(--divider)]"
        >
          <div className="w-full flex flex-col">
            <h2 className="hero-heading font-black uppercase text-center text-[3rem] sm:text-[10vw] md:text-[130px] leading-none mb-16 select-none pointer-events-none">
              Get In Touch
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 sm:gap-16 mb-20">
              <div className="flex flex-col justify-between gap-10">
                <div className="flex flex-col gap-6">
                  <h3 className="text-xl sm:text-2xl font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    Let&apos;s Connect
                  </h3>
                  <p className="text-[var(--text-secondary)] font-normal leading-relaxed max-w-md">
                    Seeking the {PROFILE.targetRole} ({PROFILE.targetRoleDetail})
                    opportunity. Reach out via email, phone, or LinkedIn.
                  </p>

                  <div className="flex flex-col gap-3 text-sm">
                    <a
                      href={`mailto:${PROFILE.email}`}
                      className="inline-flex items-center gap-2.5 text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors w-fit"
                    >
                      <Mail className="w-4 h-4 text-[var(--accent)]" />
                      <span>{PROFILE.email}</span>
                    </a>
                    <a
                      href={`tel:${PROFILE.phone}`}
                      className="inline-flex items-center gap-2.5 text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors w-fit tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-[var(--accent)]" />
                      <span>{PROFILE.phone}</span>
                    </a>
                    <span className="inline-flex items-center gap-2.5 text-[var(--text-secondary)]">
                      <MapPin className="w-4 h-4 text-[var(--accent)]" />
                      <span>{PROFILE.location}</span>
                    </span>
                  </div>
                </div>

                <div className="border-t border-[var(--divider)] pt-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)] mb-2">
                    Declaration
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
                    {PROFILE.declaration}
                  </p>
                </div>
              </div>

              <div className="ios-glass-card p-6 sm:p-8 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="inquiry-topic"
                    className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]"
                  >
                    Subject
                  </label>
                  <select
                    id="inquiry-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="ios-input w-full px-4 py-3 text-sm cursor-pointer"
                  >
                    {INQUIRY_TOPICS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="quick-message"
                    className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]"
                  >
                    Message
                  </label>
                  <textarea
                    id="quick-message"
                    rows={4}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={`How can ${PROFILE.name} assist your team?`}
                    className="ios-input w-full px-4 py-3 text-sm resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <a
                    href={mailtoHref}
                    className="ios-cta flex-1 rounded-full font-semibold uppercase tracking-widest py-3.5 px-6 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer min-h-[44px] text-xs sm:text-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Email</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="ios-glass-pill rounded-full px-5 py-3.5 text-xs font-semibold uppercase tracking-widest inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? "Copied" : "Copy Email"}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--divider)] pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex flex-wrap justify-center gap-6">
                {["About", "Skills", "Education", "Contact"].map((label) => (
                  <a
                    key={label}
                    href={`#${label.toLowerCase()}`}
                    className="text-[var(--text-secondary)] hover:text-[var(--accent)] text-sm uppercase tracking-widest font-medium transition-colors"
                  >
                    {label}
                  </a>
                ))}
              </div>
              <p className="text-sm text-[var(--text-muted)] font-normal text-center sm:text-right">
                <span className="text-[var(--text-primary)] font-semibold">
                  {PROFILE.name}
                </span>{" "}
                · {PROFILE.location}
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
