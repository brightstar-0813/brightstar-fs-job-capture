/**
 * Client-side pre-filter (mirrors Node filter.js loosely).
 * Final gate remains matchesCaptureRule on the server.
 */
(function (g) {
  const Sf = (g.SfCapture = g.SfCapture || {});

  const FULL_STACK_TITLE_RE =
    /\b(full[\s-]?stack|fullstack|mern|mean|mevn)\b/i;
  const NEXT_STACK_TITLE_RE = /\bnext\.?js\b/i;
  const REACT_NODE_TITLE_RE =
    /\b((react|reactjs).{0,24}(node|nodejs|express|nest)|(node|nodejs|express|nest).{0,24}(react|reactjs))\b/i;
  const FULL_STACK_AI_TITLE_RE =
    /\b(?:(?:full[\s-]?stack|fullstack).{0,30}(?:ai|llm|genai|generative\s*ai|agentic)|(?:ai|llm|genai|generative\s*ai|agentic).{0,30}(?:full[\s-]?stack|fullstack))\b/i;
  const NON_ENG_TITLE_RE =
    /\b(account\s+executive|account\s+manager|sales\s+(representative|engineer|manager|director)|recruiter|recruiting|sourcer|customer\s+success|marketing\s+manager|product\s+manager|program\s+manager|project\s+manager|designer|ux\s+designer|ui\s+designer|writer|intern(?!al)|teacher|instructor)\b/i;
  const DATA_SCIENCE_TITLE_RE =
    /\b(data\s+scientist|data\s+engineer|ml\s+researcher|research\s+scientist|machine\s+learning\s+(scientist|researcher)|applied\s+scientist|analytics\s+engineer)\b/i;
  const FRONTEND_ONLY_TITLE_RE =
    /\b((front[\s-]?end|frontend|ui)\s+(engineers?|developers?)|react\s+(engineers?|developers?)|angular\s+(engineers?|developers?)|vue(?:\.?js)?\s+(engineers?|developers?))\b/i;
  const BACKEND_ONLY_TITLE_RE =
    /\b((back[\s-]?end|backend)\s+(engineers?|developers?)|node(?:\.?js)?\s+(engineers?|developers?)|python\s+(engineers?|developers?)|java\s+(engineers?|developers?)|go(?:lang)?\s+(engineers?|developers?))\b/i;
  const GENERIC_SWE_TITLE_RE =
    /\b(?:(?:software|application|web|product|platform)\s+(?:engineers?|developers?)|(?:engineers?|developers?)|(?:architects?|tech(?:nical)?\s+leads?)|(?:ai|llm|ml|genai|generative\s+ai|applied\s+ai|machine\s+learning)\s+(?:engineers?|developers?))\b/i;
  const FRONTEND_SIGNAL_RE =
    /\b(react(?:\.?js)?|next\.?js|vue(?:\.?js)?|angular|svelte|remix|typescript|javascript|html5?|css3?|front[\s-]?end|frontend|ui\s+(?:components?|development)|tailwind)\b/i;
  const BACKEND_SIGNAL_RE =
    /\b(node(?:\.?js)?|express|nest(?:js)?|python|django|flask|fastapi|java\b|spring(?:\s+boot)?|golang|\bgo\b|ruby|rails|php|laravel|\.net|c#|rest(?:ful)?\s*apis?|\bapis?\b|graphql|microservices|postgres(?:ql)?|mysql|mongodb|sql|back[\s-]?end|backend|server[\s-]?side)\b/i;
  const EXPLICIT_FULL_STACK_JD_RE =
    /\b(full[\s-]?stack|fullstack|front[\s-]?end\s+and\s+back[\s-]?end|frontend\s+and\s+backend|both\s+front[\s-]?end\s+and\s+back[\s-]?end)\b/i;

  const US_RE = /\b(united states|usa|u\.s\.a\.?|u\.s\.|\bus\b)\b/i;
  const CANADA_RE =
    /\b(canada|canadian|ontario|quebec|british columbia|alberta|manitoba|saskatchewan|nova scotia|new brunswick|newfoundland|prince edward|toronto|vancouver|montreal|ottawa|calgary|edmonton|winnipeg|halifax|victoria\s*bc)\b/i;
  const OTHER_REGION_RE =
    /\b(uk|united kingdom|england|scotland|wales|london|germany|berlin|munich|france|paris|india|bangalore|bengaluru|hyderabad|pune|chennai|mumbai|delhi|noida|gurgaon|gurugram|emea|eu\b|europe|apac|australia|sydney|melbourne|netherlands|amsterdam|spain|madrid|barcelona|brazil|mexico|latam|latin america|poland|warsaw|ireland|dublin|philippines|manila|singapore|uae|dubai|portugal|lisbon|romania|bucharest|sweden|stockholm|switzerland|zurich|new zealand|pakistan|nigeria|lagos|argentina|colombia|chile|peru|south africa|israel|tel aviv|japan|tokyo|korea|seoul)\b/i;
  const NON_US_RESIDENCY_RE =
    /\b(must|should|need to|required to|candidates? (must |should )?(be|live|reside|based)|based|located|living|residing|work(?:ing)? from|eligible (only )?in|open (only )?to)\b[^\n.]{0,80}\b(uk|united kingdom|canada|india|europe|emea|apac|latam|eu\b|germany|france|australia|philippines|singapore|uae|dubai|pakistan|nigeria|brazil|mexico|poland|ireland|netherlands|spain|portugal|romania)\b/i;

  function jobBlob(title, description) {
    return `${title || ""}\n${description || ""}`;
  }

  Sf.hasFullStackJdSignal = function hasFullStackJdSignal(title, description) {
    const blob = jobBlob(title, description);
    if (EXPLICIT_FULL_STACK_JD_RE.test(blob)) return true;
    return FRONTEND_SIGNAL_RE.test(blob) && BACKEND_SIGNAL_RE.test(blob);
  };

  Sf.isFullStackTitle = function isFullStackTitle(title) {
    const t = String(title || "");
    return (
      FULL_STACK_TITLE_RE.test(t) ||
      NEXT_STACK_TITLE_RE.test(t) ||
      REACT_NODE_TITLE_RE.test(t) ||
      FULL_STACK_AI_TITLE_RE.test(t)
    );
  };

  Sf.looksFullStackTitle = function looksFullStackTitle(title) {
    const t = String(title || "");
    if (!t.trim()) return true;
    if (Sf.isFullStackTitle(t)) return true;
    if (NON_ENG_TITLE_RE.test(t)) return false;
    if (DATA_SCIENCE_TITLE_RE.test(t)) return false;
    if (FRONTEND_ONLY_TITLE_RE.test(t) || BACKEND_ONLY_TITLE_RE.test(t)) {
      return true;
    }
    return GENERIC_SWE_TITLE_RE.test(t);
  };

  Sf.containsFullStack = function containsFullStack(title, description) {
    const t = String(title || "");
    const d = String(description || "");
    if (!t.trim()) return Sf.hasFullStackJdSignal(t, d);
    if (Sf.isFullStackTitle(t)) return true;
    if (NON_ENG_TITLE_RE.test(t)) return false;
    if (DATA_SCIENCE_TITLE_RE.test(t) && !Sf.hasFullStackJdSignal(t, d)) {
      return false;
    }
    if (!Sf.looksFullStackTitle(t)) return false;
    return Sf.hasFullStackJdSignal(t, d);
  };

  Sf.looksFullStackTitle = Sf.looksFullStackTitle;
  Sf.containsFullStack = Sf.containsFullStack;

  Sf.isBlockedEmployer = function isBlockedEmployer() {
    return false;
  };

  Sf.isNonUsRemotePlace = function isNonUsRemotePlace(location) {
    const m = String(location || "").match(/^Remote,\s*(.+)$/i);
    if (!m) return false;
    const place = m[1];
    if (US_RE.test(place)) return false;
    if (/\blocations?\b|anywhere|worldwide|north america|americas/i.test(place)) {
      return false;
    }
    return true;
  };

  Sf.isUsFriendlyLocation = function isUsFriendlyLocation(
    location,
    title,
    description
  ) {
    if (Sf.isNonUsRemotePlace(location)) return false;
    const locTitle = `${location || ""} ${title || ""}`.toLowerCase().trim();
    const desc = String(description || "")
      .slice(0, 4000)
      .toLowerCase();
    if (!locTitle && !desc) return true;
    if (locTitle) {
      const locHasUs = US_RE.test(locTitle);
      if (CANADA_RE.test(locTitle) && !locHasUs) return false;
      if (locHasUs) return true;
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
      if (OTHER_REGION_RE.test(locTitle)) return false;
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
    return true;
  };

  Sf.isRemoteArrangement = function isRemoteArrangement(workArrangement) {
    const w = String(workArrangement || "").toLowerCase().trim();
    if (!w) return true;
    if (/\bhybrid\b|remote[\s-]?hybrid|hybrid[\s-]?remote/.test(w)) return false;
    if (/on[-\s]?site|onsite|in[-\s]?office|in[-\s]?person/.test(w)) return false;
    return /\bremote\b|\btelecommute\b|\bwfh\b|\bwork from home\b/.test(w);
  };

  Sf.hasHybridOrOnsiteSignal = function hasHybridOrOnsiteSignal(job) {
    const blob = `${job?.title || ""} ${job?.work_arrangement || ""} ${String(
      job?.description || ""
    ).slice(0, 4000)}`.toLowerCase();
    if (!blob.trim()) return false;
    if (/\bhybrid\b|remote[\s-]?hybrid|hybrid[\s-]?remote/.test(blob)) return true;
    if (
      /\b\d+\s*days?\s*(per|a|each)?\s*(week|in)\s*(in[\s-]?)?(the\s+)?(office|person)/.test(
        blob
      )
    ) {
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
  };

  Sf.isLinkedinUrl = function isLinkedinUrl(url) {
    return /linkedin\.com/i.test(String(url || ""));
  };

  Sf.parsePostedDate = function parsePostedDate(value, now) {
    now = now || new Date();
    if (value == null || value === "") return null;
    if (typeof value === "number" || /^\d+$/.test(String(value).trim())) {
      const n = Number(value);
      if (!Number.isFinite(n) || n <= 0) return null;
      const ms = String(Math.trunc(n)).length <= 10 ? n * 1000 : n;
      const d = new Date(ms);
      return Number.isNaN(d.getTime()) ? null : d;
    }
    const s = String(value).trim().toLowerCase();
    if (
      /(^|\b)(just posted|today|moments? ago|minutes? ago|hours? ago|<\s*1\s*day)/.test(
        s
      )
    ) {
      return now;
    }
    if (/\byesterday\b/.test(s)) return new Date(now.getTime() - 864e5);
    const rel = s.match(/(\d+)\+?\s*(hour|day|week|month|year)s?\s*ago/);
    if (rel) {
      const unit = {
        hour: 36e5,
        day: 864e5,
        week: 6048e5,
        month: 2592e6,
        year: 31536e6,
      }[rel[2]];
      return new Date(now.getTime() - Number(rel[1]) * unit);
    }
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? null : new Date(parsed);
  };

  Sf.isWithinRecentDays = function isWithinRecentDays(value, days, now) {
    now = now || new Date();
    const d = Sf.parsePostedDate(value, now);
    if (!d) return null;
    const age = now.getTime() - d.getTime();
    if (age < 0) return true;
    return age <= days * 864e5;
  };

  Sf.isExpiredPosting = function isExpiredPosting(text) {
    return /no longer available|this job has expired|job has been filled|posting has expired|not accepting applications/i.test(
      String(text || "")
    );
  };

  Sf.looksBlockedPage = function looksBlockedPage(title, bodySnippet) {
    const t = `${title || ""}\n${bodySnippet || ""}`;
    return /just a moment|additional verification required|unusual traffic|verify you are (a )?human|cf-browser-verification|attention required|security verification|access denied|captcha|are you a robot/i.test(
      t
    );
  };

  Sf.looksLoginPage = function looksLoginPage(title, bodySnippet, href) {
    const h = String(href || "").toLowerCase();
    if (/\/(login|signin|sign-in|auth|account\/login)/i.test(h)) return true;
    const t = `${title || ""}\n${bodySnippet || ""}`.toLowerCase();
    return (
      /\bsign in\b/.test(t) &&
      /\b(password|email|continue with)\b/.test(t) &&
      !/\bjob\b/.test(t.slice(0, 200))
    );
  };

  Sf.dismissConsent = function dismissConsent(doc) {
    doc = doc || document;
    const selectors = [
      "#onetrust-accept-btn-handler",
      "button#accept-cookie-notification",
      'button[aria-label*="Accept" i]',
      'button[id*="accept" i]',
      'button[class*="accept" i]',
      'button[data-testid*="accept" i]',
    ];
    for (const sel of selectors) {
      const el = doc.querySelector(sel);
      if (el) {
        try {
          el.click();
          return true;
        } catch {
          /* ignore */
        }
      }
    }
    return false;
  };

  Sf.keepDomJob = function keepDomJob(job, recentDays) {
    if (!job?.id) return false;
    if (Sf.isLinkedinUrl(job.url)) return false;
    if (Sf.isExpiredPosting(`${job.title}\n${job.description}`)) return false;
    if (Sf.isBlockedEmployer(job.organization)) return false;
    if (
      !Sf.isRemoteArrangement(job.work_arrangement) ||
      Sf.hasHybridOrOnsiteSignal(job)
    ) {
      return false;
    }
    if (
      !Sf.isUsFriendlyLocation(job.location, job.title, job.description)
    ) {
      return false;
    }
    if (!Sf.containsFullStack(job.title, job.description)) return false;
    if (Sf.isWithinRecentDays(job.date_posted, recentDays) === false) {
      return false;
    }
    return true;
  };

  Sf.emptyJob = function emptyJob(source, extra) {
    return {
      id: "",
      title: "",
      organization: "",
      location: "",
      work_arrangement: "Remote",
      remote_restricted_to: "",
      experience_level: "",
      employment_type: "",
      salary_min: "",
      salary_max: "",
      salary_currency: "USD",
      salary_unit: "",
      key_skills: "",
      source,
      date_posted: "",
      url: "",
      description: "",
      ...(extra || {}),
    };
  };
})(typeof globalThis !== "undefined" ? globalThis : self);
