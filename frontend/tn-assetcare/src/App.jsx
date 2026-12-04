import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  MapPin, Camera, AlertTriangle, CheckCircle2, Clock, Shield, Users, BarChart3,
  Search, Settings, LogOut, Sun, Moon, Building2, Zap, Droplets, TrafficCone,
  Bus, School, TreePine, Landmark, ScanFace, KeyRound, ChevronRight, ChevronDown,
  Plus, X, Upload, FileText, Bell, Menu, ArrowRight, TrendingUp, Globe2,
  Trash2, Filter, Star, Quote, Layers, Radio, Loader2, Fingerprint, LayoutDashboard
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line
} from "recharts";

/* ============================================================
   DESIGN TOKENS
   Ink Maroon #7A1F2E · Temple Gold #C99A3D · Deep Teal #145C4B
   Cream #F6F1E7 · Ink #1B1815
   Display: "Fraunces" | Body: "Inter" | Utility/mono: "JetBrains Mono"
============================================================ */
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,500&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');`;

const palette = {
  maroon: "#7A1F2E",
  maroonDeep: "#5A1521",
  gold: "#C99A3D",
  goldLight: "#E4C77A",
  teal: "#145C4B",
  tealLight: "#1E8066",
  cream: "#F6F1E7",
  creamDeep: "#EDE4D0",
  ink: "#1B1815",
  inkSoft: "#2B2622",
};

/* ============================================================
   MOCK DATA
============================================================ */
const DISTRICTS = [
  { name: "Chennai", x: 82, y: 62 }, { name: "Coimbatore", x: 24, y: 58 },
  { name: "Madurai", x: 46, y: 78 }, { name: "Salem", x: 40, y: 42 },
  { name: "Tiruchirappalli", x: 52, y: 60 }, { name: "Tirunelveli", x: 42, y: 94 },
  { name: "Vellore", x: 60, y: 28 }, { name: "Erode", x: 32, y: 46 },
  { name: "Thanjavur", x: 62, y: 68 }, { name: "Kanyakumari", x: 34, y: 100 },
];

const DEPARTMENTS = [
  { name: "PWD (Roads & Buildings)", icon: TrafficCone, color: palette.maroon },
  { name: "Electricity Board", icon: Zap, color: palette.gold },
  { name: "Water Supply (TWAD)", icon: Droplets, color: palette.teal },
  { name: "Transport Corporation", icon: Bus, color: palette.maroon },
  { name: "School Education", icon: School, color: palette.teal },
  { name: "Health & Hospitals", icon: Shield, color: palette.gold },
  { name: "Parks & Environment", icon: TreePine, color: palette.teal },
  { name: "Municipal Administration", icon: Landmark, color: palette.maroon },
];

const CATEGORIES = ["Roads", "Bridges", "Govt. Schools", "Govt. Hospitals", "Govt. Offices",
  "Bus Stops", "Govt. Buses", "Street Lights", "Electric Poles", "Water Pipelines",
  "Drainage", "Parks", "Public Toilets", "Lakes", "Dams", "Public Buildings",
  "Railway Crossings", "Traffic Signals"];

const SEVERITIES = ["Low", "Medium", "High", "Critical"];
const SEVERITY_COLOR = { Low: "#3F7D5B", Medium: palette.gold, High: "#C9622F", Critical: palette.maroon };

const WORKFLOW_STAGES = ["Reported", "VAO Review", "Panchayat", "Municipality", "District Officer",
  "Collector", "Department", "MLA Review", "Completed", "Final Verification", "Resolved"];

const ROLES = [
  { id: "citizen", name: "Citizen", level: "Public", desc: "Report issues in your area" },
  { id: "volunteer", name: "Government Volunteer", level: "Public", desc: "Field verification support" },
  { id: "vao", name: "Village Administrative Officer", level: "Local", desc: "First-level report review" },
  { id: "panchayat", name: "Panchayat President", level: "Local", desc: "Village-level authority" },
  { id: "municipal", name: "Municipality Officer", level: "Local", desc: "Urban civic body" },
  { id: "corporation", name: "Corporation Officer", level: "Local", desc: "City corporation body" },
  { id: "roadinsp", name: "Road Inspector", level: "Dept.", desc: "Roads & bridges" },
  { id: "pwd", name: "PWD Engineer", level: "Dept.", desc: "Public works execution" },
  { id: "transport", name: "Transport Department", level: "Dept.", desc: "Buses & bus stops" },
  { id: "eb", name: "Electricity Board", level: "Dept.", desc: "Power infrastructure" },
  { id: "water", name: "Water Supply Dept.", level: "Dept.", desc: "Pipelines & drainage" },
  { id: "district", name: "District Officer", level: "District", desc: "District-level oversight" },
  { id: "collector", name: "Collector", level: "District", desc: "District administrative head" },
  { id: "mla", name: "MLA", level: "State", desc: "Constituency oversight" },
  { id: "stateadmin", name: "State Admin", level: "State", desc: "State-wide monitoring" },
  { id: "superadmin", name: "Super Admin", level: "State", desc: "Full system control" },
];

function seedReports() {
  const titles = [
    "Large pothole near bus terminus", "Cracked school compound wall", "Streetlight not working for 2 weeks",
    "Overflowing drainage near market", "Broken hand pump at village well", "Damaged bridge railing",
    "Fallen electric pole after storm", "Garbage accumulation at lake bund", "Traffic signal malfunction",
    "Public toilet block non-functional", "Water pipeline leak flooding road", "Bus stop shelter collapsed",
    "Railway crossing gate stuck", "Hospital roof leaking during rain", "Park playground equipment broken",
    "Illegal debris dumping in drain", "Dam gate rusted and jammed", "Office building ceiling collapse risk",
    "Speed breaker eroded, accident risk", "Deep crack across highway lane",
  ];
  return titles.map((title, i) => {
    const district = DISTRICTS[i % DISTRICTS.length];
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    const severity = SEVERITIES[(i * 3) % SEVERITIES.length];
    const stageIdx = (i * 2) % WORKFLOW_STAGES.length;
    const status = stageIdx >= 10 ? "Resolved" : stageIdx >= 8 ? "Completed" : stageIdx >= 4 ? "In Progress" : "Reported";
    return {
      id: `TN/${district.name.slice(0, 3).toUpperCase()}/${dept.name.slice(0, 2).toUpperCase()}/2026/${String(1000 + i)}`,
      title, district: district.name, department: dept.name, category: CATEGORIES[i % CATEGORIES.length],
      severity, status, stageIdx, reporter: i % 3 === 0 ? "Citizen" : "Volunteer",
      date: `2026-0${(i % 6) + 1}-${String((i * 3) % 28 + 1).padStart(2, "0")}`,
      x: district.x + (((i * 13) % 10) - 5), y: district.y + (((i * 7) % 10) - 5),
    };
  });
}

