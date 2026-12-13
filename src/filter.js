/**
 * Full Stack / Full Stack AI relevance (title or JD).
 * Keep explicit full-stack titles, related stack titles (MERN, Next.js,
 * React+Node), and generic SWE / AI engineer titles only when the JD is
 * clearly frontend + backend. A lone "AI" or "ChatGPT" mention is not enough.
 */

const FULL_STACK_TITLE_RE =
  /\b(full[\s-]?stack|fullstack|mern|mean|mevn)\b/i;

const NEXT_STACK_TITLE_RE = /\bnext\.?js\b/i;

const REACT_NODE_TITLE_RE =
  /\b((react|reactjs).{0,24}(node|nodejs|express|nest)|(node|nodejs|express|nest).{0,24}(react|reactjs))\b/i;

const FULL_STACK_AI_TITLE_RE = new RegExp(
  [
    String.raw`\b(?:full[\s-]?stack|fullstack).{0,30}\b(?:ai|llm|genai|generative\s*ai|agentic)\b`,
    String.raw`\b(?:ai|llm|genai|generative\s*ai|agentic).{0,30}\b(?:full[\s-]?stack|fullstack)\b`,
  ].join("|"),
  "i"
);

const NON_ENG_TITLE_RE =
  /\b(account\s+executive|account\s+manager|sales\s+(representative|engineer|manager|director)|recruiter|recruiting|sourcer|customer\s+success|marketing\s+manager|product\s+manager|program\s+manager|project\s+manager|designer|ux\s+designer|ui\s+designer|writer|intern(?!al)|teacher|instructor)\b/i;

const DATA_SCIENCE_TITLE_RE =
  /\b(data\s+scientist|data\s+engineer|ml\s+researcher|research\s+scientist|machine\s+learning\s+(scientist|researcher)|applied\s+scientist|analytics\s+engineer)\b/i;

const FRONTEND_ONLY_TITLE_RE =
  /\b((front[\s-]?end|frontend|ui)\s+(engineers?|developers?)|react\s+(engineers?|developers?)|angular\s+(engineers?|developers?)|vue(?:\.?js)?\s+(engineers?|developers?))\b/i;

const BACKEND_ONLY_TITLE_RE =
  /\b((back[\s-]?end|backend)\s+(engineers?|developers?)|node(?:\.?js)?\s+(engineers?|developers?)|python\s+(engineers?|developers?)|java\s+(engineers?|developers?)|go(?:lang)?\s+(engineers?|developers?))\b/i;

const GENERIC_SWE_TITLE_RE = new RegExp(
  [
    String.raw`\b(?:software|application|web|product|platform)\s+(?:engineers?|developers?)\b`,
    String.raw`\b(?:engineers?|developers?)\b`,
    String.raw`\b(?:architects?|tech(?:nical)?\s+leads?)\b`,
    String.raw`\b(?:ai|llm|ml|genai|generative\s+ai|applied\s+ai|machine\s+learning)\s+(?:engineers?|developers?)\b`,
  ].join("|"),
  "i"
);

const FRONTEND_SIGNAL_RE =
  /\b(react(?:\.?js)?|next\.?js|vue(?:\.?js)?|angular|svelte|remix|typescript|javascript|html5?|css3?|front[\s-]?end|frontend|ui\s+(?:components?|development)|tailwind)\b/i;

