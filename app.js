/* ==========================================================================
   Data Association — Nomination & Selection Portal
   Single-page logic for index.html and app.html (Demo Mode + Firebase Spark)
   ========================================================================== */

import {
  firebaseConfig,
  BOOTSTRAP_ADMIN_EMAILS,
  FIREBASE_SDK_VERSION,
  isDemoMode
} from "./firebase-config.js";

/* --------------------------------------------------------------------------
   1. Constants and defaults
   -------------------------------------------------------------------------- */

const DEMO_KEY = "da_demo_state_v1";
const DEMO_SESSION_KEY = "da_demo_session_v1";
const DEMO_VERSION = 1;
const THEME_KEY = "da_theme";
const BANNER_KEY = "da_demo_banner_dismissed";

const ACCENTS = ["indigo", "cyan", "violet", "emerald", "amber", "rose", "blue", "slate"];
const ACCENT_LABELS = {
  indigo: "Royal Indigo", cyan: "Ocean Cyan", violet: "Violet", emerald: "Emerald",
  amber: "Amber", rose: "Rose", blue: "Blue", slate: "Slate"
};
const ROLE_ICONS = {
  "logistics-lead": "truck",
  "design-lead": "palette",
  "technical-lead": "code-2",
  "data-analytics-lead": "bar-chart-3",
  "content-media-lead": "pen-tool",
  "pr-outreach-lead": "megaphone",
  "events-coordinator": "calendar-days",
  "documentation-lead": "file-text"
};
const EXTRA_ROLE_ICONS = ["briefcase", "users", "lightbulb", "target", "rocket", "handshake", "camera", "mic", "globe", "layers"];

const DEFAULT_ROLES = [
  {
    id: "logistics-lead", name: "Logistics Lead", category: "Operations", color: "amber", maxSeats: 1,
    description: "Own the ground game. Plan venues, inventory, vendor coordination, and on-time material movement for every Data Association event.",
    responsibilities: "Coordinate event venues and schedules\nManage inventory, kits, and vendors\nLead the on-ground logistics volunteer team\nKeep a live checklist for every event",
    eligibility: "Open to 2nd and 3rd year students. Strong organisation and calm coordination skills.",
    bonusQuestion: "Describe one event or trip you coordinated end to end."
  },
  {
    id: "design-lead", name: "Design Lead", category: "Creative", color: "violet", maxSeats: 1,
    description: "Shape how Data Association looks. Lead posters, social creatives, decks, and a consistent visual identity across all channels.",
    responsibilities: "Set the visual identity for the year\nDesign posters, reels covers, and event branding\nReview all creative output before release\nMentor junior designers in the team",
    eligibility: "Open to all years. Share a portfolio or sample work if available.",
    bonusQuestion: "Which design tool do you use most, and what is one piece of work you are proud of?"
  },
  {
    id: "technical-lead", name: "Technical Lead", category: "Technology", color: "cyan", maxSeats: 1,
    description: "Drive the technical backbone of the association: workshops, project sprints, website, and hands-on sessions for members.",
    responsibilities: "Plan technical workshops and hackathons\nGuide project teams and code reviews\nMaintain association tools and websites\nCoordinate with faculty for lab access",
    eligibility: "Open to students with working knowledge of programming and Git.",
    bonusQuestion: "Name a project you built or led. What was your main contribution?"
  },
  {
    id: "data-analytics-lead", name: "Data & Analytics Lead", category: "Data", color: "blue", maxSeats: 1,
    description: "Turn numbers into decisions. Lead data-driven projects, insights dashboards, and analytics learning circles for members.",
    responsibilities: "Lead analytics projects and datasets\nRun Python, SQL, and visualisation sessions\nBuild dashboards for association activities\nSupport other leads with data insights",
    eligibility: "Open to students comfortable with spreadsheets, Python, or data tools.",
    bonusQuestion: "Describe a dataset or dashboard you explored recently."
  },
  {
    id: "content-media-lead", name: "Content & Media Lead", category: "Creative", color: "rose", maxSeats: 1,
    description: "Tell the Data Association story. Own social media content, event coverage, photography, reels, and the monthly newsletter.",
    responsibilities: "Plan the monthly content calendar\nWrite captions, posts, and newsletter stories\nCover events with photos and short videos\nKeep the brand voice consistent",
    eligibility: "Open to all years. Good writing and a feel for social media storytelling.",
    bonusQuestion: "Share an idea for one social media post that would grow our chapter."
  },
  {
    id: "pr-outreach-lead", name: "PR & Outreach Lead", category: "Outreach", color: "emerald", maxSeats: 1,
    description: "Build bridges beyond the classroom. Connect with sponsors, alumni, partner clubs, and colleges for collaborations.",
    responsibilities: "Reach out to sponsors and partners\nCoordinate with alumni and guest speakers\nRepresent Data Association at inter-college events\nDraft professional proposals and follow-ups",
    eligibility: "Open to 2nd and 3rd year students with confident communication skills.",
    bonusQuestion: "Who would you approach first for a sponsorship, and what would you offer them?"
  },
  {
    id: "events-coordinator", name: "Events Coordinator", category: "Operations", color: "indigo", maxSeats: 2,
    description: "Bring people together. Plan and run workshops, tech talks, and community meetups from first idea to final feedback form.",
    responsibilities: "Own the annual event calendar\nCoordinate speakers, venues, and volunteers\nRun event-day operations and hosting\nCollect feedback and publish event reports",
    eligibility: "Open to all years. Prior volunteering experience is a plus.",
    bonusQuestion: "What is one event you would love to organise for our members?"
  },
  {
    id: "documentation-lead", name: "Documentation Lead", category: "Knowledge", color: "slate", maxSeats: 1,
    description: "Keep the association's memory sharp. Maintain reports, meeting minutes, member records, and the knowledge repository.",
    responsibilities: "Record meeting minutes and action items\nMaintain reports and official records\nBuild a reusable knowledge base\nSupport leads with documentation templates",
    eligibility: "Open to all years. Clear writing and attention to detail matter most.",
    bonusQuestion: "How would you keep event documentation useful six months later?"
  }
].map((r, i) => ({ ...r, isOpen: true, displayOrder: i + 1 }));

const DEFAULT_SETTINGS = {
  orgName: "Data Association",
  portalTitle: "Core Team Nomination Portal",
  cycleYear: "2026–27",
  subtitle: "Department of Data Science · Official Core Team Selections",
  tagline: "Lead the next chapter of Data Association.",
  logoUrl: "",
  juniorSelfNominationOpen: true,
  juniorDeadline: "",
  seniorNominationOpen: true,
  seniorDeadline: "",
  maxRolesPerJunior: 0,
  maxEndorsementsPerSeniorPerRole: 0,
  publishFinalTeam: false,
  formFields: {
    yearSemester: false,
    branchSection: false,
    phone: false,
    email: false,
    portfolioUrl: false,
    reason: false,
    rating: false,
    bonusQuestion: false
  }
};

const FORM_FIELD_DEFS = [
  { key: "yearSemester", label: "Year / Semester", desc: "Show an optional Year / Semester field." },
  { key: "branchSection", label: "Branch / Section", desc: "Show an optional Branch / Section field." },
  { key: "phone", label: "Phone / WhatsApp", desc: "Show an optional phone or WhatsApp number field." },
  { key: "email", label: "Email Address", desc: "Show an optional email field." },
  { key: "portfolioUrl", label: "Portfolio / Drive / GitHub URL", desc: "Show an optional https:// portfolio link field." },
  { key: "reason", label: "Reason / Suitability Pitch", desc: "Show an optional short pitch text area to juniors." },
  { key: "rating", label: "1–5 Rating Stars (for Seniors)", desc: "Let verified seniors add an optional 1–5 rating to nominations and endorsements." },
  { key: "bonusQuestion", label: "Role-Specific Bonus Question", desc: "Show each role's custom question inside the junior application form." }
];

const OPTIONAL_FIELD_LABELS = {
  yearSemester: "Year / Semester",
  branchSection: "Branch / Section",
  phone: "Phone / WhatsApp",
  email: "Email",
  portfolioUrl: "Portfolio URL",
  reason: "Suitability Pitch",
  bonusAnswer: "Bonus Answer"
};

const STATUS_LABELS = {
  pending: "Pending",
  applied: "Applied",
  nominated: "Nominated",
  shortlisted: "Shortlisted",
  interview: "Interview",
  selected: "Selected",
  waitlisted: "Waitlisted",
  rejected: "Rejected"
};
const STATUS_ORDER = { selected: 0, interview: 1, shortlisted: 2, waitlisted: 3, nominated: 4, applied: 5, rejected: 6, pending: 7 };
const ADMIN_STATUS_OPTIONS = ["pending", "shortlisted", "interview", "selected", "waitlisted", "rejected"];
const SOURCE_LABELS = {
  self: "Junior Self-Applied",
  senior: "Senior Nominated",
  both: "Both"
};

/* --------------------------------------------------------------------------
   2. Small shared helpers
   -------------------------------------------------------------------------- */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clone = (value) => (typeof structuredClone === "function" ? structuredClone(value) : JSON.parse(JSON.stringify(value)));

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function icon(name, cls = "icon") {
  return `<i data-lucide="${esc(name)}" class="${esc(cls)}" aria-hidden="true"></i>`;
}

function normalizeRoll(value) {
  return String(value || "").trim().toUpperCase().replace(/\s+/g, "");
}

function normalizeName(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function slugify(value) {
  const s = String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "senior";
}

function seniorKeyFor(label) {
  return "named-" + slugify(label).slice(0, 60);
}
function masterSeniorKey(name) {
  return "master-" + slugify(name).slice(0, 60);
}

function safeHttpUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.href;
  } catch {
    return "";
  }
}

function toMillis(value) {
  if (!value) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const t = Date.parse(value);
    return Number.isNaN(t) ? 0 : t;
  }
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.toDate === "function") return value.toDate().getTime();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  return 0;
}

function formatDate(value, withTime = false) {
  const ms = toMillis(value);
  if (!ms) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric", month: "short", year: "numeric",
      ...(withTime ? { hour: "numeric", minute: "2-digit" } : {})
    }).format(new Date(ms));
  } catch {
    return "—";
  }
}

function formatDeadline(value) {
  if (!value) return "";
  const d = new Date(String(value) + "T23:59:59");
  if (Number.isNaN(d.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(d);
  } catch {
    return String(value);
  }
}

function windowOpen(openFlag, deadline) {
  if (!openFlag) return false;
  if (!deadline) return true;
  const end = new Date(String(deadline) + "T23:59:59");
  if (Number.isNaN(end.getTime())) return true;
  return Date.now() <= end.getTime();
}
function juniorWindow(settings) {
  return windowOpen(settings.juniorSelfNominationOpen, settings.juniorDeadline);
}
function seniorWindow(settings) {
  return windowOpen(settings.seniorNominationOpen, settings.seniorDeadline);
}

function mergeSettings(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  return {
    ...DEFAULT_SETTINGS,
    ...source,
    formFields: { ...DEFAULT_SETTINGS.formFields, ...(source.formFields || {}) }
  };
}

function cleanSettingsForSave(settings) {
  const clean = { ...settings };
  delete clean.__missing;
  return clean;
}

function initials(name) {
  const parts = normalizeName(name).split(" ").filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function roleIcon(role) {
  if (ROLE_ICONS[role.id]) return ROLE_ICONS[role.id];
  let sum = 0;
  for (const ch of String(role.id || role.name || "")) sum += ch.charCodeAt(0);
  return EXTRA_ROLE_ICONS[sum % EXTRA_ROLE_ICONS.length];
}

function roleAccent(role) {
  return ACCENTS.includes(role?.color) ? role.color : "indigo";
}

function sortRoles(roles) {
  return [...roles].sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0) || String(a.name).localeCompare(String(b.name)));
}

function fmtError(error) {
  const code = String(error?.code || "");
  const raw = String(error?.message || error || "Something went wrong.");
  if (code.includes("permission-denied") || raw.includes("Missing or insufficient permissions")) {
    return "Permission denied. Check that the Firestore rules are published and that this action is allowed.";
  }
  if (code.includes("unavailable") || raw.includes("offline") || code.includes("network-request-failed")) {
    return "Network error. Check your internet connection and try again.";
  }
  if (code.includes("failed-precondition")) return "Firestore needs a setup step. Check the README and try again.";
  if (code.includes("popup-closed-by-user") || code.includes("cancelled-popup-request")) return "Google sign-in was cancelled.";
  if (code.includes("popup-blocked")) return "The sign-in pop-up was blocked. Allow pop-ups for this site and try again.";
  if (code.includes("account-exists-with-different-credential")) return "This email already uses another sign-in method. Use Email & Password instead.";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) return "Incorrect email or password.";
  if (code.includes("invalid-email")) return "Enter a valid email address.";
  if (code.includes("too-many-requests")) return "Too many attempts. Wait a few minutes and try again.";
  if (code.includes("unauthorized-domain")) return "This domain is not authorized for sign-in. Add it in Firebase Authentication > Settings > Authorized domains.";
  if (code.includes("operation-not-allowed")) return "This sign-in method is disabled in Firebase Authentication.";
  if (raw.includes("Failed to fetch dynamically imported module")) return "Could not load Firebase SDK. Check your internet connection and reload.";
  return raw;
}

function storageGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function storageSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage may be blocked */ }
}
function sessionGet(key, fallback = null) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function sessionSet(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

async function sha256Hex(input) {
  if (!globalThis.crypto || !globalThis.crypto.subtle) {
    throw new Error("Secure context required for PIN hashing. Open the portal over https:// or localhost.");
  }
  const bytes = new TextEncoder().encode(String(input));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPin(pin) {
  return sha256Hex(String(pin || "").trim().toUpperCase());
}

function generatePin(length = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join("");
}

function randomId(prefix) {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return prefix + "-" + Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 6);
}

function buildPublicSummary(publish, roles, selections) {
  const published = Boolean(publish);
  const roleRows = [];
  if (published) {
    for (const role of sortRoles(roles)) {
      const seenRolls = new Set();
      const members = selections
        .filter((s) => s.roleId === role.id && s.status === "selected")
        .filter((s) => {
          const key = normalizeRoll(s.rollNoNormalized);
          if (!key || seenRolls.has(key)) return false;
          seenRolls.add(key);
          return true;
        })
        .map((s) => ({ fullName: s.fullName || "", rollNoDisplay: s.rollNoDisplay || s.rollNoNormalized || "" }))
        .sort((a, b) => a.fullName.localeCompare(b.fullName));
      if (members.length) {
        roleRows.push({
          roleId: role.id,
          roleName: role.name,
          category: role.category || "",
          color: roleAccent(role),
          members
        });
      }
    }
  }
  return { published, generatedAt: new Date().toISOString(), roles: roleRows };
}

/* --------------------------------------------------------------------------
   3. Demo data seed (localStorage)
   -------------------------------------------------------------------------- */

async function buildDemoState() {
  const ago = (days, hours = 0) => new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString();
  const PINS = {
    master: { code: "DATA2026", label: "Master Senior PIN", isMaster: true, hint: "Default demo master PIN. Shown in the Demo Mode banner." },
    meera: { code: "MEERA26", label: "Dr. Meera Krishnan", isMaster: false, hint: "Demo named PIN for testing." },
    arjun: { code: "ARJUN26", label: "Prof. Arjun Nair", isMaster: false, hint: "Demo named PIN for testing." }
  };
  const pinHashes = {};
  const adminPinRecords = {};
  for (const p of Object.values(PINS)) {
    const hash = await hashPin(p.code);
    pinHashes[hash] = { active: true, isMaster: p.isMaster, label: p.label, updatedAt: ago(9) };
    adminPinRecords[hash] = { label: p.label, isMaster: p.isMaster, active: true, hintNote: p.hint, createdAt: ago(9) };
  }

  const roles = {};
  DEFAULT_ROLES.forEach((r) => { roles[r.id] = { ...r, updatedAt: ago(10) }; });

  const nominations = {};
  const endorsements = {};
  const selections = {};
  const adminPrivateNotes = {};

  const addNom = (roleId, roll, entryKey, data) => {
    const id = `${roleId}__${roll}__${entryKey}`;
    nominations[id] = {
      roleId, rollNoNormalized: roll, rollNoDisplay: roll, bonusAnswer: "", rating: 0,
      optionalFields: {}, createdByUid: "demo-seed", ...data,
      createdAt: data.createdAt || ago(5), updatedAt: data.updatedAt || data.createdAt || ago(5)
    };
  };
  const addEnd = (roleId, roll, seniorKey, data) => {
    const id = `${roleId}__${roll}__${seniorKey}`;
    endorsements[id] = {
      roleId, rollNoNormalized: roll, rating: 0, remark: "", createdByUid: "demo-seed",
      ...data, createdAt: data.createdAt || ago(4), updatedAt: data.updatedAt || data.createdAt || ago(4)
    };
  };
  const addSel = (roleId, roll, fullName, status, daysAgo) => {
    const id = `${roleId}__${roll}`;
    selections[id] = { roleId, rollNoNormalized: roll, rollNoDisplay: roll, fullName, status, updatedBy: "demo.admin@dataassociation.org", updatedAt: ago(daysAgo) };
  };

  // 1. Aarav Mehta — Design Lead (self + two senior nominations + one endorsement)
  addNom("design-lead", "23A91A0501", "self", {
    fullName: "Aarav Mehta", source: "junior_self", nominatorName: "", seniorKey: "",
    reason: "I sketch posters for every class event and want to give Data Association a bold, consistent visual voice.",
    optionalFields: {
      yearSemester: "III Year · Semester VI", branchSection: "CSE · Section A",
      phone: "+91 98765 43210", email: "aarav.mehta@example.edu", portfolioUrl: "https://github.com/example-aarav"
    },
    createdAt: ago(7)
  });
  addNom("design-lead", "23A91A0501", "sr_named-dr-meera-krishnan", {
    fullName: "Aarav Mehta", source: "senior_nom", nominatorName: "Dr. Meera Krishnan", seniorKey: "named-dr-meera-krishnan",
    rating: 5, reason: "Delivered the fest identity pack on time and handled three rounds of feedback calmly.", createdAt: ago(6)
  });
  addNom("design-lead", "23A91A0501", "sr_named-prof-arjun-nair", {
    fullName: "Aarav Mehta", source: "senior_nom", nominatorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair",
    rating: 4, reason: "Strong eye for typography and a reliable teammate.", createdAt: ago(5)
  });
  addEnd("design-lead", "23A91A0501", "named-dr-meera-krishnan", {
    seniorName: "Dr. Meera Krishnan", seniorKey: "named-dr-meera-krishnan", rating: 5,
    remark: "Portfolio shows real ownership, not just decoration.", createdAt: ago(4)
  });
  addSel("design-lead", "23A91A0501", "Aarav Mehta", "selected", 2);
  adminPrivateNotes["design-lead__23A91A0501"] = {
    note: "Strong portfolio. Confirm availability for weekly design reviews before the handover.", updatedBy: "demo.admin@dataassociation.org", updatedAt: ago(2)
  };

  // 2. Diya Sharma — Technical Lead
  addNom("technical-lead", "23A91A0502", "self", {
    fullName: "Diya Sharma", source: "junior_self", nominatorName: "", seniorKey: "",
    reason: "I have led two web projects and enjoy breaking down hard topics into friendly workshops.",
    optionalFields: {
      yearSemester: "III Year · Semester VI", branchSection: "IT · Section B",
      email: "diya.sharma@example.edu", portfolioUrl: "https://github.com/example-diya"
    },
    createdAt: ago(7)
  });
  addNom("technical-lead", "23A91A0502", "sr_named-dr-meera-krishnan", {
    fullName: "Diya Sharma", source: "senior_nom", nominatorName: "Dr. Meera Krishnan", seniorKey: "named-dr-meera-krishnan",
    rating: 5, reason: "She mentored first-year students through their first hackathon with patience and clarity.", createdAt: ago(6)
  });
  addEnd("technical-lead", "23A91A0502", "named-prof-arjun-nair", {
    seniorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair", rating: 4,
    remark: "Solid fundamentals and good documentation habits.", createdAt: ago(4)
  });
  addSel("technical-lead", "23A91A0502", "Diya Sharma", "selected", 2);

  // 3. Ananya Rao — Data & Analytics Lead
  addNom("data-analytics-lead", "23A91A0504", "self", {
    fullName: "Ananya Rao", source: "junior_self", nominatorName: "", seniorKey: "",
    reason: "I built a dashboard for our department library and want to run practical analytics circles this year.",
    optionalFields: { yearSemester: "III Year · Semester VI", branchSection: "AI & DS · Section A", email: "ananya.rao@example.edu" },
    createdAt: ago(6)
  });
  addNom("data-analytics-lead", "23A91A0504", "sr_named-prof-arjun-nair", {
    fullName: "Ananya Rao", source: "senior_nom", nominatorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair",
    rating: 4, reason: "Curious analyst who explains findings clearly to non-technical audiences.", createdAt: ago(5)
  });
  addEnd("data-analytics-lead", "23A91A0504", "named-dr-meera-krishnan", {
    seniorName: "Dr. Meera Krishnan", seniorKey: "named-dr-meera-krishnan", rating: 5,
    remark: "Her library dashboard saved the staff hours every week.", createdAt: ago(4)
  });
  addSel("data-analytics-lead", "23A91A0504", "Ananya Rao", "selected", 2);

  // 4. Rohan Iyer — Logistics Lead + Documentation Lead
  addNom("logistics-lead", "23A91A0503", "self", {
    fullName: "Rohan Iyer", source: "junior_self", nominatorName: "", seniorKey: "",
    reason: "I enjoy planning the details others miss. I handled transport and food for the last two department trips.",
    optionalFields: { yearSemester: "II Year · Semester IV", branchSection: "CSE · Section C" },
    createdAt: ago(6)
  });
  addNom("logistics-lead", "23A91A0503", "sr_named-prof-arjun-nair", {
    fullName: "Rohan Iyer", source: "senior_nom", nominatorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair",
    rating: 4, reason: "Dependable with vendors and keeps the team calm when plans change.", createdAt: ago(4)
  });
  addEnd("logistics-lead", "23A91A0503", "named-dr-meera-krishnan", {
    seniorName: "Dr. Meera Krishnan", seniorKey: "named-dr-meera-krishnan", rating: 4,
    remark: "Handled inventory for the workshop without a single missing kit.", createdAt: ago(3)
  });
  addSel("logistics-lead", "23A91A0503", "Rohan Iyer", "shortlisted", 2);
  addNom("documentation-lead", "23A91A0503", "sr_named-prof-arjun-nair", {
    fullName: "Rohan Iyer", source: "senior_nom", nominatorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair",
    rating: 3, reason: "His workshop notes were clear and easy to reuse.", createdAt: ago(3)
  });
  addSel("documentation-lead", "23A91A0503", "Rohan Iyer", "interview", 2);

  // 5. Kabir Singh — Content & Media Lead
  addNom("content-media-lead", "23A91A0505", "self", {
    fullName: "Kabir Singh", source: "junior_self", nominatorName: "", seniorKey: "",
    reason: "I run a small campus photo page and love turning events into stories people actually share.",
    optionalFields: { branchSection: "ECE · Section A", portfolioUrl: "https://example.com/kabir-media" },
    createdAt: ago(5)
  });
  addEnd("content-media-lead", "23A91A0505", "named-prof-arjun-nair", {
    seniorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair", rating: 4,
    remark: "Creative captions and quick turnaround on event photos.", createdAt: ago(3)
  });
  addSel("content-media-lead", "23A91A0505", "Kabir Singh", "selected", 2);

  // 6. Ishita Verma — PR & Outreach Lead (senior nominated)
  addNom("pr-outreach-lead", "23A91A0506", "sr_named-dr-meera-krishnan", {
    fullName: "Ishita Verma", source: "senior_nom", nominatorName: "Dr. Meera Krishnan", seniorKey: "named-dr-meera-krishnan",
    rating: 5, reason: "Confident speaker who already brought two partner colleges into our last inter-college meet.", createdAt: ago(4)
  });
  addEnd("pr-outreach-lead", "23A91A0506", "named-prof-arjun-nair", {
    seniorName: "Prof. Arjun Nair", seniorKey: "named-prof-arjun-nair", rating: 4,
    remark: "Clear plan for sponsor outreach and follow-ups.", createdAt: ago(3)
  });

  const state = {
    version: DEMO_VERSION,
    settings: { ...mergeSettings({}), updatedAt: ago(10) },
    roles,
    nominations,
    endorsements,
    selections,
    adminPrivateNotes,
    pinHashes,
    adminPinRecords,
    seniorSessions: {},
    admins: {},
    publicSummary: { published: buildPublicSummary(false, Object.values(roles), []) },
    meta: { masterCode: "DATA2026", seededAt: ago(10) }
  };
  return state;
}

/* --------------------------------------------------------------------------
   4. Demo adapter (localStorage) — same interface as CloudAdapter
   -------------------------------------------------------------------------- */

class DemoAdapter {
  constructor() {
    this.isDemo = true;
    this.state = null;
    this.session = null;
  }

  _save() { storageSet(DEMO_KEY, this.state); }
  _saveSession() { storageSet(DEMO_SESSION_KEY, this.session); }
  _now() { return new Date().toISOString(); }
  _uid() { return this.session.admin ? this.session.admin.uid : this.session.anonUid; }

  async init() {
    let saved = storageGet(DEMO_KEY, null);
    if (!saved || saved.version !== DEMO_VERSION) {
      saved = await buildDemoState();
      this.state = saved;
      this._save();
    } else {
      this.state = saved;
    }
    // Make sure newly added keys exist after updates.
    this.state.seniorSessions ||= {};
    this.state.pinHashes ||= {};
    this.state.adminPinRecords ||= {};
    this.state.admins ||= {};
    this.state.adminPrivateNotes ||= {};
    this.state.roles ||= {};
    this.state.settings = mergeSettings(this.state.settings);

    this.session = storageGet(DEMO_SESSION_KEY, null);
    if (!this.session || typeof this.session.anonUid !== "string") {
      this.session = { anonUid: randomId("demo"), admin: null };
      this._saveSession();
    }
  }

  getDemoMasterCode() { return this.state.meta?.masterCode || ""; }

  async getAuthUser() {
    if (this.session.admin) {
      return {
        uid: this.session.admin.uid, email: this.session.admin.email,
        displayName: this.session.admin.name, emailVerified: true, isAnonymous: false
      };
    }
    return { uid: this.session.anonUid, email: null, displayName: "Junior Applicant", emailVerified: false, isAnonymous: true };
  }
  async ensureAnonymous() { return this.getAuthUser(); }

  async enterDemoAdmin() {
    this.session.admin = { uid: "demo-admin", email: "demo.admin@dataassociation.org", name: "Demo Administrator" };
    this._saveSession();
    return this.getAuthUser();
  }

  async signOut() {
    const uid = this._uid();
    delete this.state.seniorSessions[uid];
    delete this.state.seniorSessions[this.session.anonUid];
    this.session.admin = null;
    this._saveSession();
    this._save();
  }

  async signInWithGoogle() { throw new Error("Google sign-in is disabled in Demo Mode. Use “Enter Demo Admin”."); }
  async signInWithEmail() { throw new Error("Email sign-in is disabled in Demo Mode. Use “Enter Demo Admin”."); }
  async sendVerificationEmail() { return true; }
  async sendPasswordReset() { throw new Error("Password reset is disabled in Demo Mode."); }
  async reloadAuthUser() { return this.getAuthUser(); }
  async checkAdmin(user) { return Boolean(user && user.uid === "demo-admin"); }

  async getSettings() {
    return { ...clone(mergeSettings(this.state.settings)) };
  }
  async saveSettings(settings) {
    this.state.settings = mergeSettings({ ...cleanSettingsForSave(settings), updatedAt: this._now() });
    this._save();
    return clone(this.state.settings);
  }

  async listRoles() { return clone(sortRoles(Object.values(this.state.roles))); }
  async saveRole(role) {
    const doc = { ...role, updatedAt: this._now() };
    this.state.roles[doc.id] = doc;
    this._save();
    return clone(doc);
  }
  async deleteRole(roleId, related = {}) {
    delete this.state.roles[roleId];
    for (const id of related.nominationIds || []) delete this.state.nominations[id];
    for (const id of related.endorsementIds || []) delete this.state.endorsements[id];
    for (const id of related.selectionIds || []) delete this.state.selections[id];
    for (const id of related.noteIds || []) delete this.state.adminPrivateNotes[id];
    this._save();
  }
  async reorderRoles(orderedIds) {
    orderedIds.forEach((id, index) => {
      if (this.state.roles[id]) {
        this.state.roles[id].displayOrder = index + 1;
        this.state.roles[id].updatedAt = this._now();
      }
    });
    this._save();
  }
  async seedDefaultRoles() {
    let maxOrder = Math.max(0, ...Object.values(this.state.roles).map((r) => Number(r.displayOrder) || 0));
    let added = 0;
    for (const base of DEFAULT_ROLES) {
      if (this.state.roles[base.id]) continue;
      maxOrder += 1;
      this.state.roles[base.id] = { ...base, displayOrder: maxOrder, updatedAt: this._now() };
      added += 1;
    }
    this._save();
    return added;
  }

  async loadResults() {
    const withId = (map) => clone(Object.entries(map).map(([id, rec]) => ({ id, ...rec })));
    return {
      nominations: withId(this.state.nominations),
      endorsements: withId(this.state.endorsements),
      selections: withId(this.state.selections)
    };
  }
  async loadAdminNotes() { return clone(Object.entries(this.state.adminPrivateNotes).map(([id, rec]) => ({ id, ...rec }))); }

  async submitJuniorApplications(roleIds, base) {
    if (!juniorWindow(this.state.settings)) throw new Error("Junior self-nomination is currently closed.");
    const created = [];
    const duplicates = [];
    for (const roleId of roleIds) {
      const role = this.state.roles[roleId];
      if (!role || !role.isOpen) continue;
      const id = `${roleId}__${base.rollNoNormalized}__self`;
      if (this.state.nominations[id]) {
        duplicates.push({ roleId, roleName: role.name, id });
        continue;
      }
      const now = this._now();
      const doc = {
        roleId, fullName: base.fullName, rollNoDisplay: base.rollNoNormalized,
        rollNoNormalized: base.rollNoNormalized, source: "junior_self", nominatorName: "",
        seniorKey: "", reason: base.reason || "", rating: 0, bonusAnswer: base.bonusAnswerByRole?.[roleId] || "",
        optionalFields: base.optionalFields || {}, createdByUid: this._uid(), createdAt: now, updatedAt: now
      };
      this.state.nominations[id] = { id, ...doc };
      created.push({ roleId, roleName: role.name, id, doc });
    }
    if (created.length) this._save();
    return { created, duplicates };
  }

  async seniorNominate(payload) {
    if (!seniorWindow(this.state.settings)) throw new Error("Senior nominations are currently closed.");
    const role = this.state.roles[payload.roleId];
    if (!role || !role.isOpen) throw new Error("This role is not open for nominations.");
    const id = `${payload.roleId}__${payload.rollNoNormalized}__sr_${payload.seniorKey}`;
    if (this.state.nominations[id]) return { duplicate: true, existing: clone(this.state.nominations[id]) };
    const now = this._now();
    const doc = {
      roleId: payload.roleId, fullName: payload.fullName, rollNoDisplay: payload.rollNoDisplay,
      rollNoNormalized: payload.rollNoNormalized, source: "senior_nom", nominatorName: payload.nominatorName,
      seniorKey: payload.seniorKey, reason: payload.reason || "", rating: Number(payload.rating) || 0,
      bonusAnswer: "", optionalFields: {}, createdByUid: this._uid(), createdAt: now, updatedAt: now
    };
    this.state.nominations[id] = { id, ...doc };
    this._save();
    return { duplicate: false, record: { id, ...doc } };
  }

  async saveEndorsement(payload) {
    if (!seniorWindow(this.state.settings)) throw new Error("Senior voting is currently closed.");
    if (!this.state.roles[payload.roleId]) throw new Error("This role no longer exists.");
    const id = `${payload.roleId}__${payload.rollNoNormalized}__${payload.seniorKey}`;
    const existing = this.state.endorsements[id];
    const uid = this._uid();
    if (existing && existing.createdByUid !== uid) {
      throw new Error("Your senior profile has already voted for this candidate from another device. Withdraw it there or ask Admin.");
    }
    const now = this._now();
    const doc = {
      roleId: payload.roleId, rollNoNormalized: payload.rollNoNormalized, seniorName: payload.seniorName,
      seniorKey: payload.seniorKey, rating: Number(payload.rating) || 0, remark: payload.remark || "",
      createdByUid: uid, createdAt: existing?.createdAt || now, updatedAt: now
    };
    this.state.endorsements[id] = { id, ...doc };
    this._save();
    return { id, ...doc, updated: Boolean(existing) };
  }

  async deleteNomination(id) {
    const rec = this.state.nominations[id];
    if (!rec) return;
    const user = await this.getAuthUser();
    const admin = await this.checkAdmin(user);
    if (!admin && !(rec.source === "senior_nom" && rec.createdByUid === user.uid && seniorWindow(this.state.settings))) {
      throw new Error("You can only remove your own senior nomination while the senior window is open.");
    }
    delete this.state.nominations[id];
    this._save();
  }

  async deleteEndorsement(id) {
    const rec = this.state.endorsements[id];
    if (!rec) return;
    const user = await this.getAuthUser();
    const admin = await this.checkAdmin(user);
    if (!admin && !(rec.createdByUid === user.uid && seniorWindow(this.state.settings))) {
      throw new Error("You can only remove your own endorsement while the senior window is open.");
    }
    delete this.state.endorsements[id];
    this._save();
  }

  async saveSelection(roleId, rollNoNormalized, info, status) {
    const id = `${roleId}__${rollNoNormalized}`;
    if (!status || status === "pending") {
      delete this.state.selections[id];
      this._save();
      return null;
    }
    const user = await this.getAuthUser();
    const doc = {
      roleId, rollNoNormalized, fullName: info.fullName || "", rollNoDisplay: info.rollNoDisplay || rollNoNormalized,
      status, updatedBy: user.email || user.uid, updatedAt: this._now()
    };
    this.state.selections[id] = { id, ...doc };
    this._save();
    return { id, ...doc };
  }

  async saveNote(roleId, rollNoNormalized, note) {
    const id = `${roleId}__${rollNoNormalized}`;
    const text = String(note || "").trim();
    if (!text) {
      delete this.state.adminPrivateNotes[id];
      this._save();
      return null;
    }
    const user = await this.getAuthUser();
    this.state.adminPrivateNotes[id] = { note: text, updatedBy: user.email || user.uid, updatedAt: this._now() };
    this._save();
    return { id, ...this.state.adminPrivateNotes[id] };
  }

  async mergeRollNumbers(primaryRoll, secondaryRoll) {
    const primary = normalizeRoll(primaryRoll);
    const secondary = normalizeRoll(secondaryRoll);
    if (!primary || !secondary || primary === secondary) throw new Error("Choose two different roll numbers to merge.");
    const now = this._now();
    const stats = { nominationsMoved: 0, nominationsMerged: 0, endorsementsMoved: 0, endorsementsMerged: 0, selectionsMoved: 0, selectionsKept: 0, notesMoved: 0, notesKept: 0 };
    const display = Object.values(this.state.nominations).find((n) => n.rollNoNormalized === primary && n.rollNoDisplay)?.rollNoDisplay
      || Object.values(this.state.selections).find((s) => s.rollNoNormalized === primary && s.rollNoDisplay)?.rollNoDisplay || primary;

    for (const [id, n] of Object.entries({ ...this.state.nominations })) {
      if (n.rollNoNormalized !== secondary) continue;
      const prefix = `${n.roleId}__${secondary}__`;
      if (!id.startsWith(prefix)) continue;
      const targetId = `${n.roleId}__${primary}__${id.slice(prefix.length)}`;
      delete this.state.nominations[id];
      if (this.state.nominations[targetId]) stats.nominationsMerged += 1;
      else { this.state.nominations[targetId] = { ...n, id: targetId, rollNoNormalized: primary, rollNoDisplay: display, updatedAt: now }; stats.nominationsMoved += 1; }
    }
    for (const [id, e] of Object.entries({ ...this.state.endorsements })) {
      if (e.rollNoNormalized !== secondary) continue;
      const prefix = `${e.roleId}__${secondary}__`;
      if (!id.startsWith(prefix)) continue;
      const targetId = `${e.roleId}__${primary}__${id.slice(prefix.length)}`;
      delete this.state.endorsements[id];
      if (this.state.endorsements[targetId]) stats.endorsementsMerged += 1;
      else { this.state.endorsements[targetId] = { ...e, id: targetId, rollNoNormalized: primary, updatedAt: now }; stats.endorsementsMoved += 1; }
    }
    for (const [id, s] of Object.entries({ ...this.state.selections })) {
      if (s.rollNoNormalized !== secondary) continue;
      const targetId = `${s.roleId}__${primary}`;
      delete this.state.selections[id];
      if (this.state.selections[targetId]) stats.selectionsKept += 1;
      else { this.state.selections[targetId] = { ...s, id: targetId, rollNoNormalized: primary, rollNoDisplay: display, updatedAt: now }; stats.selectionsMoved += 1; }
    }
    for (const [id, note] of Object.entries({ ...this.state.adminPrivateNotes })) {
      const cut = id.indexOf("__");
      if (cut < 0 || id.slice(cut + 2) !== secondary) continue;
      const roleId = id.slice(0, cut);
      const targetId = `${roleId}__${primary}`;
      delete this.state.adminPrivateNotes[id];
      if (this.state.adminPrivateNotes[targetId]) stats.notesKept += 1;
      else { this.state.adminPrivateNotes[targetId] = { ...note, updatedAt: now }; stats.notesMoved += 1; }
    }
    this._save();
    return stats;
  }

  async loadPinRecords() {
    return clone(Object.entries(this.state.adminPinRecords).map(([hash, rec]) => ({ hash, ...rec })))
      .sort((a, b) => Number(b.isMaster) - Number(a.isMaster) || toMillis(b.createdAt) - toMillis(a.createdAt));
  }

  async createPin({ code, label, isMaster, hintNote }) {
    const hash = await hashPin(code);
    const existing = this.state.pinHashes[hash];
    if (existing && existing.active) throw new Error("This code is already active. Generate a different code.");
    const cleanLabel = normalizeName(label) || (isMaster ? "Master Senior PIN" : "");
    if (!cleanLabel) throw new Error("Enter the senior's name.");
    if (!isMaster) {
      const duplicate = Object.values(this.state.pinHashes).some((p) => p.active && !p.isMaster && normalizeName(p.label).toLowerCase() === cleanLabel.toLowerCase());
      if (duplicate) throw new Error("An active PIN already exists for this senior name. Revoke the old PIN first or use a clearer label.");
    }
    const now = this._now();
    if (isMaster) {
      for (const [h, rec] of Object.entries(this.state.pinHashes)) {
        if (rec.isMaster && rec.active && h !== hash) {
          rec.active = false; rec.updatedAt = now;
          if (this.state.adminPinRecords[h]) { this.state.adminPinRecords[h].active = false; this.state.adminPinRecords[h].revokedAt = now; }
        }
      }
    }
    this.state.pinHashes[hash] = { active: true, isMaster: Boolean(isMaster), label: cleanLabel, updatedAt: now };
    this.state.adminPinRecords[hash] = {
      label: cleanLabel, isMaster: Boolean(isMaster), active: true,
      hintNote: String(hintNote || "").trim(), createdAt: now, revokedAt: ""
    };
    if (isMaster) this.state.meta.masterCode = String(code).trim().toUpperCase();
    this._save();
    return { hash, record: { hash, ...this.state.adminPinRecords[hash] } };
  }

  async setPinActive(hash, active) {
    const rec = this.state.pinHashes[hash];
    if (!rec) throw new Error("PIN record not found.");
    const now = this._now();
    if (active && rec.isMaster) {
      for (const [h, other] of Object.entries(this.state.pinHashes)) {
        if (other.isMaster && other.active && h !== hash) {
          other.active = false; other.updatedAt = now;
          if (this.state.adminPinRecords[h]) { this.state.adminPinRecords[h].active = false; this.state.adminPinRecords[h].revokedAt = now; }
        }
      }
    }
    rec.active = Boolean(active); rec.updatedAt = now;
    if (this.state.adminPinRecords[hash]) {
      this.state.adminPinRecords[hash].active = Boolean(active);
      if (!active) this.state.adminPinRecords[hash].revokedAt = now;
    }
    this._save();
  }

  async verifySeniorPin(pin, name, seniorRoll) {
    const hash = await hashPin(pin);
    const rec = this.state.pinHashes[hash];
    if (!rec || rec.active !== true) throw new Error("Invalid or inactive Senior PIN. Check the code and try again.");
    const cleanName = normalizeName(name);
    let session;
    if (rec.isMaster) {
      if (!cleanName) throw new Error("Enter your full name to use the Master Senior PIN.");
      session = {
        pinHash: hash, seniorName: cleanName, seniorKey: masterSeniorKey(cleanName),
        seniorRoll: normalizeRoll(seniorRoll), verifiedAt: this._now()
      };
    } else {
      session = {
        pinHash: hash, seniorName: rec.label, seniorKey: seniorKeyFor(rec.label),
        seniorRoll: "", verifiedAt: this._now()
      };
    }
    this.state.seniorSessions[this._uid()] = session;
    this._save();
    return clone(session);
  }

  async getSeniorSession() {
    const uid = this._uid();
    const session = this.state.seniorSessions[uid];
    if (!session) return { valid: false, session: null, reason: "none" };
    const pin = this.state.pinHashes[session.pinHash];
    if (!pin || pin.active !== true) return { valid: false, session: clone(session), reason: "inactive" };
    return { valid: true, session: clone(session), reason: "" };
  }

  async clearSeniorSession() {
    delete this.state.seniorSessions[this._uid()];
    this._save();
  }

  async loadAdmins() { return clone(Object.values(this.state.admins)); }
  async addAdmin(email, name) {
    const clean = normalizeEmail(email);
    this.state.admins[clean] = { email: clean, name: normalizeName(name) || "Co-Admin", addedBy: "demo.admin@dataassociation.org", addedAt: this._now() };
    this._save();
    return clone(this.state.admins[clean]);
  }
  async removeAdmin(email) {
    delete this.state.admins[normalizeEmail(email)];
    this._save();
  }

  async getPublicSummary() {
    const s = this.state.publicSummary?.published;
    return s && s.published !== false ? clone(s) : null;
  }

  async syncPublicSummary(publish, roles, selections) {
    const summary = buildPublicSummary(publish, roles, selections);
    this.state.publicSummary = { published: summary };
    this._save();
    return clone(summary);
  }
}

/* --------------------------------------------------------------------------
   5. Cloud adapter (Firebase Spark) — same interface as DemoAdapter
   -------------------------------------------------------------------------- */

class CloudAdapter {
  constructor() {
    this.isDemo = false;
    this.app = null;
    this.auth = null;
    this.db = null;
    this.m = null;
  }

  _ts() { return this.m.fs.Timestamp.now(); }
  _uid() { return this.auth.currentUser?.uid || null; }

  async init() {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${base}/firebase-app.js`),
      import(`${base}/firebase-auth.js`),
      import(`${base}/firebase-firestore.js`)
    ]);
    this.m = { app: appMod, auth: authMod, fs: fsMod };
    const existing = appMod.getApps().find((a) => a.name === "[DEFAULT]");
    this.app = existing || appMod.initializeApp(firebaseConfig);
    this.auth = authMod.getAuth(this.app);
    this.db = fsMod.getFirestore(this.app);
    if (typeof this.auth.authStateReady === "function") await this.auth.authStateReady();
  }

  _userObject(u) {
    if (!u) return null;
    return {
      uid: u.uid, email: u.email || "", displayName: u.displayName || "",
      emailVerified: Boolean(u.emailVerified), isAnonymous: Boolean(u.isAnonymous)
    };
  }

  async getAuthUser() { return this._userObject(this.auth.currentUser); }

  async ensureAnonymous() {
    if (!this.auth.currentUser) {
      const { signInAnonymously } = this.m.auth;
      await signInAnonymously(this.auth);
    }
    return this.getAuthUser();
  }

  async enterDemoAdmin() { throw new Error("Demo admin is only available in Demo Mode."); }

  async signInWithGoogle() {
    const provider = new this.m.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await this.m.auth.signInWithPopup(this.auth, provider);
    return this.getAuthUser();
  }

  async signInWithEmail(email, password) {
    await this.m.auth.signInWithEmailAndPassword(this.auth, normalizeEmail(email), password);
    return this.getAuthUser();
  }

  async sendVerificationEmail() {
    const u = this.auth.currentUser;
    if (u && !u.emailVerified) await this.m.auth.sendEmailVerification(u);
  }

  async sendPasswordReset(email) {
    await this.m.auth.sendPasswordResetEmail(this.auth, normalizeEmail(email));
  }

  async reloadAuthUser() {
    const u = this.auth.currentUser;
    if (u) {
      await u.reload();
      await u.getIdToken(true);
    }
    return this.getAuthUser();
  }

  async signOut() {
    await this.m.auth.signOut(this.auth);
  }

  async checkAdmin(user) {
    if (!user || !user.email || !user.emailVerified) return false;
    const email = normalizeEmail(user.email);
    if (BOOTSTRAP_ADMIN_EMAILS.map(normalizeEmail).includes(email)) return true;
    try {
      const snap = await this.m.fs.getDoc(this.m.fs.doc(this.db, "admins", email));
      return snap.exists();
    } catch {
      return false;
    }
  }

  async getSettings() {
    const snap = await this.m.fs.getDoc(this.m.fs.doc(this.db, "settings", "general"));
    if (!snap.exists()) return { ...mergeSettings({}), __missing: true };
    return mergeSettings(snap.data());
  }

  async saveSettings(settings) {
    const clean = cleanSettingsForSave(settings);
    const payload = { ...mergeSettings(clean), updatedAt: this._ts() };
    delete payload.__missing;
    await this.m.fs.setDoc(this.m.fs.doc(this.db, "settings", "general"), payload, { merge: true });
    return payload;
  }

  async listRoles() {
    const snap = await this.m.fs.getDocs(this.m.fs.collection(this.db, "roles"));
    return sortRoles(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }

  async saveRole(role) {
    const { id, ...data } = role;
    const payload = { ...data, updatedAt: this._ts() };
    await this.m.fs.setDoc(this.m.fs.doc(this.db, "roles", id), payload);
    return { id, ...payload };
  }

  async deleteRole(roleId, related = {}) {
    const batch = this.m.fs.writeBatch(this.db);
    batch.delete(this.m.fs.doc(this.db, "roles", roleId));
    for (const id of related.nominationIds || []) batch.delete(this.m.fs.doc(this.db, "nominations", id));
    for (const id of related.endorsementIds || []) batch.delete(this.m.fs.doc(this.db, "endorsements", id));
    for (const id of related.selectionIds || []) batch.delete(this.m.fs.doc(this.db, "selections", id));
    for (const id of related.noteIds || []) batch.delete(this.m.fs.doc(this.db, "adminPrivateNotes", id));
    await batch.commit();
  }

  async reorderRoles(orderedIds) {
    const batch = this.m.fs.writeBatch(this.db);
    orderedIds.forEach((id, index) => {
      batch.update(this.m.fs.doc(this.db, "roles", id), { displayOrder: index + 1, updatedAt: this._ts() });
    });
    await batch.commit();
  }

  async seedDefaultRoles() {
    const snap = await this.m.fs.getDocs(this.m.fs.collection(this.db, "roles"));
    const existing = new Map(snap.docs.map((d) => [d.id, d.data()]));
    let maxOrder = Math.max(0, ...Array.from(existing.values()).map((r) => Number(r.displayOrder) || 0));
    const batch = this.m.fs.writeBatch(this.db);
    let added = 0;
    for (const base of DEFAULT_ROLES) {
      if (existing.has(base.id)) continue;
      maxOrder += 1;
      batch.set(this.m.fs.doc(this.db, "roles", base.id), { ...base, displayOrder: maxOrder, updatedAt: this._ts() });
      added += 1;
    }
    if (added) await batch.commit();
    return added;
  }

  _docs(snap) { return snap.docs.map((d) => ({ id: d.id, ...d.data() })); }

  async loadResults() {
    const { collection, getDocs } = this.m.fs;
    const [n, e, s] = await Promise.all([
      getDocs(collection(this.db, "nominations")),
      getDocs(collection(this.db, "endorsements")),
      getDocs(collection(this.db, "selections"))
    ]);
    return { nominations: this._docs(n), endorsements: this._docs(e), selections: this._docs(s) };
  }

  async loadAdminNotes() {
    const snap = await this.m.fs.getDocs(this.m.fs.collection(this.db, "adminPrivateNotes"));
    return this._docs(snap);
  }

  async submitJuniorApplications(roleIds, base) {
    const { doc, getDoc, writeBatch } = this.m.fs;
    const uid = this._uid();
    if (!uid) throw new Error("Your session expired. Reload the page and try again.");
    const created = [];
    const duplicates = [];
    const batch = writeBatch(this.db);
    const now = this._ts();
    for (const roleId of roleIds) {
      const id = `${roleId}__${base.rollNoNormalized}__self`;
      const ref = doc(this.db, "nominations", id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        duplicates.push({ roleId, id });
        continue;
      }
      const payload = {
        roleId, fullName: base.fullName, rollNoDisplay: base.rollNoNormalized,
        rollNoNormalized: base.rollNoNormalized, source: "junior_self", nominatorName: "",
        seniorKey: "", reason: base.reason || "", rating: 0, bonusAnswer: base.bonusAnswerByRole?.[roleId] || "",
        optionalFields: base.optionalFields || {}, createdByUid: uid, createdAt: now, updatedAt: now
      };
      batch.set(ref, payload);
      created.push({ roleId, id, doc: payload });
    }
    if (created.length) await batch.commit();
    return { created, duplicates };
  }

  async seniorNominate(payload) {
    const { doc, getDoc, setDoc } = this.m.fs;
    const uid = this._uid();
    const id = `${payload.roleId}__${payload.rollNoNormalized}__sr_${payload.seniorKey}`;
    const ref = doc(this.db, "nominations", id);
    const existing = await getDoc(ref);
    if (existing.exists()) return { duplicate: true, existing: { id, ...existing.data() } };
    const now = this._ts();
    const record = {
      roleId: payload.roleId, fullName: payload.fullName, rollNoDisplay: payload.rollNoDisplay,
      rollNoNormalized: payload.rollNoNormalized, source: "senior_nom", nominatorName: payload.nominatorName,
      seniorKey: payload.seniorKey, reason: payload.reason || "", rating: Number(payload.rating) || 0,
      bonusAnswer: "", optionalFields: {}, createdByUid: uid, createdAt: now, updatedAt: now
    };
    await setDoc(ref, record);
    return { duplicate: false, record: { id, ...record } };
  }

  async saveEndorsement(payload) {
    const { doc, getDoc, setDoc } = this.m.fs;
    const uid = this._uid();
    const id = `${payload.roleId}__${payload.rollNoNormalized}__${payload.seniorKey}`;
    const ref = doc(this.db, "endorsements", id);
    const existing = await getDoc(ref);
    if (existing.exists() && existing.data().createdByUid !== uid) {
      throw new Error("Your senior profile has already voted for this candidate from another device. Withdraw it there or ask Admin.");
    }
    const now = this._ts();
    const record = {
      roleId: payload.roleId, rollNoNormalized: payload.rollNoNormalized, seniorName: payload.seniorName,
      seniorKey: payload.seniorKey, rating: Number(payload.rating) || 0, remark: payload.remark || "",
      createdByUid: uid, createdAt: existing.exists() ? existing.data().createdAt : now, updatedAt: now
    };
    await setDoc(ref, record);
    return { id, ...record, updated: existing.exists() };
  }

  async deleteNomination(id) { await this.m.fs.deleteDoc(this.m.fs.doc(this.db, "nominations", id)); }
  async deleteEndorsement(id) { await this.m.fs.deleteDoc(this.m.fs.doc(this.db, "endorsements", id)); }

  async saveSelection(roleId, rollNoNormalized, info, status) {
    const { doc, setDoc, deleteDoc } = this.m.fs;
    const id = `${roleId}__${rollNoNormalized}`;
    const ref = doc(this.db, "selections", id);
    if (!status || status === "pending") {
      await deleteDoc(ref);
      return null;
    }
    const user = await this.getAuthUser();
    const record = {
      roleId, rollNoNormalized, fullName: info.fullName || "", rollNoDisplay: info.rollNoDisplay || rollNoNormalized,
      status, updatedBy: user?.email || user?.uid || "", updatedAt: this._ts()
    };
    await setDoc(ref, record);
    return { id, ...record };
  }

  async saveNote(roleId, rollNoNormalized, note) {
    const { doc, setDoc, deleteDoc } = this.m.fs;
    const id = `${roleId}__${rollNoNormalized}`;
    const ref = doc(this.db, "adminPrivateNotes", id);
    const text = String(note || "").trim();
    if (!text) {
      await deleteDoc(ref);
      return null;
    }
    const user = await this.getAuthUser();
    const record = { note: text, updatedBy: user?.email || user?.uid || "", updatedAt: this._ts() };
    await setDoc(ref, record);
    return { id, ...record };
  }

  async mergeRollNumbers(primaryRoll, secondaryRoll, noteIds = []) {
    const { doc, getDoc, getDocs, collection, query, where, writeBatch } = this.m.fs;
    const primary = normalizeRoll(primaryRoll);
    const secondary = normalizeRoll(secondaryRoll);
    if (!primary || !secondary || primary === secondary) throw new Error("Choose two different roll numbers to merge.");
    const now = this._ts();
    const stats = { nominationsMoved: 0, nominationsMerged: 0, endorsementsMoved: 0, endorsementsMerged: 0, selectionsMoved: 0, selectionsKept: 0, notesMoved: 0, notesKept: 0 };
    const [nSnap, eSnap, sSnap] = await Promise.all([
      getDocs(query(collection(this.db, "nominations"), where("rollNoNormalized", "==", secondary))),
      getDocs(query(collection(this.db, "endorsements"), where("rollNoNormalized", "==", secondary))),
      getDocs(query(collection(this.db, "selections"), where("rollNoNormalized", "==", secondary)))
    ]);
    const batch = writeBatch(this.db);
    let ops = 0;

    for (const d of nSnap.docs) {
      const n = d.data();
      const prefix = `${n.roleId}__${secondary}__`;
      if (!d.id.startsWith(prefix)) continue;
      const targetRef = doc(this.db, "nominations", `${n.roleId}__${primary}__${d.id.slice(prefix.length)}`);
      const targetSnap = await getDoc(targetRef);
      batch.delete(d.ref);
      if (targetSnap.exists()) stats.nominationsMerged += 1;
      else { batch.set(targetRef, { ...n, rollNoNormalized: primary, rollNoDisplay: primary, updatedAt: now }); stats.nominationsMoved += 1; }
      ops += 1;
    }
    for (const d of eSnap.docs) {
      const e = d.data();
      const prefix = `${e.roleId}__${secondary}__`;
      if (!d.id.startsWith(prefix)) continue;
      const targetRef = doc(this.db, "endorsements", `${e.roleId}__${primary}__${d.id.slice(prefix.length)}`);
      const targetSnap = await getDoc(targetRef);
      batch.delete(d.ref);
      if (targetSnap.exists()) stats.endorsementsMerged += 1;
      else { batch.set(targetRef, { ...e, rollNoNormalized: primary, updatedAt: now }); stats.endorsementsMoved += 1; }
      ops += 1;
    }
    for (const d of sSnap.docs) {
      const s = d.data();
      const targetRef = doc(this.db, "selections", `${s.roleId}__${primary}`);
      const targetSnap = await getDoc(targetRef);
      batch.delete(d.ref);
      if (targetSnap.exists()) stats.selectionsKept += 1;
      else { batch.set(targetRef, { ...s, rollNoNormalized: primary, rollNoDisplay: primary, updatedAt: now }); stats.selectionsMoved += 1; }
      ops += 1;
    }
    for (const noteId of noteIds) {
      const cut = String(noteId).indexOf("__");
      if (cut < 0 || String(noteId).slice(cut + 2) !== secondary) continue;
      const roleId = String(noteId).slice(0, cut);
      const oldRef = doc(this.db, "adminPrivateNotes", noteId);
      const targetRef = doc(this.db, "adminPrivateNotes", `${roleId}__${primary}`);
      const targetSnap = await getDoc(targetRef);
      const oldSnap = targetSnap.exists() ? null : await getDoc(oldRef);
      batch.delete(oldRef);
      if (targetSnap.exists()) stats.notesKept += 1;
      else if (oldSnap && oldSnap.exists()) { batch.set(targetRef, { ...oldSnap.data(), updatedAt: now }); stats.notesMoved += 1; }
      ops += 1;
    }
    if (ops) await batch.commit();
    return stats;
  }

  async loadPinRecords() {
    const { collection, getDocs } = this.m.fs;
    const snap = await getDocs(collection(this.db, "adminPinRecords"));
    return this._docs(snap).sort((a, b) => Number(b.isMaster) - Number(a.isMaster) || toMillis(b.createdAt) - toMillis(a.createdAt));
  }

  async createPin({ code, label, isMaster, hintNote }) {
    const { doc, getDoc, getDocs, collection, writeBatch } = this.m.fs;
    const hash = await hashPin(code);
    const cleanLabel = normalizeName(label) || (isMaster ? "Master Senior PIN" : "");
    if (!cleanLabel) throw new Error("Enter the senior's name.");
    const pinRef = doc(this.db, "pinHashes", hash);
    const existingPin = await getDoc(pinRef);
    if (existingPin.exists() && existingPin.data().active === true) {
      throw new Error("This code is already active. Generate a different code.");
    }
    const recordsSnap = await getDocs(collection(this.db, "adminPinRecords"));
    const records = this._docs(recordsSnap);
    if (!isMaster) {
      const duplicate = records.some((r) => r.active && !r.isMaster && normalizeName(r.label).toLowerCase() === cleanLabel.toLowerCase());
      if (duplicate) throw new Error("An active PIN already exists for this senior name. Revoke the old PIN first or use a clearer label.");
    }
    const batch = writeBatch(this.db);
    const now = this._ts();
    if (isMaster) {
      for (const r of records) {
        if (r.isMaster && r.active && r.id !== hash) {
          batch.update(doc(this.db, "pinHashes", r.id), { active: false, updatedAt: now });
          batch.update(doc(this.db, "adminPinRecords", r.id), { active: false, revokedAt: now });
        }
      }
    }
    batch.set(pinRef, { active: true, isMaster: Boolean(isMaster), label: cleanLabel, updatedAt: now });
    batch.set(doc(this.db, "adminPinRecords", hash), {
      label: cleanLabel, isMaster: Boolean(isMaster), active: true,
      hintNote: String(hintNote || "").trim(), createdAt: now, revokedAt: ""
    });
    await batch.commit();
    return {
      hash, record: {
        hash, label: cleanLabel, isMaster: Boolean(isMaster), active: true,
        hintNote: String(hintNote || "").trim(), createdAt: now, revokedAt: ""
      }
    };
  }

  async setPinActive(hash, active) {
    const { doc, getDoc, getDocs, collection, writeBatch } = this.m.fs;
    const pinRef = doc(this.db, "pinHashes", hash);
    const pinSnap = await getDoc(pinRef);
    if (!pinSnap.exists()) throw new Error("PIN record not found.");
    const pin = pinSnap.data();
    const batch = writeBatch(this.db);
    const now = this._ts();
    if (active && pin.isMaster) {
      const records = this._docs(await getDocs(collection(this.db, "adminPinRecords")));
      for (const r of records) {
        if (r.isMaster && r.active && r.id !== hash) {
          batch.update(doc(this.db, "pinHashes", r.id), { active: false, updatedAt: now });
          batch.update(doc(this.db, "adminPinRecords", r.id), { active: false, revokedAt: now });
        }
      }
    }
    batch.update(pinRef, { active: Boolean(active), updatedAt: now });
    batch.update(doc(this.db, "adminPinRecords", hash), { active: Boolean(active), ...(active ? {} : { revokedAt: now }) });
    await batch.commit();
  }

  async verifySeniorPin(pin, name, seniorRoll) {
    const { doc, getDoc, setDoc } = this.m.fs;
    if (!this.auth.currentUser) await this.ensureAnonymous();
    const hash = await hashPin(pin);
    const pinSnap = await getDoc(doc(this.db, "pinHashes", hash));
    if (!pinSnap.exists() || pinSnap.data().active !== true) {
      throw new Error("Invalid or inactive Senior PIN. Check the code and try again.");
    }
    const rec = pinSnap.data();
    const cleanName = normalizeName(name);
    let session;
    if (rec.isMaster) {
      if (!cleanName) throw new Error("Enter your full name to use the Master Senior PIN.");
      session = {
        pinHash: hash, seniorName: cleanName, seniorKey: masterSeniorKey(cleanName),
        seniorRoll: normalizeRoll(seniorRoll), verifiedAt: this._ts()
      };
    } else {
      session = {
        pinHash: hash, seniorName: rec.label, seniorKey: seniorKeyFor(rec.label),
        seniorRoll: "", verifiedAt: this._ts()
      };
    }
    const uid = this._uid();
    await setDoc(doc(this.db, "seniorSessions", uid), session);
    return session;
  }

  async getSeniorSession() {
    const { doc, getDoc } = this.m.fs;
    const uid = this._uid();
    if (!uid) return { valid: false, session: null, reason: "none" };
    const sessSnap = await getDoc(doc(this.db, "seniorSessions", uid));
    if (!sessSnap.exists()) return { valid: false, session: null, reason: "none" };
    const session = sessSnap.data();
    let pinExists = false;
    try {
      const pinSnap = await getDoc(doc(this.db, "pinHashes", session.pinHash));
      pinExists = pinSnap.exists() && pinSnap.data().active === true;
    } catch {
      pinExists = false;
    }
    if (!pinExists) return { valid: false, session, reason: "inactive" };
    return { valid: true, session, reason: "" };
  }

  async clearSeniorSession() {
    const uid = this._uid();
    if (uid) await this.m.fs.deleteDoc(this.m.fs.doc(this.db, "seniorSessions", uid));
  }

  async loadAdmins() {
    const snap = await this.m.fs.getDocs(this.m.fs.collection(this.db, "admins"));
    return this._docs(snap);
  }

  async addAdmin(email, name) {
    const clean = normalizeEmail(email);
    const user = await this.getAuthUser();
    const record = { email: clean, name: normalizeName(name) || "Co-Admin", addedBy: user?.email || "", addedAt: this._ts() };
    await this.m.fs.setDoc(this.m.fs.doc(this.db, "admins", clean), record);
    return { id: clean, ...record };
  }

  async removeAdmin(email) {
    await this.m.fs.deleteDoc(this.m.fs.doc(this.db, "admins", normalizeEmail(email)));
  }

  async getPublicSummary() {
    const snap = await this.m.fs.getDoc(this.m.fs.doc(this.db, "publicSummary", "published"));
    if (!snap.exists()) return null;
    const data = snap.data();
    return data.published === false ? null : data;
  }

  async syncPublicSummary(publish, roles, selections) {
    const summary = buildPublicSummary(publish, roles, selections);
    await this.m.fs.setDoc(this.m.fs.doc(this.db, "publicSummary", "published"), summary);
    return summary;
  }
}

/* --------------------------------------------------------------------------
   6. App state, theme, toast, modal, drawer
   -------------------------------------------------------------------------- */

const DEMO = isDemoMode();
const repo = DEMO ? new DemoAdapter() : new CloudAdapter();

const state = {
  demo: DEMO,
  settings: null,
  roles: [],
  user: null,
  admin: { checked: false, signedIn: false, isAdmin: false, email: "", emailVerified: true },
  senior: { checked: false, valid: false, session: null, reason: "none" },
  data: { nominations: [], endorsements: [], selections: [], notes: [], loaded: false, notesLoaded: false },
  pinRecords: [], pinsLoaded: false,
  admins: [], adminsLoaded: false,
  route: { section: "apply", sub: "" },
  modalConfirm: null,
  ui: {
    roleFilter: "all",
    sourceFilter: "all",
    search: "",
    sort: "votes",
    seniorSearch: "",
    seniorRoleFilter: "all",
    candidateSearch: "",
    mergeMode: false,
    mergeSelected: [],
    mergePrimary: "",
    drawer: null,
    receipt: null
  }
};

let routeToken = 0;
let searchDebounce = null;

function refreshIcons(attempt = 0) {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
    return;
  }
  if (attempt < 12) setTimeout(() => refreshIcons(attempt + 1), 150);
}

function applyTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
  $$('button[data-action="toggle-theme"]').forEach((btn) => {
    btn.innerHTML = icon(next === "dark" ? "sun" : "moon", "icon");
    btn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
  });
  refreshIcons();
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  if (saved !== "dark" && saved !== "light") {
    saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  applyTheme(saved);
}

function toggleTheme() {
  applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
}

function toast(message, type = "success") {
  const root = $("#toast-root");
  if (!root) return;
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.setAttribute("role", type === "error" ? "alert" : "status");
  const iconName = type === "error" ? "alert-triangle" : type === "info" ? "info" : "check-circle-2";
  el.innerHTML = `${icon(iconName, "icon")}<span>${esc(message)}</span>`;
  root.appendChild(el);
  refreshIcons();
  setTimeout(() => {
    el.classList.add("leaving");
    setTimeout(() => el.remove(), 230);
  }, type === "error" ? 5200 : 3600);
}

async function copyText(text, successMessage = "Copied to clipboard.") {
  const value = String(text ?? "");
  let copied = false;
  const legacyCopy = () => {
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      ta.style.fontSize = "16px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, value.length);
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  };
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(value); copied = true; } catch { copied = false; }
  }
  if (!copied) copied = legacyCopy();
  if (copied) toast(successMessage, "success");
  else toast("Could not copy automatically. Select and copy the text manually.", "error");
}

function syncOverlayLock() {
  const drawer = $("#drawer-root");
  const modal = $("#modal-root");
  const open = (drawer && !drawer.hidden) || (modal && !modal.hidden);
  document.body.classList.toggle("overlay-open", Boolean(open));
}

function openModal({ title, subtitle = "", body = "", footer = "", size = "", iconName = "" }) {
  const root = $("#modal-root");
  if (!root) return;
  root.innerHTML = `
    <div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal-card ${esc(size)}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-head">
        <div>
          <h3 id="modal-title">${iconName ? icon(iconName, "icon") : ""}${esc(title)}</h3>
          ${subtitle ? `<p>${esc(subtitle)}</p>` : ""}
        </div>
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Close dialog">${icon("x", "icon")}</button>
      </div>
      <div class="modal-body">${body}</div>
      ${footer ? `<div class="modal-foot">${footer}</div>` : ""}
    </div>`;
  root.hidden = false;
  syncOverlayLock();
  refreshIcons();
  setTimeout(() => {
    const target = root.querySelector("[data-autofocus]") || root.querySelector(".modal-body input:not([type=hidden]):not([readonly]), .modal-body select, .modal-body textarea, .modal-foot .btn-primary, .modal-close");
    if (target) target.focus();
  }, 30);
}

function closeModal() {
  const root = $("#modal-root");
  if (!root) return;
  root.hidden = true;
  root.innerHTML = "";
  state.modalConfirm = null;
  syncOverlayLock();
}

function confirmModal({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false, iconName = "alert-triangle", onConfirm }) {
  state.modalConfirm = onConfirm;
  openModal({
    title,
    size: "narrow",
    iconName,
    body: `<p style="font-size:0.92rem">${message}</p>`,
    footer: `<button class="btn btn-secondary" type="button" data-action="close-modal">${esc(cancelLabel)}</button>
      <button class="btn ${danger ? "btn-danger" : "btn-primary"}" type="button" data-action="modal-confirm">${esc(confirmLabel)}</button>`
  });
}

function closeDrawer() {
  const root = $("#drawer-root");
  if (!root) return;
  root.hidden = true;
  root.innerHTML = "";
  state.ui.drawer = null;
  syncOverlayLock();
}

function openDrawer() {
  const root = $("#drawer-root");
  if (!root) return;
  root.hidden = false;
  syncOverlayLock();
  refreshIcons();
}

function openSidebar() {
  $("#sidebar")?.classList.add("open");
  $("#sidebar-overlay")?.classList.add("show");
}
function closeSidebar() {
  $("#sidebar")?.classList.remove("open");
  $("#sidebar-overlay")?.classList.remove("show");
}

function renderBrandMark(target, logoUrl, fallback = "network") {
  if (!target) return;
  const safe = safeHttpUrl(logoUrl);
  target.innerHTML = safe
    ? `<img src="${esc(safe)}" alt="Organization logo" loading="lazy" />`
    : icon(fallback, "icon");
}

function renderDemoBanner() {
  const root = $("#demo-banner-root");
  if (!root) return;
  let dismissed = false;
  try { dismissed = sessionStorage.getItem(BANNER_KEY) === "1"; } catch { /* ignore */ }
  if (!state.demo || dismissed) {
    root.innerHTML = "";
    return;
  }
  const code = repo.getDemoMasterCode();
  root.innerHTML = `
    <div class="demo-banner" role="status">
      <span>${icon("flask-conical", "icon icon-sm")}</span>
      <span><strong>Demo Mode active</strong> — data is saved locally in your browser.${code ? ` Master Senior PIN: <code>${esc(code)}</code>` : ""}</span>
      <span class="demo-actions">
        <button class="btn" type="button" data-action="demo-admin">${icon("shield-check", "icon icon-sm")} Enter Demo Admin</button>
      </span>
      <button class="banner-close" type="button" data-action="dismiss-demo-banner" aria-label="Dismiss Demo Mode banner">${icon("x", "icon icon-sm")}</button>
    </div>`;
  refreshIcons();
}

/* --------------------------------------------------------------------------
   7. Data cache and tally engine
   -------------------------------------------------------------------------- */

async function loadPublicData(force = false) {
  if (!force && state.settings && state.roles.length) return;
  const [rawSettings, roles] = await Promise.all([repo.getSettings(), repo.listRoles()]);
  state.settings = mergeSettings(rawSettings);
  if (rawSettings && rawSettings.__missing) state.settings.__missing = true;
  state.roles = sortRoles(roles);
}

async function ensureProtected(force = false) {
  if (force || !state.data.loaded) {
    const res = await repo.loadResults();
    state.data.nominations = res.nominations || [];
    state.data.endorsements = res.endorsements || [];
    state.data.selections = res.selections || [];
    state.data.loaded = true;
    if (!state.admin.isAdmin) {
      state.data.notes = [];
      state.data.notesLoaded = false;
    }
  }
  if (state.admin.isAdmin && (force || !state.data.notesLoaded)) {
    state.data.notes = await repo.loadAdminNotes();
    state.data.notesLoaded = true;
  }
}

function invalidateData() {
  state.data.loaded = false;
  state.data.notesLoaded = false;
}

function buildCandidates({ roles = state.roles, nominations = state.data.nominations, endorsements = state.data.endorsements, selections = state.data.selections, notes = state.data.notes } = {}) {
  const roleMap = new Map(roles.map((r) => [r.id, r]));
  const noteMap = new Map((notes || []).map((n) => [n.id, n]));
  const map = new Map();

  const ensure = (roleId, rawRoll) => {
    const roll = normalizeRoll(rawRoll);
    if (!roll || !roleMap.has(roleId)) return null;
    const key = `${roleId}__${roll}`;
    if (!map.has(key)) {
      const role = roleMap.get(roleId);
      map.set(key, {
        key, roleId, role, roleName: role.name, rollNoNormalized: roll, rollNoDisplay: roll,
        fullName: "", names: [], nominations: [], endorsements: [], selection: null,
        note: noteMap.get(key) || null, activity: []
      });
    }
    return map.get(key);
  };

  const sortedNoms = [...(nominations || [])].sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
  for (const nom of sortedNoms) {
    const c = ensure(nom.roleId, nom.rollNoNormalized);
    if (!c) continue;
    c.nominations.push(nom);
    const nm = normalizeName(nom.fullName);
    if (nm) {
      c.fullName = nm;
      if (!c.names.some((n) => n.toLowerCase() === nm.toLowerCase())) c.names.push(nm);
    }
    if (nom.rollNoDisplay) c.rollNoDisplay = nom.rollNoDisplay;
  }

  for (const sel of selections || []) {
    const c = ensure(sel.roleId, sel.rollNoNormalized);
    if (!c) continue;
    c.selection = sel;
    if (sel.fullName) c.fullName = normalizeName(sel.fullName);
    if (sel.rollNoDisplay) c.rollNoDisplay = sel.rollNoDisplay;
  }

  for (const end of endorsements || []) {
    const c = ensure(end.roleId, end.rollNoNormalized);
    if (!c) continue;
    c.endorsements.push(end);
  }

  const candidates = [];
  for (const c of map.values()) {
    const selfNoms = c.nominations.filter((n) => n.source === "junior_self");
    const seniorNoms = c.nominations.filter((n) => n.source === "senior_nom");
    c.selfApplied = selfNoms.length > 0;
    c.seniorNominated = seniorNoms.length > 0 || c.endorsements.length > 0;
    c.sourceType = c.selfApplied && c.seniorNominated ? "both" : c.seniorNominated ? "senior" : "self";
    if (!c.fullName) c.fullName = "Unnamed Candidate";
    c.rollNoDisplay = c.rollNoDisplay || c.rollNoNormalized;
    c.selfNoms = selfNoms;
    c.seniorNoms = seniorNoms;
    c.selfNom = selfNoms[selfNoms.length - 1] || null;
    c.seniorNominationCount = seniorNoms.length;
    c.endorsementCount = c.endorsements.length;
    const voiceKeys = new Set();
    for (const n of seniorNoms) if (n.seniorKey) voiceKeys.add(n.seniorKey);
    for (const e of c.endorsements) if (e.seniorKey) voiceKeys.add(e.seniorKey);
    c.totalVotes = voiceKeys.size;
    const ratings = [...seniorNoms, ...c.endorsements].map((r) => Number(r.rating) || 0).filter((r) => r > 0);
    c.ratingCount = ratings.length;
    c.avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    c.selectionStatus = c.selection?.status || "pending";
    c.derivedStatus = c.selectionStatus !== "pending" ? c.selectionStatus : c.seniorNominated ? "nominated" : "applied";
    c.maxSeats = Number(c.role?.maxSeats) || 0;

    const activity = [];
    for (const n of seniorNoms) {
      activity.push({
        type: "nomination", seniorName: n.nominatorName || "Senior", seniorKey: n.seniorKey || "",
        rating: Number(n.rating) || 0, remark: n.reason || "", createdAt: n.createdAt, createdByUid: n.createdByUid || "", id: n.id
      });
    }
    for (const e of c.endorsements) {
      activity.push({
        type: "endorsement", seniorName: e.seniorName || "Senior", seniorKey: e.seniorKey || "",
        rating: Number(e.rating) || 0, remark: e.remark || "", createdAt: e.createdAt, createdByUid: e.createdByUid || "", id: e.id
      });
    }
    activity.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
    c.activity = activity;
    candidates.push(c);
  }

  return candidates.sort((a, b) => {
    const ra = Number(a.role?.displayOrder) || 0;
    const rb = Number(b.role?.displayOrder) || 0;
    return ra - rb || b.totalVotes - a.totalVotes || a.fullName.localeCompare(b.fullName);
  });
}

function roleStats(roles, candidates) {
  const map = new Map();
  let totalSeats = 0;
  let selectedTotal = 0;
  for (const role of roles) {
    const entries = candidates.filter((c) => c.roleId === role.id);
    const selected = entries.filter((c) => c.derivedStatus === "selected").length;
    const maxSeats = Number(role.maxSeats) || 0;
    totalSeats += maxSeats;
    selectedTotal += selected;
    map.set(role.id, { roleId: role.id, entries: entries.length, selected, maxSeats, overfill: selected > maxSeats });
  }
  return { byRole: map, totalSeats, selectedTotal, openSeats: Math.max(0, totalSeats - selectedTotal) };
}

function candidateGroupsByRoll(candidates) {
  const groups = new Map();
  for (const c of candidates) {
    if (!groups.has(c.rollNoNormalized)) groups.set(c.rollNoNormalized, { rollNoNormalized: c.rollNoNormalized, entries: [] });
    groups.get(c.rollNoNormalized).entries.push(c);
  }
  return Array.from(groups.values()).map((g) => {
    g.entries.sort((a, b) => (Number(a.role?.displayOrder) || 0) - (Number(b.role?.displayOrder) || 0));
    g.displayName = g.entries.find((e) => e.selfApplied)?.fullName || g.entries[0]?.fullName || "Unnamed Candidate";
    g.rollNoDisplay = g.entries[0]?.rollNoDisplay || g.rollNoNormalized;
    g.totalVotes = Math.max(0, ...g.entries.map((e) => e.totalVotes));
    g.names = Array.from(new Set(g.entries.flatMap((e) => e.names)));
    return g;
  }).sort((a, b) => a.displayName.localeCompare(b.displayName));
}

function multiRoleConflicts(candidates) {
  const groups = candidateGroupsByRoll(candidates);
  const conflicts = [];
  for (const g of groups) {
    const selected = g.entries.filter((e) => e.derivedStatus === "selected");
    if (selected.length > 1) {
      conflicts.push({ rollNoNormalized: g.rollNoNormalized, fullName: g.displayName, roles: selected.map((s) => s.roleName) });
    }
  }
  return conflicts;
}

function filterAndSortCandidates(candidates, { roleId = "all", source = "all", search = "", sort = "votes" } = {}) {
  const q = String(search || "").trim().toLowerCase();
  let list = candidates.filter((c) => {
    if (roleId !== "all" && c.roleId !== roleId) return false;
    if (source !== "all" && c.sourceType !== source) return false;
    if (q) {
      const hay = `${c.fullName} ${c.rollNoNormalized} ${c.rollNoDisplay} ${(c.names || []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const byName = (a, b) => a.fullName.localeCompare(b.fullName) || (Number(a.role?.displayOrder) || 0) - (Number(b.role?.displayOrder) || 0);
  if (sort === "avg") list = [...list].sort((a, b) => b.avgRating - a.avgRating || b.totalVotes - a.totalVotes || byName(a, b));
  else if (sort === "name") list = [...list].sort(byName);
  else if (sort === "status") list = [...list].sort((a, b) => (STATUS_ORDER[a.derivedStatus] ?? 9) - (STATUS_ORDER[b.derivedStatus] ?? 9) || b.totalVotes - a.totalVotes || byName(a, b));
  else list = [...list].sort((a, b) => b.totalVotes - a.totalVotes || b.avgRating - a.avgRating || byName(a, b));
  return list;
}

function statusPill(status, extraClass = "") {
  const label = STATUS_LABELS[status] || STATUS_LABELS.pending;
  return `<span class="status-pill status-${esc(status)} ${extraClass}">${esc(label)}</span>`;
}

function sourceBadge(sourceType) {
  const map = { self: "badge-slate", senior: "badge-indigo", both: "badge-green" };
  const iconMap = { self: "user-check", senior: "award", both: "sparkles" };
  return `<span class="badge ${map[sourceType] || "badge-slate"}">${icon(iconMap[sourceType] || "circle", "icon")}${esc(SOURCE_LABELS[sourceType] || sourceType)}</span>`;
}

/* --------------------------------------------------------------------------
   8. Workspace shell
   -------------------------------------------------------------------------- */

const ADMIN_NAV = [
  { sub: "overview", href: "#/admin", label: "Overview & Results", icon: "layout-dashboard" },
  { sub: "roles", href: "#/admin/roles", label: "Role Manager", icon: "briefcase" },
  { sub: "pins", href: "#/admin/pins", label: "Senior PIN Manager", icon: "key-round" },
  { sub: "candidates", href: "#/admin/candidates", label: "Candidates & Merge", icon: "id-card" },
  { sub: "settings", href: "#/admin/settings", label: "Settings & Form Fields", icon: "sliders-horizontal" },
  { sub: "exports", href: "#/admin/exports", label: "Exports & Announcements", icon: "download" }
];

const ADMIN_TITLES = {
  overview: ["Overview & Results", "Live leaderboard, seat tracker, and selection workflow"],
  roles: ["Role Manager", "Create, edit, reorder, open, close, or remove roles"],
  pins: ["Senior PIN Manager", "Master PIN and individual named senior codes"],
  candidates: ["Candidates & Duplicate Merge", "Master roll-number directory and safe record merge"],
  settings: ["Settings & Form Fields", "Branding, windows, limits, form fields, and co-admins"],
  exports: ["Exports & Announcements", "CSV downloads, printable report, and WhatsApp message"]
};
const SENIOR_TITLES = {
  dashboard: ["Live Results & Nominees", "Every role, every nominee, live tallies"],
  nominate: ["Nominate a Junior", "Add a new candidate or nominate an existing applicant"],
  mine: ["My Nominations & Votes", "Review or remove your own entries"]
};

function brandName() { return state.settings?.orgName || "Data Association"; }

function renderShell(mode, title, subtitle) {
  const settings = state.settings || mergeSettings({});
  const logo = settings.logoUrl || "";
  renderBrandMark($("#side-brand-mark"), logo, "network");
  const nameEl = $("#side-brand-name");
  if (nameEl) nameEl.textContent = brandName();
  const subEl = $("#side-brand-sub");
  if (subEl) subEl.textContent = settings.portalTitle || "Nomination Portal";

  const nav = $("#side-nav");
  const foot = $("#sidebar-foot");
  if (!nav || !foot) return;

  const route = state.route;
  let navHtml = "";
  let footHtml = "";

  if (mode === "admin") {
    navHtml += `<div class="nav-section-label">Admin Command Center</div>`;
    for (const item of ADMIN_NAV) {
      const active = route.sub === item.sub || (item.sub === "overview" && route.sub === "overview");
      navHtml += `<a class="nav-link ${active ? "active" : ""}" href="${item.href}">${icon(item.icon, "icon")}<span>${esc(item.label)}</span></a>`;
    }
    navHtml += `<div class="nav-section-label">Public Pages</div>
      <a class="nav-link" href="index.html">${icon("globe", "icon")}<span>Landing Page</span></a>`;
    footHtml = `
      <div class="side-user">
        <span class="avatar">${esc(initials(state.admin.email || "Admin"))}</span>
        <div class="side-user-copy"><strong>${esc(state.admin.email || "Admin")}</strong><span>Verified Admin</span></div>
      </div>
      <button class="btn btn-secondary btn-sm btn-block" type="button" data-action="sign-out">${icon("log-out", "icon icon-sm")} Sign Out</button>`;
  } else if (mode === "senior") {
    navHtml += `<div class="nav-section-label">Senior Portal</div>`;
    for (const item of [
      { sub: "dashboard", href: "#/senior", label: "Live Results", icon: "layout-dashboard" },
      { sub: "nominate", href: "#/senior/nominate", label: "Nominate a Junior", icon: "user-plus" },
      { sub: "mine", href: "#/senior/mine", label: "My Nominations & Votes", icon: "clipboard-check" }
    ]) {
      const active = route.sub === item.sub;
      navHtml += `<a class="nav-link ${active ? "active" : ""}" href="${item.href}">${icon(item.icon, "icon")}<span>${esc(item.label)}</span></a>`;
    }
    navHtml += `<div class="nav-section-label">Other Portals</div>
      <a class="nav-link" href="#/apply">${icon("user-plus", "icon")}<span>Junior Self-Nomination</span></a>
      ${state.admin.isAdmin ? `<a class="nav-link" href="#/admin">${icon("shield-check", "icon")}<span>Admin Command Center</span></a>` : ""}
      <a class="nav-link" href="index.html">${icon("globe", "icon")}<span>Landing Page</span></a>`;
    if (state.senior.valid) {
      const s = state.senior.session || {};
      footHtml = `
        <div class="side-user">
          <span class="avatar">${esc(initials(s.seniorName || "Senior"))}</span>
          <div class="side-user-copy"><strong>${esc(s.seniorName || "Verified Senior")}</strong><span>Verified Senior${s.seniorRoll ? " · " + esc(s.seniorRoll) : ""}</span></div>
        </div>
        <button class="btn btn-secondary btn-sm btn-block" type="button" data-action="senior-sign-out">${icon("log-out", "icon icon-sm")} Exit Senior Portal</button>`;
    } else {
      footHtml = `<div class="side-user"><span class="avatar">${icon("lock", "icon icon-sm")}</span><div class="side-user-copy"><strong>PIN required</strong><span>Verify to see live results and vote</span></div></div>`;
    }
  } else if (mode === "junior") {
    navHtml += `<div class="nav-section-label">Junior Portal</div>
      <a class="nav-link active" href="#/apply">${icon("user-plus", "icon")}<span>Self-Nomination</span></a>
      <a class="nav-link" href="index.html#open-roles">${icon("briefcase", "icon")}<span>View Open Roles</span></a>
      <div class="nav-section-label">Other Portals</div>
      <a class="nav-link" href="#/senior">${icon("key-round", "icon")}<span>Senior Portal</span></a>
      <a class="nav-link" href="#/admin">${icon("shield-check", "icon")}<span>${state.admin.isAdmin ? "Admin Command Center" : "Admin Login"}</span></a>`;
    footHtml = `<div class="side-user"><span class="avatar">${icon("user", "icon icon-sm")}</span><div class="side-user-copy"><strong>Junior Applicant</strong><span>No account needed · Private</span></div></div>`;
  } else {
    navHtml += `<div class="nav-section-label">Admin Access</div>
      <a class="nav-link" href="#/apply">${icon("user-plus", "icon")}<span>Junior Portal</span></a>
      <a class="nav-link" href="#/senior">${icon("key-round", "icon")}<span>Senior Portal</span></a>
      <a class="nav-link" href="index.html">${icon("globe", "icon")}<span>Landing Page</span></a>`;
    footHtml = `<div class="side-user"><span class="avatar">${icon("shield-check", "icon icon-sm")}</span><div class="side-user-copy"><strong>Admin Access</strong><span>Verified admins only</span></div></div>`;
  }

  nav.innerHTML = navHtml;
  foot.innerHTML = footHtml;

  const titleEl = $("#topbar-title");
  const subTitleEl = $("#topbar-subtitle");
  if (titleEl) titleEl.textContent = title;
  if (subTitleEl) subTitleEl.textContent = subtitle || `${brandName()} · ${settings.cycleYear}`;
  document.title = `${title} — ${brandName()}`;

  const userEl = $("#topbar-user");
  if (userEl) {
    if (mode === "admin") userEl.innerHTML = `<span class="topbar-user-chip"><span class="dot"></span><span>Admin session</span></span>`;
    else if (mode === "senior" && state.senior.valid) userEl.innerHTML = `<span class="topbar-user-chip"><span class="dot"></span><span>Senior · ${esc(state.senior.session?.seniorName || "")}</span></span>`;
    else userEl.innerHTML = "";
  }
  refreshIcons();
}

function viewLoadingHtml(kind = "cards") {
  if (kind === "admin") {
    return `<div class="skeleton skeleton-line w40" style="height:26px;max-width:280px;margin-bottom:14px"></div>
      <div class="skeleton skeleton-line w60" style="max-width:460px;margin-bottom:20px"></div>
      <div class="skeleton-kpis">${Array.from({ length: 6 }, () => '<div class="skeleton skeleton-kpi"></div>').join("")}</div>
      <div class="skeleton" style="height:56px;margin-bottom:14px"></div>
      <div class="skeleton" style="height:320px"></div>`;
  }
  if (kind === "list") {
    return `<div class="skeleton skeleton-line w40" style="height:24px;max-width:260px;margin-bottom:14px"></div>
      <div class="skeleton skeleton-line w60" style="max-width:440px;margin-bottom:18px"></div>
      ${Array.from({ length: 3 }, () => '<div class="skeleton skeleton-card" style="margin-bottom:12px;height:150px"></div>').join("")}`;
  }
  return `<div class="skeleton-grid">${Array.from({ length: 3 }, () => '<div class="skeleton skeleton-card" style="height:160px"></div>').join("")}</div>`;
}

function renderErrorView(error, shellMode = null) {
  const message = esc(fmtError(error));
  const view = $("#view");
  if (view) {
    view.innerHTML = `<div class="auth-wrap"><div class="auth-card"><div class="auth-icon danger">${icon("alert-triangle", "icon")}</div>
      <h2>Something went wrong</h2><p>${message}</p>
      <div class="row-wrap"><button class="btn btn-primary" type="button" data-action="reload-route">${icon("refresh-cw", "icon")} Try Again</button>
      <a class="btn btn-secondary" href="index.html">Go to Home</a></div></div></div>`;
  }
  refreshIcons();
}

/* --------------------------------------------------------------------------
   9. Landing page
   -------------------------------------------------------------------------- */

async function bootLanding() {
  initTheme();
  renderDemoBanner();
  try {
    const [rawSettings, roles] = await Promise.all([repo.getSettings(), repo.listRoles()]);
    state.settings = mergeSettings(rawSettings);
    state.roles = sortRoles(roles);
    let summary = null;
    if (state.settings.publishFinalTeam) summary = await repo.getPublicSummary();
    renderLanding(summary);
  } catch (error) {
    console.error(error);
    renderLandingError(error);
  }
}

function applyLandingBrand(settings) {
  const name = settings.orgName || "Data Association";
  const cycle = settings.cycleYear || "";
  const setText = (sel, text) => { const el = $(sel); if (el) el.textContent = text; };
  setText("#brand-name", name);
  setText("#brand-cycle", `Core Team${cycle ? " · " + cycle : ""}`);
  setText("#foot-brand-name", name);
  setText("#foot-brand-cycle", `Core Team${cycle ? " · " + cycle : ""}`);
  setText("#foot-tagline", settings.tagline || DEFAULT_SETTINGS.tagline);
  renderBrandMark($("#brand-mark"), settings.logoUrl, "network");
  renderBrandMark($("#foot-brand-mark"), settings.logoUrl, "network");
}

function landingRoleCard(role, jrOpen) {
  const accent = roleAccent(role);
  const seats = Number(role.maxSeats) || 0;
  return `<article class="role-card accent-${accent}">
    <div class="role-card-top">
      <span class="role-icon">${icon(roleIcon(role), "icon")}</span>
      <span class="badge accent-${accent}" style="background:var(--accent-bg);color:var(--accent-fg)">${esc(role.category || "Core Team")}</span>
    </div>
    <div>
      <h3>${esc(role.name)}</h3>
      <div class="role-cat">${seats} ${seats === 1 ? "seat" : "seats"} available</div>
    </div>
    <p class="role-desc">${esc(role.description || "No description added yet.")}</p>
    <div class="role-eligibility"><strong>Eligibility</strong>${esc(role.eligibility || "Open to interested Data Association members.")}</div>
    <div class="role-card-foot">
      <span class="seats-chip">${icon("users", "icon icon-sm")} ${seats} ${seats === 1 ? "seat" : "seats"}</span>
      <a class="btn btn-secondary btn-sm" href="app.html#/apply">${jrOpen ? "Apply" : "View"} ${icon("arrow-right", "icon icon-sm")}</a>
    </div>
  </article>`;
}

function renderLanding(summary) {
  const settings = state.settings || mergeSettings({});
  const jrOpen = juniorWindow(settings);
  const srOpen = seniorWindow(settings);
  const openRoles = state.roles.filter((r) => r.isOpen);
  const totalSeats = openRoles.reduce((sum, r) => sum + (Number(r.maxSeats) || 0), 0);
  applyLandingBrand(settings);

  const setText = (sel, text) => { const el = $(sel); if (el) el.textContent = text; };
  setText("#hero-eyebrow", `Core Team Selections${settings.cycleYear ? " · " + settings.cycleYear : ""}`);
  const heroTitle = $("#hero-title");
  if (heroTitle) heroTitle.innerHTML = `Build the team that leads <span class="grad">${esc(settings.orgName || "Data Association")}</span>.`;
  setText("#hero-subtitle", settings.subtitle || DEFAULT_SETTINGS.subtitle);
  setText("#hero-tagline", settings.tagline || DEFAULT_SETTINGS.tagline);
  setText("#hero-panel-title", settings.portalTitle || "Core Team Nomination Portal");
  setText("#hero-panel-subtitle", settings.subtitle || DEFAULT_SETTINGS.subtitle);
  setText("#stat-open-roles", String(openRoles.length));
  setText("#stat-total-seats", String(totalSeats));

  const badge = $("#hero-window-badge");
  if (badge) {
    if (jrOpen || srOpen) { badge.className = "badge badge-cyan"; badge.textContent = "Nominations open"; }
    else { badge.className = "badge badge-slate"; badge.textContent = "Nominations closed"; }
  }

  const setCta = (sel, href, isOpen, openLabel, closedLabel, iconName) => {
    const a = $(sel);
    if (!a) return;
    a.href = href;
    a.className = `btn ${isOpen ? "btn-primary" : "btn-secondary"} btn-lg`;
    a.innerHTML = `${icon(iconName, "icon")}<span>${esc(isOpen ? openLabel : closedLabel)}</span>`;
  };
  setCta("#cta-apply", "app.html#/apply", jrOpen, "Apply as Junior", "Junior window closed", "user-plus");
  setCta("#cta-senior", "app.html#/senior", srOpen, "Senior Portal · Enter PIN", "Senior Portal · Enter PIN", "key-round");

  const intro = $("#roles-intro");
  if (intro) {
    if (jrOpen) {
      intro.textContent = `Self-nomination is open${settings.juniorDeadline ? " until " + formatDeadline(settings.juniorDeadline) : ""}. Every open role is listed below.`;
    } else {
      intro.textContent = "Junior self-nomination is currently closed. Open role cards stay visible below for reference.";
    }
  }

  const grid = $("#open-roles-grid");
  if (grid) {
    if (!openRoles.length) {
      grid.innerHTML = `<div class="card empty-state" style="grid-column:1/-1"><div class="empty-icon">${icon("briefcase", "icon")}</div>
        <h3>No roles are open right now</h3><p>The Admin has not opened any roles yet. Check back soon or contact your Data Association coordinator.</p></div>`;
    } else {
      grid.innerHTML = openRoles.map((r) => landingRoleCard(r, jrOpen)).join("");
    }
  }

  const teamSection = $("#final-team");
  const teamNav = $("#results-nav-link");
  const teamGrid = $("#final-team-grid");
  const published = Boolean(settings.publishFinalTeam);
  if (teamSection && teamGrid) {
    if (!published) {
      teamSection.classList.add("hidden");
      if (teamNav) teamNav.classList.add("hidden");
    } else {
      teamSection.classList.remove("hidden");
      if (teamNav) teamNav.classList.remove("hidden");
      const rows = (summary && Array.isArray(summary.roles)) ? summary.roles : [];
      const introEl = $("#final-team-intro");
      if (introEl) introEl.textContent = `Selected Core Team for ${settings.orgName || "Data Association"}${settings.cycleYear ? " · " + settings.cycleYear : ""}.`;
      if (!rows.length) {
        teamGrid.innerHTML = `<div class="card empty-state" style="grid-column:1/-1"><div class="empty-icon">${icon("award", "icon")}</div>
          <h3>Final team will appear here</h3><p>Results are published, but no candidate has been marked Selected yet.</p></div>`;
      } else {
        teamGrid.innerHTML = rows.map((row) => {
          const accent = ACCENTS.includes(row.color) ? row.color : "indigo";
          const members = Array.isArray(row.members) ? row.members : [];
          return `<article class="team-card accent-${accent}">
            <div class="team-card-head"><span class="role-icon">${icon("award", "icon")}</span><div><h3>${esc(row.roleName || "Role")}</h3>${row.category ? `<div class="role-cat">${esc(row.category)}</div>` : ""}</div></div>
            ${members.map((m) => `<div class="winner-row"><span class="avatar">${esc(initials(m.fullName))}</span><div><strong>${esc(m.fullName || "Selected Member")}</strong><span class="mono">${esc(m.rollNoDisplay || "")}</span></div></div>`).join("")}
          </article>`;
        }).join("");
      }
    }
  }
  refreshIcons();
}

function renderLandingError(error) {
  const grid = $("#open-roles-grid");
  if (grid) {
    grid.innerHTML = `<div class="card card-pad" style="grid-column:1/-1"><div class="alert alert-danger">${icon("alert-triangle", "icon")}<div><strong>Could not load the portal.</strong><br>${esc(fmtError(error))}</div></div>
      <div class="mt-3"><button class="btn btn-primary" type="button" data-action="reload-page">${icon("refresh-cw", "icon")} Reload</button></div></div>`;
  }
  const openEl = $("#stat-open-roles");
  if (openEl) openEl.textContent = "—";
  const seatsEl = $("#stat-total-seats");
  if (seatsEl) seatsEl.textContent = "—";
  refreshIcons();
}

/* --------------------------------------------------------------------------
   10. Routing and auth guards
   -------------------------------------------------------------------------- */

function parseRoute() {
  const raw = String(location.hash || "").replace(/^#\/?/, "").split("?")[0];
  const parts = raw.split("/").filter(Boolean);
  if (parts[0] === "admin") {
    const sub = ADMIN_NAV.some((n) => n.sub === parts[1]) ? parts[1] : "overview";
    return { section: "admin", sub };
  }
  if (parts[0] === "senior") {
    const sub = ["nominate", "mine"].includes(parts[1]) ? parts[1] : "dashboard";
    return { section: "senior", sub };
  }
  return { section: "apply", sub: "" };
}

function navigate(hash) {
  if (location.hash === hash) handleRoute();
  else location.hash = hash;
}

async function refreshAdminState() {
  const user = await repo.getAuthUser();
  state.user = user;
  const signedIn = Boolean(user && user.email);
  state.admin = {
    checked: true,
    signedIn,
    email: signedIn ? user.email : "",
    emailVerified: signedIn ? Boolean(user.emailVerified) : true,
    isAdmin: false
  };
  if (signedIn && state.admin.emailVerified) {
    state.admin.isAdmin = await repo.checkAdmin(user);
  }
}

async function signOutAdmin() {
  try {
    await repo.signOut();
  } catch (error) {
    toast(fmtError(error), "error");
  }
  state.admin = { checked: true, signedIn: false, isAdmin: false, email: "", emailVerified: true };
  state.senior = { checked: false, valid: false, session: null, reason: "none" };
  state.user = null;
  state.data = { nominations: [], endorsements: [], selections: [], notes: [], loaded: false, notesLoaded: false };
  state.pinRecords = []; state.pinsLoaded = false;
  state.admins = []; state.adminsLoaded = false;
  state.ui.drawer = null;
  state.ui.receipt = null;
  navigate("#/apply");
}

async function exitSeniorPortal() {
  try {
    await repo.clearSeniorSession();
  } catch (error) {
    toast(fmtError(error), "error");
  }
  state.senior = { checked: true, valid: false, session: null, reason: "none" };
  state.ui.drawer = null;
  handleRoute();
}

async function handleRoute() {
  const token = ++routeToken;
  const route = parseRoute();
  state.route = route;
  closeModal();
  closeDrawer();
  closeSidebar();
  const view = $("#view");
  if (!view) return;

  try {
    await loadPublicData();
    if (token !== routeToken) return;

    if (route.section === "apply") {
      state.user = await repo.ensureAnonymous();
      if (token !== routeToken) return;
      renderShell("junior", "Junior Self-Nomination", `Apply for a Core Team role · ${state.settings.cycleYear || ""}`);
      renderJuniorApply();
      return;
    }

    if (route.section === "senior") {
      let user = await repo.getAuthUser();
      if (!user) user = await repo.ensureAnonymous();
      state.user = user;
      const ss = await repo.getSeniorSession();
      if (token !== routeToken) return;
      state.senior = { checked: true, valid: Boolean(ss.valid), session: ss.session || null, reason: ss.reason || (ss.valid ? "" : "none") };
      if (!ss.valid) {
        renderShell("senior", "Senior Portal", "Enter your Senior PIN to continue");
        renderSeniorGate(ss.reason);
      } else {
        const t = SENIOR_TITLES[route.sub] || SENIOR_TITLES.dashboard;
        renderShell("senior", t[0], t[1]);
        await renderSeniorView(route.sub, token);
      }
      return;
    }

    // Admin route
    await refreshAdminState();
    if (token !== routeToken) return;
    if (!state.admin.signedIn) {
      renderShell("auth", "Admin Login", "Verified admins only");
      renderAdminLogin();
      return;
    }
    if (!state.admin.emailVerified) {
      renderShell("auth", "Verify Your Email", "One more step before Admin access");
      renderVerifyEmail();
      return;
    }
    if (!state.admin.isAdmin) {
      renderShell("auth", "Access Denied", "This account is not an Admin");
      renderAccessDenied();
      return;
    }

    if (state.settings && state.settings.__missing) {
      try {
        const saved = await repo.saveSettings(cleanSettingsForSave(state.settings));
        state.settings = mergeSettings(saved);
        delete state.settings.__missing;
      } catch (error) {
        console.warn("Could not create the default settings document automatically.", error);
      }
    }
    const t = ADMIN_TITLES[route.sub] || ADMIN_TITLES.overview;
    renderShell("admin", t[0], t[1]);
    await renderAdminView(route.sub, token);
  } catch (error) {
    if (token !== routeToken) return;
    console.error(error);
    if (route.section === "admin" && state.admin.signedIn && state.admin.isAdmin) renderShell("admin", "Admin", "");
    else if (route.section === "senior") renderShell("senior", "Senior Portal", "");
    renderErrorView(error);
  }
}

/* --------------------------------------------------------------------------
   11. Form helpers
   -------------------------------------------------------------------------- */

function clearFormErrors(form) {
  if (!form) return;
  $$(".field-error", form).forEach((el) => { el.classList.remove("show"); el.textContent = ""; });
  $$(".input-error", form).forEach((el) => { el.classList.remove("input-error"); el.removeAttribute("aria-invalid"); });
}

function showFormErrors(form, errors) {
  clearFormErrors(form);
  const keys = Object.keys(errors || {});
  if (!keys.length) return false;
  let firstField = null;
  for (const key of keys) {
    const errEl = form.querySelector(`[data-error-for="${key}"]`);
    if (errEl) {
      errEl.textContent = errors[key];
      errEl.classList.add("show");
      if (!firstField) firstField = errEl.closest(".field")?.querySelector("input, select, textarea") || null;
    }
    let field = null;
    try { field = form.elements.namedItem(key); } catch { field = null; }
    if (field) {
      const nodes = (field.length !== undefined && field.tagName !== "SELECT" && field.tagName !== "TEXTAREA" && field.tagName !== "INPUT") ? Array.from(field) : [field];
      nodes.forEach((node) => {
        if (node && node.classList) { node.classList.add("input-error"); node.setAttribute("aria-invalid", "true"); if (!firstField) firstField = node; }
      });
    }
  }
  if (firstField && typeof firstField.focus === "function") {
    setTimeout(() => {
      try { firstField.focus({ preventScroll: true }); firstField.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { /* ignore */ }
    }, 30);
  }
  return true;
}

function setBusy(button, busy, busyText = "Working…") {
  if (!button) return;
  if (busy) {
    button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.innerHTML = `<span class="spinner"></span><span>${esc(busyText)}</span>`;
  } else {
    button.disabled = false;
    button.removeAttribute("aria-busy");
    if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
    refreshIcons();
  }
}

function fieldError(name) {
  return `<p class="field-error" data-error-for="${esc(name)}" role="alert"></p>`;
}

function validRoll(roll) {
  return /^[A-Z0-9][A-Z0-9./_-]{1,39}$/.test(roll);
}

function rerenderWithFocus() {
  const active = document.activeElement;
  const snap = active && active.id ? { id: active.id, start: active.selectionStart, end: active.selectionEnd } : null;
  handleRoute().then(() => {
    if (snap) {
      const el = document.getElementById(snap.id);
      if (el) {
        el.focus({ preventScroll: true });
        if (typeof snap.start === "number" && typeof el.setSelectionRange === "function") {
          try { el.setSelectionRange(snap.start, snap.end); } catch { /* ignore */ }
        }
      }
    }
  });
}

/* --------------------------------------------------------------------------
   12. Junior self-nomination
   -------------------------------------------------------------------------- */

function renderJuniorApply() {
  const view = $("#view");
  if (!view) return;
  const settings = state.settings || mergeSettings({});

  if (state.ui.receipt) { renderJuniorReceipt(); return; }

  const open = juniorWindow(settings);
  if (!open) {
    const deadlineMsg = settings.juniorSelfNominationOpen && settings.juniorDeadline
      ? `The deadline was ${formatDeadline(settings.juniorDeadline)}.`
      : "The Admin has closed junior self-nomination for now.";
    view.innerHTML = `<div class="auth-wrap"><div class="auth-card wide">
      <div class="auth-icon">${icon("lock", "icon")}</div>
      <h2>Junior self-nomination is closed</h2>
      <p>${esc(deadlineMsg)} Role cards stay visible on the home page, and you can check the final team there once it is published.</p>
      <div class="row-wrap"><a class="btn btn-primary" href="index.html#open-roles">${icon("briefcase", "icon")} View Open Roles</a>
      <a class="btn btn-secondary" href="#/senior">${icon("key-round", "icon")} Senior Portal</a>
      <a class="btn btn-ghost" href="index.html">${icon("home", "icon")} Home</a></div>
      <div class="auth-footnote">${icon("info", "icon icon-sm")}<span>If you already submitted an application, it stays safe. Only Admin can reopen the window.</span></div>
    </div></div>`;
    refreshIcons();
    return;
  }

  const openRoles = state.roles.filter((r) => r.isOpen);
  if (!openRoles.length) {
    view.innerHTML = `<div class="card empty-state"><div class="empty-icon">${icon("briefcase", "icon")}</div>
      <h3>No roles are open right now</h3><p>Self-nomination is switched on, but every role is currently closed. Check back soon.</p>
      <a class="btn btn-secondary" href="index.html">${icon("home", "icon")} Back to Home</a></div>`;
    refreshIcons();
    return;
  }

  const ff = settings.formFields || {};
  const maxRoles = Math.max(0, Number(settings.maxRolesPerJunior) || 0);
  const single = maxRoles === 1;
  const limitText = single ? "Choose 1 role" : maxRoles > 0 ? `Choose up to ${maxRoles} roles` : "Choose one or more roles";

  const roleCards = openRoles.map((role) => {
    const accent = roleAccent(role);
    const seats = Number(role.maxSeats) || 0;
    const bonus = ff.bonusQuestion && role.bonusQuestion
      ? `<div class="role-bonus" data-bonus-for="${esc(role.id)}" hidden>
          <label for="bonus-${esc(role.id)}">${esc(role.bonusQuestion)} <span class="optional">(optional)</span></label>
          <input class="input" id="bonus-${esc(role.id)}" data-bonus-input="${esc(role.id)}" type="text" maxlength="300" placeholder="Type your answer" autocomplete="off" />
        </div>`
      : "";
    return `<div class="role-pick accent-${accent}" data-role-pick="${esc(role.id)}">
      <label class="role-pick-label">
        <input type="${single ? "radio" : "checkbox"}" name="roleIds" value="${esc(role.id)}" />
        <span class="role-pick-top">
          <span class="role-pick-check">${icon("check", "icon icon-sm")}</span>
          <span class="role-pick-copy"><strong>${esc(role.name)}</strong><span>${esc(role.category || "Core Team")} · ${seats} ${seats === 1 ? "seat" : "seats"}</span></span>
        </span>
        <span class="role-pick-desc">${esc(role.description || "")}</span>
      </label>
      ${bonus}
    </div>`;
  }).join("");

  const optionalField = (name, label, inputHtml, hint = "") => `
    <div class="field">
      <label for="jf-${name}">${esc(label)} <span class="optional">Optional</span></label>
      ${inputHtml}
      ${hint ? `<span class="field-hint">${esc(hint)}</span>` : ""}
      ${fieldError(name)}
    </div>`;

  let optionalHtml = "";
  if (ff.yearSemester) optionalHtml += optionalField("yearSemester", "Year / Semester", `<input class="input" id="jf-yearSemester" name="yearSemester" type="text" maxlength="60" placeholder="e.g. III Year · Semester VI" autocomplete="off" />`);
  if (ff.branchSection) optionalHtml += optionalField("branchSection", "Branch / Section", `<input class="input" id="jf-branchSection" name="branchSection" type="text" maxlength="80" placeholder="e.g. CSE · Section A" autocomplete="off" />`);
  if (ff.phone) optionalHtml += optionalField("phone", "Phone / WhatsApp", `<input class="input" id="jf-phone" name="phone" type="tel" maxlength="18" placeholder="+91 98765 43210" autocomplete="tel" />`);
  if (ff.email) optionalHtml += optionalField("email", "Email Address", `<input class="input" id="jf-email" name="email" type="email" maxlength="120" placeholder="you@example.com" autocomplete="email" />`);
  if (ff.portfolioUrl) optionalHtml += `<div class="span-full">${optionalField("portfolioUrl", "Portfolio / Drive / GitHub URL", `<input class="input" id="jf-portfolioUrl" name="portfolioUrl" type="url" maxlength="300" placeholder="https://github.com/your-name" autocomplete="url" />`, "Use a full https:// link. Links with other formats are rejected.")}</div>`;
  if (ff.reason) optionalHtml += `<div class="span-full">${optionalField("reason", "Why are you suitable?", `<textarea class="textarea" id="jf-reason" name="reason" maxlength="600" placeholder="Share a short pitch — your ideas, experience, or what you want to build."></textarea>`, "Up to 600 characters.")}</div>`;

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy">
        <h2>Apply for the ${esc(settings.orgName || "Data Association")} Core Team</h2>
        <p>${esc(settings.cycleYear ? "Cycle " + settings.cycleYear + " · " : "")}Pick your role(s), add your name and roll number, and submit. It takes less than a minute.</p>
      </div>
      <div class="page-actions">
        <span class="badge badge-green">${icon("unlock", "icon")} Self-nomination open</span>
        ${settings.juniorDeadline ? `<span class="badge badge-amber">${icon("calendar-clock", "icon")} Closes ${esc(formatDeadline(settings.juniorDeadline))}</span>` : ""}
      </div>
    </div>

    <div class="apply-layout">
      <form class="apply-main" id="junior-form" data-form="junior-apply" novalidate>
        <section class="section-card">
          <div class="section-card-head">
            <div class="row" style="align-items:flex-start">
              <span class="step-num">1</span>
              <div><h3>Choose role(s)</h3><p>${esc(limitText)}. Each selected role is saved as a separate application.</p></div>
            </div>
            <span class="badge badge-indigo">${single ? "1 role" : maxRoles > 0 ? "Max " + maxRoles : "Unlimited"}</span>
          </div>
          <div class="role-pick-grid" id="junior-role-grid">${roleCards}</div>
          ${fieldError("roles")}
        </section>

        <section class="section-card">
          <div class="section-card-head">
            <div class="row" style="align-items:flex-start">
              <span class="step-num">2</span>
              <div><h3>Your details</h3><p>Only your full name and roll number are required. Extra fields are optional.</p></div>
            </div>
          </div>
          <div class="form-grid two">
            <div class="field">
              <label for="jf-fullName">Full Name</label>
              <input class="input" id="jf-fullName" name="fullName" type="text" maxlength="120" placeholder="e.g. Aarav Mehta" autocomplete="name" required />
              ${fieldError("fullName")}
            </div>
            <div class="field">
              <label for="jf-rollNo">Roll Number</label>
              <input class="input input-upper" id="jf-rollNo" name="rollNo" type="text" maxlength="40" placeholder="e.g. 23A91A0501" autocomplete="off" spellcheck="false" required />
              <span class="field-hint">Spaces are removed and letters become uppercase automatically.</span>
              ${fieldError("rollNo")}
            </div>
            ${optionalHtml}
          </div>
        </section>

        <div class="between" style="flex-wrap:wrap;gap:12px">
          <p class="small muted">${icon("shield-check", "icon icon-sm")} Your entry is visible only to Admin and verified Seniors.</p>
          <button class="btn btn-primary btn-lg" type="submit">${icon("send", "icon")} Submit Self-Nomination</button>
        </div>
      </form>

      <aside class="apply-side" aria-label="Application help">
        <div class="side-card">
          <h4>${icon("list-checks", "icon icon-sm")} Your selection</h4>
          <div class="selection-summary" id="junior-selection-summary"><p class="small muted">No role selected yet.</p></div>
          <p class="small muted mt-2">${esc(limitText)}.${maxRoles > 0 ? " The limit applies to each form submission." : ""}</p>
        </div>
        <div class="side-card">
          <h4>${icon("lock", "icon icon-sm")} Your privacy</h4>
          <ul>
            <li>Other juniors cannot see your application or any counts.</li>
            <li>Only Admin and verified Seniors can review nominees.</li>
            <li>Duplicate entries for the same role and roll number are blocked.</li>
            <li>The final selected team appears publicly only when Admin publishes it.</li>
          </ul>
        </div>
        <div class="side-card">
          <h4>${icon("info", "icon icon-sm")} Need to change something?</h4>
          <p>After submitting, ask an Admin to update or remove your entry. Keep the receipt shown after submission.</p>
        </div>
      </aside>
    </div>`;

  refreshIcons();
}

function updateJuniorSelectionUI(form) {
  const checked = $$('input[name="roleIds"]:checked', form);
  $$("[data-role-pick]", form).forEach((wrap) => {
    const on = Boolean(wrap.querySelector('input[name="roleIds"]:checked'));
    wrap.classList.toggle("selected", on);
    const bonus = wrap.querySelector("[data-bonus-for]");
    if (bonus) bonus.hidden = !on;
  });
  const summary = $("#junior-selection-summary");
  if (!summary) return;
  if (!checked.length) {
    summary.innerHTML = `<p class="small muted">No role selected yet.</p>`;
    return;
  }
  summary.innerHTML = checked.map((input) => {
    const role = state.roles.find((r) => r.id === input.value);
    if (!role) return "";
    return `<div class="sel-item"><span class="row"><span class="dot dot-${roleAccent(role)}"></span>${esc(role.name)}</span><span class="badge badge-indigo">Selected</span></div>`;
  }).join("");
}

function renderJuniorReceipt() {
  const view = $("#view");
  if (!view) return;
  const r = state.ui.receipt;
  const created = r.created || [];
  const duplicates = r.duplicates || [];
  const hasCreated = created.length > 0;
  const items = [
    ...created.map((c) => `<div class="receipt-item"><div><strong>${esc(c.roleName)}</strong><span class="cell-sub">Roll No: <span class="mono">${esc(r.rollNo)}</span></span></div><span class="badge badge-green">${icon("check", "icon")} Submitted</span></div>`),
    ...duplicates.map((d) => `<div class="receipt-item"><div><strong>${esc(d.roleName)}</strong><span class="cell-sub">Roll No: <span class="mono">${esc(r.rollNo)}</span></span></div><span class="badge badge-amber">${icon("info", "icon")} Already on file</span></div>`)
  ].join("");
  view.innerHTML = `
    <div class="receipt card card-pad card-elevated">
      <div class="receipt-icon">${icon(hasCreated ? "check-circle-2" : "info", "icon")}</div>
      <h2>${hasCreated ? "Application received" : "Already on file"}</h2>
      <p>${hasCreated
        ? `Thanks, <strong>${esc(r.fullName)}</strong>. Your self-nomination is recorded. Keep this receipt for your records.`
        : `<strong>${esc(r.fullName)}</strong>, you already applied for the role(s) below with roll number <span class="mono">${esc(r.rollNo)}</span>. Duplicate entries are blocked automatically.`}</p>
      <div class="receipt-list">${items}</div>
      ${duplicates.length && hasCreated ? `<div class="alert alert-warn mb-4" style="text-align:left">${icon("alert-triangle", "icon")}<div>Some selected roles were already on file and were not submitted again.</div></div>` : ""}
      <div class="alert alert-info mb-4" style="text-align:left">${icon("shield-check", "icon")}<div>Your application is private. Other juniors cannot see it. Admin and verified Seniors will review it during the selection window.</div></div>
      <div class="receipt-actions">
        ${juniorWindow(state.settings) ? `<button class="btn btn-primary" type="button" data-action="apply-another">${icon("plus", "icon")} Apply for more roles</button>` : ""}
        <a class="btn btn-secondary" href="index.html">${icon("home", "icon")} Back to Home</a>
      </div>
    </div>`;
  window.scrollTo({ top: 0, behavior: "smooth" });
  refreshIcons();
}

async function submitJuniorApplication(form) {
  const settings = state.settings;
  const openRoles = state.roles.filter((r) => r.isOpen);
  const roleMap = new Map(openRoles.map((r) => [r.id, r]));
  const maxRoles = Math.max(0, Number(settings.maxRolesPerJunior) || 0);
  const ff = settings.formFields || {};
  const checked = $$('input[name="roleIds"]:checked', form);
  const roleIds = Array.from(new Set(checked.map((i) => i.value))).filter((id) => roleMap.has(id));
  const fd = new FormData(form);
  const errors = {};

  if (!roleIds.length) errors.roles = "Select at least one role.";
  else if (maxRoles > 0 && roleIds.length > maxRoles) errors.roles = `You can choose up to ${maxRoles} role${maxRoles === 1 ? "" : "s"} in one form.`;

  const fullName = normalizeName(fd.get("fullName"));
  const rollNoNormalized = normalizeRoll(fd.get("rollNo"));
  if (fullName.length < 2) errors.fullName = "Enter your full name.";
  else if (fullName.length > 120) errors.fullName = "Name must be 120 characters or fewer.";
  if (rollNoNormalized.length < 2) errors.rollNo = "Enter your roll number.";
  else if (!validRoll(rollNoNormalized)) errors.rollNo = "Use 2–40 letters, numbers, or . / - _ (no spaces).";

  const optionalFields = {};
  const readOptional = (key, maxLen) => {
    if (!ff[key]) return "";
    const value = String(fd.get(key) ?? "").trim();
    if (value.length > maxLen) errors[key] = `Keep this under ${maxLen} characters.`;
    return value;
  };
  const yearSemester = readOptional("yearSemester", 60);
  const branchSection = readOptional("branchSection", 80);
  const phone = readOptional("phone", 18);
  const email = readOptional("email", 120);
  const portfolioRaw = readOptional("portfolioUrl", 300);
  const reason = readOptional("reason", 600);
  if (phone && !/^[+0-9()\-\s]{7,18}$/.test(phone)) errors.phone = "Enter a valid phone number (7–18 digits).";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  let portfolioUrl = "";
  if (portfolioRaw) {
    portfolioUrl = safeHttpUrl(portfolioRaw);
    if (!portfolioUrl) errors.portfolioUrl = "Enter a full http:// or https:// link.";
  }
  if (yearSemester) optionalFields.yearSemester = yearSemester;
  if (branchSection) optionalFields.branchSection = branchSection;
  if (phone) optionalFields.phone = phone;
  if (email) optionalFields.email = email;
  if (portfolioUrl) optionalFields.portfolioUrl = portfolioUrl;

  const bonusAnswerByRole = {};
  if (ff.bonusQuestion) {
    for (const roleId of roleIds) {
      const input = form.querySelector(`[data-bonus-input="${roleId}"]`);
      if (input) {
        const value = String(input.value || "").trim();
        if (value.length > 300) errors[`bonus_${roleId}`] = "Keep the bonus answer under 300 characters.";
        if (value) bonusAnswerByRole[roleId] = value;
      }
    }
  }

  if (Object.keys(errors).length) {
    showFormErrors(form, errors);
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Submitting…");
  try {
    const res = await repo.submitJuniorApplications(roleIds, {
      fullName, rollNoNormalized, optionalFields, reason, bonusAnswerByRole
    });
    if (!res.created.length && !res.duplicates.length) {
      toast("No application was submitted. The selected roles may have just closed.", "error");
      return;
    }
    invalidateData();
    state.ui.receipt = {
      fullName, rollNo: rollNoNormalized,
      created: res.created.map((c) => ({ roleId: c.roleId, roleName: roleMap.get(c.roleId)?.name || c.roleId })),
      duplicates: res.duplicates.map((d) => ({ roleId: d.roleId, roleName: roleMap.get(d.roleId)?.name || d.roleId })),
      at: new Date().toISOString()
    };
    renderJuniorApply();
    toast(res.created.length ? "Self-nomination submitted successfully." : "You already applied for the selected role(s).", res.created.length ? "success" : "info");
  } catch (error) {
    toast(fmtError(error), "error");
  } finally {
    setBusy(button, false);
  }
}

/* --------------------------------------------------------------------------
   13. Admin login, verification, and access denied screens
   -------------------------------------------------------------------------- */

function renderAdminLogin() {
  const view = $("#view");
  if (!view) return;
  if (DEMO) {
    view.innerHTML = `<div class="auth-wrap"><div class="auth-card">
      <div class="auth-icon">${icon("shield-check", "icon")}</div>
      <h2>Admin Command Center</h2>
      <p>Manage roles, Senior PINs, candidate statuses, form fields, and exports from one place.</p>
      <div class="demo-admin-box">
        <strong class="row">${icon("flask-conical", "icon")} Demo Mode is active</strong>
        <p>Enter the local demo admin account to test every workflow now. All changes stay in this browser.</p>
        <button class="btn btn-primary btn-block btn-lg" type="button" data-action="demo-admin">${icon("shield-check", "icon")} Enter Demo Admin</button>
      </div>
      <div class="auth-footnote">${icon("info", "icon icon-sm")}<span>Replace the placeholder keys in <strong>firebase-config.js</strong> to switch to Firebase Google or Email &amp; Password login.</span></div>
      <div class="auth-links"><a href="#/senior">Senior Portal</a><a href="#/apply">Junior Self-Nomination</a><a href="index.html">Home</a></div>
    </div></div>`;
    refreshIcons();
    return;
  }

  view.innerHTML = `<div class="auth-wrap"><div class="auth-card wide">
    <div class="auth-icon">${icon("shield-check", "icon")}</div>
    <h2>Admin Login</h2>
    <p>Use a verified Admin account. New admins are added by an existing Admin.</p>
    <button class="btn btn-secondary btn-block btn-lg" type="button" data-action="admin-google">${icon("chrome", "icon")} Continue with Google</button>
    <div class="divider">or use email &amp; password</div>
    <form class="auth-form" data-form="admin-email-login" novalidate>
      <div class="field">
        <label for="admin-email">Admin Email</label>
        <input class="input" id="admin-email" name="email" type="email" autocomplete="username" placeholder="admin@yourdomain.com" required />
        ${fieldError("email")}
      </div>
      <div class="field">
        <label for="admin-password">Password</label>
        <div class="input-group">
          <input class="input" id="admin-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required />
          <button class="input-btn" type="button" data-action="toggle-secret" data-target="admin-password" aria-label="Show password">${icon("eye", "icon")}</button>
        </div>
        ${fieldError("password")}
      </div>
      ${fieldError("general")}
      <button class="btn btn-primary btn-block btn-lg" type="submit">${icon("log-in", "icon")} Sign In as Admin</button>
      <div class="between"><button class="link-btn" type="button" data-action="admin-forgot">Forgot password?</button><span class="tiny muted">No public admin sign-up.</span></div>
    </form>
    <div class="auth-footnote">${icon("lock", "icon icon-sm")}<span>Only verified emails in BOOTSTRAP_ADMIN_EMAILS or the Admin list can enter. Admins sign in with Google or Email &amp; Password.</span></div>
    <div class="auth-links"><a href="#/senior">Senior Portal</a><a href="#/apply">Junior Self-Nomination</a><a href="index.html">Home</a></div>
  </div></div>`;
  refreshIcons();
}

function renderVerifyEmail() {
  const view = $("#view");
  if (!view) return;
  view.innerHTML = `<div class="auth-wrap"><div class="auth-card">
    <div class="auth-icon">${icon("mail-check", "icon")}</div>
    <h2>Verify your email</h2>
    <p>Admin access needs a verified email address. We sent a verification link to:</p>
    <div class="denied-email"><span>${esc(state.admin.email)}</span></div>
    <div class="stack-sm">
      <button class="btn btn-primary btn-block" type="button" data-action="send-verification">${icon("send", "icon")} Send verification email</button>
      <button class="btn btn-secondary btn-block" type="button" data-action="check-verification">${icon("refresh-cw", "icon")} I verified — check again</button>
      <button class="btn btn-ghost btn-block" type="button" data-action="sign-out">${icon("log-out", "icon")} Sign Out</button>
    </div>
    <div class="auth-footnote">${icon("info", "icon icon-sm")}<span>Open the link in the email, then come back and press “I verified — check again”. Check your spam folder if it does not arrive.</span></div>
  </div></div>`;
  refreshIcons();
}

function renderAccessDenied() {
  const view = $("#view");
  if (!view) return;
  view.innerHTML = `<div class="auth-wrap"><div class="auth-card">
    <div class="auth-icon danger">${icon("shield-alert", "icon")}</div>
    <h2>Access Denied</h2>
    <p>This account is not an Admin for this portal. Send your email to an existing Admin if you need access.</p>
    <div class="denied-email"><span>${esc(state.admin.email || "Unknown email")}</span><button class="btn btn-secondary btn-sm" type="button" data-action="copy-admin-email">${icon("copy", "icon icon-sm")} Copy Email</button></div>
    <div class="row-wrap">
      <button class="btn btn-primary" type="button" data-action="sign-out">${icon("log-out", "icon")} Sign Out</button>
      <a class="btn btn-secondary" href="index.html">${icon("home", "icon")} Go to Home</a>
    </div>
    <div class="auth-footnote">${icon("info", "icon icon-sm")}<span>Admin access is limited to verified emails in BOOTSTRAP_ADMIN_EMAILS or the private Admin list.</span></div>
  </div></div>`;
  refreshIcons();
}

/* --------------------------------------------------------------------------
   14. Senior portal: gate, live dashboard, nominate, my activity
   -------------------------------------------------------------------------- */

function renderSeniorGate(reason) {
  const view = $("#view");
  if (!view) return;
  const settings = state.settings || mergeSettings({});
  view.innerHTML = `<div class="auth-wrap"><div class="auth-card wide">
    <div class="auth-icon">${icon("key-round", "icon")}</div>
    <h2>Senior Portal</h2>
    <p>Enter the Senior PIN shared by your Data Association coordinator. No Google account is needed.</p>
    ${reason === "inactive" ? `<div class="alert alert-warn mb-3">${icon("alert-triangle", "icon")}<div>Your earlier senior session ended because that PIN was paused or rotated. Enter the current PIN to continue.</div></div>` : ""}
    ${state.admin.signedIn && state.admin.isAdmin ? `<div class="alert alert-info mb-3">${icon("info", "icon")}<div>You are signed in as Admin. Entering a Senior PIN also opens the Senior view for this browser session.</div></div>` : ""}
    <form class="auth-form" data-form="senior-verify" novalidate>
      <div class="field">
        <label for="senior-pin">Senior PIN</label>
        <div class="input-group">
          <input class="input input-upper" id="senior-pin" name="pin" type="password" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Enter your code" maxlength="32" required />
          <button class="input-btn" type="button" data-action="toggle-secret" data-target="senior-pin" aria-label="Show PIN">${icon("eye", "icon")}</button>
        </div>
        <span class="field-hint">Letters are not case-sensitive. Spaces are ignored.</span>
        ${fieldError("pin")}
      </div>
      <div class="field">
        <label for="senior-name">Your Full Name <span class="optional">Required for Master PIN</span></label>
        <input class="input" id="senior-name" name="name" type="text" maxlength="120" autocomplete="name" placeholder="e.g. Dr. Meera Krishnan" />
        <span class="field-hint">If you use an individual named PIN, your name is filled automatically. The Master PIN saves your name with each nomination and vote.</span>
        ${fieldError("name")}
      </div>
      <div class="field">
        <label for="senior-roll">Senior Roll No <span class="optional">Optional · Master PIN only</span></label>
        <input class="input input-upper" id="senior-roll" name="seniorRoll" type="text" maxlength="40" autocomplete="off" spellcheck="false" placeholder="e.g. 21A91A0501" />
        ${fieldError("seniorRoll")}
      </div>
      <button class="btn btn-primary btn-block btn-lg" type="submit">${icon("unlock", "icon")} Verify &amp; Enter Senior Portal</button>
    </form>
    <div class="auth-footnote">${icon("shield-check", "icon icon-sm")}<span>PINs are checked as SHA-256 hashes in the browser. Plain PINs are never stored in the public database.${seniorWindow(settings) ? "" : " The voting window is currently closed, but you can still sign in to view results."}</span></div>
    <div class="auth-links"><a href="#/apply">Are you a junior? Apply here</a><a href="index.html">Home</a></div>
  </div></div>`;
  refreshIcons();
}

async function renderSeniorView(sub, token) {
  const view = $("#view");
  if (!view) return;
  if (!state.data.loaded) view.innerHTML = viewLoadingHtml(sub === "dashboard" ? "list" : "cards");
  try {
    await ensureProtected();
  } catch (error) {
    if (token !== routeToken) return;
    console.error(error);
    renderErrorView(error);
    return;
  }
  if (token !== routeToken) return;
  if (sub === "nominate") renderSeniorNominate();
  else if (sub === "mine") renderSeniorMine();
  else renderSeniorDashboard();
}

function starLabel(rating) {
  return `<span class="star" title="${esc(rating)} out of 5">${icon("star", "icon")} ${esc(rating)}/5</span>`;
}

function activityItemHtml(a, ratingEnabled) {
  const verb = a.type === "nomination" ? "nominated" : "endorsed";
  const rating = ratingEnabled && a.rating > 0 ? ` · ${starLabel(a.rating)}` : "";
  return `<div class="activity-item"><b>${esc(a.seniorName)}</b> ${verb}${rating}${a.remark ? `<span class="remark">“${esc(a.remark)}”</span>` : ""}</div>`;
}

function seniorCandidateCard(c, session, isWindowOpen, candidates) {
  const ratingEnabled = Boolean(state.settings.formFields?.rating);
  const myEnd = c.endorsements.find((e) => e.seniorKey === session.seniorKey);
  const myNom = c.seniorNoms.find((n) => n.seniorKey === session.seniorKey);
  const shown = c.activity.slice(0, 2);
  const more = c.activity.length - shown.length;
  const limit = Math.max(0, Number(state.settings.maxEndorsementsPerSeniorPerRole) || 0);
  const myVotesInRole = candidates.filter((x) => x.roleId === c.roleId && x.endorsements.some((e) => e.seniorKey === session.seniorKey)).length;
  const atLimit = limit > 0 && myVotesInRole >= limit;

  let actions = `<button class="btn btn-secondary btn-sm" type="button" data-action="open-drawer" data-mode="senior" data-roll="${esc(c.rollNoNormalized)}" data-key="${esc(c.key)}">${icon("eye", "icon icon-sm")} Details</button>`;
  if (isWindowOpen) {
    if (myEnd) {
      actions += `<button class="btn btn-secondary btn-sm" type="button" data-action="open-endorse" data-role="${esc(c.roleId)}" data-roll="${esc(c.rollNoNormalized)}">${icon("pencil", "icon icon-sm")} Edit vote</button>
        <button class="btn btn-danger-soft btn-sm" type="button" data-action="withdraw-endorsement" data-id="${esc(myEnd.id || `${c.roleId}__${c.rollNoNormalized}__${session.seniorKey}`)}">${icon("trash-2", "icon icon-sm")} Withdraw</button>`;
    } else if (atLimit) {
      actions += `<button class="btn btn-secondary btn-sm" type="button" disabled title="You reached the vote limit for this role">${icon("vote", "icon icon-sm")} Limit reached</button>`;
    } else {
      actions += `<button class="btn btn-primary btn-sm" type="button" data-action="open-endorse" data-role="${esc(c.roleId)}" data-roll="${esc(c.rollNoNormalized)}">${icon("vote", "icon icon-sm")} Endorse</button>`;
    }
  }

  return `<article class="cand-card">
    <div class="cand-head">
      <span class="avatar">${esc(initials(c.fullName))}</span>
      <div class="cand-head-copy">
        <h4>${esc(c.fullName)}</h4>
        <div class="roll mono">${esc(c.rollNoDisplay)}</div>
        <div class="cand-badges">${statusPill(c.derivedStatus)}${sourceBadge(c.sourceType)}${myNom ? `<span class="badge badge-indigo">${icon("award", "icon")} You nominated</span>` : ""}${myEnd ? `<span class="badge badge-green">${icon("check", "icon")} Your vote</span>` : ""}</div>
      </div>
    </div>
    <div class="cand-stats">
      <div class="cand-stat"><strong>${c.totalVotes}</strong><span>Senior votes</span></div>
      <div class="cand-stat"><strong>${c.seniorNominationCount}</strong><span>Nominations</span></div>
      <div class="cand-stat"><strong>${c.endorsementCount}</strong><span>Endorsements</span></div>
      ${ratingEnabled && c.ratingCount ? `<div class="cand-stat"><strong>${c.avgRating.toFixed(1)} / 5</strong><span>Avg rating · ${c.ratingCount}</span></div>` : ""}
    </div>
    ${shown.length ? `<div class="activity-list">${shown.map((a) => activityItemHtml(a, ratingEnabled)).join("")}${more > 0 ? `<div class="tiny muted">+ ${more} more in details</div>` : ""}</div>` : `<p class="small muted">No senior activity yet.</p>`}
    <div class="cand-actions">${actions}</div>
  </article>`;
}

function renderSeniorDashboard() {
  const view = $("#view");
  if (!view) return;
  const settings = state.settings;
  const session = state.senior.session || {};
  const isOpen = seniorWindow(settings);
  const ratingEnabled = Boolean(settings.formFields?.rating);
  const candidates = buildCandidates();
  const groups = candidateGroupsByRoll(candidates);
  const stats = roleStats(state.roles, candidates);
  const seniorActions = state.data.nominations.filter((n) => n.source === "senior_nom").length + state.data.endorsements.length;
  const filterId = state.roles.some((r) => r.id === state.ui.seniorRoleFilter) ? state.ui.seniorRoleFilter : "all";
  const q = state.ui.seniorSearch.trim().toLowerCase();
  const rolesToShow = filterId === "all" ? state.roles : state.roles.filter((r) => r.id === filterId);

  let totalShown = 0;
  const blocks = rolesToShow.map((role) => {
    let entries = candidates.filter((c) => c.roleId === role.id);
    if (q) entries = entries.filter((c) => `${c.fullName} ${c.rollNoNormalized} ${c.rollNoDisplay} ${(c.names || []).join(" ")}`.toLowerCase().includes(q));
    entries.sort((a, b) => b.totalVotes - a.totalVotes || b.avgRating - a.avgRating || a.fullName.localeCompare(b.fullName));
    totalShown += entries.length;
    const rs = stats.byRole.get(role.id) || { selected: 0, maxSeats: role.maxSeats || 0 };
    const accent = roleAccent(role);
    return `<section class="role-block">
      <div class="role-block-head">
        <div class="role-block-title">
          <span class="role-admin-icon accent-${accent}">${icon(roleIcon(role), "icon")}</span>
          <h3>${esc(role.name)}</h3>
          <span class="badge ${rs.selected > rs.maxSeats ? "badge-red" : "badge-slate"}">${rs.selected} / ${rs.maxSeats} seats filled</span>
        </div>
        <div class="role-block-meta"><span class="small muted">${entries.length} ${entries.length === 1 ? "nominee" : "nominees"}</span></div>
      </div>
      ${entries.length
        ? `<div class="cand-grid">${entries.map((c) => seniorCandidateCard(c, session, isOpen, candidates)).join("")}</div>`
        : `<div class="card card-pad"><p class="small muted">${q ? "No nominees for this role match your search." : "No nominees yet. Be the first to nominate a junior for this role."}</p>${isOpen && !q ? `<a class="btn btn-secondary btn-sm mt-2" href="#/senior/nominate">${icon("user-plus", "icon icon-sm")} Nominate for ${esc(role.name)}</a>` : ""}</div>`}
    </section>`;
  }).join("");

  const pills = [`<button class="pill ${filterId === "all" ? "active" : ""}" type="button" data-action="senior-role-filter" data-role-filter="all">All roles <span class="pill-count">${candidates.length}</span></button>`,
    ...state.roles.map((r) => {
      const rs = stats.byRole.get(r.id) || { selected: 0, maxSeats: r.maxSeats || 0, overfill: false };
      return `<button class="pill ${filterId === r.id ? "active" : ""} ${rs.overfill ? "overfill" : ""}" type="button" data-action="senior-role-filter" data-role-filter="${esc(r.id)}">${esc(r.name)} <span class="pill-count">${rs.entries || 0}</span></button>`;
    })].join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy">
        <h2>Live Results &amp; Nominees</h2>
        <p>Signed in as <strong>${esc(session.seniorName || "Senior")}</strong>. This is the same live picture Admin sees — all applicants, senior nominations, endorsements, and statuses.</p>
      </div>
      <div class="page-actions">
        <span class="badge ${isOpen ? "badge-green" : "badge-slate"}">${icon(isOpen ? "unlock" : "lock", "icon")} ${isOpen ? "Voting open" : "Voting closed"}</span>
        ${settings.seniorDeadline ? `<span class="badge badge-amber">${icon("calendar-clock", "icon")} Closes ${esc(formatDeadline(settings.seniorDeadline))}</span>` : ""}
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-data">${icon("refresh-cw", "icon icon-sm")} Refresh</button>
      </div>
    </div>

    ${!isOpen ? `<div class="alert alert-info mb-4">${icon("lock", "icon")}<div>The senior nomination and voting window is closed. You can still view all results and nominee details.</div></div>` : ""}

    <div class="kpi-grid four">
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Roles</span><span class="kpi-icon">${icon("briefcase", "icon")}</span></div><div class="kpi-value">${state.roles.length}</div><div class="kpi-note">${state.roles.filter((r) => r.isOpen).length} open for nominations</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Unique Juniors</span><span class="kpi-icon cyan">${icon("users", "icon")}</span></div><div class="kpi-value">${groups.length}</div><div class="kpi-note">Across all roles</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Senior Actions</span><span class="kpi-icon amber">${icon("vote", "icon")}</span></div><div class="kpi-value">${seniorActions}</div><div class="kpi-note">Nominations + endorsements</div></div>
      <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Seats Filled</span><span class="kpi-icon green">${icon("award", "icon")}</span></div><div class="kpi-value">${stats.selectedTotal} / ${stats.totalSeats}</div><div class="kpi-note">${stats.openSeats} open ${stats.openSeats === 1 ? "seat" : "seats"} remaining</div></div>
    </div>

    <div class="filter-bar">
      <div class="toolbar" style="margin-bottom:0">
        <div class="search-box">${icon("search", "icon")}<input class="input" id="senior-search" type="search" placeholder="Search by name or roll number" value="${esc(state.ui.seniorSearch)}" data-filter="senior-search" autocomplete="off" aria-label="Search nominees" /></div>
        <span class="small muted">${totalShown} ${totalShown === 1 ? "result" : "results"} shown</span>
      </div>
      <div class="pill-row scroll-x">${pills}</div>
    </div>

    ${!state.roles.length
      ? `<div class="card empty-state"><div class="empty-icon">${icon("briefcase", "icon")}</div><h3>No roles yet</h3><p>The Admin has not created any roles. Check back soon.</p></div>`
      : !totalShown
        ? `<div class="card empty-state"><div class="empty-icon">${icon("search", "icon")}</div><h3>No nominees found</h3><p>Try a different name, roll number, or role filter.</p></div>`
        : blocks}
  `;
  refreshIcons();
}

function renderSeniorNominate() {
  const view = $("#view");
  if (!view) return;
  const settings = state.settings;
  const session = state.senior.session || {};
  const isOpen = seniorWindow(settings);
  if (!isOpen) {
    view.innerHTML = `<div class="auth-wrap"><div class="auth-card wide"><div class="auth-icon">${icon("lock", "icon")}</div>
      <h2>Senior nominations are closed</h2><p>The Admin has closed the senior nomination and voting window${settings.seniorDeadline ? " (deadline: " + esc(formatDeadline(settings.seniorDeadline)) + ")" : ""}. You can still view live results and your past entries.</p>
      <div class="row-wrap"><a class="btn btn-primary" href="#/senior">${icon("layout-dashboard", "icon")} View Live Results</a><button class="btn btn-secondary" type="button" data-action="refresh-data">${icon("refresh-cw", "icon")} Refresh</button></div>
    </div></div>`;
    refreshIcons();
    return;
  }
  const openRoles = state.roles.filter((r) => r.isOpen);
  if (!openRoles.length) {
    view.innerHTML = `<div class="card empty-state"><div class="empty-icon">${icon("briefcase", "icon")}</div><h3>No open roles</h3><p>Every role is currently closed for nominations. Ask Admin to open a role first.</p><a class="btn btn-secondary" href="#/senior">${icon("arrow-left", "icon")} Back to Live Results</a></div>`;
    refreshIcons();
    return;
  }
  const ratingEnabled = Boolean(settings.formFields?.rating);
  const candidates = buildCandidates();
  const groups = candidateGroupsByRoll(candidates);
  const roleOptions = openRoles.map((r) => `<option value="${esc(r.id)}">${esc(r.name)} · ${Number(r.maxSeats) || 0} ${(Number(r.maxSeats) || 0) === 1 ? "seat" : "seats"}</option>`).join("");
  const existingOptions = groups.map((g) => `<option value="${esc(g.rollNoNormalized)}">${esc(g.displayName)} — ${esc(g.rollNoDisplay)} (${g.entries.length} ${g.entries.length === 1 ? "role" : "roles"})</option>`).join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Nominate a Junior</h2><p>Nominate a new junior or pick an existing applicant. One senior profile can nominate the same junior once per role.</p></div>
      <div class="page-actions"><span class="badge badge-green">${icon("unlock", "icon")} Window open</span><a class="btn btn-secondary btn-sm" href="#/senior">${icon("arrow-left", "icon icon-sm")} Live Results</a></div>
    </div>
    <div style="max-width:860px">
      <form class="stack" data-form="senior-nominate" novalidate>
        <section class="section-card">
          <div class="section-card-head"><div class="row" style="align-items:flex-start"><span class="step-num">1</span><div><h3>Role</h3><p>Choose the open role you are nominating for.</p></div></div></div>
          <div class="field"><label for="nom-role">Open Role</label><select class="select" id="nom-role" name="roleId" required>${roleOptions}</select>${fieldError("roleId")}</div>
        </section>
        <section class="section-card">
          <div class="section-card-head"><div class="row" style="align-items:flex-start"><span class="step-num">2</span><div><h3>Junior details</h3><p>Pick an existing applicant or add a new junior by name and roll number.</p></div></div></div>
          <div class="radio-row mb-3" role="radiogroup" aria-label="Candidate type">
            <label class="radio-chip"><input type="radio" name="nomMode" value="new" data-role="nom-mode" checked /><span>${icon("user-plus", "icon icon-sm")} New junior</span></label>
            <label class="radio-chip"><input type="radio" name="nomMode" value="existing" data-role="nom-mode" ${groups.length ? "" : "disabled"} /><span>${icon("users", "icon icon-sm")} Existing applicant</span></label>
          </div>
          <div class="field mb-3" data-existing-block hidden>
            <label for="existing-candidate">Existing Applicant</label>
            <select class="select" id="existing-candidate" name="existingKey" data-role="existing-candidate"><option value="">Select a junior…</option>${existingOptions}</select>
            ${fieldError("existingKey")}
          </div>
          <div class="form-grid two">
            <div class="field"><label for="nom-fullName">Full Name</label><input class="input" id="nom-fullName" name="fullName" type="text" maxlength="120" placeholder="e.g. Sneha Patil" autocomplete="off" />${fieldError("fullName")}</div>
            <div class="field"><label for="nom-rollNo">Roll Number</label><input class="input input-upper" id="nom-rollNo" name="rollNo" type="text" maxlength="40" placeholder="e.g. 23A91A0507" autocomplete="off" spellcheck="false" />${fieldError("rollNo")}</div>
            <div class="field span-full"><label for="nom-reason">Suitability Note <span class="optional">Optional</span></label><textarea class="textarea" id="nom-reason" name="reason" maxlength="500" placeholder="Why is this junior a good fit for the role?"></textarea>${fieldError("reason")}</div>
            ${ratingEnabled ? `<div class="field"><label for="nom-rating">Your Rating <span class="optional">Optional · 1 to 5</span></label><select class="select" id="nom-rating" name="rating"><option value="0">No rating</option><option value="5">5 — Outstanding</option><option value="4">4 — Strong</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Needs work</option></select>${fieldError("rating")}</div>` : ""}
          </div>
        </section>
        ${fieldError("general")}
        <div class="row-wrap"><button class="btn btn-primary btn-lg" type="submit">${icon("send", "icon")} Submit Nomination</button><a class="btn btn-secondary btn-lg" href="#/senior">Cancel</a></div>
      </form>
    </div>`;
  refreshIcons();
}

function renderSeniorMine() {
  const view = $("#view");
  if (!view) return;
  const settings = state.settings;
  const session = state.senior.session || {};
  const user = state.user || {};
  const isOpen = seniorWindow(settings);
  const ratingEnabled = Boolean(settings.formFields?.rating);
  const candidates = buildCandidates();
  const myNoms = [];
  const myEnds = [];
  for (const c of candidates) {
    for (const n of c.seniorNoms) if (n.seniorKey === session.seniorKey) myNoms.push({ c, n });
    for (const e of c.endorsements) if (e.seniorKey === session.seniorKey) myEnds.push({ c, e });
  }
  myNoms.sort((a, b) => toMillis(b.n.createdAt) - toMillis(a.n.createdAt));
  myEnds.sort((a, b) => toMillis(b.e.createdAt) - toMillis(a.e.createdAt));

  const nomRows = myNoms.map(({ c, n }) => {
    const own = n.createdByUid === user.uid;
    return `<div class="cand-role-block" style="background:var(--surface)">
      <div class="cand-role-head">
        <div><h4>${esc(c.fullName)} <span class="roll mono small muted">${esc(c.rollNoDisplay)}</span></h4><div class="cand-badges">${statusPill(c.derivedStatus)}<span class="badge badge-slate">${icon(roleIcon(c.role), "icon")} ${esc(c.roleName)}</span></div></div>
        <div class="row-wrap">${own && isOpen ? `<button class="btn btn-danger-soft btn-sm" type="button" data-action="remove-nomination" data-id="${esc(n.id)}">${icon("trash-2", "icon icon-sm")} Remove</button>` : `<span class="badge badge-slate">${own ? "Read-only · window closed" : "Added on another device"}</span>`}</div>
      </div>
      ${n.reason ? `<p class="small">“${esc(n.reason)}”</p>` : ""}
      <div class="row-wrap small muted"><span>${icon("calendar", "icon icon-sm")} ${esc(formatDate(n.createdAt))}</span>${ratingEnabled && n.rating > 0 ? starLabel(n.rating) : ""}</div>
    </div>`;
  }).join("");

  const endRows = myEnds.map(({ c, e }) => {
    const own = e.createdByUid === user.uid;
    return `<div class="cand-role-block" style="background:var(--surface)">
      <div class="cand-role-head">
        <div><h4>${esc(c.fullName)} <span class="roll mono small muted">${esc(c.rollNoDisplay)}</span></h4><div class="cand-badges">${statusPill(c.derivedStatus)}<span class="badge badge-slate">${icon(roleIcon(c.role), "icon")} ${esc(c.roleName)}</span></div></div>
        <div class="row-wrap">
          ${own && isOpen ? `<button class="btn btn-secondary btn-sm" type="button" data-action="open-endorse" data-role="${esc(c.roleId)}" data-roll="${esc(c.rollNoNormalized)}">${icon("pencil", "icon icon-sm")} Edit</button>
          <button class="btn btn-danger-soft btn-sm" type="button" data-action="withdraw-endorsement" data-id="${esc(e.id || `${c.roleId}__${c.rollNoNormalized}__${session.seniorKey}`)}">${icon("trash-2", "icon icon-sm")} Withdraw</button>` : `<span class="badge badge-slate">${own ? "Read-only · window closed" : "Added on another device"}</span>`}
        </div>
      </div>
      ${e.remark ? `<p class="small">“${esc(e.remark)}”</p>` : ""}
      <div class="row-wrap small muted"><span>${icon("calendar", "icon icon-sm")} ${esc(formatDate(e.createdAt))}</span>${ratingEnabled && e.rating > 0 ? starLabel(e.rating) : ""}</div>
    </div>`;
  }).join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>My Nominations &amp; Votes</h2><p>Entries recorded under <strong>${esc(session.seniorName || "your senior profile")}</strong>. You can edit or remove entries made on this device while the window is open.</p></div>
      <div class="page-actions"><button class="btn btn-secondary btn-sm" type="button" data-action="refresh-data">${icon("refresh-cw", "icon icon-sm")} Refresh</button>${isOpen ? `<a class="btn btn-primary btn-sm" href="#/senior/nominate">${icon("user-plus", "icon icon-sm")} Nominate a Junior</a>` : ""}</div>
    </div>
    ${!isOpen ? `<div class="alert alert-info mb-4">${icon("lock", "icon")}<div>The senior window is closed. Your entries are read-only until Admin reopens it.</div></div>` : ""}
    <div class="stack">
      <section class="section-card">
        <div class="section-card-head"><div><h3>${icon("award", "icon")} My Nominations</h3><p>Juniors you nominated for a role.</p></div><span class="badge badge-indigo">${myNoms.length}</span></div>
        <div class="stack-sm">${nomRows || `<div class="empty-state" style="padding:26px 12px"><div class="empty-icon">${icon("user-plus", "icon")}</div><h3>No nominations yet</h3><p>Nominate a junior you believe deserves a Core Team role.</p>${isOpen ? `<a class="btn btn-primary btn-sm" href="#/senior/nominate">${icon("user-plus", "icon icon-sm")} Nominate a Junior</a>` : ""}</div>`}</div>
      </section>
      <section class="section-card">
        <div class="section-card-head"><div><h3>${icon("vote", "icon")} My Endorsements / Votes</h3><p>Candidates you endorsed. One vote per candidate per role.</p></div><span class="badge badge-green">${myEnds.length}</span></div>
        <div class="stack-sm">${endRows || `<div class="empty-state" style="padding:26px 12px"><div class="empty-icon">${icon("vote", "icon")}</div><h3>No votes yet</h3><p>Open the live results and endorse juniors you support.</p><a class="btn btn-secondary btn-sm" href="#/senior">${icon("layout-dashboard", "icon icon-sm")} View Live Results</a></div>`}</div>
      </section>
    </div>`;
  refreshIcons();
}

async function verifySenior(form) {
  const fd = new FormData(form);
  const pin = String(fd.get("pin") || "").trim().replace(/\s+/g, "").toUpperCase();
  const name = normalizeName(fd.get("name"));
  const seniorRoll = normalizeRoll(fd.get("seniorRoll"));
  const errors = {};
  if (!pin) errors.pin = "Enter the Senior PIN.";
  if (name.length > 120) errors.name = "Name must be 120 characters or fewer.";
  if (seniorRoll && !validRoll(seniorRoll)) errors.seniorRoll = "Use 2–40 letters, numbers, or . / - _ (no spaces).";
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }
  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Verifying…");
  try {
    const session = await repo.verifySeniorPin(pin, name, seniorRoll);
    toast(`Welcome, ${session.seniorName}.`, "success");
    navigate("#/senior");
  } catch (error) {
    const message = fmtError(error);
    if (message.toLowerCase().includes("full name")) showFormErrors(form, { name: message });
    else showFormErrors(form, { pin: message });
  } finally {
    setBusy(button, false);
  }
}

async function submitSeniorNomination(form) {
  const settings = state.settings;
  const session = state.senior.session;
  if (!session) { toast("Verify your Senior PIN again.", "error"); return; }
  const fd = new FormData(form);
  const roleId = String(fd.get("roleId") || "");
  const role = state.roles.find((r) => r.id === roleId);
  const mode = String(fd.get("nomMode") || "new");
  const ratingEnabled = Boolean(settings.formFields?.rating);
  const errors = {};

  if (!role || !role.isOpen) errors.roleId = "Choose an open role.";
  let fullName = "";
  let rollNoNormalized = "";
  let rollNoDisplay = "";
  if (mode === "existing") {
    const key = normalizeRoll(fd.get("existingKey"));
    const group = candidateGroupsByRoll(buildCandidates()).find((g) => g.rollNoNormalized === key);
    if (!group) errors.existingKey = "Select an existing applicant.";
    else { fullName = group.displayName; rollNoNormalized = group.rollNoNormalized; rollNoDisplay = group.rollNoDisplay || group.rollNoNormalized; }
  } else {
    fullName = normalizeName(fd.get("fullName"));
    rollNoNormalized = normalizeRoll(fd.get("rollNo"));
    rollNoDisplay = rollNoNormalized;
    if (fullName.length < 2) errors.fullName = "Enter the junior's full name.";
    else if (fullName.length > 120) errors.fullName = "Name must be 120 characters or fewer.";
    if (rollNoNormalized.length < 2) errors.rollNo = "Enter the junior's roll number.";
    else if (!validRoll(rollNoNormalized)) errors.rollNo = "Use 2–40 letters, numbers, or . / - _ (no spaces).";
  }
  const reason = String(fd.get("reason") || "").trim();
  if (reason.length > 500) errors.reason = "Keep the note under 500 characters.";
  let rating = 0;
  if (ratingEnabled) {
    rating = parseInt(fd.get("rating"), 10) || 0;
    if (rating < 0 || rating > 5) errors.rating = "Choose a rating between 1 and 5, or no rating.";
  }
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }

  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Submitting…");
  try {
    const res = await repo.seniorNominate({
      roleId, fullName, rollNoNormalized, rollNoDisplay, nominatorName: session.seniorName,
      seniorKey: session.seniorKey, reason, rating
    });
    if (res.duplicate) {
      showFormErrors(form, { rollNo: "You already nominated this junior for this role." });
      toast("You already nominated this junior for this role.", "info");
      return;
    }
    if (state.data.loaded) state.data.nominations.push(res.record);
    toast(`Nominated ${fullName} for ${role.name}.`, "success");
    navigate("#/senior/mine");
  } catch (error) {
    toast(fmtError(error), "error");
  } finally {
    setBusy(button, false);
  }
}

/* --------------------------------------------------------------------------
   15. Admin views — dispatcher and Overview leaderboard
   -------------------------------------------------------------------------- */

async function renderAdminView(sub, token) {
  const view = $("#view");
  if (!view) return;
  if (sub === "settings") { renderAdminSettings(); return; }
  if (!state.data.loaded) view.innerHTML = viewLoadingHtml(sub === "roles" || sub === "pins" ? "cards" : "admin");
  try {
    await ensureProtected();
  } catch (error) {
    if (token !== routeToken) return;
    console.error(error);
    renderErrorView(error);
    return;
  }
  if (token !== routeToken) return;
  if (sub === "roles") renderAdminRoles();
  else if (sub === "pins") renderAdminPins();
  else if (sub === "candidates") renderAdminCandidates();
  else if (sub === "exports") renderAdminExports();
  else renderAdminOverview();
}

function renderAdminOverview() {
  const view = $("#view");
  if (!view) return;
  const settings = state.settings;
  const ratingEnabled = Boolean(settings.formFields?.rating);
  const candidates = buildCandidates();
  const groups = candidateGroupsByRoll(candidates);
  const stats = roleStats(state.roles, candidates);
  const conflicts = multiRoleConflicts(candidates);
  const overfills = state.roles.map((r) => ({ role: r, rs: stats.byRole.get(r.id) })).filter((x) => x.rs && x.rs.overfill);
  const selfCount = state.data.nominations.filter((n) => n.source === "junior_self").length;
  const seniorNomCount = state.data.nominations.filter((n) => n.source === "senior_nom").length;
  const seniorActionCount = seniorNomCount + state.data.endorsements.length;
  const activeSeniorKeys = new Set();
  for (const n of state.data.nominations) if (n.source === "senior_nom" && n.seniorKey) activeSeniorKeys.add(n.seniorKey);
  for (const e of state.data.endorsements) if (e.seniorKey) activeSeniorKeys.add(e.seniorKey);

  const filterRole = state.roles.some((r) => r.id === state.ui.roleFilter) ? state.ui.roleFilter : "all";
  const filterSource = ["all", "self", "senior", "both"].includes(state.ui.sourceFilter) ? state.ui.sourceFilter : "all";
  const sort = ["votes", "avg", "name", "status"].includes(state.ui.sort) ? state.ui.sort : "votes";
  const filtered = filterAndSortCandidates(candidates, { roleId: filterRole, source: filterSource, search: state.ui.search, sort });
  const hasFilters = filterRole !== "all" || filterSource !== "all" || state.ui.search.trim() !== "" || sort !== "votes";
  const conflictRolls = new Set(conflicts.map((c) => c.rollNoNormalized));

  const kpis = [
    { label: "Total Roles", value: state.roles.length, note: `${state.roles.filter((r) => r.isOpen).length} open for nominations`, iconName: "briefcase", cls: "" },
    { label: "Total Seats", value: stats.totalSeats, note: `${stats.openSeats} still open`, iconName: "armchair", cls: "cyan" },
    { label: "Unique Juniors", value: groups.length, note: "Distinct roll numbers", iconName: "users", cls: "" },
    { label: "Self-Applications", value: selfCount, note: "Junior self-nominations", iconName: "user-check", cls: "cyan" },
    { label: "Senior Actions", value: seniorActionCount, note: `${activeSeniorKeys.size} unique senior profiles`, iconName: "vote", cls: "amber" },
    { label: "Seats Filled", value: `${stats.selectedTotal} / ${stats.totalSeats}`, note: stats.selectedTotal > stats.totalSeats ? `Over by ${stats.selectedTotal - stats.totalSeats}` : `${stats.openSeats} open seats`, iconName: "award", cls: stats.selectedTotal > stats.totalSeats ? "amber" : "green" }
  ].map((k) => `<div class="kpi-card"><div class="kpi-top"><span class="kpi-label">${esc(k.label)}</span><span class="kpi-icon ${k.cls}">${icon(k.iconName, "icon")}</span></div><div class="kpi-value">${esc(String(k.value))}</div><div class="kpi-note">${esc(k.note)}</div></div>`).join("");

  const rolePills = [`<button class="pill ${filterRole === "all" ? "active" : ""}" type="button" data-action="admin-role-filter" data-role-filter="all">All Roles <span class="pill-count">${candidates.length}</span></button>`,
    ...state.roles.map((r) => {
      const rs = stats.byRole.get(r.id) || { entries: 0, selected: 0, maxSeats: r.maxSeats || 0, overfill: false };
      return `<button class="pill ${filterRole === r.id ? "active" : ""} ${rs.overfill ? "overfill" : ""}" type="button" data-action="admin-role-filter" data-role-filter="${esc(r.id)}">${esc(r.name)} <span class="pill-count">${rs.selected}/${rs.maxSeats}</span></button>`;
    })].join("");
  const sourceCounts = { all: candidates.length, self: candidates.filter((c) => c.sourceType === "self").length, senior: candidates.filter((c) => c.sourceType === "senior").length, both: candidates.filter((c) => c.sourceType === "both").length };
  const sourcePills = [["all", "All Sources"], ["self", "Junior Self-Applied"], ["senior", "Senior Nominated"], ["both", "Both"]].map(([key, label]) =>
    `<button class="pill ${filterSource === key ? "active" : ""}" type="button" data-action="admin-source-filter" data-source-filter="${key}">${esc(label)} <span class="pill-count">${sourceCounts[key]}</span></button>`).join("");

  const openBtn = (c) => `<button class="btn btn-secondary btn-sm" type="button" data-action="open-drawer" data-mode="admin" data-roll="${esc(c.rollNoNormalized)}" data-key="${esc(c.key)}">${icon("eye", "icon icon-sm")} View</button>`;

  const rows = filtered.map((c) => {
    const rs = stats.byRole.get(c.roleId) || { selected: 0, maxSeats: c.maxSeats, overfill: false };
    const conflict = conflictRolls.has(c.rollNoNormalized) && c.derivedStatus === "selected";
    return `<tr class="clickable" tabindex="0" data-action="open-drawer" data-mode="admin" data-roll="${esc(c.rollNoNormalized)}" data-key="${esc(c.key)}">
      <td><div class="candidate-cell"><span class="avatar sm">${esc(initials(c.fullName))}</span><div><strong>${esc(c.fullName)}</strong><span class="cell-sub mono">${esc(c.rollNoDisplay)}</span></div></div></td>
      <td><div class="role-cell"><strong><span class="dot dot-${roleAccent(c.role)}"></span> ${esc(c.roleName)}</strong><span class="seat-mini ${rs.overfill ? "danger" : ""}">${rs.selected} / ${rs.maxSeats} seats filled</span></div></td>
      <td>${sourceBadge(c.sourceType)}</td>
      <td><span class="vote-cell">${c.totalVotes}</span><span class="cell-sub">${c.seniorNominationCount} nom · ${c.endorsementCount} endorse</span></td>
      <td>${ratingEnabled ? (c.ratingCount ? `<strong>${c.avgRating.toFixed(1)}</strong><span class="cell-sub">${c.ratingCount} rating${c.ratingCount === 1 ? "" : "s"}</span>` : `<span class="muted">—</span>`) : `<span class="muted small">Off</span>`}</td>
      <td>${statusPill(c.derivedStatus)}${conflict ? `<span class="badge badge-red" style="margin-left:5px">${icon("alert-triangle", "icon")} Multi-role</span>` : ""}</td>
      <td style="text-align:right">${openBtn(c)}</td>
    </tr>`;
  }).join("");

  const mobileCards = filtered.map((c) => {
    const conflict = conflictRolls.has(c.rollNoNormalized) && c.derivedStatus === "selected";
    return `<article class="cand-card">
      <div class="cand-head"><span class="avatar">${esc(initials(c.fullName))}</span><div class="cand-head-copy"><h4>${esc(c.fullName)}</h4><div class="roll mono">${esc(c.rollNoDisplay)}</div><div class="cand-badges">${statusPill(c.derivedStatus)}${sourceBadge(c.sourceType)}${conflict ? `<span class="badge badge-red">${icon("alert-triangle", "icon")} Multi-role</span>` : ""}</div></div></div>
      <div class="row-wrap small"><span class="badge badge-slate"><span class="dot dot-${roleAccent(c.role)}"></span> ${esc(c.roleName)}</span></div>
      <div class="cand-stats"><div class="cand-stat"><strong>${c.totalVotes}</strong><span>Senior votes</span></div><div class="cand-stat"><strong>${c.seniorNominationCount}</strong><span>Nominations</span></div><div class="cand-stat"><strong>${c.endorsementCount}</strong><span>Endorsements</span></div>${ratingEnabled && c.ratingCount ? `<div class="cand-stat"><strong>${c.avgRating.toFixed(1)} / 5</strong><span>Avg rating</span></div>` : ""}</div>
      <div class="cand-actions">${openBtn(c)}</div>
    </article>`;
  }).join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Overview &amp; Results Leaderboard</h2><p>Every candidate across every role, joined live in your browser. Click any row to see the full history, change status, or add a private note.</p></div>
      <div class="page-actions">
        <span class="badge ${juniorWindow(settings) ? "badge-green" : "badge-slate"}">${icon(juniorWindow(settings) ? "unlock" : "lock", "icon")} Juniors ${juniorWindow(settings) ? "open" : "closed"}</span>
        <span class="badge ${seniorWindow(settings) ? "badge-green" : "badge-slate"}">${icon(seniorWindow(settings) ? "unlock" : "lock", "icon")} Seniors ${seniorWindow(settings) ? "open" : "closed"}</span>
        <span class="badge ${settings.publishFinalTeam ? "badge-cyan" : "badge-slate"}">${icon(settings.publishFinalTeam ? "eye" : "eye-off", "icon")} Results ${settings.publishFinalTeam ? "published" : "private"}</span>
        <button class="btn btn-secondary btn-sm" type="button" data-action="refresh-data">${icon("refresh-cw", "icon icon-sm")} Refresh</button>
      </div>
    </div>

    <div class="kpi-grid">${kpis}</div>

    ${conflicts.length ? `<div class="alert alert-danger mb-3">${icon("alert-triangle", "icon")}<div><strong>Multi-Role Conflict Alert:</strong> ${conflicts.map((c) => `${esc(c.fullName)} (<span class="mono">${esc(c.rollNoNormalized)}</span>) is Selected for ${c.roles.map(esc).join(" and ")}`).join("; ")}. A junior should normally hold only one Core Team role.</div></div>` : ""}
    ${overfills.length ? `<div class="alert alert-warn mb-3">${icon("alert-triangle", "icon")}<div><strong>Seat Tracker Warning:</strong> ${overfills.map((x) => `${esc(x.role.name)} has ${x.rs.selected} / ${x.rs.maxSeats} seats filled`).join("; ")}.</div></div>` : ""}
    ${!state.roles.length ? `<div class="alert alert-warn mb-4">${icon("info", "icon")}<div><strong>No roles yet.</strong> Go to the <a href="#/admin/roles">Role Manager</a> and click “Load Default Data Association Roles” to start.</div></div>` : ""}

    <div class="filter-bar">
      <div class="toolbar" style="margin-bottom:0">
        <div class="search-box">${icon("search", "icon")}<input class="input" id="admin-search" type="search" placeholder="Search by full name or roll number" value="${esc(state.ui.search)}" data-filter="admin-search" autocomplete="off" aria-label="Search candidates" /></div>
        <select class="select" id="admin-sort" data-filter="admin-sort" aria-label="Sort leaderboard">
          <option value="votes" ${sort === "votes" ? "selected" : ""}>Sort: Total endorsements / nominations</option>
          <option value="avg" ${sort === "avg" ? "selected" : ""}>Sort: Average rating</option>
          <option value="name" ${sort === "name" ? "selected" : ""}>Sort: Name (A–Z)</option>
          <option value="status" ${sort === "status" ? "selected" : ""}>Sort: Selection status</option>
        </select>
        ${hasFilters ? `<button class="btn btn-ghost btn-sm" type="button" data-action="clear-admin-filters">${icon("x", "icon icon-sm")} Clear filters</button>` : ""}
        <span class="small muted" style="margin-left:auto">${filtered.length} of ${candidates.length} candidates</span>
      </div>
      <div class="pill-row scroll-x" aria-label="Filter by role"><span class="filter-label">Role</span>${rolePills}</div>
      <div class="pill-row" aria-label="Filter by source"><span class="filter-label">Source</span>${sourcePills}</div>
    </div>

    ${!candidates.length
      ? `<div class="card empty-state"><div class="empty-icon">${icon("inbox", "icon")}</div><h3>No candidates yet</h3><p>Once juniors apply or Seniors nominate someone, every candidate will appear here with live vote counts.</p></div>`
      : !filtered.length
        ? `<div class="card empty-state"><div class="empty-icon">${icon("search", "icon")}</div><h3>No candidates match these filters</h3><p>Try a different role, source, name, or roll number.</p><button class="btn btn-secondary btn-sm" type="button" data-action="clear-admin-filters">${icon("x", "icon icon-sm")} Clear filters</button></div>`
        : `<div class="table-wrap desktop-table"><table class="data-table">
            <thead><tr><th>Candidate</th><th>Role</th><th>Source</th><th>Senior Votes</th><th>Avg Rating</th><th>Status</th><th></th></tr></thead>
            <tbody>${rows}</tbody>
          </table></div>
          <div class="cand-mobile-list">${mobileCards}</div>`}
  `;
  refreshIcons();
}

/* --------------------------------------------------------------------------
   16. Candidate drawer, status workflow, private notes, endorsements
   -------------------------------------------------------------------------- */

function selfDetailsHtml(c) {
  const n = c.selfNom;
  if (!n) return `<p class="small muted">No junior self-application on file. This candidate was added by a Senior.</p>`;
  const of = n.optionalFields || {};
  const rows = [];
  for (const key of ["yearSemester", "branchSection", "phone", "email"]) {
    if (of[key]) rows.push(`<div class="info-item"><span>${esc(OPTIONAL_FIELD_LABELS[key])}</span><strong>${esc(of[key])}</strong></div>`);
  }
  if (of.portfolioUrl) {
    const safe = safeHttpUrl(of.portfolioUrl);
    rows.push(`<div class="info-item"><span>${esc(OPTIONAL_FIELD_LABELS.portfolioUrl)}</span>${safe ? `<a href="${esc(safe)}" target="_blank" rel="noopener noreferrer">${esc(safe)} ${icon("external-link", "icon icon-sm")}</a>` : `<strong>${esc(of.portfolioUrl)}</strong>`}</div>`);
  }
  if (n.reason) rows.push(`<div class="info-item" style="grid-column:1/-1"><span>${esc(OPTIONAL_FIELD_LABELS.reason)}</span><strong style="font-weight:500;white-space:pre-wrap">${esc(n.reason)}</strong></div>`);
  if (n.bonusAnswer) rows.push(`<div class="info-item" style="grid-column:1/-1"><span>${esc(OPTIONAL_FIELD_LABELS.bonusAnswer)}</span><strong style="font-weight:500;white-space:pre-wrap">${esc(n.bonusAnswer)}</strong></div>`);
  return `<div class="small muted mb-2">Applied as <strong>${esc(n.fullName)}</strong> on ${esc(formatDate(n.createdAt))}</div>
    ${rows.length ? `<div class="info-grid">${rows.join("")}</div>` : `<p class="small muted">Only the required name and roll number were submitted.</p>`}`;
}

function seniorActivityList(c, showRatings) {
  if (!c.activity.length) return `<p class="small muted">No senior nominations or endorsements yet.</p>`;
  return `<div class="activity-list">${c.activity.map((a) => {
    const verb = a.type === "nomination" ? "nominated" : "endorsed";
    const rating = showRatings && a.rating > 0 ? ` · ${starLabel(a.rating)}` : "";
    return `<div class="activity-item"><b>${esc(a.seniorName)}</b> ${verb}${rating} <span class="muted">· ${esc(formatDate(a.createdAt))}</span>${a.remark ? `<span class="remark">“${esc(a.remark)}”</span>` : ""}</div>`;
  }).join("")}</div>`;
}

function adminDrawerRoleBlock(c, candidates, stats, focusKey) {
  const rs = stats.byRole.get(c.roleId) || { selected: 0, maxSeats: c.maxSeats, overfill: false };
  const conflicts = multiRoleConflicts(candidates);
  const conflict = c.derivedStatus === "selected" && conflicts.some((x) => x.rollNoNormalized === c.rollNoNormalized);
  const accent = roleAccent(c.role);
  return `<section class="cand-role-block" ${focusKey === c.key ? 'style="outline:2px solid var(--primary);outline-offset:2px"' : ""}>
    <div class="cand-role-head">
      <div><h4><span class="role-icon accent-${accent}" style="width:30px;height:30px;border-radius:9px">${icon(roleIcon(c.role), "icon icon-sm")}</span> ${esc(c.roleName)}</h4>
      <div class="cand-badges">${statusPill(c.derivedStatus)}${sourceBadge(c.sourceType)}${conflict ? `<span class="badge badge-red">${icon("alert-triangle", "icon")} Multi-role conflict</span>` : ""}</div></div>
      <span class="seat-mini ${rs.overfill ? "danger" : ""}">${rs.selected} / ${rs.maxSeats} seats filled${rs.overfill ? " · over limit" : ""}</span>
    </div>
    <div class="cand-stats">
      <div class="cand-stat"><strong>${c.totalVotes}</strong><span>Senior votes</span></div>
      <div class="cand-stat"><strong>${c.seniorNominationCount}</strong><span>Nominated</span></div>
      <div class="cand-stat"><strong>${c.endorsementCount}</strong><span>Endorsed</span></div>
      <div class="cand-stat"><strong>${c.ratingCount ? c.avgRating.toFixed(1) + " / 5" : "—"}</strong><span>Avg rating · ${c.ratingCount}</span></div>
    </div>
    <div class="drawer-section"><h4>Self-Application Details</h4>${selfDetailsHtml(c)}</div>
    <div class="drawer-section"><h4>Senior Nominations &amp; Endorsements</h4>${seniorActivityList(c, true)}</div>
    <div class="field">
      <label for="status-${esc(c.key)}">Selection Status</label>
      <select class="select" id="status-${esc(c.key)}" data-role="admin-status" data-role-id="${esc(c.roleId)}" data-roll="${esc(c.rollNoNormalized)}">
        ${ADMIN_STATUS_OPTIONS.map((s) => `<option value="${s}" ${c.selectionStatus === s ? "selected" : ""}>${s === "pending" ? `Pending (auto: ${STATUS_LABELS[c.derivedStatus]})` : STATUS_LABELS[s]}</option>`).join("")}
      </select>
      <span class="field-hint">Changes save immediately. Going over the seat count shows a warning, but the selection is still saved.</span>
    </div>
    <form class="note-box" data-form="admin-note" data-role-id="${esc(c.roleId)}" data-roll-norm="${esc(c.rollNoNormalized)}">
      <label>${icon("lock", "icon icon-sm")} Admin Private Note <span style="font-weight:500;text-transform:none;letter-spacing:0">· never visible to Seniors</span></label>
      <textarea class="textarea" name="note" maxlength="1000" placeholder="Add a private note for Admins only…">${esc(c.note?.note || "")}</textarea>
      <div class="between"><span class="tiny muted">${c.note ? `Last saved ${esc(formatDate(c.note.updatedAt, true))}` : "Only Admins can read this note."}</span><button class="btn btn-secondary btn-sm" type="submit">${icon("save", "icon icon-sm")} Save Note</button></div>
    </form>
  </section>`;
}

function seniorDrawerRoleBlock(c, candidates, stats) {
  const isOpen = seniorWindow(state.settings);
  const ratingEnabled = Boolean(state.settings.formFields?.rating);
  const session = state.senior.session || {};
  const rs = stats.byRole.get(c.roleId) || { selected: 0, maxSeats: c.maxSeats, overfill: false };
  const myEnd = c.endorsements.find((e) => e.seniorKey === session.seniorKey);
  const myNom = c.seniorNoms.find((n) => n.seniorKey === session.seniorKey);
  const limit = Math.max(0, Number(state.settings.maxEndorsementsPerSeniorPerRole) || 0);
  const myVotesInRole = candidates.filter((x) => x.roleId === c.roleId && x.endorsements.some((e) => e.seniorKey === session.seniorKey)).length;
  const atLimit = limit > 0 && myVotesInRole >= limit;
  let actions = "";
  if (isOpen) {
    if (myEnd) {
      actions = `<button class="btn btn-secondary btn-sm" type="button" data-action="open-endorse" data-role="${esc(c.roleId)}" data-roll="${esc(c.rollNoNormalized)}">${icon("pencil", "icon icon-sm")} Edit vote</button>
        <button class="btn btn-danger-soft btn-sm" type="button" data-action="withdraw-endorsement" data-id="${esc(myEnd.id || `${c.roleId}__${c.rollNoNormalized}__${session.seniorKey}`)}">${icon("trash-2", "icon icon-sm")} Withdraw</button>`;
    } else if (atLimit) {
      actions = `<button class="btn btn-secondary btn-sm" type="button" disabled>${icon("vote", "icon icon-sm")} Vote limit reached for this role</button>`;
    } else {
      actions = `<button class="btn btn-primary btn-sm" type="button" data-action="open-endorse" data-role="${esc(c.roleId)}" data-roll="${esc(c.rollNoNormalized)}">${icon("vote", "icon icon-sm")} Endorse</button>`;
    }
  }
  return `<section class="cand-role-block">
    <div class="cand-role-head">
      <div><h4>${esc(c.roleName)}</h4><div class="cand-badges">${statusPill(c.derivedStatus)}${sourceBadge(c.sourceType)}${myNom ? `<span class="badge badge-indigo">${icon("award", "icon")} You nominated</span>` : ""}${myEnd ? `<span class="badge badge-green">${icon("check", "icon")} Your vote</span>` : ""}</div></div>
      <span class="seat-mini ${rs.overfill ? "danger" : ""}">${rs.selected} / ${rs.maxSeats} seats filled</span>
    </div>
    <div class="cand-stats">
      <div class="cand-stat"><strong>${c.totalVotes}</strong><span>Senior votes</span></div>
      <div class="cand-stat"><strong>${c.seniorNominationCount}</strong><span>Nominated</span></div>
      <div class="cand-stat"><strong>${c.endorsementCount}</strong><span>Endorsed</span></div>
      ${ratingEnabled && c.ratingCount ? `<div class="cand-stat"><strong>${c.avgRating.toFixed(1)} / 5</strong><span>Avg rating · ${c.ratingCount}</span></div>` : ""}
    </div>
    <div class="drawer-section"><h4>Senior Nominations &amp; Endorsements</h4>${seniorActivityList(c, ratingEnabled)}</div>
    ${actions ? `<div class="row-wrap">${actions}</div>` : `<p class="tiny muted">Voting is closed for this window.</p>`}
  </section>`;
}

function renderDrawer() {
  const root = $("#drawer-root");
  if (!root) return;
  const d = state.ui.drawer;
  if (!d) { closeDrawer(); return; }
  const candidates = buildCandidates();
  const entries = candidates.filter((c) => c.rollNoNormalized === d.rollNorm).sort((a, b) => (Number(a.role?.displayOrder) || 0) - (Number(b.role?.displayOrder) || 0));
  if (!entries.length) { closeDrawer(); return; }
  const stats = roleStats(state.roles, candidates);
  const displayName = entries.find((e) => e.selfApplied)?.fullName || entries[0].fullName;
  const rollDisplay = entries[0].rollNoDisplay || d.rollNorm;
  const allNames = Array.from(new Set(entries.flatMap((e) => e.names || [])));
  const mode = d.mode === "senior" ? "senior" : "admin";
  const blocks = entries.map((c) => mode === "admin" ? adminDrawerRoleBlock(c, candidates, stats, d.focusKey) : seniorDrawerRoleBlock(c, candidates, stats)).join("");
  root.innerHTML = `
    <div class="drawer-backdrop" data-action="close-drawer"></div>
    <aside class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div class="drawer-head">
        <div class="drawer-head-copy">
          <h3 id="drawer-title">${esc(displayName)}</h3>
          <p><span class="mono">${esc(rollDisplay)}</span> · ${entries.length} ${entries.length === 1 ? "role" : "roles"} · ${mode === "admin" ? "Admin view" : "Senior view"}</p>
          ${allNames.length > 1 ? `<p>Also recorded as: ${esc(allNames.filter((n) => n.toLowerCase() !== displayName.toLowerCase()).join(", "))}</p>` : ""}
        </div>
        <button class="drawer-close" type="button" data-action="close-drawer" aria-label="Close candidate details">${icon("x", "icon")}</button>
      </div>
      <div class="drawer-body">
        ${mode === "admin" ? `<div class="alert alert-info">${icon("shield-check", "icon")}<div>Private notes below are stored in an Admin-only collection. Verified Seniors never see them.</div></div>` : ""}
        ${blocks}
      </div>
    </aside>`;
  openDrawer();
}

function openCandidateDrawer(rollNorm, focusKey, mode = "admin") {
  state.ui.drawer = { rollNorm: normalizeRoll(rollNorm), focusKey: focusKey || "", mode };
  renderDrawer();
}

function rerenderBody() {
  const sub = state.route.sub;
  if (state.route.section === "admin") {
    if (sub === "overview") renderAdminOverview();
    else if (sub === "candidates") renderAdminCandidates();
    else if (sub === "pins") renderAdminPins();
    else if (sub === "exports") renderAdminExports();
  } else if (state.route.section === "senior" && state.senior.valid) {
    if (sub === "mine") renderSeniorMine();
    else if (sub === "nominate") renderSeniorNominate();
    else renderSeniorDashboard();
  }
  refreshIcons();
  if (state.ui.drawer) renderDrawer();
}

async function syncPublishedSummaryIfNeeded() {
  if (!state.settings.publishFinalTeam) return;
  await repo.syncPublicSummary(true, state.roles, state.data.selections);
}

async function changeCandidateStatus(selectEl) {
  const roleId = selectEl.dataset.roleId;
  const roll = normalizeRoll(selectEl.dataset.roll);
  const status = selectEl.value;
  if (!ADMIN_STATUS_OPTIONS.includes(status)) return;
  const before = buildCandidates().find((c) => c.roleId === roleId && c.rollNoNormalized === roll);
  if (!before) return;
  const role = state.roles.find((r) => r.id === roleId);
  const info = { fullName: before.fullName, rollNoDisplay: before.rollNoDisplay };
  selectEl.disabled = true;
  try {
    const saved = await repo.saveSelection(roleId, roll, info, status);
    const id = `${roleId}__${roll}`;
    state.data.selections = state.data.selections.filter((s) => s.id !== id);
    if (saved) state.data.selections.push({ ...saved, id });
    let summaryWarning = "";
    try { await syncPublishedSummaryIfNeeded(); } catch (error) { summaryWarning = fmtError(error); }
    rerenderBody();
    const after = buildCandidates();
    const rs = roleStats(state.roles, after).byRole.get(roleId);
    const entry = after.find((c) => c.roleId === roleId && c.rollNoNormalized === roll);
    const msg = status === "pending"
      ? `${info.fullName}: override cleared (now ${STATUS_LABELS[entry?.derivedStatus || "applied"]}).`
      : `${info.fullName} marked ${STATUS_LABELS[status]} for ${role?.name || "role"}.`;
    toast(msg, "success");
    if (rs && rs.overfill) toast(`Seat warning: ${role?.name || "Role"} now has ${rs.selected} / ${rs.maxSeats} seats filled.`, "info");
    if (status === "selected") {
      const conflict = multiRoleConflicts(after).find((x) => x.rollNoNormalized === roll);
      if (conflict) toast(`Multi-role conflict: ${info.fullName} is Selected for ${conflict.roles.join(" and ")}.`, "info");
    }
    if (summaryWarning) toast(`Status saved, but the public results summary did not update: ${summaryWarning}`, "error");
  } catch (error) {
    toast(fmtError(error), "error");
    rerenderBody();
  }
}

async function saveAdminNote(form) {
  const roleId = form.dataset.roleId;
  const roll = normalizeRoll(form.dataset.rollNorm);
  const textarea = form.querySelector('textarea[name="note"]');
  const text = String(textarea?.value || "").trim();
  if (text.length > 1000) { toast("Keep private notes under 1000 characters.", "error"); return; }
  const id = `${roleId}__${roll}`;
  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Saving…");
  try {
    const rec = await repo.saveNote(roleId, roll, text);
    state.data.notes = state.data.notes.filter((n) => n.id !== id);
    if (rec) state.data.notes.push({ ...rec, id });
    toast(rec ? "Private note saved." : "Private note cleared.", "success");
    rerenderBody();
  } catch (error) {
    toast(fmtError(error), "error");
  } finally {
    setBusy(button, false);
  }
}

function openEndorsementModal(roleId, roll) {
  if (!state.senior.valid) { toast("Verify your Senior PIN again.", "error"); return; }
  if (!seniorWindow(state.settings)) { toast("The senior voting window is closed.", "info"); return; }
  const candidates = buildCandidates();
  const c = candidates.find((x) => x.roleId === roleId && x.rollNoNormalized === normalizeRoll(roll));
  if (!c) { toast("Candidate not found. Refresh and try again.", "error"); return; }
  const session = state.senior.session || {};
  const existing = c.endorsements.find((e) => e.seniorKey === session.seniorKey);
  const limit = Math.max(0, Number(state.settings.maxEndorsementsPerSeniorPerRole) || 0);
  const myVotesInRole = candidates.filter((x) => x.roleId === roleId && x.endorsements.some((e) => e.seniorKey === session.seniorKey)).length;
  if (!existing && limit > 0 && myVotesInRole >= limit) {
    openModal({
      title: "Vote limit reached", size: "narrow", iconName: "info",
      body: `<p>Admin set a limit of <strong>${limit} endorsement${limit === 1 ? "" : "s"} per senior per role</strong>. You already used all votes for <strong>${esc(c.roleName)}</strong>. Withdraw one of your votes before endorsing another candidate.</p>`,
      footer: `<button class="btn btn-primary" type="button" data-action="close-modal">Got it</button>`
    });
    return;
  }
  const ratingEnabled = Boolean(state.settings.formFields?.rating);
  const body = `<form id="endorse-form" data-form="senior-endorse" class="stack-sm" novalidate>
    <input type="hidden" name="roleId" value="${esc(roleId)}" />
    <input type="hidden" name="rollNoNormalized" value="${esc(c.rollNoNormalized)}" />
    <div class="cand-role-block" style="background:var(--surface)">
      <div class="row" style="align-items:center"><span class="avatar">${esc(initials(c.fullName))}</span><div><strong>${esc(c.fullName)}</strong><div class="cell-sub"><span class="mono">${esc(c.rollNoDisplay)}</span> · ${esc(c.roleName)}</div></div></div>
      <div class="cand-badges">${statusPill(c.derivedStatus)}${sourceBadge(c.sourceType)}</div>
    </div>
    <div class="field"><label for="endorse-remark">Short Remark <span class="optional">Optional</span></label><textarea class="textarea" id="endorse-remark" name="remark" maxlength="500" placeholder="Why do you endorse this junior?">${esc(existing?.remark || "")}</textarea>${fieldError("remark")}</div>
    ${ratingEnabled ? `<div class="field"><label for="endorse-rating">Your Rating <span class="optional">Optional · 1 to 5</span></label><select class="select" id="endorse-rating" name="rating">${[[0, "No rating"], [5, "5 — Outstanding"], [4, "4 — Strong"], [3, "3 — Good"], [2, "2 — Fair"], [1, "1 — Needs work"]].map(([val, label]) => `<option value="${val}" ${Number(existing?.rating || 0) === val ? "selected" : ""}>${label}</option>`).join("")}</select>${fieldError("rating")}</div>` : ""}
    ${fieldError("general")}
  </form>`;
  openModal({
    title: existing ? "Edit your vote" : `Endorse ${c.fullName}`,
    subtitle: `${c.roleName} · one vote per senior per candidate`,
    iconName: "vote",
    body,
    footer: `<button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="endorse-form">${icon(existing ? "save" : "check", "icon")} ${existing ? "Update Vote" : "Save Endorsement"}</button>`
  });
}

async function submitEndorsement(form) {
  if (!state.senior.valid) { showFormErrors(form, { general: "Verify your Senior PIN again." }); return; }
  const session = state.senior.session || {};
  const fd = new FormData(form);
  const roleId = String(fd.get("roleId") || "");
  const roll = normalizeRoll(fd.get("rollNoNormalized"));
  const candidates = buildCandidates();
  const c = candidates.find((x) => x.roleId === roleId && x.rollNoNormalized === roll);
  if (!c) { showFormErrors(form, { general: "Candidate not found. Refresh and try again." }); return; }
  const existing = c.endorsements.find((e) => e.seniorKey === session.seniorKey);
  const limit = Math.max(0, Number(state.settings.maxEndorsementsPerSeniorPerRole) || 0);
  const myVotesInRole = candidates.filter((x) => x.roleId === roleId && x.endorsements.some((e) => e.seniorKey === session.seniorKey)).length;
  if (!existing && limit > 0 && myVotesInRole >= limit) {
    showFormErrors(form, { general: `Vote limit reached for this role (${limit} per senior). Withdraw a vote first.` });
    return;
  }
  const errors = {};
  const remark = String(fd.get("remark") || "").trim();
  if (remark.length > 500) errors.remark = "Keep the remark under 500 characters.";
  let rating = 0;
  if (state.settings.formFields?.rating) {
    rating = parseInt(fd.get("rating"), 10) || 0;
    if (rating < 0 || rating > 5) errors.rating = "Choose a rating between 1 and 5, or no rating.";
  }
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }
  const button = document.querySelector('button[form="endorse-form"]');
  setBusy(button, true, "Saving…");
  try {
    const res = await repo.saveEndorsement({
      roleId, rollNoNormalized: roll, seniorName: session.seniorName, seniorKey: session.seniorKey, rating, remark
    });
    state.data.endorsements = state.data.endorsements.filter((e) => e.id !== res.id);
    state.data.endorsements.push(res);
    closeModal();
    toast(res.updated ? `Vote updated for ${c.fullName}.` : `Endorsed ${c.fullName} for ${c.roleName}.`, "success");
    rerenderBody();
  } catch (error) {
    showFormErrors(form, { general: fmtError(error) });
  } finally {
    setBusy(button, false);
  }
}

function requestWithdrawEndorsement(id) {
  const e = state.data.endorsements.find((x) => x.id === id);
  if (!e) { toast("Endorsement not found. Refresh and try again.", "error"); return; }
  const c = buildCandidates().find((x) => x.roleId === e.roleId && x.rollNoNormalized === e.rollNoNormalized);
  confirmModal({
    title: "Withdraw endorsement?", danger: true, confirmLabel: "Withdraw Vote", iconName: "trash-2",
    message: `Remove your vote for <strong>${esc(c?.fullName || e.rollNoNormalized)}</strong> in <strong>${esc(c?.roleName || "this role")}</strong>? You can endorse again only while the senior window is open.`,
    onConfirm: async () => {
      await repo.deleteEndorsement(id);
      state.data.endorsements = state.data.endorsements.filter((x) => x.id !== id);
      toast("Endorsement withdrawn.", "success");
      rerenderBody();
    }
  });
}

function requestRemoveNomination(id) {
  const n = state.data.nominations.find((x) => x.id === id);
  if (!n) { toast("Nomination not found. Refresh and try again.", "error"); return; }
  const role = state.roles.find((r) => r.id === n.roleId);
  confirmModal({
    title: "Remove nomination?", danger: true, confirmLabel: "Remove Nomination", iconName: "trash-2",
    message: `Remove your nomination of <strong>${esc(n.fullName)}</strong> for <strong>${esc(role?.name || n.roleId)}</strong>? This cannot be undone. Endorsements from other seniors stay untouched.`,
    onConfirm: async () => {
      await repo.deleteNomination(id);
      state.data.nominations = state.data.nominations.filter((x) => x.id !== id);
      toast("Nomination removed.", "success");
      rerenderBody();
    }
  });
}

/* --------------------------------------------------------------------------
   17. Admin Role Manager
   -------------------------------------------------------------------------- */

function makeUniqueRoleId(name, roles) {
  const ids = new Set(roles.map((r) => r.id));
  const base = (slugify(name).slice(0, 48) || "role").replace(/-+$/g, "");
  if (!ids.has(base)) return base;
  let n = 2;
  while (ids.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

function renderAdminRoles() {
  const view = $("#view");
  if (!view) return;
  const candidates = buildCandidates();
  const stats = roleStats(state.roles, candidates);
  const rows = state.roles.map((role, index) => {
    const accent = roleAccent(role);
    const rs = stats.byRole.get(role.id) || { entries: 0, selected: 0, maxSeats: role.maxSeats || 0 };
    return `<div class="role-admin-card accent-${accent}">
      <span class="order-pill" title="Display order ${index + 1}">${index + 1}</span>
      <span class="role-admin-icon">${icon(roleIcon(role), "icon")}</span>
      <div class="role-admin-copy">
        <h4>${esc(role.name)} <span class="badge ${role.isOpen ? "badge-green" : "badge-slate"}">${role.isOpen ? "Open" : "Closed"}</span>${role.bonusQuestion ? `<span class="badge badge-violet">${icon("help-circle", "icon")} Bonus question</span>` : ""}</h4>
        <p>${esc(role.category || "Core Team")} · ${Number(role.maxSeats) || 0} ${(Number(role.maxSeats) || 0) === 1 ? "seat" : "seats"} · ${rs.entries} ${rs.entries === 1 ? "candidate" : "candidates"} · ${rs.selected} selected</p>
      </div>
      <div class="role-admin-actions">
        <label class="switch" title="Open or close this role"><input type="checkbox" data-role="role-open-toggle" data-id="${esc(role.id)}" ${role.isOpen ? "checked" : ""} aria-label="Open ${esc(role.name)} for nominations" /><span class="switch-track"></span></label>
        <button class="btn btn-secondary btn-icon" type="button" data-action="move-role" data-id="${esc(role.id)}" data-dir="up" ${index === 0 ? "disabled" : ""} title="Move up" aria-label="Move ${esc(role.name)} up">${icon("arrow-up", "icon icon-sm")}</button>
        <button class="btn btn-secondary btn-icon" type="button" data-action="move-role" data-id="${esc(role.id)}" data-dir="down" ${index === state.roles.length - 1 ? "disabled" : ""} title="Move down" aria-label="Move ${esc(role.name)} down">${icon("arrow-down", "icon icon-sm")}</button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="open-role-modal" data-id="${esc(role.id)}">${icon("pencil", "icon icon-sm")} Edit</button>
        <button class="btn btn-secondary btn-sm" type="button" data-action="duplicate-role" data-id="${esc(role.id)}">${icon("copy-plus", "icon icon-sm")} Duplicate</button>
        <button class="btn btn-danger-soft btn-icon" type="button" data-action="delete-role" data-id="${esc(role.id)}" title="Delete role" aria-label="Delete ${esc(role.name)}">${icon("trash-2", "icon icon-sm")}</button>
      </div>
    </div>`;
  }).join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Role Manager</h2><p>Create, edit, duplicate, reorder, open, close, or delete any role. Changes appear on the landing page immediately.</p></div>
      <div class="page-actions">
        <button class="btn btn-secondary" type="button" data-action="seed-default-roles">${icon("sparkles", "icon")} Load Default Data Association Roles</button>
        <button class="btn btn-primary" type="button" data-action="open-role-modal">${icon("plus", "icon")} New Role</button>
      </div>
    </div>
    ${!state.roles.length
      ? `<div class="card empty-state"><div class="empty-icon">${icon("briefcase", "icon")}</div><h3>No roles yet</h3><p>Click “Load Default Data Association Roles” to add the eight standard roles in one click, or create your own.</p><button class="btn btn-primary" type="button" data-action="seed-default-roles">${icon("sparkles", "icon")} Load Default Roles</button></div>`
      : `<div class="alert alert-info mb-4">${icon("info", "icon")}<div>Use the arrow buttons to change display order. The toggle opens or closes a role for <strong>new</strong> junior applications and senior nominations. Deleting a role also removes its nominations, endorsements, selections, and private notes.</div></div>
        <div class="role-admin-list">${rows}</div>`}
  `;
  refreshIcons();
}

function openRoleModal(roleId = null) {
  const existing = roleId ? state.roles.find((r) => r.id === roleId) : null;
  if (roleId && !existing) { toast("Role not found. Refresh and try again.", "error"); return; }
  const role = existing || {
    name: "", category: "Core Team", color: "indigo", maxSeats: 1, description: "", responsibilities: "",
    eligibility: "", bonusQuestion: "", isOpen: true, displayOrder: Math.max(0, ...state.roles.map((r) => Number(r.displayOrder) || 0)) + 1
  };
  const accentOptions = ACCENTS.map((c) => `<option value="${c}" ${roleAccent(role) === c ? "selected" : ""}>${esc(ACCENT_LABELS[c])}</option>`).join("");
  const body = `<form id="role-form" data-form="admin-role" data-role-id="${existing ? esc(existing.id) : ""}" class="form-grid two" novalidate>
    <div class="field"><label for="role-name">Role Name</label><input class="input" id="role-name" name="name" type="text" maxlength="80" value="${esc(role.name)}" placeholder="e.g. Design Lead" data-autofocus />${fieldError("name")}</div>
    <div class="field"><label for="role-category">Category Tag</label><input class="input" id="role-category" name="category" type="text" maxlength="40" value="${esc(role.category || "")}" placeholder="e.g. Creative" />${fieldError("category")}</div>
    <div class="field"><label for="role-color">Accent Color Badge</label><select class="select" id="role-color" name="color">${accentOptions}</select>${fieldError("color")}</div>
    <div class="form-grid two" style="gap:12px">
      <div class="field"><label for="role-seats">Available Seats</label><input class="input" id="role-seats" name="maxSeats" type="number" min="1" max="50" step="1" value="${Number(role.maxSeats) || 1}" />${fieldError("maxSeats")}</div>
      <div class="field"><label for="role-order">Display Order</label><input class="input" id="role-order" name="displayOrder" type="number" min="0" max="999" step="1" value="${Number(role.displayOrder) || 0}" />${fieldError("displayOrder")}</div>
    </div>
    <div class="field span-full"><label for="role-desc">Short Description</label><textarea class="textarea" id="role-desc" name="description" maxlength="500" placeholder="What does this lead own?">${esc(role.description || "")}</textarea>${fieldError("description")}</div>
    <div class="field span-full"><label for="role-resp">Key Responsibilities <span class="optional">One item per line</span></label><textarea class="textarea" id="role-resp" name="responsibilities" maxlength="1500" placeholder="Plan workshops\nGuide project teams">${esc(role.responsibilities || "")}</textarea>${fieldError("responsibilities")}</div>
    <div class="field span-full"><label for="role-elig">Eligibility</label><textarea class="textarea" id="role-elig" name="eligibility" maxlength="500" style="min-height:70px" placeholder="Who can apply for this role?">${esc(role.eligibility || "")}</textarea>${fieldError("eligibility")}</div>
    <div class="field span-full"><label for="role-bonus">Custom Role Question <span class="optional">Shown only when Bonus Question toggle is ON</span></label><input class="input" id="role-bonus" name="bonusQuestion" type="text" maxlength="300" value="${esc(role.bonusQuestion || "")}" placeholder="e.g. Share a design project you are proud of." />${fieldError("bonusQuestion")}</div>
    <div class="span-full"><label class="check"><input type="checkbox" name="isOpen" ${role.isOpen ? "checked" : ""} /><span><strong>Open this role for nominations</strong><br><span class="small muted">Closed roles stay visible to Admin but are hidden from the public landing cards and new nomination forms.</span></span></label></div>
  </form>`;
  openModal({
    title: existing ? "Edit Role" : "New Role",
    subtitle: existing ? `${existing.name} · changes keep existing nominations linked` : "Add a new Core Team role",
    iconName: "briefcase", size: "wide", body,
    footer: `<button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="role-form">${icon("save", "icon")} ${existing ? "Save Changes" : "Create Role"}</button>`
  });
}

async function submitRoleForm(form) {
  const fd = new FormData(form);
  const roleId = form.dataset.roleId || "";
  const existing = roleId ? state.roles.find((r) => r.id === roleId) : null;
  const errors = {};
  const name = normalizeName(fd.get("name"));
  const category = normalizeName(fd.get("category")) || "Core Team";
  const color = String(fd.get("color") || "indigo");
  const description = String(fd.get("description") || "").trim();
  const responsibilities = String(fd.get("responsibilities") || "").trim();
  const eligibility = String(fd.get("eligibility") || "").trim();
  const bonusQuestion = String(fd.get("bonusQuestion") || "").trim();
  const maxSeats = parseInt(fd.get("maxSeats"), 10);
  const displayOrder = parseInt(fd.get("displayOrder"), 10);
  if (name.length < 2 || name.length > 80) errors.name = "Enter a role name (2–80 characters).";
  if (category.length > 40) errors.category = "Keep the category under 40 characters.";
  if (!ACCENTS.includes(color)) errors.color = "Choose a color from the list.";
  if (!Number.isInteger(maxSeats) || maxSeats < 1 || maxSeats > 50) errors.maxSeats = "Enter a whole number from 1 to 50.";
  if (!Number.isInteger(displayOrder) || displayOrder < 0 || displayOrder > 999) errors.displayOrder = "Enter a whole number from 0 to 999.";
  if (description.length < 5) errors.description = "Add a short description (at least 5 characters).";
  else if (description.length > 500) errors.description = "Keep the description under 500 characters.";
  if (responsibilities.length > 1500) errors.responsibilities = "Keep responsibilities under 1500 characters.";
  if (eligibility.length > 500) errors.eligibility = "Keep eligibility under 500 characters.";
  if (bonusQuestion.length > 300) errors.bonusQuestion = "Keep the question under 300 characters.";
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }
  const button = document.querySelector('button[form="role-form"]');
  setBusy(button, true, "Saving…");
  try {
    const doc = {
      ...(existing || {}), id: existing ? existing.id : makeUniqueRoleId(name, state.roles),
      name, category, color, description, responsibilities, eligibility,
      bonusQuestion, maxSeats, displayOrder, isOpen: Boolean(fd.get("isOpen"))
    };
    await repo.saveRole(doc);
    state.roles = sortRoles([...state.roles.filter((r) => r.id !== doc.id), doc]);
    if (state.settings.publishFinalTeam) {
      try { if (!state.data.loaded) await ensureProtected(); await syncPublishedSummaryIfNeeded(); }
      catch (error) { toast(`Role saved, but the public results snapshot did not update: ${fmtError(error)}`, "error"); }
    }
    closeModal();
    toast(existing ? "Role updated." : `Role “${name}” created.`, "success");
    handleRoute();
  } catch (error) {
    showFormErrors(form, { general: fmtError(error) });
    toast(fmtError(error), "error");
  } finally {
    setBusy(button, false);
  }
}

async function toggleRoleOpen(checkbox) {
  const role = state.roles.find((r) => r.id === checkbox.dataset.id);
  if (!role) return;
  checkbox.disabled = true;
  try {
    const saved = await repo.saveRole({ ...role, isOpen: Boolean(checkbox.checked) });
    Object.assign(role, saved);
    toast(`${role.name} is now ${role.isOpen ? "open" : "closed"} for nominations.`, "success");
  } catch (error) {
    checkbox.checked = !checkbox.checked;
    toast(fmtError(error), "error");
  } finally {
    checkbox.disabled = false;
  }
}

async function moveRole(roleId, dir) {
  const ids = state.roles.map((r) => r.id);
  const index = ids.indexOf(roleId);
  const target = dir === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= ids.length) return;
  [ids[index], ids[target]] = [ids[target], ids[index]];
  try {
    await repo.reorderRoles(ids);
    state.roles = await repo.listRoles();
    toast("Role order updated.", "success");
    handleRoute();
  } catch (error) {
    toast(fmtError(error), "error");
  }
}

async function duplicateRole(roleId) {
  const source = state.roles.find((r) => r.id === roleId);
  if (!source) return;
  const newName = `${source.name} (Copy)`;
  const doc = {
    ...source, id: makeUniqueRoleId(newName, state.roles), name: newName, isOpen: false,
    displayOrder: Math.max(0, ...state.roles.map((r) => Number(r.displayOrder) || 0)) + 1
  };
  try {
    const saved = await repo.saveRole(doc);
    state.roles = sortRoles([...state.roles, saved]);
    toast(`Duplicated as “${newName}” (closed by default).`, "success");
    handleRoute();
  } catch (error) {
    toast(fmtError(error), "error");
  }
}

function requestDeleteRole(roleId) {
  const role = state.roles.find((r) => r.id === roleId);
  if (!role) return;
  const related = {
    nominationIds: state.data.nominations.filter((n) => n.roleId === roleId).map((n) => n.id),
    endorsementIds: state.data.endorsements.filter((e) => e.roleId === roleId).map((e) => e.id),
    selectionIds: state.data.selections.filter((s) => s.roleId === roleId).map((s) => s.id),
    noteIds: state.data.notes.filter((n) => String(n.id).startsWith(roleId + "__")).map((n) => n.id)
  };
  const total = related.nominationIds.length + related.endorsementIds.length + related.selectionIds.length;
  confirmModal({
    title: "Delete this role?", danger: true, confirmLabel: "Delete Role Permanently", iconName: "trash-2",
    message: `Delete <strong>${esc(role.name)}</strong>? This also removes <strong>${related.nominationIds.length}</strong> nomination(s), <strong>${related.endorsementIds.length}</strong> endorsement(s), <strong>${related.selectionIds.length}</strong> status record(s), and its private notes. This cannot be undone.${total ? "" : " The role has no candidate records yet."}`,
    onConfirm: async () => {
      await repo.deleteRole(roleId, related);
      state.roles = state.roles.filter((r) => r.id !== roleId);
      state.data.nominations = state.data.nominations.filter((n) => n.roleId !== roleId);
      state.data.endorsements = state.data.endorsements.filter((e) => e.roleId !== roleId);
      state.data.selections = state.data.selections.filter((s) => s.roleId !== roleId);
      state.data.notes = state.data.notes.filter((n) => !String(n.id).startsWith(roleId + "__"));
      try { await syncPublishedSummaryIfNeeded(); } catch (error) { toast(`Role deleted, but public results did not update: ${fmtError(error)}`, "error"); }
      toast(`Role “${role.name}” deleted.`, "success");
      handleRoute();
    }
  });
}

async function seedDefaultRoles(button) {
  setBusy(button, true, "Loading…");
  try {
    const added = await repo.seedDefaultRoles();
    state.roles = await repo.listRoles();
    toast(added ? `${added} default role${added === 1 ? "" : "s"} added.` : "All eight default roles already exist.", added ? "success" : "info");
    handleRoute();
  } catch (error) {
    toast(fmtError(error), "error");
  } finally {
    setBusy(button, false);
  }
}

/* --------------------------------------------------------------------------
   18. Admin Senior PIN Manager
   -------------------------------------------------------------------------- */

async function renderAdminPins() {
  const view = $("#view");
  if (!view) return;
  if (!state.pinsLoaded) {
    view.innerHTML = viewLoadingHtml("cards");
    try {
      state.pinRecords = await repo.loadPinRecords();
      state.pinsLoaded = true;
    } catch (error) {
      console.error(error);
      renderErrorView(error);
      return;
    }
  }
  const activeSeniorKeys = new Set();
  for (const n of state.data.nominations) if (n.source === "senior_nom" && n.seniorKey) activeSeniorKeys.add(n.seniorKey);
  for (const e of state.data.endorsements) if (e.seniorKey) activeSeniorKeys.add(e.seniorKey);
  const masters = state.pinRecords.filter((p) => p.isMaster);
  const activeMaster = masters.find((p) => p.active) || null;
  const currentMaster = activeMaster || masters[0] || null;
  const named = state.pinRecords.filter((p) => !p.isMaster);
  const reveal = state.ui.pinReveal;
  const activePins = state.pinRecords.filter((p) => p.active).length;

  const masterHtml = currentMaster
    ? `<div class="pin-card master">
        <div class="pin-card-head"><h4>${icon("key-round", "icon")} Master Senior PIN ${currentMaster.active ? `<span class="badge badge-green">Active</span>` : `<span class="badge badge-amber">Paused</span>`}</h4></div>
        <div class="pin-card-meta">Shared code for all verified seniors. When someone uses it, the portal asks for their full name once and saves it in their session.<br>Created ${esc(formatDate(currentMaster.createdAt, true))}${currentMaster.revokedAt ? ` · Paused/retired ${esc(formatDate(currentMaster.revokedAt, true))}` : ""}${currentMaster.hintNote ? `<br><strong>Admin hint:</strong> ${esc(currentMaster.hintNote)}` : ""}</div>
        <div class="pin-code-box"><span class="small muted">${icon("lock", "icon icon-sm")} Plain code is never stored or shown again. Copy it when you create or rotate.</span></div>
        <div class="pin-actions">
          <button class="btn btn-primary btn-sm" type="button" data-action="open-master-pin-modal" data-mode="${currentMaster.active ? "rotate" : "create"}">${icon("refresh-cw", "icon icon-sm")} ${currentMaster.active ? "Rotate Master PIN" : "Set New Master PIN"}</button>
          ${currentMaster.active
            ? `<button class="btn btn-danger-soft btn-sm" type="button" data-action="ask-toggle-pin" data-hash="${esc(currentMaster.hash)}" data-active="false">${icon("pause", "icon icon-sm")} Pause / Disable</button>`
            : `<button class="btn btn-secondary btn-sm" type="button" data-action="ask-toggle-pin" data-hash="${esc(currentMaster.hash)}" data-active="true">${icon("play", "icon icon-sm")} Reactivate</button>`}
        </div>
      </div>`
    : `<div class="pin-card master">
        <div class="pin-card-head"><h4>${icon("key-round", "icon")} Master Senior PIN <span class="badge badge-slate">Not set</span></h4></div>
        <div class="pin-card-meta">No Master Senior PIN exists yet. Create one so seniors can verify without a Google account.</div>
        <div class="pin-actions"><button class="btn btn-primary btn-sm" type="button" data-action="open-master-pin-modal" data-mode="create">${icon("plus", "icon icon-sm")} Create Master Senior PIN</button></div>
      </div>`;

  const namedHtml = named.length
    ? named.map((p) => `<div class="pin-card">
        <div class="pin-card-head"><h4>${icon("user", "icon")} ${esc(p.label)} ${p.active ? `<span class="badge badge-green">Active</span>` : `<span class="badge badge-slate">Revoked</span>`}</h4></div>
        <div class="pin-card-meta">Individual named PIN. The senior's name is filled in automatically after verification.<br>Created ${esc(formatDate(p.createdAt, true))}${p.revokedAt ? ` · Revoked ${esc(formatDate(p.revokedAt, true))}` : ""}${p.hintNote ? `<br><strong>Admin hint:</strong> ${esc(p.hintNote)}` : ""}</div>
        <div class="pin-actions">
          ${p.active
            ? `<button class="btn btn-danger-soft btn-sm" type="button" data-action="ask-toggle-pin" data-hash="${esc(p.hash)}" data-active="false">${icon("ban", "icon icon-sm")} Revoke</button>`
            : `<button class="btn btn-secondary btn-sm" type="button" data-action="ask-toggle-pin" data-hash="${esc(p.hash)}" data-active="true">${icon("rotate-ccw", "icon icon-sm")} Reactivate</button>`}
          <button class="btn btn-secondary btn-sm" type="button" data-action="copy-pin-invite" data-hash="${esc(p.hash)}">${icon("message-circle", "icon icon-sm")} Copy WhatsApp Invite</button>
        </div>
      </div>`).join("")
    : `<div class="card empty-state" style="grid-column:1/-1"><div class="empty-icon">${icon("users", "icon")}</div><h3>No individual named PINs yet</h3><p>Optional: create a personal PIN for each senior so their name fills in automatically. You can also use only the Master PIN.</p></div>`;

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Senior PIN Manager</h2><p>Create, rotate, pause, or revoke Senior PINs. Pausing or rotating a code stops access immediately because every request re-checks the active hash.</p></div>
      <div class="page-actions">
        <span class="badge badge-slate">${icon("key-round", "icon")} ${activePins} active PIN${activePins === 1 ? "" : "s"}</span>
        <span class="badge badge-indigo">${icon("users", "icon")} ${activeSeniorKeys.size} senior profile${activeSeniorKeys.size === 1 ? "" : "s"} active</span>
        <button class="btn btn-secondary" type="button" data-action="open-named-pin-modal">${icon("user-plus", "icon")} Add Named Senior PIN</button>
        <button class="btn btn-primary" type="button" data-action="open-master-pin-modal" data-mode="${currentMaster ? "rotate" : "create"}">${icon("key-round", "icon")} ${currentMaster ? "Rotate Master PIN" : "Create Master PIN"}</button>
      </div>
    </div>

    ${reveal ? `<div class="pin-reveal" role="status">
      ${icon("check-circle-2", "icon")}
      <div>
        <strong>${reveal.isMaster ? "Master Senior PIN" : "Named PIN for " + esc(reveal.label)} created.</strong> Copy this code now — for security it is not shown again after you dismiss or reload.
        <div class="pin-code-box mt-2"><span class="pin-code">${esc(reveal.code)}</span><span class="row-wrap"><button class="btn btn-primary btn-sm" type="button" data-action="copy-revealed-pin">${icon("copy", "icon icon-sm")} Copy Code</button><button class="btn btn-secondary btn-sm" type="button" data-action="copy-pin-invite" data-hash="${esc(reveal.hash)}">${icon("message-circle", "icon icon-sm")} Copy WhatsApp Invite</button></span></div>
      </div>
      <button class="btn btn-ghost btn-sm" type="button" data-action="dismiss-pin-reveal">Dismiss</button>
    </div>` : ""}

    <div class="alert alert-warn mb-4">${icon("shield-alert", "icon")}<div><strong>Security note:</strong> use a 6+ character alphanumeric code (for example <span class="mono">DATA2026</span>), never a weak 4-digit number like <span class="mono">1234</span>. Rotate the Master PIN once selections close. Plain PINs are never saved — only SHA-256 hashes are stored.</div></div>

    <div class="section-card-head" style="margin-bottom:10px"><div><h3>${icon("key-round", "icon")} Master Senior PIN</h3><p>One shared code for all seniors. Rotating it retires the old code automatically.</p></div></div>
    <div class="pin-grid" style="margin-bottom:22px">${masterHtml}</div>

    <div class="section-card-head" style="margin-bottom:10px"><div><h3>${icon("users", "icon")} Individual Named Senior PINs <span class="badge badge-slate">${named.length}</span></h3><p>Optional personal codes. The senior's name is auto-filled and each senior gets a stable voting identity.</p></div></div>
    <div class="pin-grid">${namedHtml}</div>
  `;
  refreshIcons();
}

function pinModalBody({ isMaster, label = "", hintNote = "", rotating = false }) {
  const generated = generatePin(8);
  return `<form id="pin-form" data-form="admin-pin-create" data-is-master="${isMaster ? "true" : "false"}" class="stack-sm" novalidate>
    ${isMaster ? "" : `<div class="field"><label for="pin-label">Senior Name</label><input class="input" id="pin-label" name="label" type="text" maxlength="120" value="${esc(label)}" placeholder="e.g. Dr. Meera Krishnan" data-autofocus />${fieldError("label")}</div>`}
    <div class="field">
      <label for="pin-code-input">${isMaster ? "New Master PIN" : "Senior PIN Code"} <span class="optional">6+ letters and numbers</span></label>
      <div class="row" style="align-items:stretch">
        <input class="input input-upper mono" id="pin-code-input" name="code" type="text" maxlength="32" value="${esc(generated)}" autocomplete="off" autocapitalize="characters" spellcheck="false" style="letter-spacing:0.1em;font-weight:700" />
        <button class="btn btn-secondary" type="button" data-action="generate-pin-code">${icon("dices", "icon")} Generate</button>
      </div>
      <span class="field-hint">A random 8-character code is filled in. You can type your own code (6–32 letters and numbers, no spaces).</span>
      ${fieldError("code")}
    </div>
    <div class="field"><label for="pin-hint">Admin Hint / Label Note <span class="optional">Optional · visible to Admins only</span></label><input class="input" id="pin-hint" name="hintNote" type="text" maxlength="120" value="${esc(hintNote)}" placeholder="e.g. Shared in faculty meeting on 12 Jan" />${fieldError("hintNote")}</div>
    ${isMaster ? `<div class="alert alert-warn">${icon("alert-triangle", "icon")}<div>${rotating ? "Creating a new Master PIN automatically deactivates the old Master PIN. Seniors using the old code lose access immediately and must enter the new one." : "Anyone with this code and a name can enter the Senior Portal. Share it only with trusted seniors."}</div></div>` : `<div class="alert alert-info">${icon("info", "icon")}<div>An individual PIN fills the senior's name automatically. You can revoke it at any time without affecting other seniors.</div></div>`}
    ${fieldError("general")}
  </form>`;
}

function openPinModal({ isMaster, mode = "create" }) {
  const label = isMaster ? "Master Senior PIN" : "";
  const rotating = isMaster && mode === "rotate";
  openModal({
    title: isMaster ? (rotating ? "Rotate Master Senior PIN" : "Create Master Senior PIN") : "Add Named Senior PIN",
    subtitle: isMaster ? (rotating ? "The old Master PIN is deactivated automatically" : "A shared code for all verified seniors") : "A personal code that auto-fills the senior's name",
    iconName: "key-round",
    body: pinModalBody({ isMaster, label, hintNote: "", rotating }),
    footer: `<button class="btn btn-secondary" type="button" data-action="close-modal">Cancel</button><button class="btn btn-primary" type="submit" form="pin-form">${icon("key-round", "icon")} ${isMaster ? (rotating ? "Rotate & Generate" : "Create Master PIN") : "Create Named PIN"}</button>`
  });
}

async function submitPinCreate(form) {
  const isMaster = form.dataset.isMaster === "true";
  const fd = new FormData(form);
  const errors = {};
  const code = String(fd.get("code") || "").trim().replace(/\s+/g, "").toUpperCase();
  const label = isMaster ? "Master Senior PIN" : normalizeName(fd.get("label"));
  const hintNote = String(fd.get("hintNote") || "").trim();
  if (!isMaster && label.length < 2) errors.label = "Enter the senior's name.";
  if (!/^[A-Z0-9]{6,32}$/.test(code)) errors.code = "Use 6–32 letters and numbers only (no spaces or symbols).";
  if (hintNote.length > 120) errors.hintNote = "Keep the hint under 120 characters.";
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }
  const button = document.querySelector('button[form="pin-form"]');
  setBusy(button, true, "Saving…");
  try {
    const res = await repo.createPin({ code, label, isMaster, hintNote });
    state.pinRecords = await repo.loadPinRecords();
    state.pinsLoaded = true;
    state.ui.pinReveal = { code, label, isMaster, hash: res.hash };
    closeModal();
    toast(isMaster ? "Master Senior PIN saved. Copy the code now." : `Named PIN created for ${label}. Copy the code now.`, "success");
    renderAdminPins();
    renderDemoBanner();
  } catch (error) {
    showFormErrors(form, { general: fmtError(error) });
  } finally {
    setBusy(button, false);
  }
}

function requestTogglePin(hash, active) {
  const rec = state.pinRecords.find((p) => p.hash === hash);
  if (!rec) { toast("PIN record not found. Refresh and try again.", "error"); return; }
  const title = active ? (rec.isMaster ? "Reactivate Master PIN?" : "Reactivate this Senior PIN?") : (rec.isMaster ? "Pause Master PIN?" : "Revoke this Senior PIN?");
  const message = active
    ? (rec.isMaster ? "This Master PIN becomes active again. Any other active Master PIN is deactivated so only one Master PIN works at a time." : `Reactivate the PIN for <strong>${esc(rec.label)}</strong>? The same code works again.`)
    : (rec.isMaster ? "All seniors using the Master PIN lose access immediately. You can reactivate it later, or rotate to a new code." : `Revoke the PIN for <strong>${esc(rec.label)}</strong>? They lose access immediately and cannot vote until you reactivate or issue a new PIN.`);
  confirmModal({
    title, message, danger: !active, confirmLabel: active ? "Reactivate" : (rec.isMaster ? "Pause Master PIN" : "Revoke PIN"), iconName: active ? "play" : "ban",
    onConfirm: async () => {
      await repo.setPinActive(hash, active);
      state.pinRecords = await repo.loadPinRecords();
      if (!active && state.ui.pinReveal && state.ui.pinReveal.hash === hash) state.ui.pinReveal = null;
      toast(active ? "PIN reactivated." : (rec.isMaster ? "Master PIN paused. Existing senior access has ended." : `PIN revoked for ${rec.label}.`), "success");
      renderAdminPins();
      renderDemoBanner();
    }
  });
}

function copyPinInvite(hash) {
  const rec = state.pinRecords.find((p) => p.hash === hash);
  const code = state.ui.pinReveal && state.ui.pinReveal.hash === hash ? state.ui.pinReveal.code : null;
  if (!rec) { toast("PIN record not found.", "error"); return; }
  if (!code) {
    toast("For security, a PIN code is shown only once when created. Rotate or create a new PIN to share it again.", "info");
    return;
  }
  const baseUrl = location.href.split("#")[0];
  const org = brandName();
  const settings = state.settings || {};
  const portalUrl = baseUrl + "#/senior";
  const message = rec.isMaster
    ? `Hello! Use this Senior PIN for the ${org} ${settings.portalTitle || "Core Team Nomination Portal"} (${settings.cycleYear || ""}):\n\n${code}\n\nOpen: ${portalUrl}\nEnter the PIN, then add your full name (and optional senior roll number) to view live results, nominate juniors, and vote.`
    : `Hi ${rec.label}, use your personal Senior PIN for the ${org} Senior Portal (${settings.cycleYear || ""}):\n\n${code}\n\nOpen: ${portalUrl}\nEnter the PIN to view live results, nominate juniors, and vote.`;
  copyText(message, "WhatsApp invite copied.");
}

/* --------------------------------------------------------------------------
   19. Admin Candidate Directory & Duplicate Merge
   -------------------------------------------------------------------------- */

function noteRollPart(id) {
  const cut = String(id || "").indexOf("__");
  return cut >= 0 ? String(id).slice(cut + 2) : "";
}

function groupVoteSum(group) {
  return group.entries.reduce((sum, e) => sum + e.totalVotes, 0);
}

function roleStatusBadges(group, max = 6) {
  const shown = group.entries.slice(0, max).map((e) => `<span class="badge badge-slate"><span class="dot dot-${roleAccent(e.role)}"></span>${esc(e.roleName)} · ${esc(STATUS_LABELS[e.derivedStatus] || e.derivedStatus)}</span>`).join(" ");
  return group.entries.length > max ? `${shown} <span class="badge badge-slate">+${group.entries.length - max} more</span>` : shown;
}

function renderAdminCandidates() {
  const view = $("#view");
  if (!view) return;
  const candidates = buildCandidates();
  const groups = candidateGroupsByRoll(candidates);
  const mergeMode = Boolean(state.ui.mergeMode);
  state.ui.mergeSelected = (state.ui.mergeSelected || []).filter((r, i, arr) => arr.indexOf(r) === i && groups.some((g) => g.rollNoNormalized === r)).slice(0, 2);
  if (state.ui.mergePrimary && !state.ui.mergeSelected.includes(state.ui.mergePrimary)) state.ui.mergePrimary = state.ui.mergeSelected[0] || "";
  if (!state.ui.mergePrimary && state.ui.mergeSelected.length) state.ui.mergePrimary = state.ui.mergeSelected[0];
  const q = state.ui.candidateSearch.trim().toLowerCase();
  const filtered = groups.filter((g) => {
    if (!q) return true;
    return `${g.displayName} ${g.rollNoNormalized} ${g.rollNoDisplay} ${(g.names || []).join(" ")} ${g.entries.map((e) => e.roleName + " " + (STATUS_LABELS[e.derivedStatus] || "")).join(" ")}`.toLowerCase().includes(q);
  });

  const selGroups = state.ui.mergeSelected.map((r) => groups.find((g) => g.rollNoNormalized === r)).filter(Boolean);
  const primary = state.ui.mergePrimary || selGroups[0]?.rollNoNormalized || "";
  const primaryGroup = selGroups.find((g) => g.rollNoNormalized === primary) || null;
  const secondaryGroup = selGroups.find((g) => g.rollNoNormalized !== primary) || null;
  const selectedCount = state.ui.mergeSelected.length;

  let mergePanel = "";
  if (mergeMode) {
    mergePanel = `<div class="section-card mb-4" style="border-color:var(--primary)">
      <div class="section-card-head"><div><h3>${icon("git-merge", "icon")} Duplicate Merge Tool</h3><p>Select two roll numbers from the list. Pick the one that should survive, then merge. Nominations, endorsements, selections, and private notes move to the survivor. Exact duplicates for the same role and senior are removed.</p></div><span class="badge badge-indigo">${selectedCount} / 2 selected</span></div>
      ${selectedCount === 2 && primaryGroup && secondaryGroup
        ? `<div class="stack-sm">${selGroups.map((g) => `<label class="admin-item" style="cursor:pointer"><span class="row" style="align-items:flex-start"><input type="radio" name="mergePrimary" value="${esc(g.rollNoNormalized)}" data-role="merge-primary" ${primary === g.rollNoNormalized ? "checked" : ""} style="width:17px;height:17px;margin-top:3px;accent-color:var(--primary)" /><span><strong>${esc(g.displayName)}</strong><br><span class="mono small muted">${esc(g.rollNoDisplay)}</span> · ${g.entries.length} ${g.entries.length === 1 ? "role" : "roles"} · ${groupVoteSum(g)} vote${groupVoteSum(g) === 1 ? "" : "s"}</span></span><span class="badge ${primary === g.rollNoNormalized ? "badge-green" : "badge-amber"}">${primary === g.rollNoNormalized ? "Survives" : "Moves into survivor"}</span></label>`).join("")}</div>
          <div class="alert alert-warn mt-3">${icon("alert-triangle", "icon")}<div><strong>${esc(secondaryGroup.rollNoDisplay)}</strong> will be removed. Its records move to <strong>${esc(primaryGroup.rollNoDisplay)}</strong>. Where both roll numbers have the same entry (same role and same senior), the surviving roll number's entry is kept. This cannot be undone.</div></div>
          <div class="row-wrap mt-3"><button class="btn btn-danger" type="button" data-action="open-merge-confirm">${icon("git-merge", "icon")} Merge &amp; Keep ${esc(primaryGroup.rollNoDisplay)}</button><button class="btn btn-secondary" type="button" data-action="clear-merge-selection">${icon("x", "icon")} Clear Selection</button></div>`
        : selectedCount === 1 && selGroups[0]
          ? `<div class="alert alert-info">${icon("info", "icon")}<div>Selected <strong>${esc(selGroups[0].displayName)}</strong> (<span class="mono">${esc(selGroups[0].rollNoDisplay)}</span>). Select one more roll number from the list to continue.</div></div><div class="mt-3"><button class="btn btn-secondary btn-sm" type="button" data-action="clear-merge-selection">${icon("x", "icon icon-sm")} Clear Selection</button></div>`
          : `<div class="alert alert-info">${icon("info", "icon")}<div>No records selected yet. Search for a likely duplicate (for example <span class="mono">23A91A05O1</span> vs <span class="mono">23A91A0501</span>) and press <strong>Select</strong> on both rows.</div></div>`}
    </div>`;
  }

  const canSelectMore = (roll) => state.ui.mergeSelected.includes(roll) || selectedCount < 2;
  const actionButtons = (g) => {
    const firstKey = g.entries.find((e) => e.derivedStatus === "selected")?.key || g.entries[0]?.key || "";
    const isSel = state.ui.mergeSelected.includes(g.rollNoNormalized);
    return `<div class="row-wrap" style="justify-content:flex-end">
      <button class="btn btn-secondary btn-sm" type="button" data-action="open-drawer" data-mode="admin" data-roll="${esc(g.rollNoNormalized)}" data-key="${esc(firstKey)}">${icon("eye", "icon icon-sm")} View</button>
      ${mergeMode ? `<button class="btn ${isSel ? "btn-primary" : "btn-secondary"} btn-sm" type="button" data-action="toggle-merge-select" data-roll="${esc(g.rollNoNormalized)}" ${canSelectMore(g.rollNoNormalized) ? "" : "disabled"}>${icon(isSel ? "check" : "git-merge", "icon icon-sm")} ${isSel ? "Selected" : "Select"}</button>` : ""}
    </div>`;
  };

  const rows = filtered.map((g) => `<tr class="${mergeMode ? "" : "clickable"}" ${mergeMode ? "" : `tabindex="0" data-action="open-drawer" data-mode="admin" data-roll="${esc(g.rollNoNormalized)}" data-key="${esc(g.entries[0]?.key || "")}"`}>
    <td><div class="candidate-cell"><span class="avatar sm">${esc(initials(g.displayName))}</span><div><strong>${esc(g.displayName)}</strong><span class="cell-sub mono">${esc(g.rollNoDisplay)}</span>${g.names.length > 1 ? `<span class="cell-sub">Also: ${esc(g.names.filter((n) => n.toLowerCase() !== g.displayName.toLowerCase()).join(", "))}</span>` : ""}</div></div></td>
    <td><div class="row-wrap" style="gap:5px">${roleStatusBadges(g)}</div></td>
    <td><span class="vote-cell">${groupVoteSum(g)}</span><span class="cell-sub">across ${g.entries.length} ${g.entries.length === 1 ? "role" : "roles"}</span></td>
    <td>${actionButtons(g)}</td>
  </tr>`).join("");

  const cards = filtered.map((g) => `<article class="cand-card">
    <div class="cand-head"><span class="avatar">${esc(initials(g.displayName))}</span><div class="cand-head-copy"><h4>${esc(g.displayName)}</h4><div class="roll mono">${esc(g.rollNoDisplay)}</div>${g.names.length > 1 ? `<div class="tiny muted">Also recorded as: ${esc(g.names.filter((n) => n.toLowerCase() !== g.displayName.toLowerCase()).join(", "))}</div>` : ""}</div><div class="cand-stat" style="text-align:right"><strong>${groupVoteSum(g)}</strong><span>Votes</span></div></div>
    <div class="row-wrap" style="gap:5px">${roleStatusBadges(g, 8)}</div>
    ${actionButtons(g)}
  </article>`).join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Candidate Directory &amp; Duplicate Merge</h2><p>Every junior grouped by normalized roll number. Use this master directory to spot typo duplicates and merge them safely.</p></div>
      <div class="page-actions">
        <button class="btn ${mergeMode ? "btn-secondary" : "btn-primary"}" type="button" data-action="toggle-merge-mode">${icon(mergeMode ? "x" : "git-merge", "icon")} ${mergeMode ? "Exit Merge Mode" : "Merge Duplicates"}</button>
        <button class="btn btn-secondary" type="button" data-action="refresh-data">${icon("refresh-cw", "icon")} Refresh</button>
      </div>
    </div>
    ${mergePanel}
    <div class="toolbar">
      <div class="search-box">${icon("search", "icon")}<input class="input" id="candidate-search" type="search" placeholder="Search name, roll number, role, or status" value="${esc(state.ui.candidateSearch)}" data-filter="candidate-search" autocomplete="off" aria-label="Search candidate directory" /></div>
      <span class="small muted">${filtered.length} of ${groups.length} juniors · ${candidates.length} role entries</span>
    </div>
    ${!groups.length
      ? `<div class="card empty-state"><div class="empty-icon">${icon("id-card", "icon")}</div><h3>No juniors in the directory yet</h3><p>Juniors appear here after a self-application, a senior nomination, or an endorsement.</p></div>`
      : !filtered.length
        ? `<div class="card empty-state"><div class="empty-icon">${icon("search", "icon")}</div><h3>No matching juniors</h3><p>Try a different name, roll number, role, or status.</p><button class="btn btn-secondary btn-sm" type="button" data-action="clear-candidate-search">${icon("x", "icon icon-sm")} Clear Search</button></div>`
        : `<div class="table-wrap desktop-table"><table class="data-table" style="min-width:860px">
            <thead><tr><th>Junior</th><th>Roles &amp; Statuses</th><th>Total Votes</th><th></th></tr></thead>
            <tbody>${rows}</tbody>
          </table></div>
          <div class="cand-mobile-list">${cards}</div>`}
  `;
  refreshIcons();
}

function toggleMergeSelect(roll) {
  const norm = normalizeRoll(roll);
  if (!norm) return;
  const list = state.ui.mergeSelected || [];
  if (list.includes(norm)) {
    state.ui.mergeSelected = list.filter((r) => r !== norm);
    if (state.ui.mergePrimary === norm) state.ui.mergePrimary = state.ui.mergeSelected[0] || "";
  } else if (list.length >= 2) {
    toast("Select only two roll numbers to merge. Clear one first.", "info");
    return;
  } else {
    state.ui.mergeSelected = [...list, norm];
    if (!state.ui.mergePrimary) state.ui.mergePrimary = norm;
  }
  rerenderBody();
}

function requestMergeConfirm() {
  const groups = candidateGroupsByRoll(buildCandidates());
  const selected = (state.ui.mergeSelected || []).map((r) => groups.find((g) => g.rollNoNormalized === r)).filter(Boolean);
  if (selected.length !== 2) { toast("Select two roll numbers first.", "info"); return; }
  const primaryGroup = selected.find((g) => g.rollNoNormalized === state.ui.mergePrimary) || selected[0];
  const secondaryGroup = selected.find((g) => g.rollNoNormalized !== primaryGroup.rollNoNormalized);
  if (!secondaryGroup) { toast("Select two different roll numbers.", "info"); return; }
  const primary = primaryGroup.rollNoNormalized;
  const secondary = secondaryGroup.rollNoNormalized;
  confirmModal({
    title: "Merge these duplicate records?", danger: true, confirmLabel: `Merge into ${primary}`, iconName: "git-merge",
    message: `Keep <strong>${esc(primaryGroup.displayName)}</strong> (<span class="mono">${esc(primaryGroup.rollNoDisplay)}</span>) and merge <strong>${esc(secondaryGroup.displayName)}</strong> (<span class="mono">${esc(secondaryGroup.rollNoDisplay)}</span>) into it?<br><br>All roles, nominations, endorsements, selections, and private notes from the second record move to the survivor. Exact duplicates (same role and senior) are dropped. This cannot be undone.`,
    onConfirm: async () => {
      const noteIds = state.data.notes.filter((n) => noteRollPart(n.id) === secondary).map((n) => n.id);
      const stats = await repo.mergeRollNumbers(primary, secondary, noteIds);
      state.ui.mergeSelected = []; state.ui.mergePrimary = ""; state.ui.mergeMode = false; state.ui.drawer = null;
      await ensureProtected(true);
      try { await syncPublishedSummaryIfNeeded(); } catch (error) { toast(`Merge saved, but public results did not update: ${fmtError(error)}`, "error"); }
      const moved = stats.nominationsMoved + stats.endorsementsMoved + stats.selectionsMoved + stats.notesMoved;
      const merged = stats.nominationsMerged + stats.endorsementsMerged + stats.selectionsKept + stats.notesKept;
      toast(`Merged into ${primary}. ${moved} record(s) moved, ${merged} exact duplicate(s) removed.`, "success");
      handleRoute();
    }
  });
}

/* --------------------------------------------------------------------------
   20. Admin Settings, form field builder, and co-admins
   -------------------------------------------------------------------------- */

function coAdminsHtml() {
  const list = state.admins || [];
  if (!list.length) return `<p class="small muted">No Co-Admins added yet. Only the Bootstrap Super-Admin and the demo admin can enter.</p>`;
  return list.map((a) => `<div class="admin-item">
    <div><strong>${esc(a.name || "Co-Admin")}</strong><br><span class="mono muted">${esc(a.email || "")}</span></div>
    <button class="btn btn-danger-soft btn-sm" type="button" data-action="remove-admin" data-email="${esc(a.email || "")}">${icon("user-minus", "icon icon-sm")} Remove</button>
  </div>`).join("");
}

function refreshCoadminList() {
  const el = $("#coadmin-list");
  if (el) el.innerHTML = coAdminsHtml();
  refreshIcons();
}

async function renderAdminSettings() {
  const view = $("#view");
  if (!view) return;
  if (!state.adminsLoaded) {
    view.innerHTML = viewLoadingHtml("cards");
    try {
      state.admins = await repo.loadAdmins();
      state.adminsLoaded = true;
    } catch (error) {
      console.error(error);
      renderErrorView(error);
      return;
    }
  }
  const s = state.settings || mergeSettings({});
  const ff = s.formFields || {};
  const switchHtml = (name, checked, attrs = "") => `<label class="switch"><input type="checkbox" name="${name}" ${checked ? "checked" : ""} ${attrs} /><span class="switch-track"></span></label>`;
  const options = (current, labels) => [0, 1, 2, 3].map((n) => `<option value="${n}" ${Number(current) === n ? "selected" : ""}>${esc(labels[n])}</option>`).join("");
  const alwaysOn = [
    { label: "Full Name", desc: "Always required for every junior and senior nomination." },
    { label: "Roll Number", desc: "Always required, normalized to uppercase, and used for duplicate checks." }
  ].map((f) => `<div class="toggle-row"><div class="toggle-copy"><strong>${esc(f.label)} <span class="badge badge-slate">Always on</span></strong><span>${esc(f.desc)}</span></div>${switchHtml("", true, "disabled")}</div>`).join("");
  const optionalToggles = FORM_FIELD_DEFS.map((f) => `<div class="toggle-row"><div class="toggle-copy"><strong>${esc(f.label)}</strong><span>${esc(f.desc)}</span></div>${switchHtml(`ff_${f.key}`, Boolean(ff[f.key]), `data-field-key="${f.key}"`)}</div>`).join("");
  const bootstrapList = BOOTSTRAP_ADMIN_EMAILS.map(esc).join(", ");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Settings &amp; Form Fields</h2><p>Control branding, nomination windows, limits, optional form fields, publishing, and co-admins. No code editing needed.</p></div>
      <div class="page-actions"><button class="btn btn-primary" type="submit" form="settings-form">${icon("save", "icon")} Save Settings</button></div>
    </div>
    <div class="settings-layout">
      <nav class="settings-nav" aria-label="Settings sections">
        <button type="button" data-action="scroll-settings" data-target="set-branding">${icon("palette", "icon icon-sm")} Branding</button>
        <button type="button" data-action="scroll-settings" data-target="set-windows">${icon("calendar-clock", "icon icon-sm")} Windows &amp; Limits</button>
        <button type="button" data-action="scroll-settings" data-target="set-fields">${icon("list-checks", "icon icon-sm")} Form Fields</button>
        <button type="button" data-action="scroll-settings" data-target="set-admins">${icon("shield-check", "icon icon-sm")} Co-Admins</button>
      </nav>
      <div class="settings-sections">
        <form id="settings-form" data-form="admin-settings" novalidate>
          <div class="settings-sections">
            <section class="section-card" id="set-branding">
              <div class="section-card-head"><div><h3>${icon("palette", "icon")} Branding</h3><p>Shown on the landing page, workspace sidebar, and messages.</p></div></div>
              <div class="form-grid two">
                <div class="field"><label for="set-orgName">Organization Name</label><input class="input" id="set-orgName" name="orgName" type="text" maxlength="60" value="${esc(s.orgName)}" />${fieldError("orgName")}</div>
                <div class="field"><label for="set-portalTitle">Portal Title</label><input class="input" id="set-portalTitle" name="portalTitle" type="text" maxlength="80" value="${esc(s.portalTitle)}" />${fieldError("portalTitle")}</div>
                <div class="field"><label for="set-cycleYear">Cycle / Year</label><input class="input" id="set-cycleYear" name="cycleYear" type="text" maxlength="20" value="${esc(s.cycleYear)}" placeholder="e.g. 2026–27" />${fieldError("cycleYear")}</div>
                <div class="field"><label for="set-logoUrl">Logo Image URL <span class="optional">Optional · https://</span></label><input class="input" id="set-logoUrl" name="logoUrl" type="url" maxlength="300" value="${esc(s.logoUrl || "")}" placeholder="https://example.com/logo.png" />${fieldError("logoUrl")}</div>
                <div class="field span-full"><label for="set-subtitle">Subtitle / Department / College Line</label><input class="input" id="set-subtitle" name="subtitle" type="text" maxlength="160" value="${esc(s.subtitle || "")}" />${fieldError("subtitle")}</div>
                <div class="field span-full"><label for="set-tagline">Tagline</label><input class="input" id="set-tagline" name="tagline" type="text" maxlength="200" value="${esc(s.tagline || "")}" />${fieldError("tagline")}</div>
              </div>
            </section>

            <section class="section-card" id="set-windows">
              <div class="section-card-head"><div><h3>${icon("calendar-clock", "icon")} Windows &amp; Limits</h3><p>Junior and Senior windows are independent. Deadlines are optional and end at 11:59 PM local time on the selected date.</p></div></div>
              <div class="toggle-row"><div class="toggle-copy"><strong>Junior Self-Nomination Open</strong><span>Allow juniors to submit self-nominations. When off, the public form shows a closed message.</span></div>${switchHtml("juniorSelfNominationOpen", Boolean(s.juniorSelfNominationOpen))}</div>
              <div class="field" style="max-width:280px;margin:10px 0 16px"><label for="set-juniorDeadline">Junior Deadline <span class="optional">Optional</span></label><input class="input" id="set-juniorDeadline" name="juniorDeadline" type="date" value="${esc(s.juniorDeadline || "")}" />${fieldError("juniorDeadline")}</div>
              <div class="toggle-row"><div class="toggle-copy"><strong>Senior Nomination &amp; Voting Open</strong><span>Allow verified Seniors to nominate juniors, endorse, edit votes, and withdraw. When off, everything is read-only for Seniors.</span></div>${switchHtml("seniorNominationOpen", Boolean(s.seniorNominationOpen))}</div>
              <div class="field" style="max-width:280px;margin:10px 0 16px"><label for="set-seniorDeadline">Senior Deadline <span class="optional">Optional</span></label><input class="input" id="set-seniorDeadline" name="seniorDeadline" type="date" value="${esc(s.seniorDeadline || "")}" />${fieldError("seniorDeadline")}</div>
              <div class="form-grid two" style="margin-bottom:14px">
                <div class="field"><label for="set-maxRoles">Max Roles a Junior Can Apply For</label><select class="select" id="set-maxRoles" name="maxRolesPerJunior">${options(s.maxRolesPerJunior, ["0 — Unlimited", "1 role", "2 roles", "3 roles"])}</select><span class="field-hint">Applies to each submission form.</span>${fieldError("maxRolesPerJunior")}</div>
                <div class="field"><label for="set-maxEndorse">Max Endorsements per Senior per Role</label><select class="select" id="set-maxEndorse" name="maxEndorsementsPerSeniorPerRole">${options(s.maxEndorsementsPerSeniorPerRole, ["0 — Unlimited", "1 vote", "2 votes", "3 votes"])}</select><span class="field-hint">Existing votes stay valid if you lower the limit.</span>${fieldError("maxEndorsementsPerSeniorPerRole")}</div>
              </div>
              <div class="toggle-row"><div class="toggle-copy"><strong>Publish Final Selected Team</strong><span>Show the selected team on the public landing page. Publishing writes a small public snapshot with role names and selected Full Name + Roll Number only — no notes, email, or phone.</span></div>${switchHtml("publishFinalTeam", Boolean(s.publishFinalTeam))}</div>
              <div class="field-error" data-error-for="general" role="alert"></div>
            </section>

            <section class="section-card" id="set-fields">
              <div class="section-card-head"><div><h3>${icon("list-checks", "icon")} Form Field Builder</h3><p>By default the junior form asks only for name, roll number, and role. Turn on any optional field when you need it.</p></div></div>
              ${alwaysOn}
              <div class="form-field-toggle-grid">${optionalToggles}</div>
              <div class="alert alert-info mt-3">${icon("info", "icon")}<div>Turning a field off hides it from new submissions. Data already collected stays visible to Admin in the candidate drawer.</div></div>
            </section>

            <div class="row-wrap"><button class="btn btn-primary btn-lg" type="submit">${icon("save", "icon")} Save Settings</button><button class="btn btn-secondary" type="button" data-action="reload-route">${icon("rotate-ccw", "icon")} Discard Unsaved Changes</button></div>
          </div>
        </form>

        <section class="section-card" id="set-admins">
          <div class="section-card-head"><div><h3>${icon("shield-check", "icon")} Co-Admins</h3><p>Add verified emails that should have full Admin access. Co-admins can manage everything, including other co-admins.</p></div><span class="badge badge-slate">${(state.admins || []).length} co-admin${(state.admins || []).length === 1 ? "" : "s"}</span></div>
          <div class="admin-list" id="coadmin-list">${coAdminsHtml()}</div>
          <form class="form-grid two mt-3" data-form="admin-add" novalidate>
            <div class="field"><label for="coadmin-email">Co-Admin Email</label><input class="input" id="coadmin-email" name="email" type="email" maxlength="120" placeholder="name@college.edu" autocomplete="off" />${fieldError("email")}</div>
            <div class="field"><label for="coadmin-name">Display Name <span class="optional">Optional</span></label><input class="input" id="coadmin-name" name="name" type="text" maxlength="80" placeholder="e.g. Dr. Meera Krishnan" autocomplete="off" />${fieldError("name")}</div>
            ${fieldError("general")}
            <div class="span-full row-wrap"><button class="btn btn-primary" type="submit">${icon("user-plus", "icon")} Add Co-Admin</button><span class="tiny muted">They must sign in with this verified email using Google or Email &amp; Password.</span></div>
          </form>
          <div class="alert alert-info mt-3">${icon("info", "icon")}<div><strong>Bootstrap Super-Admin:</strong> <span class="mono">${bootstrapList}</span>. Bootstrap emails cannot be removed here. Change them in <span class="mono">firebase-config.js</span> and in <span class="mono">firestore.rules</span>.</div></div>
        </section>
      </div>
    </div>`;
  refreshIcons();
}

async function submitAdminSettings(form) {
  const s = state.settings;
  const wasPublished = Boolean(s.publishFinalTeam);
  const fd = new FormData(form);
  const errors = {};
  const orgName = normalizeName(fd.get("orgName"));
  const portalTitle = normalizeName(fd.get("portalTitle"));
  const cycleYear = normalizeName(fd.get("cycleYear"));
  const subtitle = normalizeName(fd.get("subtitle"));
  const tagline = normalizeName(fd.get("tagline"));
  const logoRaw = String(fd.get("logoUrl") || "").trim();
  const logoUrl = logoRaw ? safeHttpUrl(logoRaw) : "";
  const juniorDeadline = String(fd.get("juniorDeadline") || "").trim();
  const seniorDeadline = String(fd.get("seniorDeadline") || "").trim();
  const maxRolesPerJunior = parseInt(fd.get("maxRolesPerJunior"), 10);
  const maxEndorsements = parseInt(fd.get("maxEndorsementsPerSeniorPerRole"), 10);
  const publishFinalTeam = Boolean(fd.get("publishFinalTeam"));
  const juniorOpen = Boolean(fd.get("juniorSelfNominationOpen"));
  const seniorOpen = Boolean(fd.get("seniorNominationOpen"));

  if (orgName.length < 2 || orgName.length > 60) errors.orgName = "Enter an organization name (2–60 characters).";
  if (portalTitle.length < 3 || portalTitle.length > 80) errors.portalTitle = "Enter a portal title (3–80 characters).";
  if (cycleYear.length < 2 || cycleYear.length > 20) errors.cycleYear = "Enter a cycle or year (2–20 characters).";
  if (subtitle.length > 160) errors.subtitle = "Keep the subtitle under 160 characters.";
  if (tagline.length > 200) errors.tagline = "Keep the tagline under 200 characters.";
  if (logoRaw && !logoUrl) errors.logoUrl = "Enter a full http:// or https:// image link, or leave it blank.";
  if (juniorDeadline && Number.isNaN(Date.parse(juniorDeadline + "T23:59:59"))) errors.juniorDeadline = "Choose a valid date, or leave it blank.";
  if (seniorDeadline && Number.isNaN(Date.parse(seniorDeadline + "T23:59:59"))) errors.seniorDeadline = "Choose a valid date, or leave it blank.";
  if (![0, 1, 2, 3].includes(maxRolesPerJunior)) errors.maxRolesPerJunior = "Choose 0, 1, 2, or 3.";
  if (![0, 1, 2, 3].includes(maxEndorsements)) errors.maxEndorsementsPerSeniorPerRole = "Choose 0, 1, 2, or 3.";
  const formFields = {};
  for (const def of FORM_FIELD_DEFS) formFields[def.key] = Boolean(fd.get(`ff_${def.key}`));
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }

  const next = {
    orgName, portalTitle, cycleYear, subtitle, tagline, logoUrl,
    juniorSelfNominationOpen: juniorOpen, juniorDeadline, seniorNominationOpen: seniorOpen, seniorDeadline,
    maxRolesPerJunior, maxEndorsementsPerSeniorPerRole: maxEndorsements, publishFinalTeam, formFields
  };
  const buttons = $$('button[form="settings-form"]');
  buttons.forEach((b) => setBusy(b, true, "Saving…"));
  try {
    const saved = await repo.saveSettings(next);
    state.settings = mergeSettings(saved);
    delete state.settings.__missing;
    let summaryWarning = "";
    try {
      if (publishFinalTeam) {
        await ensureProtected();
        await repo.syncPublicSummary(true, state.roles, state.data.selections);
      } else if (wasPublished) {
        await repo.syncPublicSummary(false, state.roles, []);
      }
    } catch (error) {
      summaryWarning = fmtError(error);
    }
    handleRoute();
    toast("Settings saved.", "success");
    if (publishFinalTeam !== wasPublished) toast(publishFinalTeam ? "Final selected team is now published on the landing page." : "Final selected team is now hidden from the landing page.", "info");
    if (juniorOpen && juniorDeadline && !windowOpen(true, juniorDeadline)) toast("Note: the junior deadline is in the past, so junior self-nomination is effectively closed.", "info");
    if (seniorOpen && seniorDeadline && !windowOpen(true, seniorDeadline)) toast("Note: the senior deadline is in the past, so senior voting is effectively closed.", "info");
    if (summaryWarning) toast(`Settings saved, but the public results snapshot did not update: ${summaryWarning}`, "error");
  } catch (error) {
    showFormErrors(form, { general: fmtError(error) });
    toast(fmtError(error), "error");
  } finally {
    buttons.forEach((b) => { if (document.body.contains(b)) setBusy(b, false); });
  }
}

async function submitAddAdmin(form) {
  const fd = new FormData(form);
  const email = normalizeEmail(fd.get("email"));
  const name = normalizeName(fd.get("name"));
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (name.length > 80) errors.name = "Keep the display name under 80 characters.";
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }
  if (BOOTSTRAP_ADMIN_EMAILS.map(normalizeEmail).includes(email)) { showFormErrors(form, { email: "This email is already a Bootstrap Super-Admin." }); return; }
  if ((state.admins || []).some((a) => normalizeEmail(a.email) === email)) { showFormErrors(form, { email: "This email is already a Co-Admin." }); return; }
  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Adding…");
  try {
    const rec = await repo.addAdmin(email, name || "Co-Admin");
    state.admins = [...(state.admins || []).filter((a) => normalizeEmail(a.email) !== email), { ...rec, email, id: email }];
    state.adminsLoaded = true;
    form.reset();
    clearFormErrors(form);
    refreshCoadminList();
    const badge = $("#set-admins .section-card-head .badge");
    if (badge) badge.textContent = `${state.admins.length} co-admin${state.admins.length === 1 ? "" : "s"}`;
    toast(`${email} added as Co-Admin.`, "success");
  } catch (error) {
    showFormErrors(form, { general: fmtError(error) });
  } finally {
    setBusy(button, false);
  }
}

function requestRemoveAdmin(email) {
  const target = normalizeEmail(email);
  const rec = (state.admins || []).find((a) => normalizeEmail(a.email) === target);
  if (!rec) return;
  const self = normalizeEmail(state.admin.email) === target;
  confirmModal({
    title: "Remove Co-Admin?", danger: true, confirmLabel: "Remove Co-Admin", iconName: "user-minus",
    message: `Remove <strong>${esc(target)}</strong> from the Admin list? They will lose Admin access immediately.${self ? "<br><br><strong>This is your own account.</strong> After removal you will be signed out of Admin access on your next action." : ""}`,
    onConfirm: async () => {
      await repo.removeAdmin(target);
      state.admins = (state.admins || []).filter((a) => normalizeEmail(a.email) !== target);
      refreshCoadminList();
      const badge = $("#set-admins .section-card-head .badge");
      if (badge) badge.textContent = `${state.admins.length} co-admin${state.admins.length === 1 ? "" : "s"}`;
      toast(`${target} removed from Admins.`, "success");
      if (self) setTimeout(() => handleRoute(), 600);
    }
  });
}

/* --------------------------------------------------------------------------
   21. Admin Exports & Announcements (100% client-side)
   -------------------------------------------------------------------------- */

function csvCell(value) {
  const s = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(rows) {
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

function downloadText(filename, content, mime = "text/csv;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 800);
}

function exportFileBase() {
  const org = slugify(brandName()).slice(0, 30) || "data-association";
  const cycle = String(state.settings?.cycleYear || "").replace(/[^0-9A-Za-z]+/g, "-").replace(/^-+|-+$/g, "") || "cycle";
  return `${org}-${cycle}`;
}

function buildActivityCsv() {
  const candidates = buildCandidates();
  const candByKey = new Map(candidates.map((c) => [c.key, c]));
  const roleMap = new Map(state.roles.map((r) => [r.id, r]));
  const roleOrder = new Map(state.roles.map((r, i) => [r.id, i]));
  const rows = [["Type", "Role", "Full Name", "Roll Number", "Source", "Submitted By", "Rating (1-5)", "Current Status", "Reason / Remark", "Bonus Answer", "Year / Semester", "Branch / Section", "Phone / WhatsApp", "Email", "Portfolio URL", "Created At", "Record ID"]];

  const noms = [...state.data.nominations].sort((a, b) => (roleOrder.get(a.roleId) ?? 99) - (roleOrder.get(b.roleId) ?? 99) || String(a.fullName || "").localeCompare(String(b.fullName || "")) || toMillis(a.createdAt) - toMillis(b.createdAt));
  for (const n of noms) {
    const c = candByKey.get(`${n.roleId}__${n.rollNoNormalized}`);
    const role = roleMap.get(n.roleId);
    const of = n.optionalFields || {};
    const isSelf = n.source === "junior_self";
    rows.push([
      "Nomination", role?.name || n.roleId, c?.fullName || n.fullName || "", c?.rollNoDisplay || n.rollNoDisplay || n.rollNoNormalized || "",
      isSelf ? "Junior Self-Applied" : "Senior Nomination", isSelf ? "Self" : (n.nominatorName || "Senior"),
      n.rating > 0 ? n.rating : "", c ? (STATUS_LABELS[c.derivedStatus] || c.derivedStatus) : "", n.reason || "", n.bonusAnswer || "",
      of.yearSemester || "", of.branchSection || "", of.phone || "", of.email || "", of.portfolioUrl || "", formatDate(n.createdAt, true), n.id || ""
    ]);
  }
  const ends = [...state.data.endorsements].sort((a, b) => (roleOrder.get(a.roleId) ?? 99) - (roleOrder.get(b.roleId) ?? 99) || String(a.seniorName || "").localeCompare(String(b.seniorName || "")) || toMillis(a.createdAt) - toMillis(b.createdAt));
  for (const e of ends) {
    const c = candByKey.get(`${e.roleId}__${e.rollNoNormalized}`);
    const role = roleMap.get(e.roleId);
    const of = c?.selfNom?.optionalFields || {};
    rows.push([
      "Endorsement", role?.name || e.roleId, c?.fullName || "", c?.rollNoDisplay || e.rollNoNormalized || "",
      "Senior Endorsement", e.seniorName || "Senior", e.rating > 0 ? e.rating : "", c ? (STATUS_LABELS[c.derivedStatus] || c.derivedStatus) : "",
      e.remark || "", "", of.yearSemester || "", of.branchSection || "", of.phone || "", of.email || "", of.portfolioUrl || "", formatDate(e.createdAt, true), e.id || ""
    ]);
  }
  return { csv: toCsv(rows), count: noms.length + ends.length };
}

function buildRosterCsv() {
  const candidates = buildCandidates();
  const ff = state.settings.formFields || {};
  const selected = candidates.filter((c) => c.derivedStatus === "selected").sort((a, b) => (Number(a.role?.displayOrder) || 0) - (Number(b.role?.displayOrder) || 0) || a.fullName.localeCompare(b.fullName));
  const contactCols = [];
  if (ff.yearSemester) contactCols.push({ key: "yearSemester", label: "Year / Semester" });
  if (ff.branchSection) contactCols.push({ key: "branchSection", label: "Branch / Section" });
  if (ff.phone) contactCols.push({ key: "phone", label: "Phone / WhatsApp" });
  if (ff.email) contactCols.push({ key: "email", label: "Email" });
  if (ff.portfolioUrl) contactCols.push({ key: "portfolioUrl", label: "Portfolio URL" });
  const rows = [["Role", "Full Name", "Roll Number", "Total Votes", "Status", ...contactCols.map((c) => c.label)]];
  for (const c of selected) {
    const of = c.selfNom?.optionalFields || {};
    rows.push([c.roleName, c.fullName, c.rollNoDisplay, c.totalVotes, STATUS_LABELS[c.derivedStatus] || c.derivedStatus, ...contactCols.map((col) => of[col.key] || "")]);
  }
  return { csv: toCsv(rows), count: selected.length };
}

function buildWhatsAppMessage() {
  const settings = state.settings || {};
  const candidates = buildCandidates();
  const selected = candidates.filter((c) => c.derivedStatus === "selected");
  if (!selected.length) return "";
  const lines = [`*${settings.orgName || "Data Association"} — Selected Core Team${settings.cycleYear ? " " + settings.cycleYear : ""}*`];
  if (settings.tagline) lines.push(`_${settings.tagline}_`);
  lines.push("");
  for (const role of state.roles) {
    const winners = selected.filter((c) => c.roleId === role.id).sort((a, b) => a.fullName.localeCompare(b.fullName));
    if (!winners.length) continue;
    lines.push(`*${role.name}*`);
    for (const w of winners) lines.push(`• ${w.fullName} (${w.rollNoDisplay})`);
    lines.push("");
  }
  lines.push("Congratulations to the selected leads! 🎉");
  lines.push("Thank you to every junior who applied and every senior who nominated and voted.");
  return lines.join("\n").trim();
}

function printSummaryReport() {
  const settings = state.settings || {};
  const candidates = buildCandidates();
  const stats = roleStats(state.roles, candidates);
  const groups = candidateGroupsByRoll(candidates);
  const ratingEnabled = Boolean(settings.formFields?.rating);
  const seniorActions = state.data.nominations.filter((n) => n.source === "senior_nom").length + state.data.endorsements.length;
  const roleBlocks = state.roles.map((role) => {
    const entries = candidates.filter((c) => c.roleId === role.id).sort((a, b) => b.totalVotes - a.totalVotes || (STATUS_ORDER[a.derivedStatus] ?? 9) - (STATUS_ORDER[b.derivedStatus] ?? 9) || a.fullName.localeCompare(b.fullName));
    const rs = stats.byRole.get(role.id) || { selected: 0, maxSeats: role.maxSeats || 0 };
    return `<section class="print-role">
      <h2>${esc(role.name)} — ${rs.selected} / ${rs.maxSeats} ${rs.maxSeats === 1 ? "seat" : "seats"} filled</h2>
      ${entries.length ? `<table><thead><tr><th>#</th><th>Full Name</th><th>Roll Number</th><th>Source</th><th>Senior Votes</th>${ratingEnabled ? "<th>Avg Rating</th>" : ""}<th>Status</th></tr></thead><tbody>
        ${entries.map((c, i) => `<tr><td>${i + 1}</td><td>${esc(c.fullName)}</td><td>${esc(c.rollNoDisplay)}</td><td>${esc(SOURCE_LABELS[c.sourceType] || c.sourceType)}</td><td>${c.totalVotes}</td>${ratingEnabled ? `<td>${c.ratingCount ? esc(c.avgRating.toFixed(2)) + " (" + c.ratingCount + ")" : "—"}</td>` : ""}<td>${esc(STATUS_LABELS[c.derivedStatus] || c.derivedStatus)}</td></tr>`).join("")}
      </tbody></table>` : `<p class="print-empty">No nominees for this role.</p>`}
    </section>`;
  }).join("");
  const root = $("#print-report");
  if (!root) return;
  root.innerHTML = `
    <h1>${esc(settings.orgName || "Data Association")} — ${esc(settings.portalTitle || "Core Team Nomination Portal")}</h1>
    <div class="print-sub">${esc(settings.subtitle || "")}${settings.cycleYear ? " · Cycle " + esc(settings.cycleYear) : ""}</div>
    <div class="print-meta">Summary Report · Generated ${esc(formatDate(new Date().toISOString(), true))} · Prepared by ${esc(state.admin.email || "Admin")}</div>
    <table style="margin-bottom:14pt"><tbody>
      <tr><th>Total Roles</th><th>Total Seats</th><th>Seats Filled</th><th>Unique Juniors</th><th>Self-Applications</th><th>Senior Actions</th></tr>
      <tr><td>${state.roles.length}</td><td>${stats.totalSeats}</td><td>${stats.selectedTotal}</td><td>${groups.length}</td><td>${state.data.nominations.filter((n) => n.source === "junior_self").length}</td><td>${seniorActions}</td></tr>
    </tbody></table>
    ${state.roles.length ? roleBlocks : `<p class="print-empty">No roles have been created yet.</p>`}
    <div class="print-foot">Private Admin report. Generated locally in the browser. Admin private notes, phone numbers, and email addresses are not included in this summary.</div>`;
  window.print();
}

function renderAdminExports() {
  const view = $("#view");
  if (!view) return;
  const selfCount = state.data.nominations.filter((n) => n.source === "junior_self").length;
  const seniorNomCount = state.data.nominations.filter((n) => n.source === "senior_nom").length;
  const endCount = state.data.endorsements.length;
  const candidates = buildCandidates();
  const selectedCount = candidates.filter((c) => c.derivedStatus === "selected").length;
  const waMessage = buildWhatsAppMessage();
  const exportCards = [
    { iconName: "file-down", title: "All Nominations & Endorsements CSV", desc: `One RFC 4180 CSV with ${selfCount + seniorNomCount + endCount} rows: every junior self-application, senior nomination, and endorsement, with current status and optional fields.`, btn: "Download Full CSV", action: "export-activity-csv", disabled: !state.data.nominations.length && !state.data.endorsements.length },
    { iconName: "award", title: "Final Selected Roster CSV", desc: `Role, Full Name, Roll Number, Total Votes, Status${Object.entries(state.settings.formFields || {}).some(([k, v]) => v && ["yearSemester", "branchSection", "phone", "email", "portfolioUrl"].includes(k)) ? ", plus enabled contact fields" : ""}. Currently ${selectedCount} selected candidate${selectedCount === 1 ? "" : "s"}.`, btn: "Download Roster CSV", action: "export-roster-csv", disabled: !selectedCount },
    { iconName: "printer", title: "Printable Summary Report", desc: "Clean A4 report grouped by Role with seat counts, senior votes, ratings (if enabled), and statuses. Opens your browser print dialog — choose Save as PDF or a printer.", btn: "Print / Save PDF", action: "print-report", disabled: !state.roles.length }
  ].map((x) => `<article class="card card-pad" style="display:flex;flex-direction:column;gap:12px">
    <span class="role-icon accent-indigo" style="width:44px;height:44px">${icon(x.iconName, "icon")}</span>
    <div><h3 style="margin-bottom:5px">${esc(x.title)}</h3><p class="small">${esc(x.desc)}</p></div>
    <button class="btn btn-primary" type="button" data-action="${x.action}" ${x.disabled ? "disabled" : ""} style="margin-top:auto;align-self:flex-start">${icon(x.iconName === "printer" ? "printer" : "download", "icon")} ${esc(x.btn)}</button>
  </article>`).join("");

  view.innerHTML = `
    <div class="page-head">
      <div class="page-head-copy"><h2>Exports &amp; Announcements</h2><p>Everything here runs in your browser. No external service, no paid API, and no upload of student data.</p></div>
      <div class="page-actions"><span class="badge badge-slate">${icon("shield-check", "icon")} Client-side only</span><button class="btn btn-secondary" type="button" data-action="refresh-data">${icon("refresh-cw", "icon")} Refresh</button></div>
    </div>

    <div class="row-wrap mb-4">
      <span class="badge badge-indigo">${selfCount} self-application${selfCount === 1 ? "" : "s"}</span>
      <span class="badge badge-indigo">${seniorNomCount} senior nomination${seniorNomCount === 1 ? "" : "s"}</span>
      <span class="badge badge-cyan">${endCount} endorsement${endCount === 1 ? "" : "s"}</span>
      <span class="badge badge-green">${selectedCount} selected</span>
      <span class="badge ${state.settings.publishFinalTeam ? "badge-green" : "badge-slate"}">${icon(state.settings.publishFinalTeam ? "eye" : "eye-off", "icon")} Final team ${state.settings.publishFinalTeam ? "published" : "not published"}</span>
    </div>

    <div class="team-grid" style="margin-bottom:20px">${exportCards}</div>

    <section class="section-card">
      <div class="section-card-head"><div><h3>${icon("message-circle", "icon")} WhatsApp Selection Message</h3><p>Ready-to-send announcement listing every Selected lead by role. Copy it and paste into your class or senior group.</p></div><button class="btn btn-primary" type="button" data-action="copy-whatsapp" ${waMessage ? "" : "disabled"}>${icon("copy", "icon")} Copy WhatsApp Selection Message</button></div>
      ${waMessage
        ? `<pre id="whatsapp-preview" class="card" style="padding:16px;white-space:pre-wrap;word-break:break-word;font-family:var(--font);font-size:0.88rem;line-height:1.6;background:var(--surface-2);color:var(--text);">${esc(waMessage)}</pre>`
        : `<div class="alert alert-info">${icon("info", "icon")}<div>No candidate is marked <strong>Selected</strong> yet. Open the <a href="#/admin">Overview leaderboard</a>, click a candidate, and set their status to Selected. The message will appear here automatically.</div></div>`}
      <div class="auth-footnote">${icon("info", "icon icon-sm")}<span>The message includes only the selected names and roll numbers. Publish the final team toggle only when you are ready to show winners on the public landing page.</span></div>
    </section>
  `;
  refreshIcons();
}

/* --------------------------------------------------------------------------
   22. Event handling
   -------------------------------------------------------------------------- */

async function enterDemoAdminFlow(button) {
  if (!state.demo) return;
  setBusy(button, true, "Entering…");
  try {
    await repo.enterDemoAdmin();
    if (document.body.dataset.page === "index") {
      location.href = "app.html#/admin";
      return;
    }
    navigate("#/admin");
    toast("Demo admin session started.", "success");
  } catch (error) {
    toast(fmtError(error), "error");
  } finally {
    if (button && document.body.contains(button)) setBusy(button, false);
  }
}

async function handleGoogleLogin(button) {
  setBusy(button, true, "Opening Google…");
  try {
    await repo.signInWithGoogle();
    await handleRoute();
  } catch (error) {
    toast(fmtError(error), "error");
  } finally {
    if (button && document.body.contains(button)) setBusy(button, false);
  }
}

async function handleForgotPassword() {
  const form = document.querySelector('form[data-form="admin-email-login"]');
  const input = $("#admin-email");
  const email = normalizeEmail(input?.value);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    if (form) showFormErrors(form, { email: "Enter your admin email above first, then press Forgot password." });
    if (input) input.focus();
    return;
  }
  try {
    await repo.sendPasswordReset(email);
    toast("Password reset email sent. Check your inbox and spam folder.", "success");
  } catch (error) {
    if (form) showFormErrors(form, { general: fmtError(error) });
    else toast(fmtError(error), "error");
  }
}

async function submitAdminEmailLogin(form) {
  const fd = new FormData(form);
  const email = normalizeEmail(fd.get("email"));
  const password = String(fd.get("password") || "");
  const errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  if (Object.keys(errors).length) { showFormErrors(form, errors); return; }
  const button = form.querySelector('button[type="submit"]');
  setBusy(button, true, "Signing in…");
  try {
    await repo.signInWithEmail(email, password);
    await handleRoute();
  } catch (error) {
    const message = fmtError(error);
    if (/email/i.test(message) && !/password/i.test(message)) showFormErrors(form, { email: message });
    else if (/password/i.test(message) && !/email/i.test(message)) showFormErrors(form, { password: message });
    else showFormErrors(form, { general: message });
  } finally {
    if (document.body.contains(button)) setBusy(button, false);
  }
}

function toggleSecret(button) {
  const input = document.getElementById(button.dataset.target || "");
  if (!input) return;
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  button.innerHTML = icon(show ? "eye-off" : "eye", "icon");
  button.setAttribute("aria-label", show ? "Hide" : "Show");
  refreshIcons();
}

function applyNomMode(form) {
  if (!form) return;
  const mode = form.querySelector('input[name="nomMode"]:checked')?.value || "new";
  const block = form.querySelector("[data-existing-block]");
  const nameInput = form.querySelector("#nom-fullName");
  const rollInput = form.querySelector("#nom-rollNo");
  const select = form.querySelector("#existing-candidate");
  if (block) block.hidden = mode !== "existing";
  clearFormErrors(form);
  if (!nameInput || !rollInput) return;
  if (mode === "existing") {
    nameInput.readOnly = true;
    rollInput.readOnly = true;
    fillExistingCandidate(select);
  } else {
    nameInput.readOnly = false;
    rollInput.readOnly = false;
    if (select) select.value = "";
    nameInput.value = "";
    rollInput.value = "";
  }
}

function fillExistingCandidate(select) {
  if (!select) return;
  const form = select.closest("form");
  const nameInput = form?.querySelector("#nom-fullName");
  const rollInput = form?.querySelector("#nom-rollNo");
  if (!nameInput || !rollInput) return;
  const key = normalizeRoll(select.value);
  if (!key) { nameInput.value = ""; rollInput.value = ""; return; }
  const group = candidateGroupsByRoll(buildCandidates()).find((g) => g.rollNoNormalized === key);
  if (!group) { nameInput.value = ""; rollInput.value = ""; return; }
  nameInput.value = group.displayName;
  rollInput.value = group.rollNoNormalized;
}

function handleChange(event) {
  const t = event.target;
  if (!t || !t.matches) return;
  if (t.matches('input[name="roleIds"]')) {
    const form = t.closest("form");
    if (!form) return;
    const maxRoles = Math.max(0, Number(state.settings.maxRolesPerJunior) || 0);
    const isSingle = maxRoles === 1;
    if (t.checked && !isSingle && maxRoles > 0) {
      const checked = $$('input[name="roleIds"]:checked', form);
      if (checked.length > maxRoles) {
        t.checked = false;
        showFormErrors(form, { roles: `You can choose up to ${maxRoles} role${maxRoles === 1 ? "" : "s"} in one form.` });
      } else {
        const err = form.querySelector('[data-error-for="roles"]');
        if (err) { err.classList.remove("show"); err.textContent = ""; }
      }
    } else if (t.checked) {
      const err = form.querySelector('[data-error-for="roles"]');
      if (err) { err.classList.remove("show"); err.textContent = ""; }
    }
    updateJuniorSelectionUI(form);
    return;
  }
  if (t.matches('[data-role="admin-status"]')) { changeCandidateStatus(t); return; }
  if (t.matches('[data-role="role-open-toggle"]')) { toggleRoleOpen(t); return; }
  if (t.matches('[data-role="nom-mode"]')) { applyNomMode(t.closest("form")); return; }
  if (t.matches('[data-role="existing-candidate"]')) { clearFormErrors(t.closest("form")); fillExistingCandidate(t); return; }
  if (t.matches('[data-role="merge-primary"]')) { state.ui.mergePrimary = t.value; rerenderBody(); return; }
  if (t.matches('[data-filter="admin-sort"]')) { state.ui.sort = t.value || "votes"; handleRoute(); return; }
}

function handleInput(event) {
  const t = event.target;
  const key = t?.dataset?.filter;
  if (!key || !["admin-search", "senior-search", "candidate-search"].includes(key)) return;
  if (key === "admin-search") state.ui.search = t.value;
  else if (key === "senior-search") state.ui.seniorSearch = t.value;
  else if (key === "candidate-search") state.ui.candidateSearch = t.value;
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => { rerenderWithFocus(); }, 220);
}

async function handleSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const kind = form.dataset.form;
  if (kind === "junior-apply") await submitJuniorApplication(form);
  else if (kind === "admin-email-login") await submitAdminEmailLogin(form);
  else if (kind === "senior-verify") await verifySenior(form);
  else if (kind === "senior-nominate") await submitSeniorNomination(form);
  else if (kind === "senior-endorse") await submitEndorsement(form);
  else if (kind === "admin-role") await submitRoleForm(form);
  else if (kind === "admin-pin-create") await submitPinCreate(form);
  else if (kind === "admin-note") await saveAdminNote(form);
  else if (kind === "admin-settings") await submitAdminSettings(form);
  else if (kind === "admin-add") await submitAddAdmin(form);
}

async function handleClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  const page = document.body.dataset.page;

  switch (action) {
    case "toggle-theme": toggleTheme(); break;
    case "demo-admin": enterDemoAdminFlow(target); break;
    case "dismiss-demo-banner": {
      try { sessionStorage.setItem(BANNER_KEY, "1"); } catch { /* ignore */ }
      const root = $("#demo-banner-root");
      if (root) root.innerHTML = "";
      break;
    }
    case "reload-page": location.reload(); break;
    case "reload-route": handleRoute(); break;
    case "open-sidebar": openSidebar(); break;
    case "close-sidebar": closeSidebar(); break;
    case "close-drawer": closeDrawer(); break;
    case "close-modal": closeModal(); break;
    case "modal-confirm": {
      const fn = state.modalConfirm;
      if (typeof fn !== "function") return;
      closeModal();
      try { await fn(); } catch (error) { toast(fmtError(error), "error"); }
      break;
    }
    case "sign-out": {
      await signOutAdmin();
      toast("Signed out of Admin.", "info");
      break;
    }
    case "senior-sign-out": {
      await exitSeniorPortal();
      toast("Senior portal session ended.", "info");
      break;
    }
    case "refresh-data": {
      setBusy(target, true, "Refreshing…");
      try {
        await loadPublicData(true);
        await ensureProtected(true);
        if (state.pinsLoaded) state.pinRecords = await repo.loadPinRecords();
        rerenderBody();
        toast("Live data refreshed.", "success");
      } catch (error) {
        toast(fmtError(error), "error");
      } finally {
        if (document.body.contains(target)) setBusy(target, false);
      }
      break;
    }
    case "apply-another": state.ui.receipt = null; handleRoute(); break;
    case "admin-google": handleGoogleLogin(target); break;
    case "admin-forgot": handleForgotPassword(); break;
    case "toggle-secret": toggleSecret(target); break;
    case "send-verification": {
      setBusy(target, true, "Sending…");
      try { await repo.sendVerificationEmail(); toast("Verification email sent. Check your inbox and spam folder.", "success"); }
      catch (error) { toast(fmtError(error), "error"); }
      finally { if (document.body.contains(target)) setBusy(target, false); }
      break;
    }
    case "check-verification": {
      setBusy(target, true, "Checking…");
      try {
        const user = await repo.reloadAuthUser();
        await handleRoute();
        if (user && !user.emailVerified) toast("Email is not verified yet. Open the link in your email first.", "info");
      } catch (error) { toast(fmtError(error), "error"); }
      finally { if (document.body.contains(target)) setBusy(target, false); }
      break;
    }
    case "copy-admin-email": copyText(state.admin.email || "", "Email copied."); break;
    case "admin-role-filter": state.ui.roleFilter = target.dataset.roleFilter || "all"; handleRoute(); break;
    case "admin-source-filter": state.ui.sourceFilter = target.dataset.sourceFilter || "all"; handleRoute(); break;
    case "senior-role-filter": state.ui.seniorRoleFilter = target.dataset.roleFilter || "all"; handleRoute(); break;
    case "clear-admin-filters": state.ui.roleFilter = "all"; state.ui.sourceFilter = "all"; state.ui.search = ""; state.ui.sort = "votes"; handleRoute(); break;
    case "clear-candidate-search": state.ui.candidateSearch = ""; handleRoute(); break;
    case "scroll-settings": {
      const el = document.getElementById(target.dataset.target || "");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    }
    case "open-drawer": {
      const mode = target.dataset.mode || (state.route.section === "admin" ? "admin" : "senior");
      openCandidateDrawer(target.dataset.roll, target.dataset.key, mode);
      break;
    }
    case "open-endorse": openEndorsementModal(target.dataset.role, target.dataset.roll); break;
    case "withdraw-endorsement": requestWithdrawEndorsement(target.dataset.id); break;
    case "remove-nomination": requestRemoveNomination(target.dataset.id); break;
    case "open-role-modal": openRoleModal(target.dataset.id || null); break;
    case "seed-default-roles": seedDefaultRoles(target); break;
    case "move-role": moveRole(target.dataset.id, target.dataset.dir); break;
    case "duplicate-role": duplicateRole(target.dataset.id); break;
    case "delete-role": requestDeleteRole(target.dataset.id); break;
    case "open-master-pin-modal": openPinModal({ isMaster: true, mode: target.dataset.mode || "create" }); break;
    case "open-named-pin-modal": openPinModal({ isMaster: false }); break;
    case "ask-toggle-pin": requestTogglePin(target.dataset.hash, target.dataset.active === "true"); break;
    case "copy-pin-invite": copyPinInvite(target.dataset.hash); break;
    case "copy-revealed-pin": {
      if (state.ui.pinReveal?.code) copyText(state.ui.pinReveal.code, "PIN copied.");
      else toast("No newly created PIN to copy.", "info");
      break;
    }
    case "dismiss-pin-reveal": state.ui.pinReveal = null; renderAdminPins(); break;
    case "generate-pin-code": {
      const form = target.closest("form");
      const input = form?.querySelector("#pin-code-input");
      if (input) {
        input.value = generatePin(8);
        input.classList.remove("input-error");
        input.removeAttribute("aria-invalid");
        const err = form.querySelector('[data-error-for="code"]');
        if (err) { err.classList.remove("show"); err.textContent = ""; }
        input.focus();
      }
      break;
    }
    case "toggle-merge-mode": {
      state.ui.mergeMode = !state.ui.mergeMode;
      if (state.ui.mergeMode) { state.ui.mergeSelected = []; state.ui.mergePrimary = ""; }
      closeDrawer();
      handleRoute();
      break;
    }
    case "toggle-merge-select": toggleMergeSelect(target.dataset.roll); break;
    case "clear-merge-selection": state.ui.mergeSelected = []; state.ui.mergePrimary = ""; rerenderBody(); break;
    case "open-merge-confirm": requestMergeConfirm(); break;
    case "remove-admin": requestRemoveAdmin(target.dataset.email); break;
    case "export-activity-csv": {
      const { csv, count } = buildActivityCsv();
      if (!count) { toast("No nominations or endorsements to export yet.", "info"); break; }
      downloadText(`${exportFileBase()}-nominations-endorsements-${new Date().toISOString().slice(0, 10)}.csv`, csv);
      toast(`Downloaded ${count} row${count === 1 ? "" : "s"} to CSV.`, "success");
      break;
    }
    case "export-roster-csv": {
      const { csv, count } = buildRosterCsv();
      if (!count) { toast("Mark at least one candidate as Selected first.", "info"); break; }
      downloadText(`${exportFileBase()}-selected-roster-${new Date().toISOString().slice(0, 10)}.csv`, csv);
      toast(`Downloaded the selected roster (${count} candidate${count === 1 ? "" : "s"}).`, "success");
      break;
    }
    case "print-report": printSummaryReport(); break;
    case "copy-whatsapp": {
      const msg = buildWhatsAppMessage();
      if (!msg) { toast("Mark at least one candidate as Selected first.", "info"); break; }
      copyText(msg, "WhatsApp selection message copied.");
      break;
    }
    default: break;
  }
}

function handleKeydown(event) {
  if (event.key === "Escape") {
    const modal = $("#modal-root");
    const drawer = $("#drawer-root");
    if (modal && !modal.hidden) { closeModal(); return; }
    if (drawer && !drawer.hidden) { closeDrawer(); return; }
    const sidebar = $("#sidebar");
    if (sidebar && sidebar.classList.contains("open")) closeSidebar();
    return;
  }
  if (event.key === "Enter" && event.target && event.target.matches && event.target.matches('tr[data-action]')) {
    event.preventDefault();
    event.target.click();
  }
}

/* --------------------------------------------------------------------------
   23. Boot
   -------------------------------------------------------------------------- */

async function boot() {
  initTheme();
  const page = document.body.dataset.page;
  document.addEventListener("click", handleClick);
  window.addEventListener("load", () => refreshIcons());

  if (page === "index") {
    try {
      await repo.init();
    } catch (error) {
      console.error(error);
      renderLandingError(error);
      return;
    }
    await bootLanding();
    return;
  }

  try {
    await repo.init();
  } catch (error) {
    console.error(error);
    renderErrorView(error);
    return;
  }
  renderDemoBanner();
  document.addEventListener("change", handleChange);
  document.addEventListener("input", handleInput);
  document.addEventListener("submit", handleSubmit);
  document.addEventListener("keydown", handleKeydown);
  window.addEventListener("hashchange", handleRoute);
  if (!location.hash) {
    try { history.replaceState(null, "", location.pathname + location.search + "#/apply"); } catch { location.hash = "#/apply"; }
  }
  await handleRoute();
}

boot();