/* ============================================================
   PRIMITIVES
============================================================ */
const Seal = ({ size = 56, ring = palette.gold, dark }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <circle cx="50" cy="50" r="47" stroke={ring} strokeWidth="1.5" opacity="0.6" />
    <circle cx="50" cy="50" r="39" stroke={ring} strokeWidth="1" opacity="0.4" />
    {Array.from({ length: 24 }).map((_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r1 = 39, r2 = 44;
      return (
        <line key={i} x1={50 + r1 * Math.cos(a)} y1={50 + r1 * Math.sin(a)}
          x2={50 + r2 * Math.cos(a)} y2={50 + r2 * Math.sin(a)} stroke={ring} strokeWidth="1" opacity="0.5" />
      );
    })}
    <circle cx="50" cy="50" r="28" fill={dark ? palette.ink : palette.maroon} />
    <path d="M50 32 L58 46 L50 40 L42 46 Z" fill={ring} />
    <path d="M50 68 L42 54 L50 60 L58 54 Z" fill={ring} />
    <circle cx="50" cy="50" r="7" fill={ring} />
  </svg>
);

const Badge = ({ children, tone = "gold" }) => {
  const tones = {
    gold: { bg: "rgba(201,154,61,0.14)", fg: palette.gold, bd: "rgba(201,154,61,0.4)" },
    teal: { bg: "rgba(20,92,75,0.12)", fg: palette.teal, bd: "rgba(20,92,75,0.35)" },
    maroon: { bg: "rgba(122,31,46,0.1)", fg: palette.maroon, bd: "rgba(122,31,46,0.3)" },
  };
  const t = tones[tone];
  return (
    <span style={{ background: t.bg, color: t.fg, border: `1px solid ${t.bd}` }}
      className="px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase">
      {children}
    </span>
  );
};

const StatusPill = ({ status }) => {
  const map = {
    Reported: { bg: "#EEF1F4", fg: "#475569" }, "In Progress": { bg: "#FDF2E3", fg: "#B4700B" },
    Completed: { bg: "#E6F3EE", fg: palette.teal }, Resolved: { bg: "#E6F3EE", fg: palette.teal },
    Rejected: { bg: "#FBE9E9", fg: palette.maroon },
  };
  const s = map[status] || map.Reported;
  return <span style={{ background: s.bg, color: s.fg }} className="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide">{status}</span>;
};

const SeverityDot = ({ severity }) => (
  <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: SEVERITY_COLOR[severity] }}>
    <span className="w-2 h-2 rounded-full" style={{ background: SEVERITY_COLOR[severity] }} />{severity}
  </span>
);