const BACKEND_SIGNAL_RE =
  /\b(node(?:\.?js)?|express|nest(?:js)?|python|django|flask|fastapi|java\b|spring(?:\s+boot)?|golang|\bgo\b|ruby|rails|php|laravel|\.net|c#|rest(?:ful)?\s*apis?|\bapis?\b|graphql|microservices|postgres(?:ql)?|mysql|mongodb|sql|back[\s-]?end|backend|server[\s-]?side)\b/i;

const AI_SIGNAL_RE = new RegExp(
  [
    String.raw`\bllms?\b`,
    String.raw`\b(?:gen(?:erative)?[\s-]?ai|agentic(?:\s+ai)?|rag|retrieval[\s-]augmented)\b`,
    String.raw`\b(?:langchain|langgraph|openai|anthropic|huggingface|hugging\s+face|vector\s+(?:db|database|store)|embeddings?|prompt\s+engineering|ai\s+agents?|chatgpt|gpt-?\d*)\b`,
    String.raw`\b(?:full[\s-]?stack\s+ai|ai\s+full[\s-]?stack)\b`,
  ].join("|"),
  "i"
);

const EXPLICIT_FULL_STACK_JD_RE =
  /\b(full[\s-]?stack|fullstack|front[\s-]?end\s+and\s+back[\s-]?end|frontend\s+and\s+backend|both\s+front[\s-]?end\s+and\s+back[\s-]?end)\b/i;

function jobBlob(title, description) {
  return `${title || ""}\n${description || ""}`;
}

export function hasFrontendSignal(title, description) {
  return FRONTEND_SIGNAL_RE.test(jobBlob(title, description));
}

export function hasBackendSignal(title, description) {
  return BACKEND_SIGNAL_RE.test(jobBlob(title, description));
}

export function hasFullStackJdSignal(title, description) {
  const blob = jobBlob(title, description);
  if (EXPLICIT_FULL_STACK_JD_RE.test(blob)) return true;
  return FRONTEND_SIGNAL_RE.test(blob) && BACKEND_SIGNAL_RE.test(blob);
}

export function hasAiSignal(title, description) {
  return AI_SIGNAL_RE.test(jobBlob(title, description));
}

export function isFullStackTitle(title) {
  const t = String(title || "");
  return (
    FULL_STACK_TITLE_RE.test(t) ||
    NEXT_STACK_TITLE_RE.test(t) ||
    REACT_NODE_TITLE_RE.test(t) ||
    FULL_STACK_AI_TITLE_RE.test(t)
  );
}

export function isFullStackAiTitle(title) {
  return FULL_STACK_AI_TITLE_RE.test(String(title || ""));
}

/**
 * Cheap listing-title check used to skip irrelevant detail scrapes.
 * Generic SWE / AI engineer titles stay so the JD can confirm full-stack work.
 */
export function looksFullStackTitle(title) {
  const t = String(title || "");
  if (!t.trim()) return true;
  if (isFullStackTitle(t)) return true;
  if (NON_ENG_TITLE_RE.test(t)) return false;
  if (DATA_SCIENCE_TITLE_RE.test(t)) return false;
  if (FRONTEND_ONLY_TITLE_RE.test(t) || BACKEND_ONLY_TITLE_RE.test(t)) {
    return true;
  }
  if (GENERIC_SWE_TITLE_RE.test(t)) return true;
  return false;
}

/**
 * True when the job is a Full Stack or Full Stack AI role.
 * Full-stack / MERN / Next.js / React+Node titles keep even with a thin JD.
 * Generic SWE, frontend, backend, and AI engineer titles need a full-stack JD.
 */
export function containsFullStack(title, description) {
  const t = String(title || "");
  const d = String(description || "");
  if (!t.trim()) return hasFullStackJdSignal(t, d);
  if (isFullStackTitle(t)) return true;
  if (NON_ENG_TITLE_RE.test(t)) return false;
  if (DATA_SCIENCE_TITLE_RE.test(t) && !hasFullStackJdSignal(t, d)) return false;
  if (!looksFullStackTitle(t)) return false;
  return hasFullStackJdSignal(t, d);
}

export function isSalesforceEmployer() {
  return false;
}

export function isIcfEmployer() {
  return false;
}

/** Full Stack hunting has no permanently blocked employers. */
export function isBlockedEmployer() {
  return false;
}

export function blockedEmployerReason() {
  return null;
}

const US_RE = /\b(united states|usa|u\.s\.a\.?|u\.s\.|us)\b/i;
const CANADA_RE =
  /\b(canada|canadian|ontario|quebec|british columbia|alberta|manitoba|saskatchewan|nova scotia|new brunswick|newfoundland|prince edward|toronto|vancouver|montreal|ottawa|calgary|edmonton|winnipeg|halifax|victoria\s*bc)\b/;
const OTHER_REGION_RE = new RegExp(
  [
    "\\buk\\b",
    "united kingdom",
    "england",
    "scotland",
    "wales",
    "london",
    "germany",
    "berlin",
    "munich",
    "france",
    "paris",
    "\\bindia\\b",
    "bangalore",
    "bengaluru",
    "hyderabad",
    "\\bpune\\b",
    "chennai",
    "mumbai",
    "delhi",
    "noida",
    "gurgaon",
    "gurugram",
    "emea",
    "\\beu\\b",
    "\\beurope\\b",
    "apac",
    "australia",
    "sydney",
    "melbourne",
    "netherlands",
    "amsterdam",
    "spain",
    "madrid",
    "barcelona",
    "brazil",
    "mexico",
    "latam",
    "latin america",
    "poland",
    "warsaw",
    "ireland",
    "dublin",
    "philippines",
    "manila",
    "singapore",
    "\\buae\\b",
    "dubai",
    "portugal",
    "lisbon",
    "romania",
    "bucharest",
    "sweden",
    "stockholm",
    "switzerland",
    "zurich",
    "new zealand",
    "pakistan",
    "nigeria",
    "lagos",
    "argentina",
    "colombia",
    "chile",
    "peru",
    "south africa",
    "israel",
    "tel aviv",
    "japan",
    "tokyo",
    "korea",
    "seoul",
  ].join("|"),
  "i"
);

/** Explicit non-US residency / eligibility phrases in a JD. */
const NON_US_RESIDENCY_RE =
  /\b(must|should|need to|required to|candidates? (must |should )?(be|live|reside|based)|based|located|living|residing|work(?:ing)? from|eligible (only )?in|open (only )?to)\b[^\n.]{0,80}\b(uk|united kingdom|canada|india|europe|emea|apac|latam|eu\b|germany|france|australia|philippines|singapore|uae|dubai|pakistan|nigeria|brazil|mexico|poland|ireland|netherlands|spain|portugal|romania)\b/i;

/**
 * Built In-style "Remote, &lt;place&gt;" where place is a foreign country/city
 * without a US marker. Multi-location / anywhere stay eligible.
 */
export function isNonUsRemotePlace(location) {
  const m = String(location || "").match(/^Remote,\s*(.+)$/i);
  if (!m) return false;
  const place = m[1];
  if (US_RE.test(place.toLowerCase())) return false;
  if (/\blocations?\b|anywhere|worldwide|north america|americas/i.test(place)) {
    return false;
  }
  return true;
}

/**
 * US remote only. Drop Canada-only and other-region-only postings.
 * "US or Canada" still counts as US-eligible. Empty / bare Remote /
 * Worldwide kept when no non-US restriction appears in location, title, or JD
 * (policy A). Dice/JobRight searches are already US-scoped.
 * @param {string} [location]
 * @param {string} [title]
 * @param {string} [description]
 */
export function isUsFriendlyLocation(location, title = "", description = "") {
  if (isNonUsRemotePlace(location)) return false;

  const locTitle = `${location || ""} ${title || ""}`.toLowerCase().trim();
  const desc = String(description || "")
    .slice(0, 4000)
    .toLowerCase();
  if (!locTitle && !desc) return true;

  if (locTitle) {
    const locHasUs = US_RE.test(locTitle);
    if (CANADA_RE.test(locTitle) && !locHasUs) return false;
    if (OTHER_REGION_RE.test(locTitle) && !locHasUs) return false;
    if (locHasUs) return true;
  }

  if (desc) {
    if (
      NON_US_RESIDENCY_RE.test(desc) &&
      !US_RE.test(desc) &&
      !US_RE.test(locTitle)
    ) {
      return false;
    }
  }

  if (locTitle) {
    if (
      /\b(worldwide|anywhere|global|north america|americas)\b/.test(locTitle) &&
      !/\b(emea|europe|india|uk[- ]only|latam|apac)\b/.test(locTitle)
    ) {
      return true;
    }
    if (
      /^remote\b/.test(locTitle) &&
      !OTHER_REGION_RE.test(locTitle) &&
      !CANADA_RE.test(locTitle)
    ) {
      return true;
    }
  }

  return true;
}

export function stripHtml(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Remote-only: keep fully remote roles, drop hybrid and on-site.
 */
export function isRemoteArrangement(workArrangement) {
  const w = String(workArrangement || "").toLowerCase().trim();
  if (!w) return true;
  if (/\bhybrid\b|remote[\s-]?hybrid|hybrid[\s-]?remote/.test(w)) return false;
  if (/on[-\s]?site|onsite|in[-\s]?office|in[-\s]?person/.test(w)) return false;
  return /\bremote\b|\btelecommute\b|\bwfh\b|\bwork from home\b/.test(w);
}

export function inferArrangementFromText(...parts) {
  const blob = parts.map((p) => String(p || "")).join(" ").toLowerCase();
  if (!blob.trim()) return "";
  if (/\bhybrid\b|remote[\s-]?hybrid|hybrid[\s-]?remote/.test(blob)) return "Hybrid";
  if (/on[-\s]?site|onsite|in[-\s]?office|in[-\s]?person/.test(blob)) return "Onsite";
  if (/\bremote\b|\btelecommute\b|\bwfh\b|\bwork from home\b/.test(blob)) {
    return "Remote";
  }
  return "";
}

export function hasHybridOrOnsiteSignal(job) {
  const blob = `${job?.title || ""} ${job?.work_arrangement || ""} ${String(
    job?.description || ""
  ).slice(0, 4000)}`.toLowerCase();
  if (!blob.trim()) return false;
  if (/\bhybrid\b|remote[\s-]?hybrid|hybrid[\s-]?remote/.test(blob)) return true;
  if (/\b\d+\s*days?\s*(per|a|each)?\s*(week|in)\s*(in[\s-]?)?(the\s+)?(office|person)/.test(blob)) {
    return true;
  }
  if (
    /\b(must|required to|expect(?:ed)? to)\s+(be\s+)?(in[\s-]?office|on[\s-]?site|come\s+into\s+(the\s+)?office)/.test(
      blob
    )
  ) {
    return true;
  }
  if (
    /\b(office[\s-]?based|on[\s-]?site\s+only|in[\s-]?person\s+only|not\s+remote)\b/.test(
      blob
    )
  ) {
    return true;
  }
  return false;
}

export function isExpiredPosting(text) {
  return /this job is no longer available|no longer accepting applications|this (job|position|posting) (has expired|is expired|has been filled|is closed)|job (posting )?(has )?expired|position has been filled|no longer posted|this posting is no longer/i.test(
    String(text || "")
  );
}

export function captureRuleReason(job) {
  if (!job) return "empty";
  const employerReason = blockedEmployerReason(job.organization);
  if (employerReason) return employerReason;
  if (!isRemoteArrangement(job.work_arrangement)) return "not remote";
  if (hasHybridOrOnsiteSignal(job)) return "not remote";
  if (!isUsFriendlyLocation(job.location, job.title, job.description)) {
    return "location not US";
  }
  if (!containsFullStack(job.title, job.description)) {
    return "low Full Stack relevance";
  }
  if (isLinkedinLink(job.url)) {
    return "LinkedIn URL excluded";
  }
  return null;
}

export function matchesCaptureRule(job) {
  return captureRuleReason(job) == null;
}

export function filterFullStackJobs(jobs) {
  return (jobs || []).filter((j) => matchesCaptureRule(j));
}

export function isLinkedinLink(...links) {
  return links.some((l) => /linkedin\.com/i.test(String(l || "")));
}

export function parsePostedDate(value, now = new Date()) {
  if (value == null || value === "") return null;

  if (typeof value === "number" || /^\d+$/.test(String(value).trim())) {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return null;
    const ms = String(Math.trunc(n)).length <= 10 ? n * 1000 : n;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const s = String(value).trim().toLowerCase();

  if (/(^|\b)(just posted|today|moments? ago|minutes? ago|hours? ago|<\s*1\s*day)/.test(s)) {
    return now;
  }
  if (/\byesterday\b/.test(s)) {
    return new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  const rel = s.match(/(\d+)\+?\s*(hour|day|week|month|year)s?\s*ago/);
  if (rel) {
    const qty = Number(rel[1]);
    const unitMs = {
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000,
      year: 365 * 24 * 60 * 60 * 1000,
    }[rel[2]];
    return new Date(now.getTime() - qty * unitMs);
  }

  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : new Date(parsed);
}

export function isWithinRecentDays(value, days, now = new Date()) {
  const d = parsePostedDate(value, now);
  if (!d) return null;
  const ageMs = now.getTime() - d.getTime();
  if (ageMs < 0) return true;
  return ageMs <= days * 24 * 60 * 60 * 1000;
}

export function isRecentJob(job, days, now = new Date()) {
  if (!job) return false;
  const byPosted = isWithinRecentDays(job.date_posted, days, now);
  if (byPosted !== null) return byPosted;
  const bySeen = isWithinRecentDays(job.first_seen_at, days, now);
  if (bySeen !== null) return bySeen;
  return true;
}
