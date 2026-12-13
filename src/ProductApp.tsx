import { useEffect, useMemo, useRef, useState } from "react";
import { distanceKm, faculties, formatKm, getFaculty, type Faculty } from "./faculties";
import {
  calculateStay,
  formatEgp,
  getProperty,
  imgProps,
  properties,
  type Policy,
  type Property,
  type StayCategory,
} from "./housingData";

type Navigate = (path: string) => void;

export type ReservationDraft = {
  propertyId: string;
  start: string;
  end: string;
  months: number;
  guests: number;
};

export type RequestReceipt = ReservationDraft & {
  reference: string;
  total: number;
};

type ProductAppProps = {
  path: string;
  navigate: Navigate;
  dark: boolean;
  setDark: (value: boolean) => void;
  facultyId: string;
  setFacultyId: (id: string) => void;
};

type Filters = {
  category: StayCategory;
  policy: "" | Policy;
  capacity: number;
  budget: number;
  distance: number;
  amenity: string;
  sort: "distance" | "price";
};

const defaultFilters: Filters = {
  category: "Flex",
  policy: "",
  capacity: 1,
  budget: 500,
  distance: 10,
  amenity: "",
  sort: "distance",
};

function localDate(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function PIcon({
  name,
  size = 20,
}: {
  name: "arrow" | "back" | "calendar" | "check" | "compare" | "heart" | "map" | "menu" | "moon" | "people" | "search" | "sun" | "x";
  size?: number;
}) {
  const path = {
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    back: <><path d="M19 12H5" /><path d="m10 17-5-5 5-5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    compare: <><path d="M8 3 4 7l4 4M4 7h12M16 21l4-4-4-4M20 17H8" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    map: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />,
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2" /></>,
    x: <><path d="M6 6l12 12M18 6 6 18" /></>,
  }[name];
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>;
}

function Link({
  to,
  navigate,
  children,
  className = "",
}: {
  to: string;
  navigate: Navigate;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={to}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

function ProductHeader({
  navigate,
  dark,
  setDark,
}: Pick<ProductAppProps, "navigate" | "dark" | "setDark">) {
  const [open, setOpen] = useState(false);
  return (
    <header className="product-header">
      <div className="product-container flex h-[76px] items-center justify-between">
        <Link to="/" navigate={navigate} className="flex items-center gap-3" >
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span className="font-heading text-[16px] font-extrabold leading-[1.05]">Student<br />Housing</span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-semibold md:flex" aria-label="Student housing navigation">
          <Link to="/explore" navigate={navigate}>Explore housing</Link>
          <Link to="/compare" navigate={navigate}>Compare</Link>
          <Link to="/#how-it-works" navigate={navigate}>How it works</Link>
        </nav>
        <div className="flex gap-2">
          <button className="icon-button" onClick={() => setDark(!dark)} aria-label={`Switch to ${dark ? "light" : "dark"} mode`}><PIcon name={dark ? "sun" : "moon"} /></button>
          <button className="icon-button md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation"><PIcon name={open ? "x" : "menu"} /></button>
        </div>
      </div>
      {open && <nav className="mobile-menu md:hidden"><Link to="/explore" navigate={navigate}>Explore housing</Link><Link to="/compare" navigate={navigate}>Compare</Link><Link to="/" navigate={navigate}>Home</Link></nav>}
    </header>
  );
}

function ProductFooter({ navigate }: { navigate: Navigate }) {
  return (
    <footer className="mt-20 border-t border-[var(--color-border)]">
      <div className="product-container flex flex-col justify-between gap-5 py-8 text-sm text-[var(--color-text-secondary)] sm:flex-row">
        <p>Student Housing Platform · Illustrative academic prototype</p>
        <div className="flex gap-5"><Link to="/" navigate={navigate}>Home</Link><Link to="/explore" navigate={navigate}>Explore housing</Link></div>
      </div>
    </footer>
  );
}

function Status({ property }: { property: Property }) {
  return <span className={`status ${property.available ? "available" : "unavailable"}`}><span />{property.available ? "Available to request" : "Unavailable"}</span>;
}

function PropertyCard({
  property,
  faculty,
  navigate,
  selected,
  favorite,
  onCompare,
  onFavorite,
}: {
  property: Property;
  faculty: Faculty;
  navigate: Navigate;
  selected: boolean;
  favorite: boolean;
  onCompare: () => void;
  onFavorite: () => void;
}) {
  return (
    <article className="catalogue-card">
      <div className="relative">
        <img {...imgProps(property.images[0], "(min-width:1280px) 28vw, (min-width:768px) 40vw, 100vw")} alt={`Illustrative interior for ${property.name}`} />
        <span className="property-tag">{property.category} stay</span>
        <button className={`favorite ${favorite ? "saved" : ""}`} onClick={onFavorite} aria-pressed={favorite} aria-label={`${favorite ? "Remove" : "Save"} ${property.name}`}><PIcon name="heart" size={18} /></button>
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-start justify-between gap-3"><Status property={property} /><span className="text-xs text-[var(--color-text-secondary)]">≈ {formatKm(distanceKm(property, faculty))} to {faculty.short}</span></div>
        <h2 className="font-heading text-xl font-semibold">{property.name}</h2>
        <p className="mt-1 flex items-center gap-1 text-sm text-[var(--color-text-secondary)]"><PIcon name="map" size={15} />{property.area}, Alexandria</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="info-pill">{property.policy}</span>
          <span className="info-pill">Up to {property.capacity}</span>
          {property.amenities.slice(0, 2).map((item) => <span className="info-pill" key={item}>{item}</span>)}
        </div>
        <div className="mt-5 border-t border-[var(--color-border)] pt-4">
          <p className="font-heading text-2xl font-bold">{formatEgp(property.rate)} <span className="font-body text-sm font-normal text-[var(--color-text-secondary)]">/ {property.rateUnit} per {property.bookingUnit}</span></p>
          <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
            <Link to={`/property/${property.id}`} navigate={navigate} className="primary-button min-h-11 justify-center">View details</Link>
            <button className={`compare-button ${selected ? "selected" : ""}`} onClick={onCompare} aria-pressed={selected}><PIcon name={selected ? "check" : "compare"} size={17} />{selected ? "Selected" : "Compare"}</button>
          </div>
        </div>
      </div>
    </article>
  );
}

function FiltersPanel({
  filters,
  setFilters,
  reset,
  faculty,
  setFacultyId,
}: {
  filters: Filters;
  setFilters: (filters: Filters) => void;
  reset: () => void;
  faculty: Faculty;
  setFacultyId: (id: string) => void;
}) {
  const budgetMax = filters.category === "Flex" ? 500 : 5500;
  return (
    <div className="filter-panel">
      <div className="mb-5 flex items-center justify-between"><h2 className="font-heading text-xl font-bold">Filters</h2><button className="text-button" onClick={reset}>Reset all</button></div>
      <label className="field-label">University<select value="Alexandria University" disabled><option>Alexandria University</option></select></label>
      <label className="field-label">Faculty<select value={faculty.id} onChange={(event) => setFacultyId(event.target.value)}>{faculties.map((item) => <option key={item.id} value={item.id}>{item.name}{item.id === "fcds" ? " (FCDS)" : ""}</option>)}</select></label>
      <fieldset><legend className="field-title">Accommodation policy</legend><div className="choice-grid">
        {(["", "Male", "Female"] as const).map((value) => <button key={value || "Any"} className={filters.policy === value ? "selected" : ""} onClick={() => setFilters({ ...filters, policy: value })}>{value || "Any"}</button>)}
      </div></fieldset>
      <label className="field-label">Students<select value={filters.capacity} onChange={(event) => setFilters({ ...filters, capacity: Number(event.target.value) })}>{[1, 2, 3, 4].map((value) => <option key={value} value={value}>{value} student{value > 1 ? "s" : ""}</option>)}</select></label>
      <label className="field-label">Maximum budget <strong>{formatEgp(filters.budget)} / {filters.category === "Flex" ? "night" : "month"}</strong><input type="range" min={filters.category === "Flex" ? 100 : 1000} max={budgetMax} step={filters.category === "Flex" ? 10 : 100} value={filters.budget} onChange={(event) => setFilters({ ...filters, budget: Number(event.target.value) })} /></label>
      <label className="field-label">Maximum distance from {faculty.short} <strong>{filters.distance >= 10 ? "Any distance" : `${filters.distance} km`}</strong><input type="range" min="0.5" max="10" step="0.5" value={filters.distance} onChange={(event) => setFilters({ ...filters, distance: Number(event.target.value) })} /></label>
      <label className="field-label">Essential amenity<select value={filters.amenity} onChange={(event) => setFilters({ ...filters, amenity: event.target.value })}><option value="">Any amenity</option><option>Wi-Fi</option><option>Study desk</option><option>Shared kitchen</option></select></label>
    </div>
  );
}

function CompareTray({
  selected,
  remove,
  clear,
  navigate,
}: {
  selected: Property[];
  remove: (id: string) => void;
  clear: () => void;
  navigate: Navigate;
}) {
  if (!selected.length) return null;
  return (
    <aside className="compare-tray" aria-label="Selected properties for comparison">
      <div className="product-container flex flex-col gap-3 py-3 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto">
          {selected.map((property) => <div className="tray-item" key={property.id}><img {...imgProps(property.images[0], "48px")} alt="" /><span>{property.name}</span><button onClick={() => remove(property.id)} aria-label={`Remove ${property.name}`}><PIcon name="x" size={15} /></button></div>)}
        </div>
        <div className="flex items-center justify-between gap-3 lg:justify-end"><button className="text-button" onClick={clear}>Clear all</button><button className="primary-button min-h-11 justify-center disabled:opacity-50" disabled={selected.length < 2} onClick={() => navigate("/compare")}>Compare selected ({selected.length})</button></div>
      </div>
    </aside>
  );
}

function ExplorePage({
  navigate,
  faculty,
  setFacultyId,
  filters,
  setFilters,
  compareIds,
  toggleCompare,
  clearCompare,
  favoriteIds,
  toggleFavorite,
}: {
  navigate: Navigate;
  faculty: Faculty;
  setFacultyId: (id: string) => void;
  filters: Filters;
  setFilters: (filters: Filters) => void;
  compareIds: string[];
  toggleCompare: (property: Property) => void;
  clearCompare: () => void;
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;
}) {
  const [drawer, setDrawer] = useState(false);
  const reset = () => setFilters({ ...defaultFilters, category: filters.category, budget: filters.category === "Flex" ? 500 : 5500 });
  const results = useMemo(() => properties
    .map((property) => ({ property, km: distanceKm(property, faculty) }))
    .filter(({ property, km }) =>
      property.category === filters.category &&
      (!filters.policy || property.policy === filters.policy) &&
      property.capacity >= filters.capacity &&
      property.rate <= filters.budget &&
      km <= filters.distance &&
      (!filters.amenity || property.amenities.some((item) => item.toLowerCase().includes(filters.amenity.toLowerCase())))
    )
    .sort((a, b) => filters.sort === "price" ? a.property.rate - b.property.rate : a.km - b.km)
    .map(({ property }) => property), [filters, faculty]);
  const selected = compareIds.map((id) => getProperty(id)).filter(Boolean) as Property[];

  return (
    <>
      <main className="product-container pb-32 pt-10 md:pt-14">
        <div className="mb-3 text-sm text-[var(--color-text-secondary)]"><Link to="/" navigate={navigate}>Home</Link> / Explore housing</div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div><p className="eyebrow mb-3">Affordable stays around Alexandria University</p><h1 className="page-title">Find your space.</h1><p className="mt-3 max-w-2xl text-[var(--color-text-secondary)]">Compare practical accommodation using transparent prices, policies, and estimated straight-line distances to {faculty.name}. Distances use illustrative coordinates and are not verified navigation data.</p></div>
          <div className="segmented">
            {(["Flex", "Residence"] as const).map((category) => <button key={category} className={filters.category === category ? "active" : ""} onClick={() => setFilters({ ...defaultFilters, category, budget: category === "Flex" ? 500 : 5500 })}>{category === "Flex" ? "Flex stays" : "Residence"}</button>)}
          </div>
        </div>
        <div className="mt-8 flex items-center justify-between gap-3 border-y border-[var(--color-border)] py-4">
          <p className="text-sm"><strong>{results.length}</strong> matching {results.length === 1 ? "stay" : "stays"}</p>
          <div className="flex gap-2"><button className="outline-button md:hidden" onClick={() => setDrawer(true)}>Filters</button><label className="compact-select"><span>Sort by</span><select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value as Filters["sort"] })}><option value="distance">Nearest to faculty</option><option value="price">Lowest price</option></select></label></div>
        </div>
        <div className="mt-7 grid gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[270px_1fr]">
          <aside className="hidden md:block"><FiltersPanel filters={filters} setFilters={setFilters} reset={reset} faculty={faculty} setFacultyId={setFacultyId} /></aside>
          <section>
            {(filters.policy || filters.capacity > 1 || filters.amenity) && <div className="mb-5 flex flex-wrap gap-2">{filters.policy && <span className="filter-chip">{filters.policy} policy</span>}{filters.capacity > 1 && <span className="filter-chip">Capacity {filters.capacity}+</span>}{filters.amenity && <span className="filter-chip">{filters.amenity}</span>}</div>}
            {results.length ? <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">{results.map((property) => <PropertyCard key={property.id} property={property} faculty={faculty} navigate={navigate} selected={compareIds.includes(property.id)} favorite={favoriteIds.includes(property.id)} onCompare={() => toggleCompare(property)} onFavorite={() => toggleFavorite(property.id)} />)}</div> : <div className="empty-state"><div className="service-icon mx-auto mb-5"><PIcon name="search" /></div><h2>Let's find another way.</h2><p>No stays match all your preferences. Try a wider distance or a different budget.</p><button className="primary-button mx-auto mt-6 min-h-12" onClick={reset}>Reset filters</button></div>}
          </section>
        </div>
      </main>
      {drawer && <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Housing filters"><div className="filter-drawer"><button className="drawer-close" onClick={() => setDrawer(false)} aria-label="Close filters"><PIcon name="x" /></button><FiltersPanel filters={filters} setFilters={setFilters} reset={reset} faculty={faculty} setFacultyId={setFacultyId} /><button className="primary-button mt-5 min-h-12 w-full justify-center" onClick={() => setDrawer(false)}>Show {results.length} stays</button></div></div>}
      <CompareTray selected={selected} remove={(id) => toggleCompare(getProperty(id)!)} clear={clearCompare} navigate={navigate} />
    </>
  );
}

function ComparePage({
  navigate,
  faculty,
  compareIds,
  remove,
  clear,
}: {
  navigate: Navigate;
  faculty: Faculty;
  compareIds: string[];
  remove: (id: string) => void;
  clear: () => void;
}) {
  const [differences, setDifferences] = useState(true);
  const [priority, setPriority] = useState("price");
  const selected = compareIds.map((id) => getProperty(id)).filter(Boolean) as Property[];
  const minRate = Math.min(...selected.map((item) => item.rate));
  const minDistance = Math.min(...selected.map((item) => distanceKm(item, faculty)));
  const rows: { label: string; render: (property: Property) => React.ReactNode; diff?: boolean }[] = [
    { label: "Price per booking unit", render: (property) => <span className={property.rate === minRate ? "comparison-best" : ""}>{formatEgp(property.rate)} / {property.rateUnit} per {property.bookingUnit}{property.rate === minRate && <small>Lower comparable price</small>}</span>, diff: true },
    { label: `Est. distance to ${faculty.short}`, render: (property) => <span className={distanceKm(property, faculty) === minDistance ? "comparison-best" : ""}>≈ {formatKm(distanceKm(property, faculty))}{distanceKm(property, faculty) === minDistance && <small>Nearest</small>}</span>, diff: true },
    { label: "Capacity", render: (property) => `${property.capacity} student${property.capacity > 1 ? "s" : ""}`, diff: true },
    { label: "Accommodation type", render: (property) => property.bookingUnit, diff: true },
    { label: "Policy", render: (property) => `${property.policy} students`, diff: true },
    { label: "Wi-Fi", render: (property) => property.amenities.includes("Wi-Fi") ? "Included" : "Not listed" },
    { label: "Study setup", render: (property) => property.amenities.filter((item) => item.toLowerCase().includes("desk") || item.toLowerCase().includes("table")).join(", ") || "Not listed", diff: true },
    { label: "Kitchen", render: (property) => property.kitchen },
    { label: "Bathroom", render: (property) => property.bathroom },
    { label: "Privacy", render: (property) => property.privacy },
    { label: "Additional fees", render: (property) => property.fee ? `${formatEgp(property.fee)} · ${property.feeLabel}` : "None", diff: true },
    { label: "Indicative availability", render: (property) => property.available ? "Available to request" : "Unavailable", diff: true },
    { label: "House rules", render: (property) => property.rules.join(" · ") },
  ];
  if (selected.length < 2) return <main className="product-container py-20"><div className="empty-state"><h1>Select at least two stays</h1><p>Choose comparable properties from Explore Housing to use the decision table.</p><Link to="/explore" navigate={navigate} className="primary-button mx-auto mt-6 min-h-12">Explore housing</Link></div></main>;
  return (
    <main className="product-container py-10 md:py-14">
      <button className="back-link" onClick={() => navigate("/explore")}><PIcon name="back" size={18} />Back to results</button>
      <div className="mt-5 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><p className="eyebrow mb-3">Decision support</p><h1 className="page-title">Compare your options.</h1><p className="mt-3 text-[var(--color-text-secondary)]">All selected stays use the same {selected[0].rateUnit}ly category. Lower price and nearest distance to {faculty.name} (straight-line estimate) are highlighted separately.</p></div><button className="text-button self-start" onClick={clear}>Clear comparison</button></div>
      <div className="compare-controls"><label><input type="checkbox" checked={differences} onChange={(event) => setDifferences(event.target.checked)} /> Highlight differences</label><label>Priority <select value={priority} onChange={(event) => setPriority(event.target.value)}><option value="price">Price</option><option value="distance">Distance</option><option value="study">Study suitability</option></select></label><p>Priority changes emphasis only; it does not create a hidden score.</p></div>
      <div className="comparison-scroll">
        <table className={`comparison-table priority-${priority}`}>
          <thead><tr><th>Compare</th>{selected.map((property) => <th key={property.id}><img {...imgProps(property.images[0], "260px")} alt="" /><button className="remove-compare" onClick={() => remove(property.id)}><PIcon name="x" size={15} />Remove</button><h2>{property.name}</h2><p>{property.area} · {property.category}</p></th>)}</tr></thead>
          <tbody>{rows.map((row) => <tr className={differences && row.diff ? "different" : ""} key={row.label}><th>{row.label}</th>{selected.map((property) => <td key={property.id}>{row.render(property)}</td>)}</tr>)}</tbody>
          <tfoot><tr><th>Next step</th>{selected.map((property) => <td key={property.id}><Link to={`/property/${property.id}`} navigate={navigate} className="primary-button min-h-11 justify-center">Choose this stay</Link></td>)}</tr></tfoot>
        </table>
      </div>
    </main>
  );
}

function BookingPanel({
  property,
  draft,
  setDraft,
  navigate,
  compact = false,
}: {
  property: Property;
  draft: ReservationDraft;
  setDraft: (draft: ReservationDraft) => void;
  navigate: Navigate;
  compact?: boolean;
}) {
  const pricing = calculateStay(property, draft.start, draft.end, draft.months, draft.guests);
  const dateInvalid = property.category === "Flex" && pricing.duration < 1;
  const capacityInvalid = draft.guests < 1 || draft.guests > property.capacity;
  return (
    <div className={`booking-panel ${compact ? "compact" : ""}`}>
      <div className="flex items-end justify-between"><p className="font-heading text-2xl font-bold">{formatEgp(property.rate)} <span className="font-body text-sm font-normal text-[var(--color-text-secondary)]">/ {property.rateUnit}</span></p><span className="text-xs text-[var(--color-text-secondary)]">per {property.bookingUnit}</span></div>
      <p className="mt-2 text-xs text-[var(--color-text-secondary)]">{property.category} listing · fixed category</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="field-label">{property.category === "Flex" ? "Check in" : "Move in"}<input type="date" value={draft.start} min={localDate(0)} onChange={(event) => setDraft({ ...draft, start: event.target.value })} /></label>
        {property.category === "Flex" ? <label className="field-label">Check out<input type="date" value={draft.end} min={draft.start} onChange={(event) => setDraft({ ...draft, end: event.target.value })} /></label> : <label className="field-label">Months<select value={draft.months} onChange={(event) => setDraft({ ...draft, months: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6, 9, 12].map((month) => <option key={month} value={month}>{month} month{month > 1 ? "s" : ""}</option>)}</select></label>}
      </div>
      <label className="field-label mt-3">Students<select value={draft.guests} onChange={(event) => setDraft({ ...draft, guests: Number(event.target.value) })}>{Array.from({ length: property.capacity + 1 }, (_, index) => index + 1).map((guest) => <option key={guest} value={guest}>{guest} student{guest > 1 ? "s" : ""}</option>)}</select></label>
      {(dateInvalid || capacityInvalid) && <p className="form-error">{dateInvalid ? "Check-out must be after check-in." : `This unit supports up to ${property.capacity} students.`}</p>}
      <div className="price-lines"><p><span>{formatEgp(property.rate)} × {pricing.duration} {property.rateUnit}{pricing.duration !== 1 ? "s" : ""}</span><strong>{formatEgp(pricing.subtotal)}</strong></p><p><span>{property.feeLabel}</span><strong>{formatEgp(pricing.fee)}</strong></p><p className="total"><span>Estimated total</span><strong>{formatEgp(pricing.total)}</strong></p>{draft.guests > 1 && <p><span>Estimated per student</span><strong>{formatEgp(pricing.perStudent)}</strong></p>}</div>
      <p className="mt-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">One {property.bookingUnit} accommodates all selected students. The room rate is not multiplied by guest count.</p>
      <button className="primary-button mt-5 min-h-12 w-full justify-center disabled:opacity-50" disabled={!property.available || dateInvalid || capacityInvalid} onClick={() => navigate(`/reservation/${property.id}`)}>{property.available ? "Request reservation" : "Currently unavailable"}</button>
      <p className="mt-3 text-center text-xs text-[var(--color-text-secondary)]">Request only · No payment now</p>
    </div>
  );
}

function PropertyPage({
  id,
  faculty,
  navigate,
  draft,
  setDraft,
  selected,
  toggleCompare,
}: {
  id: string;
  faculty: Faculty;
  navigate: Navigate;
  draft: ReservationDraft;
  setDraft: (draft: ReservationDraft) => void;
  selected: boolean;
  toggleCompare: (property: Property) => void;
}) {
  const property = getProperty(id);
  const [image, setImage] = useState<number | null>(null);
  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setImage(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  if (!property) return <NotFound navigate={navigate} />;
  return (
    <main className="product-container py-8 md:py-12">
      <button className="back-link" onClick={() => navigate("/explore")}><PIcon name="back" size={18} />Back to results</button>
      <div className="mt-6 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><div className="mb-3 flex flex-wrap gap-2"><span className="property-tag static">{property.category} stay</span><Status property={property} /></div><h1 className="page-title !text-[34px] md:!text-[44px]">{property.name}</h1><p className="mt-2 flex items-center gap-2 text-[var(--color-text-secondary)]"><PIcon name="map" size={18} />{property.area}, Alexandria · ≈ {formatKm(distanceKm(property, faculty))} straight-line estimate to {faculty.short}</p></div><button className={`compare-button self-start ${selected ? "selected" : ""}`} onClick={() => toggleCompare(property)}><PIcon name={selected ? "check" : "compare"} size={18} />{selected ? "Added to compare" : "Add to compare"}</button></div>
      <div className="gallery-grid mt-8">{property.images.map((photo, index) => <button key={photo.src} onClick={() => setImage(index)} aria-label={`Open property photo ${index + 1}`}><img {...imgProps(photo, index === 0 ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 30vw, 50vw", index === 0)} alt={`Illustrative view ${index + 1} of ${property.name}`} /></button>)}</div>
      <p className="mt-3 text-xs text-[var(--color-text-secondary)]">Illustrative photography for this fictional academic dataset. Images do not represent a verified address.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <section className="detail-section"><p className="eyebrow">At a glance</p><div className="detail-facts"><div><PIcon name="people" /><span><strong>Up to {property.capacity}</strong>{property.policy} students</span></div><div><PIcon name="calendar" /><span><strong>{property.category} stay</strong>Per {property.rateUnit}</span></div><div><PIcon name="check" /><span><strong>{property.beds}</strong>{property.privacy}</span></div></div></section>
          <section className="detail-section"><h2>About this space</h2><p>{property.description}</p></section>
          <section className="detail-section"><h2>What this place offers</h2><div className="amenity-grid">{property.amenities.map((item) => <span key={item}><PIcon name="check" size={18} />{item}</span>)}<span><PIcon name="check" size={18} />{property.kitchen}</span><span><PIcon name="check" size={18} />{property.bathroom}</span></div></section>
          <section className="detail-section"><h2>Policy, privacy, and rules</h2><p>This unit is for {property.policy.toLowerCase()} students and must not be shared across incompatible accommodation policies.</p><ul>{property.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul></section>
          <section className="notice"><strong>Availability is indicative</strong><p>This academic prototype does not check live inventory. A reservation remains pending until an administrator approves it.</p></section>
        </div>
        <aside className="hidden lg:block"><BookingPanel property={property} draft={draft} setDraft={setDraft} navigate={navigate} /></aside>
      </div>
      <div className="mobile-booking lg:hidden"><BookingPanel property={property} draft={draft} setDraft={setDraft} navigate={navigate} compact /></div>
      {image !== null && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Property photo gallery"><button className="lightbox-close" onClick={() => setImage(null)} aria-label="Close gallery"><PIcon name="x" /></button><button className="lightbox-nav prev" onClick={() => setImage((image - 1 + property.images.length) % property.images.length)} aria-label="Previous photo">‹</button><img {...imgProps(property.images[image], "86vw", true)} alt={`Large view ${image + 1} of ${property.name}`} /><button className="lightbox-nav next" onClick={() => setImage((image + 1) % property.images.length)} aria-label="Next photo">›</button><p>{image + 1} / {property.images.length}</p></div>}
    </main>
  );
}

type Details = {
  name: string;
  email: string;
  phone: string;
  university: string;
  faculty: string;
  eligibility: "" | Policy;
  notes: string;
  acknowledge: boolean;
};

function ReservationPage({
  id,
  faculty,
  navigate,
  draft,
  setDraft,
  onSubmit,
}: {
  id: string;
  faculty: Faculty;
  navigate: Navigate;
  draft: ReservationDraft;
  setDraft: (draft: ReservationDraft) => void;
  onSubmit: (receipt: RequestReceipt) => void;
}) {
  const property = getProperty(id);
  const [details, setDetails] = useState<Details>({ name: "", email: "", phone: "", university: "Alexandria University", faculty: faculty.short, eligibility: "", notes: "", acknowledge: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  if (!property) return <NotFound navigate={navigate} />;
  const pricing = calculateStay(property, draft.start, draft.end, draft.months, draft.guests);
  const fillDemo = () => setDetails({ name: "Demo Student", email: "student@example.com", phone: "01000000000", university: "Alexandria University", faculty: faculty.short, eligibility: property.policy, notes: "Fictional demonstration request.", acknowledge: false });
  const submit = () => {
    const next: Record<string, string> = {};
    if (!details.name.trim()) next.name = "Enter a name for this demonstration.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) next.email = "Enter a valid email address.";
    if (!/^01\d{9}$/.test(details.phone)) next.phone = "Enter an 11-digit Egyptian mobile number.";
    if (!details.eligibility) next.eligibility = "Select the accommodation eligibility.";
    else if (details.eligibility !== property.policy) next.eligibility = `This listing is for ${property.policy.toLowerCase()} students.`;
    if (pricing.duration < 1) next.end = "Select a valid stay duration.";
    if (draft.guests > property.capacity) next.guests = `Maximum capacity is ${property.capacity}.`;
    if (!details.acknowledge) next.acknowledge = "Acknowledge the request and accommodation policy.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      requestAnimationFrame(() => (document.querySelector(`[name="${first}"]`) as HTMLElement | null)?.focus());
      return;
    }
    setSubmitting(true);
    const reference = `SHP-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    window.setTimeout(() => onSubmit({ ...draft, reference, total: pricing.total }), 500);
  };
  return (
    <main className="product-container py-10 md:py-14">
      <button className="back-link" onClick={() => navigate(`/property/${property.id}`)}><PIcon name="back" size={18} />Back to property</button>
      <div className="mt-5"><p className="eyebrow mb-3">Reservation request</p><h1 className="page-title">Make it your stay.</h1><p className="mt-3 text-[var(--color-text-secondary)]">Review your stay and use fictional details for this academic demonstration. No payment is collected.</p></div>
      <div className="mt-9 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="form-section"><span className="section-number">01</span><div><h2>Your stay</h2><p>{property.name} · {property.category} · {property.policy} students</p></div><div className="form-grid mt-6"><label className="field-label">{property.category === "Flex" ? "Check in" : "Move in"}<input name="start" type="date" min={localDate(0)} value={draft.start} onChange={(event) => setDraft({ ...draft, start: event.target.value })} /></label>{property.category === "Flex" ? <label className="field-label">Check out<input name="end" type="date" min={draft.start} value={draft.end} onChange={(event) => setDraft({ ...draft, end: event.target.value })} />{errors.end && <span className="form-error">{errors.end}</span>}</label> : <label className="field-label">Duration<select name="months" value={draft.months} onChange={(event) => setDraft({ ...draft, months: Number(event.target.value) })}>{[1, 2, 3, 4, 5, 6, 9, 12].map((month) => <option key={month} value={month}>{month} month{month > 1 ? "s" : ""}</option>)}</select></label>}<label className="field-label">Students<select name="guests" value={draft.guests} onChange={(event) => setDraft({ ...draft, guests: Number(event.target.value) })}>{Array.from({ length: property.capacity }, (_, index) => index + 1).map((guest) => <option key={guest}>{guest}</option>)}</select>{errors.guests && <span className="form-error">{errors.guests}</span>}</label></div></section>
          <section className="form-section"><div className="flex items-start justify-between gap-4"><div className="flex gap-4"><span className="section-number">02</span><div><h2>Your details</h2><p>Use fictional information only.</p></div></div><button className="text-button" onClick={fillDemo}>Fill demo details</button></div><div className="form-grid mt-6">
            <label className="field-label">Full name<input name="name" value={details.name} onChange={(event) => setDetails({ ...details, name: event.target.value })} />{errors.name && <span className="form-error">{errors.name}</span>}</label>
            <label className="field-label">Email<input name="email" type="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} />{errors.email && <span className="form-error">{errors.email}</span>}</label>
            <label className="field-label">Phone<input name="phone" inputMode="tel" value={details.phone} onChange={(event) => setDetails({ ...details, phone: event.target.value })} />{errors.phone && <span className="form-error">{errors.phone}</span>}</label>
            <label className="field-label">University<select value={details.university} onChange={(event) => setDetails({ ...details, university: event.target.value })}><option>Alexandria University</option></select></label>
            <label className="field-label">Faculty<select value={details.faculty} onChange={(event) => setDetails({ ...details, faculty: event.target.value })}>{faculties.map((item) => <option key={item.id} value={item.short}>{item.name}</option>)}</select></label>
            <label className="field-label">Accommodation eligibility<select name="eligibility" value={details.eligibility} onChange={(event) => setDetails({ ...details, eligibility: event.target.value as Details["eligibility"] })}><option value="">Select policy</option><option value="Male">Male student</option><option value="Female">Female student</option></select>{errors.eligibility && <span className="form-error">{errors.eligibility}</span>}</label>
            <label className="field-label md:col-span-2">Notes (optional)<textarea rows={4} value={details.notes} onChange={(event) => setDetails({ ...details, notes: event.target.value })} /></label>
          </div></section>
          <section className="form-section"><span className="section-number">03</span><div><h2>Review your stay</h2><p>Your request will be sent for approval. It is not a confirmed booking.</p></div><label className="acknowledgment mt-6"><input name="acknowledge" type="checkbox" checked={details.acknowledge} onChange={(event) => setDetails({ ...details, acknowledge: event.target.checked })} /><span>I understand this is a fictional request pending approval, and all guests must meet the {property.policy.toLowerCase()} accommodation policy.</span></label>{errors.acknowledge && <p className="form-error">{errors.acknowledge}</p>}<button className="primary-button mt-6 min-h-12 w-full justify-center disabled:opacity-60" disabled={submitting} onClick={submit}>{submitting ? "Submitting request…" : "Request reservation"}</button></section>
        </div>
        <aside><div className="reservation-summary"><img {...imgProps(property.images[0], "380px", true)} alt="" /><div className="p-5"><p className="eyebrow">{property.category} stay</p><h2 className="mt-2 font-heading text-xl font-bold">{property.name}</h2><p className="mt-1 text-sm text-[var(--color-text-secondary)]">{property.area} · ≈ {formatKm(distanceKm(property, faculty))} to {faculty.short}</p><div className="price-lines mt-5"><p><span>{property.category === "Flex" ? `${formatDate(draft.start)} – ${formatDate(draft.end)}` : `${formatDate(draft.start)} · ${draft.months} month${draft.months > 1 ? "s" : ""}`}</span></p><p><span>{draft.guests} student{draft.guests > 1 ? "s" : ""}</span></p><p><span>{formatEgp(property.rate)} × {pricing.duration} {property.rateUnit}{pricing.duration !== 1 ? "s" : ""}</span><strong>{formatEgp(pricing.subtotal)}</strong></p><p><span>{property.feeLabel}</span><strong>{formatEgp(pricing.fee)}</strong></p><p className="total"><span>Estimated total</span><strong>{formatEgp(pricing.total)}</strong></p>{draft.guests > 1 && <p><span>Per student</span><strong>{formatEgp(pricing.perStudent)}</strong></p>}</div><p className="summary-note">No payment required at this stage.</p></div></div></aside>
      </div>
    </main>
  );
}

function SuccessPage({ navigate, receipt, reset }: { navigate: Navigate; receipt: RequestReceipt | null; reset: () => void }) {
  if (!receipt) return <main className="product-container py-20"><div className="empty-state"><h1>No request to show yet.</h1><p>Choose a property and complete the reservation form to create a demo request.</p><Link to="/explore" navigate={navigate} className="primary-button mx-auto mt-6 min-h-12">Explore housing</Link></div></main>;
  const property = getProperty(receipt.propertyId)!;
  return (
    <main className="product-container py-14 md:py-20">
      <section className="success-card"><div className="success-mark"><PIcon name="check" size={34} /></div><p className="eyebrow mt-7">Request submitted</p><h1>You're one step closer.</h1><p className="lead">Your reservation request has been submitted successfully.</p><span className="pending-status">Pending approval</span><div className="receipt"><div><span>Demo request reference</span><strong>{receipt.reference}</strong></div><div><span>Selected property</span><strong>{property.name}</strong></div><div><span>{property.category === "Flex" ? "Stay dates" : "Move-in and duration"}</span><strong>{property.category === "Flex" ? `${formatDate(receipt.start)} – ${formatDate(receipt.end)}` : `${formatDate(receipt.start)} · ${receipt.months} month${receipt.months > 1 ? "s" : ""}`}</strong></div><div><span>Students</span><strong>{receipt.guests}</strong></div><div><span>Estimated total</span><strong>{formatEgp(receipt.total)}</strong></div></div><div className="no-payment"><PIcon name="check" /><span><strong>No payment required at this stage.</strong> This prototype did not create a real reservation.</span></div><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Link to="/explore" navigate={navigate} className="primary-button min-h-12 justify-center">Back to housing</Link><Link to="/" navigate={navigate} className="outline-button justify-center">Return home</Link></div><button className="text-button mt-7" onClick={reset}>Reset demo</button></section>
    </main>
  );
}

function NotFound({ navigate }: { navigate: Navigate }) {
  return <main className="product-container py-20"><div className="empty-state"><h1>We couldn't find that page.</h1><p>Return to housing and choose one of the available demonstration listings.</p><Link to="/explore" navigate={navigate} className="primary-button mx-auto mt-6 min-h-12">Explore housing</Link></div></main>;
}

export default function ProductApp({ path, navigate, dark, setDark, facultyId, setFacultyId }: ProductAppProps) {
  const faculty = getFaculty(facultyId);
  const [filters, setFiltersState] = useState<Filters>(() => {
    try { return { ...defaultFilters, ...JSON.parse(localStorage.getItem("shp-filters-v2") || "{}") }; } catch { return defaultFilters; }
  });
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem("shp-compare") || "[]"); } catch { return []; }
  });
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [draft, setDraft] = useState<ReservationDraft>({ propertyId: "flex-01", start: localDate(1), end: localDate(3), months: 1, guests: 2 });
  const [receipt, setReceipt] = useState<RequestReceipt | null>(null);
  const previousPath = useRef(path);

  const setFilters = (next: Filters) => {
    if (next.category !== filters.category && compareIds.length) {
      const selectedCategory = getProperty(compareIds[0])?.category;
      if (selectedCategory && selectedCategory !== next.category && !window.confirm("Switching stay type will clear your current comparison. Continue?")) return;
      if (selectedCategory !== next.category) setCompareIds([]);
    }
    setFiltersState(next);
  };

  useEffect(() => { localStorage.setItem("shp-filters-v2", JSON.stringify(filters)); }, [filters]);
  useEffect(() => { localStorage.setItem("shp-compare", JSON.stringify(compareIds)); }, [compareIds]);
  useEffect(() => {
    if (path !== previousPath.current) window.scrollTo(0, 0);
    previousPath.current = path;
    const match = path.match(/^\/property\/([^/]+)$|^\/reservation\/([^/]+)$/);
    const property = getProperty(match?.[1] || match?.[2] || "");
    if (property && draft.propertyId !== property.id) setDraft({ propertyId: property.id, start: localDate(1), end: localDate(3), months: 1, guests: Math.min(2, property.capacity) });
  }, [path, draft.propertyId]);

  const toggleCompare = (property: Property) => {
    setCompareIds((current) => {
      if (current.includes(property.id)) return current.filter((id) => id !== property.id);
      const first = getProperty(current[0]);
      if (first && first.category !== property.category) {
        window.alert("Compare properties within the same stay category.");
        return current;
      }
      if (current.length >= 3) {
        window.alert("You can compare up to three properties.");
        return current;
      }
      return [...current, property.id];
    });
  };
  const toggleFavorite = (id: string) => setFavoriteIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const submitRequest = (nextReceipt: RequestReceipt) => { setReceipt(nextReceipt); navigate("/reservation/success"); };
  const reset = () => { setReceipt(null); setCompareIds([]); setFiltersState(defaultFilters); setDraft({ propertyId: "flex-01", start: localDate(1), end: localDate(3), months: 1, guests: 2 }); navigate("/explore"); };

  let page: React.ReactNode;
  if (path === "/explore") page = <ExplorePage navigate={navigate} faculty={faculty} setFacultyId={setFacultyId} filters={filters} setFilters={setFilters} compareIds={compareIds} toggleCompare={toggleCompare} clearCompare={() => setCompareIds([])} favoriteIds={favoriteIds} toggleFavorite={toggleFavorite} />;
  else if (path === "/compare") page = <ComparePage navigate={navigate} faculty={faculty} compareIds={compareIds} remove={(id) => setCompareIds((current) => current.filter((item) => item !== id))} clear={() => setCompareIds([])} />;
  else if (path === "/reservation/success") page = <SuccessPage navigate={navigate} receipt={receipt} reset={reset} />;
  else if (path.startsWith("/property/")) page = <PropertyPage id={path.split("/")[2]} faculty={faculty} navigate={navigate} draft={draft} setDraft={setDraft} selected={compareIds.includes(path.split("/")[2])} toggleCompare={toggleCompare} />;
  else if (path.startsWith("/reservation/")) page = <ReservationPage id={path.split("/")[2]} faculty={faculty} navigate={navigate} draft={draft} setDraft={setDraft} onSubmit={submitRequest} />;
  else page = <NotFound navigate={navigate} />;

  return <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-text)]"><ProductHeader navigate={navigate} dark={dark} setDark={setDark} />{page}<ProductFooter navigate={navigate} /></div>;
}