function Card({ children, className = "", dark }) {
  return (
    <div className={`rounded-2xl border ${className}`}
      style={{ background: dark ? "#241F1B" : "#FFFFFF", borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
      {children}
    </div>
  );
}

/* ============================================================
   MOCK MAP (stylised TN outline + markers) — Leaflet/OSM not
   available in this sandboxed runtime, so this is a designed
   substitute that mirrors the same marker/filter interaction.
============================================================ */
function TNMap({ reports, dark, onSelect, selected }) {
  return (
    <div className="relative rounded-2xl overflow-hidden border" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#1F1B17" : "#FBF8F1", minHeight: 380 }}>
      <svg viewBox="0 0 100 110" className="w-full h-[380px]">
        <path d="M55 4 C70 6 78 14 80 24 C86 30 90 40 86 48 C92 54 90 64 84 68 C86 78 78 86 70 88 C68 96 60 102 52 100 C46 106 36 108 32 100 C22 98 18 88 22 80 C14 76 12 64 18 58 C12 50 14 38 22 32 C22 22 32 12 44 10 C46 4 50 2 55 4 Z"
          fill={dark ? "#2A2420" : "#F0E8D6"} stroke={palette.gold} strokeWidth="0.6" opacity="0.9" />
        {DISTRICTS.map((d) => (
          <text key={d.name} x={d.x} y={d.y - 4} fontSize="2.6" textAnchor="middle" fill={dark ? "#8A8072" : "#8A7A5C"} fontFamily="Inter">{d.name}</text>
        ))}
        {reports.map((r) => (
          <g key={r.id} onClick={() => onSelect(r)} className="cursor-pointer">
            <circle cx={r.x} cy={r.y} r={selected?.id === r.id ? 3 : 1.9}
              fill={SEVERITY_COLOR[r.severity]} opacity={selected?.id === r.id ? 1 : 0.85}
              stroke="#fff" strokeWidth="0.4" />
          </g>
        ))}
      </svg>
      <div className="absolute top-3 left-3 flex flex-col gap-1 text-[10px] font-semibold px-3 py-2 rounded-lg" style={{ background: dark ? "rgba(36,31,27,0.9)" : "rgba(255,255,255,0.9)", color: dark ? "#EDE4D0" : palette.ink }}>
        {SEVERITIES.map((s) => (
          <div key={s} className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full" style={{ background: SEVERITY_COLOR[s] }} />{s}</div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   LANDING PAGE
============================================================ */
function Landing({ dark, toggleDark, onLogin, onCitizenReport, reports }) {
  const stats = [
    { label: "Reports Filed", value: "42,180", icon: FileText },
    { label: "Issues Resolved", value: "31,904", icon: CheckCircle2 },
    { label: "Departments Connected", value: "24", icon: Building2 },
    { label: "Districts Covered", value: "38", icon: Globe2 },
  ];
  const steps = [
    { t: "File a report", d: "Citizens or volunteers capture the issue with photo, video and live GPS location.", i: Camera },
    { t: "Officer verification", d: "A Village Administrative Officer verifies the report before it enters the official chain.", i: Shield },
    { t: "Routed through hierarchy", d: "The case moves automatically — Panchayat, Municipality, District, Department, MLA — no paperwork lost.", i: ArrowRight },
    { t: "Repair, inspect, resolve", d: "Before, during and after photos with GPS lock close the case only once verified.", i: CheckCircle2 },
  ];
  const testimonials = [
    { q: "A pothole outside our school stayed unresolved for eight months. Reporting it here, it was fixed within twelve days.", n: "V. Meenakshi", r: "Panchayat President, Erode" },
    { q: "The escalation chain means nothing sits on one officer's desk indefinitely. Accountability is now visible.", n: "S. Rajendran", r: "District Officer, Salem" },
    { q: "As a volunteer, I finally have a way to be heard by the right department instead of guessing who to call.", n: "K. Abinaya", r: "Government Volunteer, Madurai" },
  ];
  return (
    <div style={{ background: dark ? palette.ink : palette.cream, color: dark ? "#F2ECDD" : palette.ink }} className="min-h-screen">
      <style>{`${FONT_IMPORT}
        .font-display{font-family:'Fraunces',serif;} .font-body{font-family:'Inter',sans-serif;} .font-mono{font-family:'JetBrains Mono',monospace;}
      `}</style>
      <div className="font-body">
        {/* NAV */}
        <nav className="sticky top-0 z-40 backdrop-blur-md border-b" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "rgba(27,24,21,0.85)" : "rgba(246,241,231,0.85)" }}>
          <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
            <div className="flex items-center gap-3">
              <Seal size={38} dark={dark} />
              <div>
                <div className="font-display font-semibold text-lg leading-none">TN AssetCare</div>
                <div className="text-[11px] tracking-wide opacity-60 font-mono">GOVT. OF TAMIL NADU · PILOT</div>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium opacity-80">
              <a href="#how" className="hover:opacity-100">How it works</a>
              <a href="#features" className="hover:opacity-100">Features</a>
              <a href="#depts" className="hover:opacity-100">Departments</a>
              <a href="#map" className="hover:opacity-100">Live map</a>
              <a href="#contact" className="hover:opacity-100">Contact</a>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={toggleDark} className="p-2 rounded-full border" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button onClick={onLogin} className="px-4 py-2 rounded-full text-sm font-semibold text-white" style={{ background: palette.maroon }}>
                Government Login
              </button>
            </div>
          </div>
        </nav>

        {/* HERO */}
        <header className="relative overflow-hidden">
          <div className="absolute -right-24 -top-24 opacity-[0.06] pointer-events-none"><Seal size={520} dark={dark} /></div>
          <div className="max-w-7xl mx-auto px-6 pt-16 pb-20 grid md:grid-cols-2 gap-12 items-center relative">
            <div>
              <Badge tone="gold">Smart monitoring for public infrastructure</Badge>
              <h1 className="font-display text-5xl md:text-6xl leading-[1.05] mt-6 font-semibold">
                Every damaged asset, <span style={{ color: palette.maroon }}>tracked</span> until it's <span style={{ color: palette.teal }}>repaired.</span>
              </h1>
              <p className="mt-6 text-lg opacity-75 max-w-lg">
                A single case file follows a road, a school wall, or a streetlight from the moment it's reported to the moment it's verified fixed — moving automatically through the correct government hierarchy.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <button onClick={onCitizenReport} className="px-6 py-3.5 rounded-full font-semibold text-white flex items-center gap-2" style={{ background: palette.maroon }}>
                  <Camera size={18} /> Report an issue
                </button>
                <button onClick={onLogin} className="px-6 py-3.5 rounded-full font-semibold border flex items-center gap-2" style={{ borderColor: palette.gold, color: dark ? palette.goldLight : palette.maroonDeep }}>
                  Officer sign-in <ArrowRight size={16} />
                </button>
              </div>
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6">
                {stats.map((s) => (
                  <div key={s.label}>
                    <div className="font-display text-2xl font-semibold" style={{ color: palette.maroon }}>{s.value}</div>
                    <div className="text-xs opacity-60 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <Card dark={dark} className="p-2 shadow-2xl">
              <div className="rounded-xl overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between border-b" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
                  <span className="text-sm font-semibold flex items-center gap-2"><Radio size={14} style={{ color: palette.teal }} /> Live report feed</span>
                  <span className="text-[10px] font-mono opacity-50">38 districts</span>
                </div>
                <TNMap reports={reports.slice(0, 12)} dark={dark} onSelect={() => {}} selected={null} />
              </div>
            </Card>
          </div>
        </header>

        {/* HOW IT WORKS */}
        <section id="how" className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="font-display text-3xl font-semibold mb-2">How a report becomes a repair</h2>
          <p className="opacity-60 mb-10 max-w-xl">A fixed sequence — every case moves through the same verified chain, so nothing depends on who you happen to know.</p>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <Card dark={dark} key={s.t} className="p-6 relative">
                <div className="font-mono text-xs opacity-40 mb-4">STAGE 0{i + 1}</div>
                <s.i size={22} style={{ color: palette.maroon }} />
                <div className="font-display font-semibold text-lg mt-4">{s.t}</div>
                <p className="text-sm opacity-65 mt-2 leading-relaxed">{s.d}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="px-6 py-20" style={{ background: dark ? "#221D19" : palette.creamDeep }}>
          <div className="max-w-7xl mx-auto">
            <h2 className="font-display text-3xl font-semibold mb-2">Built for accountability, not just reporting</h2>
            <p className="opacity-60 mb-10 max-w-xl">Every feature exists to keep a case moving and visible until it closes.</p>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { t: "Before / during / after verification", d: "Every resolution requires three timestamped, GPS-locked photographs and an officer signature.", i: Camera },
                { t: "Automatic escalation", d: "Cases sitting unresolved past their SLA window escalate to the next authority without manual follow-up.", i: TrendingUp },
                { t: "AI damage assessment", d: "Computer-vision assistance flags potholes, cracks and damage severity to help triage incoming reports.", i: Zap },
                { t: "Role-based access", d: "Sixteen distinct roles, from citizen to Super Admin, each see only what their mandate covers.", i: Shield },
                { t: "Live infrastructure map", d: "Every open case is plotted geographically with severity, department and status filters.", i: MapPin },
                { t: "Duplicate detection", d: "Reports of the same asset within a radius are merged, so ten calls become one case file.", i: Layers },
              ].map((f) => (
                <Card dark={dark} key={f.t} className="p-6">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: "rgba(201,154,61,0.15)" }}>
                    <f.i size={18} style={{ color: palette.gold }} />
                  </div>
                  <div className="font-display font-semibold">{f.t}</div>
                  <p className="text-sm opacity-65 mt-2 leading-relaxed">{f.d}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* DEPARTMENTS */}
        <section id="depts" className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="font-display text-3xl font-semibold mb-2">Departments on the network</h2>
          <p className="opacity-60 mb-10 max-w-xl">Cases route directly to the department that owns the asset.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DEPARTMENTS.map((d) => (
              <Card dark={dark} key={d.name} className="p-5 flex items-center gap-3">
                <d.icon size={20} style={{ color: d.color }} />
                <span className="text-sm font-medium">{d.name}</span>
              </Card>
            ))}
          </div>
        </section>

        {/* AI + MAP PREVIEW */}
        <section id="map" className="px-6 py-20" style={{ background: dark ? "#221D19" : palette.creamDeep }}>
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
            <div>
              <Badge tone="teal">AI-assisted triage</Badge>
              <h2 className="font-display text-3xl font-semibold mt-4">The map is the ground truth</h2>
              <p className="opacity-70 mt-4 leading-relaxed">Officers at every level see the same live map — filtered to their district or department — so a Collector and a Road Inspector are always looking at the same facts.</p>
              <ul className="mt-6 space-y-3 text-sm">
                {["Severity-coded markers, updated as reports move stage", "Filter by district, department, category or status", "Heatmap density for repeat problem zones"].map((t) => (
                  <li key={t} className="flex items-start gap-2 opacity-80"><CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: palette.teal }} />{t}</li>
                ))}
              </ul>
            </div>
            <TNMap reports={reports} dark={dark} onSelect={() => {}} selected={null} />
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="max-w-7xl mx-auto px-6 py-20">
          <h2 className="font-display text-3xl font-semibold mb-10">From the field</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <Card dark={dark} key={t.n} className="p-6">
                <Quote size={20} style={{ color: palette.gold }} />
                <p className="text-sm mt-4 opacity-80 leading-relaxed">{t.q}</p>
                <div className="mt-5 text-sm font-semibold">{t.n}</div>
                <div className="text-xs opacity-55">{t.r}</div>
              </Card>
            ))}
          </div>
        </section>

        {/* CONTACT / CTA */}
        <section id="contact" className="px-6 py-20" style={{ background: palette.maroon, color: "#fff" }}>
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-display text-3xl font-semibold">Seen something that needs fixing?</h2>
            <p className="opacity-80 mt-3">Report it in under two minutes — photo, location and description is all it takes.</p>
            <button onClick={onCitizenReport} className="mt-8 px-8 py-3.5 rounded-full font-semibold" style={{ background: palette.gold, color: palette.ink }}>
              Report an issue now
            </button>
          </div>
        </section>

        <footer className="px-6 py-10 border-t" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-4 text-sm opacity-60">
            <div className="flex items-center gap-2"><Seal size={22} dark={dark} /> TN AssetCare — Government of Tamil Nadu</div>
            <div>Prototype build · Not an official government deployment</div>
          </div>
        </footer>
      </div>
    </div>
  );
}

