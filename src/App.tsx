import { useEffect, useMemo, useState } from "react";
import hero480 from "./assets/hero/hero-480.webp";
import hero800 from "./assets/hero/hero-800.webp";
import hero1200 from "./assets/hero/hero-1200.webp";
import { distanceKm, faculties, formatKm, getFaculty, useSelectedFaculty } from "./faculties";
import { getProperty, imgProps } from "./housingData";
import ProductApp from "./ProductApp";

type IconName =
  | "arrow"
  | "bed"
  | "building"
  | "calendar"
  | "check"
  | "chevron"
  | "clock"
  | "heart"
  | "map"
  | "menu"
  | "moon"
  | "people"
  | "search"
  | "sun"
  | "wifi"
  | "x";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    bed: <><path d="M3 5v14M21 19V9a2 2 0 0 0-2-2h-7v12M3 13h18M7 7h1" /></>,
    building: <><path d="M4 21V5l8-3 8 3v16M9 21v-4h6v4M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    map: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />,
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    wifi: <><path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" /><circle cx="12" cy="19" r=".7" fill="currentColor" /></>,
    x: <><path d="M6 6l12 12M18 6 6 18" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

const listings = [
  {
    id: "flex-01",
    name: "Shatby Twin Room",
    price: "180",
    unit: "night",
    type: "Flex stay",
    detail: "2 students · Shared room",
  },
  {
    id: "res-02",
    name: "Shatby Private Room",
    price: "2,400",
    unit: "month",
    type: "Residence",
    detail: "1 student · Private room",
  },
  {
    id: "flex-02",
    name: "Ibrahimia Twin Room",
    price: "220",
    unit: "night",
    type: "Flex stay",
    detail: "2 students · Twin beds",
  },
];

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [facultyId, setFacultyId] = useSelectedFaculty();
  const faculty = getFaculty(facultyId);
  const [dark, setDark] = useState(false);
  const [stayType, setStayType] = useState<"Flex stay" | "Residence">("Flex stay");
  const [menuOpen, setMenuOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("student-housing-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(stored ? stored === "dark" : prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("student-housing-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    const handleBack = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handleBack);
    return () => window.removeEventListener("popstate", handleBack);
  }, []);

  const navigate = (target: string) => {
    window.history.pushState({}, "", target);
    setPath(window.location.pathname);
    if (target.includes("#")) {
      requestAnimationFrame(() => document.querySelector(target.slice(target.indexOf("#")))?.scrollIntoView());
    }
  };

  const startExplore = (
    event: React.MouseEvent<HTMLAnchorElement>,
    category: "Flex" | "Residence" = stayType === "Flex stay" ? "Flex" : "Residence",
  ) => {
    event.preventDefault();
    localStorage.setItem(
      "shp-filters-v2",
      JSON.stringify({
        category,
        policy: "",
        capacity: 1,
        budget: category === "Flex" ? 500 : 5500,
        distance: 10,
        amenity: "",
        sort: "distance",
      }),
    );
    navigate("/explore");
  };

  const visibleListings = useMemo(
    () => listings.filter((item) => item.type === stayType),
    [stayType],
  );

  const toggleSaved = (name: string) => {
    setSaved((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );
  };

  if (path !== "/") {
    return <ProductApp path={path} navigate={navigate} dark={dark} setDark={setDark} facultyId={facultyId} setFacultyId={setFacultyId} />;
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--color-background)] text-[var(--color-text)] transition-colors duration-200">
      <header className="relative z-50 border-b border-[var(--color-border)] bg-[var(--color-background)]/95 backdrop-blur">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-10 lg:px-16">
          <a href="#" className="flex items-center gap-3" aria-label="Student Housing Platform home">
            <span className="brand-mark" aria-hidden="true"><span /></span>
            <span className="font-heading text-[16px] font-extrabold leading-[1.05] tracking-[-0.02em]">
              Student<br />Housing
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm font-semibold lg:flex" aria-label="Main navigation">
            <a className="nav-link active" href="/explore" onClick={startExplore}>Explore housing</a>
            <a className="nav-link" href="#how-it-works">How it works</a>
            <a className="nav-link" href="#about">About</a>
            <a className="nav-link" href="#help">Help</a>
          </nav>

          <div className="flex items-center gap-2">
            <button className="icon-button" onClick={() => setDark(!dark)} aria-label={`Switch to ${dark ? "light" : "dark"} mode`}>
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <a href="#stays" className="hidden h-11 items-center rounded-lg bg-[var(--color-text)] px-5 text-sm font-semibold text-[var(--color-background)] sm:flex">
              List your property
            </a>
            <button className="icon-button lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>
              <Icon name={menuOpen ? "x" : "menu"} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mobile-menu lg:hidden" aria-label="Mobile navigation">
              <a href="/explore" onClick={(event) => { setMenuOpen(false); startExplore(event); }}>Explore housing</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#help" onClick={() => setMenuOpen(false)}>Help</a>
          </nav>
        )}
      </header>

      <main>
        <section className="relative mx-auto grid max-w-[1440px] gap-10 px-5 pb-10 pt-12 md:px-10 md:pt-16 lg:grid-cols-12 lg:px-16 lg:pb-16 lg:pt-20">
          <div className="relative z-10 lg:col-span-7 lg:pr-8">
            <p className="eyebrow mb-5">Student housing · Alexandria</p>
            <h1 className="font-heading max-w-[760px] text-[44px] font-extrabold leading-[0.98] tracking-[-0.045em] sm:text-[58px] lg:text-[76px]">
              Stay for a night.<br />
              <span className="text-[var(--color-accent-blue)]">Stay for a semester.</span>
            </h1>
            <p className="mt-7 max-w-[570px] text-lg leading-relaxed text-[var(--color-text-secondary)] md:text-xl">
              Affordable housing built around student life. Flexible stays,
              honest spaces, and clear pricing near your faculty.
            </p>

            <div className="search-card mt-9">
              <div className="flex border-b border-[var(--color-border)] px-2 pt-2">
                {(["Flex stay", "Residence"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setStayType(type)}
                    className={`stay-tab ${stayType === type ? "selected" : ""}`}
                    aria-pressed={stayType === type}
                  >
                    <Icon name={type === "Flex stay" ? "clock" : "building"} size={18} />
                    {type}
                  </button>
                ))}
              </div>
              <div className="grid items-end gap-1 p-2 md:grid-cols-[1.2fr_1fr_1fr_auto]">
                <label className="search-field">
                  <span>Near your faculty</span>
                  <div><Icon name="map" size={18} /><select className="faculty-select" value={faculty.id} onChange={(event) => setFacultyId(event.target.value)} aria-label="Select your faculty">{faculties.map((item) => <option key={item.id} value={item.id}>{item.short === "FCDS" ? "FCDS" : item.name.replace("Faculty of ", "")}</option>)}</select></div>
                </label>
                <label className="search-field">
                  <span>{stayType === "Flex stay" ? "Check in" : "Move in"}</span>
                  <div><Icon name="calendar" size={18} /> Select date</div>
                </label>
                <label className="search-field">
                  <span>Students</span>
                  <div><Icon name="people" size={18} /> 1 student</div>
                </label>
                <a href="/explore" onClick={startExplore} className="primary-button h-14 justify-center md:w-14" aria-label="Search stays">
                  <Icon name="search" />
                  <span className="md:hidden">Find your stay</span>
                </a>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-2"><Icon name="check" size={17} /> No account needed</span>
              <span className="inline-flex items-center gap-2"><Icon name="check" size={17} /> Transparent pricing</span>
              <span className="inline-flex items-center gap-2"><Icon name="check" size={17} /> Request now, pay later</span>
            </div>
          </div>

          <div className="relative min-h-[440px] lg:col-span-5 lg:min-h-[610px]">
            <div className="hero-shape" aria-hidden="true" />
            <img className="hero-image" src={hero800} srcSet={`${hero480} 480w, ${hero800} 800w, ${hero1200} 1200w`} sizes="(min-width:1024px) 42vw, 100vw" width={1200} height={800} fetchPriority="high" decoding="async" alt="Bright, practical shared student room with two beds and study desks" />
            <div className="absolute bottom-5 left-0 flex items-center gap-3 rounded-r-xl bg-[#F1C436] px-5 py-4 text-[#182C43] shadow-sm lg:-left-8">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#182C43] text-white"><Icon name="bed" /></span>
              <div><p className="text-xs font-semibold uppercase tracking-[.12em]">From</p><p className="font-heading text-xl font-bold">EGP 180 <span className="font-body text-sm font-medium">/ night</span></p></div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-y border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="mx-auto grid max-w-[1440px] md:grid-cols-2">
            <article className="service-panel blue">
              <div className="service-icon"><Icon name="clock" size={28} /></div>
              <div>
                <p className="eyebrow">For a few nights</p>
                <h2>Flex stays</h2>
                <p>For busy days, late nights, project weeks, and those early lectures you cannot miss.</p>
                <a href="/explore" onClick={(event) => startExplore(event, "Flex")}>Explore flex stays <Icon name="arrow" size={18} /></a>
              </div>
            </article>
            <article className="service-panel stone">
              <div className="service-icon"><Icon name="building" size={28} /></div>
              <div>
                <p className="eyebrow">For the longer term</p>
                <h2>Residence</h2>
                <p>A stable, affordable place to call home for a semester or the full academic year.</p>
                <a href="/explore" onClick={(event) => startExplore(event, "Residence")}>Explore residences <Icon name="arrow" size={18} /></a>
              </div>
            </article>
          </div>
        </section>

        <section id="stays" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 lg:px-16 lg:py-28">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow mb-3">Spaces near campus</p>
              <h2 className="font-heading text-4xl font-bold tracking-[-.035em] md:text-5xl">Find your space.</h2>
              <p className="mt-3 text-[var(--color-text-secondary)]">Honest student stays around Alexandria University.</p>
            </div>
            <div className="segmented" aria-label="Filter stay type">
              {(["Flex stay", "Residence"] as const).map((type) => (
                <button key={type} onClick={() => setStayType(type)} className={stayType === type ? "active" : ""}>
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visibleListings.map((listing) => (
              <article className="property-card" key={listing.name}>
                <div className="relative overflow-hidden">
                  <img {...imgProps(getProperty(listing.id)!.images[0], "(min-width:1024px) 30vw, (min-width:768px) 45vw, 100vw")} alt={`Illustrative interior for ${listing.name}`} />
                  <span className="property-tag">{listing.type}</span>
                  <button
                    className={`favorite ${saved.includes(listing.name) ? "saved" : ""}`}
                    onClick={() => toggleSaved(listing.name)}
                    aria-label={`${saved.includes(listing.name) ? "Remove" : "Save"} ${listing.name}`}
                  >
                    <Icon name="heart" size={19} />
                  </button>
                </div>
                <div className="p-5">
                  <p className="mb-2 flex items-center gap-1.5 text-sm text-[var(--color-text-secondary)]"><Icon name="map" size={16} /> {getProperty(listing.id)!.area} · ≈ {formatKm(distanceKm(getProperty(listing.id)!, faculty))} to {faculty.short}</p>
                  <h3 className="font-heading text-xl font-semibold">{listing.name}</h3>
                  <div className="mt-4 flex items-center justify-between border-t border-[var(--color-border)] pt-4">
                    <div>
                      <p className="font-heading text-2xl font-bold">EGP {listing.price} <span className="font-body text-sm font-normal text-[var(--color-text-secondary)]">/ {listing.unit}</span></p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]"><Icon name="people" size={14} /> {listing.detail}</p>
                    </div>
                    <button className="card-arrow" onClick={() => navigate(`/property/${listing.id}`)} aria-label={`View ${listing.name}`}><Icon name="chevron" /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a className="outline-button" href="/explore" onClick={startExplore}>Explore all housing <Icon name="arrow" size={18} /></a>
          </div>
        </section>

        <section id="about" className="mx-5 mb-20 overflow-hidden rounded-2xl bg-[#182C43] text-[#F8F6F1] md:mx-10 lg:mx-auto lg:max-w-[1312px]">
          <div className="grid lg:grid-cols-[1.1fr_.9fr]">
            <div className="px-7 py-12 md:px-14 md:py-16 lg:px-20 lg:py-20">
              <p className="eyebrow !text-[#91B1DD]">Built around student life</p>
              <h2 className="mt-4 max-w-[650px] font-heading text-4xl font-bold leading-tight tracking-[-.04em] md:text-5xl">A clearer way to find your next room.</h2>
              <p className="mt-5 max-w-[560px] text-lg leading-relaxed text-[#C7D1DC]">No luxury promises or confusing fees. Just practical spaces, clear policies, and the information you need to make a confident choice.</p>
              <a href="/explore" onClick={startExplore} className="primary-button mt-8 inline-flex">Find your stay <Icon name="arrow" size={18} /></a>
            </div>
            <div className="relative hidden min-h-[420px] overflow-hidden lg:block">
              <div className="arch-grid" aria-hidden="true"><span /><span /><span /></div>
            </div>
          </div>
        </section>
      </main>

      <footer id="help" className="border-t border-[var(--color-border)]">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-12 md:grid-cols-[1.5fr_1fr_1fr] md:px-10 lg:px-16">
          <div>
            <a href="#" className="flex items-center gap-3"><span className="brand-mark" aria-hidden="true"><span /></span><span className="font-heading font-extrabold leading-tight">Student<br />Housing</span></a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--color-text-secondary)]">Affordable housing made easier to discover, understand, and request.</p>
          </div>
          <div><h3 className="mb-4 font-semibold">Explore</h3><div className="footer-links"><a href="#stays">Flex stays</a><a href="#stays">Residences</a><a href="#how-it-works">How it works</a></div></div>
          <div><h3 className="mb-4 font-semibold">Support</h3><div className="footer-links"><a href="#">Help center</a><a href="#">Housing guide</a><a href="#">Contact us</a></div></div>
        </div>
        <div className="border-t border-[var(--color-border)] px-5 py-5 text-center text-xs text-[var(--color-text-secondary)]">© 2025 Student Housing Platform · Academic project</div>
      </footer>
    </div>
  );
}

export default App;