/* ============================================================
   LOGIN
============================================================ */
function Login({ dark, onBack, onLoggedIn }) {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(null);
  const [govId, setGovId] = useState("");
  const [pw, setPw] = useState("");
  const [scanning, setScanning] = useState(false);

  const startFaceAuth = () => {
    setScanning(true);
    setTimeout(() => { setScanning(false); onLoggedIn(role); }, 2200);
  };

  return (
    <div style={{ background: dark ? palette.ink : palette.cream, color: dark ? "#F2ECDD" : palette.ink }} className="min-h-screen font-body flex items-center justify-center px-6">
      <style>{FONT_IMPORT}</style>
      <div className="w-full max-w-md">
        <button onClick={onBack} className="text-sm opacity-60 mb-6 flex items-center gap-1">← Back to home</button>
        <Card dark={dark} className="p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <Seal size={40} dark={dark} />
            <div>
              <div className="font-display font-semibold text-xl">Government Sign-In</div>
              <div className="text-xs opacity-55 font-mono">JWT · Role-based access</div>
            </div>
          </div>

          {step === 1 && (
            <>
              <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Select your role</label>
              <div className="mt-2 max-h-64 overflow-y-auto pr-1 space-y-2">
                {ROLES.map((r) => (
                  <button key={r.id} onClick={() => setRole(r)}
                    className="w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between transition"
                    style={{ borderColor: role?.id === r.id ? palette.gold : (dark ? "#3A332C" : "#E7DFCE"), background: role?.id === r.id ? "rgba(201,154,61,0.1)" : "transparent" }}>
                    <div>
                      <div className="text-sm font-semibold">{r.name}</div>
                      <div className="text-[11px] opacity-55">{r.desc}</div>
                    </div>
                    <span className="text-[10px] font-mono opacity-50">{r.level}</span>
                  </button>
                ))}
              </div>
              <button disabled={!role} onClick={() => setStep(2)}
                className="w-full mt-5 py-3 rounded-full font-semibold text-white disabled:opacity-40" style={{ background: palette.maroon }}>
                Continue
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <label className="text-xs font-semibold uppercase tracking-wide opacity-60 flex items-center gap-2"><KeyRound size={13} /> Government ID</label>
              <input value={govId} onChange={(e) => setGovId(e.target.value)} placeholder="TN-GOV-00000000"
                className="w-full mt-2 mb-4 px-4 py-3 rounded-xl border font-mono text-sm outline-none"
                style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: "transparent" }} />
              <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Password</label>
              <input value={pw} onChange={(e) => setPw(e.target.value)} type="password" placeholder="••••••••"
                className="w-full mt-2 mb-6 px-4 py-3 rounded-xl border text-sm outline-none"
                style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: "transparent" }} />
              <button onClick={() => setStep(3)} className="w-full py-3 rounded-full font-semibold text-white" style={{ background: palette.maroon }}>
                Verify identity
              </button>
              <button onClick={() => setStep(1)} className="w-full mt-3 text-xs opacity-55">← Change role</button>
            </>
          )}

          {step === 3 && (
            <div className="text-center py-4">
              <div className="text-xs uppercase tracking-wide opacity-55 mb-4 flex items-center justify-center gap-2"><Fingerprint size={14} /> Face Authentication</div>
              <div className="relative w-40 h-40 mx-auto rounded-full border-4 flex items-center justify-center" style={{ borderColor: scanning ? palette.gold : (dark ? "#3A332C" : "#E7DFCE") }}>
                <ScanFace size={64} className={scanning ? "animate-pulse" : ""} style={{ color: palette.maroon }} />
                {scanning && <div className="absolute inset-0 rounded-full border-4 animate-ping" style={{ borderColor: palette.gold }} />}
              </div>
              <p className="text-sm opacity-65 mt-6 mb-4">{scanning ? "Verifying facial match against government ID..." : "Placeholder biometric check — position face within frame."}</p>
              <button onClick={startFaceAuth} disabled={scanning} className="w-full py-3 rounded-full font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-60" style={{ background: palette.teal }}>
                {scanning ? <><Loader2 size={16} className="animate-spin" /> Verifying</> : <>Start scan</>}
              </button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ============================================================
   WORKFLOW TRACKER
============================================================ */
function WorkflowTracker({ stageIdx, dark }) {
  return (
    <div className="flex flex-col gap-0">
      {WORKFLOW_STAGES.map((s, i) => {
        const done = i < stageIdx, active = i === stageIdx;
        return (
          <div key={s} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                style={{ background: done ? palette.teal : active ? palette.gold : (dark ? "#3A332C" : "#E7DFCE"), color: done || active ? "#fff" : (dark ? "#8A8072" : "#8A7A5C") }}>
                {done ? "✓" : i + 1}
              </div>
              {i < WORKFLOW_STAGES.length - 1 && <div className="w-0.5 flex-1 min-h-[18px]" style={{ background: done ? palette.teal : (dark ? "#3A332C" : "#E7DFCE") }} />}
            </div>
            <div className={`pb-4 text-sm ${active ? "font-semibold" : "opacity-70"}`}>{s}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   REPORT ISSUE
============================================================ */
function ReportIssue({ dark, onSubmit, onDone, asCitizen }) {
  const [form, setForm] = useState({ title: "", category: CATEGORIES[0], severity: "Medium", desc: "", district: DISTRICTS[0].name, dept: DEPARTMENTS[0].name });
  const [photos, setPhotos] = useState([]);
  const [aiState, setAiState] = useState("idle");
  const [submitted, setSubmitted] = useState(false);

  const addPhoto = (e) => {
    const files = Array.from(e.target.files || []);
    const urls = files.map((f) => URL.createObjectURL(f));
    setPhotos((p) => [...p, ...urls]);
    if (urls.length) {
      setAiState("scanning");
      setTimeout(() => setAiState("done"), 1600);
    }
  };

  const submit = () => {
    onSubmit({ ...form, photos: photos.length });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <CheckCircle2 size={48} style={{ color: palette.teal }} className="mx-auto" />
        <h2 className="font-display text-2xl font-semibold mt-4">Report filed</h2>
        <p className="opacity-65 mt-2 text-sm">{asCitizen ? "Your report has been sent for VAO verification before it enters the official chain." : "Report routed into the workflow at stage: VAO Review."}</p>
        <button onClick={onDone} className="mt-8 px-6 py-3 rounded-full font-semibold text-white" style={{ background: palette.maroon }}>Done</button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="font-display text-2xl font-semibold">Report an issue</h2>
      <p className="opacity-60 text-sm mt-1 mb-6">{asCitizen ? "Your report goes to a verification officer before becoming an official case." : "Submits directly into the workflow for department assignment."}</p>

      <Card dark={dark} className="p-6 space-y-5">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Issue title</label>
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Pothole near Anna Nagar bus stop"
            className="w-full mt-2 px-4 py-3 rounded-xl border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: "transparent" }} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Asset category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full mt-2 px-4 py-3 rounded-xl border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Severity</label>
            <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="w-full mt-2 px-4 py-3 rounded-xl border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
              {SEVERITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide opacity-60">District</label>
            <select value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full mt-2 px-4 py-3 rounded-xl border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
              {DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Department</label>
            <select value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })}
              className="w-full mt-2 px-4 py-3 rounded-xl border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
              {DEPARTMENTS.map((d) => <option key={d.name}>{d.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide opacity-60">Description</label>
          <textarea value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} rows={3} placeholder="Describe what you observed..."
            className="w-full mt-2 px-4 py-3 rounded-xl border text-sm outline-none resize-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: "transparent" }} />
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide opacity-60 flex items-center gap-2"><MapPin size={13} /> Location</label>
          <div className="mt-2 rounded-xl border px-4 py-3 text-sm flex items-center justify-between" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
            <span className="opacity-70 font-mono text-xs">Live GPS lock: {form.district} · {new Date().toLocaleTimeString()}</span>
            <MapPin size={16} style={{ color: palette.maroon }} />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide opacity-60 flex items-center gap-2"><Camera size={13} /> Photos / video evidence</label>
          <label className="mt-2 border-2 border-dashed rounded-xl flex flex-col items-center justify-center py-8 cursor-pointer gap-2" style={{ borderColor: dark ? "#3A332C" : "#D9CDA9" }}>
            <Upload size={22} style={{ color: palette.gold }} />
            <span className="text-xs opacity-60">Click to attach photos</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={addPhoto} />
          </label>
          {photos.length > 0 && (
            <div className="grid grid-cols-4 gap-2 mt-3">
              {photos.map((p, i) => <img key={i} src={p} className="w-full h-16 object-cover rounded-lg" />)}
            </div>
          )}
          {aiState !== "idle" && (
            <div className="mt-3 rounded-xl px-4 py-3 text-sm flex items-center gap-2" style={{ background: "rgba(20,92,75,0.08)", color: palette.teal }}>
              {aiState === "scanning" ? <><Loader2 size={14} className="animate-spin" /> Running AI damage detection...</> : <><CheckCircle2 size={14} /> AI estimate: likely {form.category.toLowerCase()} damage, severity ~{form.severity} confidence 87%</>}
            </div>
          )}
        </div>
        <button onClick={submit} disabled={!form.title} className="w-full py-3.5 rounded-full font-semibold text-white disabled:opacity-40" style={{ background: palette.maroon }}>
          Submit report
        </button>
      </Card>
    </div>
  );
}

/* ============================================================
   DASHBOARD
============================================================ */
function Dashboard({ dark, reports, role }) {
  const pending = reports.filter((r) => r.status === "Reported" || r.status === "In Progress").length;
  const completed = reports.filter((r) => r.status === "Completed" || r.status === "Resolved").length;
  const critical = reports.filter((r) => r.severity === "Critical").length;

  const monthly = [
    { m: "Feb", filed: 620, resolved: 410 }, { m: "Mar", filed: 710, resolved: 505 },
    { m: "Apr", filed: 690, resolved: 560 }, { m: "May", filed: 800, resolved: 640 },
    { m: "Jun", filed: 860, resolved: 700 }, { m: "Jul", filed: 905, resolved: 770 },
  ];
  const deptPerf = DEPARTMENTS.slice(0, 6).map((d, i) => ({ name: d.name.split(" ")[0], days: 4 + ((i * 3) % 12) }));
  const severityPie = SEVERITIES.map((s) => ({ name: s, value: reports.filter((r) => r.severity === s).length }));

  const statCards = [
    { label: "Pending Reports", value: pending, icon: Clock, tone: palette.gold },
    { label: "Completed Reports", value: completed, icon: CheckCircle2, tone: palette.teal },
    { label: "Critical Issues", value: critical, icon: AlertTriangle, tone: palette.maroon },
    { label: "Avg. Repair Time", value: "9.2 days", icon: TrendingUp, tone: palette.teal },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold">{role?.name || "Dashboard"}</h2>
          <p className="text-sm opacity-55">{role?.level} level overview · Tamil Nadu</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {statCards.map((s) => (
          <Card dark={dark} key={s.label} className="p-5">
            <s.icon size={18} style={{ color: s.tone }} />
            <div className="font-display text-2xl font-semibold mt-3">{s.value}</div>
            <div className="text-xs opacity-55 mt-1">{s.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card dark={dark} className="p-5 md:col-span-2">
          <div className="text-sm font-semibold mb-3">Monthly filed vs resolved</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={palette.maroon} stopOpacity={0.35} /><stop offset="100%" stopColor={palette.maroon} stopOpacity={0} /></linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={palette.teal} stopOpacity={0.35} /><stop offset="100%" stopColor={palette.teal} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={dark ? "#3A332C" : "#E7DFCE"} />
              <XAxis dataKey="m" tick={{ fontSize: 11 }} stroke={dark ? "#8A8072" : "#8A7A5C"} />
              <YAxis tick={{ fontSize: 11 }} stroke={dark ? "#8A8072" : "#8A7A5C"} />
              <Tooltip contentStyle={{ background: dark ? "#241F1B" : "#fff", border: "none", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="filed" stroke={palette.maroon} fill="url(#g1)" strokeWidth={2} />
              <Area type="monotone" dataKey="resolved" stroke={palette.teal} fill="url(#g2)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card dark={dark} className="p-5">
          <div className="text-sm font-semibold mb-3">Reports by severity</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={severityPie} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={3}>
                {severityPie.map((s) => <Cell key={s.name} fill={SEVERITY_COLOR[s.name]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: dark ? "#241F1B" : "#fff", border: "none", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card dark={dark} className="p-5 md:col-span-1">
          <div className="text-sm font-semibold mb-3">Top performing departments (avg. days to close)</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={deptPerf} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" tick={{ fontSize: 10 }} stroke={dark ? "#8A8072" : "#8A7A5C"} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={70} stroke={dark ? "#8A8072" : "#8A7A5C"} />
              <Tooltip contentStyle={{ background: dark ? "#241F1B" : "#fff", border: "none", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="days" fill={palette.gold} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card dark={dark} className="p-5 md:col-span-2">
          <div className="text-sm font-semibold mb-3">Recent reports</div>
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {reports.slice(0, 6).map((r) => (
              <div key={r.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0" style={{ borderColor: dark ? "#3A332C" : "#EFE8D8" }}>
                <div>
                  <div className="font-medium">{r.title}</div>
                  <div className="text-[11px] opacity-50">{r.district} · {r.department}</div>
                </div>
                <div className="flex items-center gap-3">
                  <SeverityDot severity={r.severity} />
                  <StatusPill status={r.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ============================================================
   MAP PAGE (full, filterable)
============================================================ */
function MapPage({ dark, reports }) {
  const [district, setDistrict] = useState("All");
  const [dept, setDept] = useState("All");
  const [severity, setSeverity] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = reports.filter((r) =>
    (district === "All" || r.district === district) &&
    (dept === "All" || r.department === dept) &&
    (severity === "All" || r.severity === severity));

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-1">Live infrastructure map</h2>
      <p className="text-sm opacity-55 mb-5">{filtered.length} open case{filtered.length !== 1 ? "s" : ""} matching filters</p>
      <div className="flex flex-wrap gap-3 mb-5">
        {[
          { v: district, set: setDistrict, opts: ["All", ...DISTRICTS.map((d) => d.name)] },
          { v: dept, set: setDept, opts: ["All", ...DEPARTMENTS.map((d) => d.name)] },
          { v: severity, set: setSeverity, opts: ["All", ...SEVERITIES] },
        ].map((f, i) => (
          <select key={i} value={f.v} onChange={(e) => f.set(e.target.value)}
            className="px-3 py-2 rounded-lg border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
            {f.opts.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-2"><TNMap reports={filtered} dark={dark} onSelect={setSelected} selected={selected} /></div>
        <Card dark={dark} className="p-5 max-h-[420px] overflow-y-auto">
          {selected ? (
            <div>
              <div className="flex justify-between items-start">
                <div className="font-mono text-[11px] opacity-50">{selected.id}</div>
                <button onClick={() => setSelected(null)}><X size={14} /></button>
              </div>
              <div className="font-semibold mt-2">{selected.title}</div>
              <div className="text-xs opacity-55 mt-1">{selected.district} · {selected.department}</div>
              <div className="flex items-center gap-3 mt-3"><SeverityDot severity={selected.severity} /><StatusPill status={selected.status} /></div>
              <div className="mt-4 text-xs font-semibold uppercase tracking-wide opacity-60 mb-2">Workflow</div>
              <WorkflowTracker stageIdx={selected.stageIdx} dark={dark} />
            </div>
          ) : (
            <div className="text-sm opacity-50 text-center py-10">Select a marker to view case details</div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ============================================================
   SEARCH PAGE
============================================================ */
function SearchPage({ dark, reports }) {
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState({ district: "All", dept: "All", category: "All", status: "All", severity: "All" });
  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }));

  const filtered = reports.filter((r) =>
    (q === "" || r.title.toLowerCase().includes(q.toLowerCase()) || r.id.toLowerCase().includes(q.toLowerCase())) &&
    (filters.district === "All" || r.district === filters.district) &&
    (filters.dept === "All" || r.department === filters.dept) &&
    (filters.category === "All" || r.category === filters.category) &&
    (filters.status === "All" || r.status === filters.status) &&
    (filters.severity === "All" || r.severity === filters.severity));

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-1">Search reports</h2>
      <p className="text-sm opacity-55 mb-5">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>
      <div className="relative mb-4">
        <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 opacity-50" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title or case ID..."
          className="w-full pl-11 pr-4 py-3 rounded-xl border text-sm outline-none" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: "transparent" }} />
      </div>
      <div className="flex flex-wrap gap-3 mb-5">
        {[
          { k: "district", opts: ["All", ...DISTRICTS.map((d) => d.name)] },
          { k: "dept", opts: ["All", ...DEPARTMENTS.map((d) => d.name)] },
          { k: "category", opts: ["All", ...CATEGORIES] },
          { k: "status", opts: ["All", "Reported", "In Progress", "Completed", "Resolved"] },
          { k: "severity", opts: ["All", ...SEVERITIES] },
        ].map((f) => (
          <select key={f.k} value={filters[f.k]} onChange={(e) => set(f.k, e.target.value)}
            className="px-3 py-2 rounded-lg border text-xs outline-none capitalize" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
            {f.opts.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
      <Card dark={dark} className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b" style={{ borderColor: dark ? "#3A332C" : "#EFE8D8" }}>
              <th className="p-4 font-semibold">Case ID</th><th className="p-4 font-semibold">Title</th>
              <th className="p-4 font-semibold">District</th><th className="p-4 font-semibold">Severity</th><th className="p-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b last:border-0" style={{ borderColor: dark ? "#2E2924" : "#F4EEDE" }}>
                <td className="p-4 font-mono text-[11px] opacity-60">{r.id}</td>
                <td className="p-4 font-medium">{r.title}</td>
                <td className="p-4 opacity-70">{r.district}</td>
                <td className="p-4"><SeverityDot severity={r.severity} /></td>
                <td className="p-4"><StatusPill status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

/* ============================================================
   ADMIN PANEL
============================================================ */
function AdminPanel({ dark }) {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState(ROLES.slice(2, 8).map((r, i) => ({ id: i, name: `Officer ${i + 1}`, role: r.name, district: DISTRICTS[i % DISTRICTS.length].name, status: i % 3 === 0 ? "Pending" : "Active" })));
  const [volunteers, setVolunteers] = useState([
    { id: 1, name: "K. Abinaya", district: "Madurai", status: "Pending" },
    { id: 2, name: "R. Suresh", district: "Coimbatore", status: "Pending" },
    { id: 3, name: "M. Priya", district: "Salem", status: "Approved" },
  ]);

  const approve = (id) => setVolunteers((v) => v.map((x) => x.id === id ? { ...x, status: "Approved" } : x));
  const removeUser = (id) => setUsers((u) => u.filter((x) => x.id !== id));

  const tabs = [
    { id: "users", label: "Users", icon: Users },
    { id: "depts", label: "Departments", icon: Building2 },
    { id: "districts", label: "Districts", icon: MapPin },
    { id: "volunteers", label: "Approve Volunteers", icon: Shield },
  ];

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold mb-1">Admin panel</h2>
      <p className="text-sm opacity-55 mb-5">Manage users, departments, districts and volunteer approvals</p>
      <div className="flex gap-2 mb-5 flex-wrap">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 border"
            style={{ borderColor: tab === t.id ? palette.gold : (dark ? "#3A332C" : "#E7DFCE"), background: tab === t.id ? "rgba(201,154,61,0.12)" : "transparent" }}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === "users" && (
        <Card dark={dark} className="overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b" style={{ borderColor: dark ? "#3A332C" : "#EFE8D8" }}>
              <th className="p-4">Name</th><th className="p-4">Role</th><th className="p-4">District</th><th className="p-4">Status</th><th className="p-4"></th>
            </tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b last:border-0" style={{ borderColor: dark ? "#2E2924" : "#F4EEDE" }}>
                  <td className="p-4 font-medium">{u.name}</td><td className="p-4 opacity-70">{u.role}</td>
                  <td className="p-4 opacity-70">{u.district}</td>
                  <td className="p-4"><StatusPill status={u.status === "Active" ? "Resolved" : "Reported"} /></td>
                  <td className="p-4"><button onClick={() => removeUser(u.id)}><Trash2 size={14} style={{ color: palette.maroon }} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === "depts" && (
        <div className="grid md:grid-cols-3 gap-4">
          {DEPARTMENTS.map((d) => (
            <Card dark={dark} key={d.name} className="p-5 flex items-center gap-3">
              <d.icon size={20} style={{ color: d.color }} /><span className="text-sm font-medium">{d.name}</span>
            </Card>
          ))}
        </div>
      )}

      {tab === "districts" && (
        <div className="grid md:grid-cols-4 gap-4">
          {DISTRICTS.map((d) => (
            <Card dark={dark} key={d.name} className="p-5 flex items-center gap-3">
              <MapPin size={16} style={{ color: palette.maroon }} /><span className="text-sm font-medium">{d.name}</span>
            </Card>
          ))}
        </div>
      )}

      {tab === "volunteers" && (
        <Card dark={dark} className="overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b" style={{ borderColor: dark ? "#3A332C" : "#EFE8D8" }}>
              <th className="p-4">Name</th><th className="p-4">District</th><th className="p-4">Status</th><th className="p-4"></th>
            </tr></thead>
            <tbody>
              {volunteers.map((v) => (
                <tr key={v.id} className="border-b last:border-0" style={{ borderColor: dark ? "#2E2924" : "#F4EEDE" }}>
                  <td className="p-4 font-medium">{v.name}</td><td className="p-4 opacity-70">{v.district}</td>
                  <td className="p-4"><StatusPill status={v.status === "Approved" ? "Resolved" : "Reported"} /></td>
                  <td className="p-4">
                    {v.status === "Pending" && <button onClick={() => approve(v.id)} className="text-xs font-semibold px-3 py-1.5 rounded-full text-white" style={{ background: palette.teal }}>Approve</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

/* ============================================================
   PROFILE & SETTINGS
============================================================ */
function ProfilePage({ dark, role, dark2, toggleDark }) {
  return (
    <div className="max-w-2xl">
      <h2 className="font-display text-2xl font-semibold mb-5">Profile</h2>
      <Card dark={dark} className="p-6 flex items-center gap-5 mb-6">
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-white font-display text-2xl font-semibold" style={{ background: palette.maroon }}>
          {role?.name?.[0] || "U"}
        </div>
        <div>
          <div className="font-semibold text-lg">{role?.name || "User"}</div>
          <div className="text-xs opacity-55 font-mono mt-1">TN-GOV-00481273</div>
          <div className="flex items-center gap-2 mt-2"><Fingerprint size={13} style={{ color: palette.teal }} /><span className="text-xs" style={{ color: palette.teal }}>Face authentication verified</span></div>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-4 mb-6">
        {[["Department", "PWD Roads & Bridges"], ["District", "Coimbatore"], ["Designation", role?.level || "—"], ["Member since", "Jan 2025"]].map(([k, v]) => (
          <Card dark={dark} key={k} className="p-4">
            <div className="text-[11px] uppercase tracking-wide opacity-50">{k}</div>
            <div className="text-sm font-semibold mt-1">{v}</div>
          </Card>
        ))}
      </div>
      <h3 className="font-display text-lg font-semibold mb-3">Settings</h3>
      <Card dark={dark} className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm">Theme</span>
          <button onClick={toggleDark} className="px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
            {dark ? <Moon size={12} /> : <Sun size={12} />} {dark ? "Dark" : "Light"}
          </button>
        </div>
        <div className="flex items-center justify-between"><span className="text-sm">Change password</span><ChevronRight size={16} className="opacity-40" /></div>
        <div className="flex items-center justify-between"><span className="text-sm">Two-factor security</span><ChevronRight size={16} className="opacity-40" /></div>
      </Card>
    </div>
  );
}

/* ============================================================
   APP SHELL
============================================================ */
function AppShell({ dark, toggleDark, role, onLogout, reports, addReport }) {
  const [page, setPage] = useState("dashboard");
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "report", label: "Report Issue", icon: Camera },
    { id: "map", label: "Live Map", icon: MapPin },
    { id: "search", label: "Search", icon: Search },
    ...(role?.id === "superadmin" || role?.id === "stateadmin" ? [{ id: "admin", label: "Admin Panel", icon: Shield }] : []),
    { id: "profile", label: "Profile", icon: Users },
  ];

  return (
    <div style={{ background: dark ? palette.ink : palette.cream, color: dark ? "#F2ECDD" : palette.ink }} className="min-h-screen font-body flex">
      <style>{`${FONT_IMPORT} .font-display{font-family:'Fraunces',serif;} .font-mono{font-family:'JetBrains Mono',monospace;}`}</style>
      <aside className="w-64 shrink-0 border-r p-5 hidden md:flex flex-col" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
        <div className="flex items-center gap-2 mb-8"><Seal size={34} dark={dark} /><div><div className="font-display font-semibold leading-none">TN AssetCare</div><div className="text-[10px] font-mono opacity-50">Govt. Dashboard</div></div></div>
        <nav className="space-y-1 flex-1">
          {nav.map((n) => (
            <button key={n.id} onClick={() => setPage(n.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium"
              style={{ background: page === n.id ? "rgba(122,31,46,0.1)" : "transparent", color: page === n.id ? palette.maroon : "inherit" }}>
              <n.icon size={16} /> {n.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-4 border-t space-y-2" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE" }}>
          <button onClick={toggleDark} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium opacity-70">
            {dark ? <Sun size={16} /> : <Moon size={16} />} {dark ? "Light mode" : "Dark mode"}
          </button>
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium opacity-70"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
        <div className="flex md:hidden items-center justify-between mb-5">
          <div className="flex items-center gap-2"><Seal size={28} dark={dark} /><span className="font-display font-semibold">TN AssetCare</span></div>
          <select value={page} onChange={(e) => setPage(e.target.value)} className="text-xs px-2 py-1 rounded-lg border" style={{ borderColor: dark ? "#3A332C" : "#E7DFCE", background: dark ? "#241F1B" : "#fff" }}>
            {nav.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
          </select>
        </div>
        <div className="flex items-center justify-between mb-2 text-xs opacity-50">
          <span>Signed in as <strong className="opacity-80">{role?.name}</strong></span>
          <span className="flex items-center gap-1.5"><Bell size={13} /> 3 escalation alerts</span>
        </div>
        <div className="mt-4">
          {page === "dashboard" && <Dashboard dark={dark} reports={reports} role={role} />}
          {page === "report" && <ReportIssue dark={dark} onSubmit={addReport} onDone={() => setPage("dashboard")} asCitizen={role?.id === "citizen"} />}
          {page === "map" && <MapPage dark={dark} reports={reports} />}
          {page === "search" && <SearchPage dark={dark} reports={reports} />}
          {page === "admin" && <AdminPanel dark={dark} />}
          {page === "profile" && <ProfilePage dark={dark} role={role} toggleDark={toggleDark} />}
        </div>
      </main>
    </div>
  );
}

/* ============================================================
   ROOT
============================================================ */
export default function TNAssetCare() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState("landing"); // landing | login | app | citizenReport
  const [role, setRole] = useState(null);
  const [reports, setReports] = useState(seedReports());

  const addReport = (form) => {
    const newReport = {
      id: `TN/${form.district.slice(0, 3).toUpperCase()}/${form.dept.slice(0, 2).toUpperCase()}/2026/${String(2000 + reports.length)}`,
      title: form.title, district: form.district, department: form.dept, category: form.category,
      severity: form.severity, status: "Reported", stageIdx: 0, reporter: role?.id === "citizen" || !role ? "Citizen" : "Official",
      date: new Date().toISOString().slice(0, 10),
      x: (DISTRICTS.find((d) => d.name === form.district) || DISTRICTS[0]).x,
      y: (DISTRICTS.find((d) => d.name === form.district) || DISTRICTS[0]).y,
    };
    setReports((r) => [newReport, ...r]);
  };

  if (view === "landing") {
    return <Landing dark={dark} toggleDark={() => setDark((d) => !d)} onLogin={() => setView("login")} onCitizenReport={() => setView("citizenReport")} reports={reports} />;
  }
  if (view === "login") {
    return <Login dark={dark} onBack={() => setView("landing")} onLoggedIn={(r) => { setRole(r); setView("app"); }} />;
  }
  if (view === "citizenReport") {
    return (
      <div style={{ background: dark ? palette.ink : palette.cream, color: dark ? "#F2ECDD" : palette.ink }} className="min-h-screen font-body px-6 py-10">
        <style>{`${FONT_IMPORT} .font-display{font-family:'Fraunces',serif;}`}</style>
        <button onClick={() => setView("landing")} className="text-sm opacity-60 mb-6 flex items-center gap-1 max-w-2xl mx-auto">← Back to home</button>
        <ReportIssue dark={dark} onSubmit={addReport} onDone={() => setView("landing")} asCitizen />
      </div>
    );
  }
  return <AppShell dark={dark} toggleDark={() => setDark((d) => !d)} role={role} onLogout={() => { setRole(null); setView("landing"); }} reports={reports} addReport={addReport} />;
}
