/**
 * Regression checks for US-remote Full Stack / Full Stack AI capture filters.
 * Run: npm run test:filter
 */
import assert from "node:assert/strict";
import {
  captureRuleReason,
  containsFullStack,
  looksFullStackTitle,
  matchesCaptureRule,
} from "../src/filter.js";

function job(overrides = {}) {
  return {
    title: "Full Stack Engineer",
    description: "Build React UIs and Node.js APIs.",
    organization: "Acme",
    work_arrangement: "Remote",
    location: "United States",
    url: "https://example.com/jobs/1",
    ...overrides,
  };
}

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ok  ${name}`);
  } catch (err) {
    console.error(`  FAIL ${name}`);
    console.error(`       ${err.message}`);
    process.exitCode = 1;
  }
}

console.log("titles");
check("keeps Full Stack Engineer", () => {
  assert.equal(looksFullStackTitle("Full Stack Engineer"), true);
  assert.equal(containsFullStack("Full Stack Engineer", ""), true);
});
check("keeps Full Stack AI Engineer", () => {
  assert.equal(containsFullStack("Full Stack AI Engineer", ""), true);
});
check("keeps AI Full Stack Developer", () => {
  assert.equal(containsFullStack("AI Full Stack Developer", ""), true);
});
check("keeps MERN Developer", () => {
  assert.equal(containsFullStack("MERN Developer", ""), true);
});
check("keeps Next.js Full Stack", () => {
  assert.equal(containsFullStack("Next.js Full Stack Engineer", ""), true);
});
check("keeps generic SWE when JD is frontend + backend", () => {
  assert.equal(
    containsFullStack(
      "Software Engineer",
      "You will own React components and Node REST APIs."
    ),
    true
  );
});
check("drops generic SWE with no full-stack JD", () => {
  assert.equal(
    containsFullStack("Software Engineer", "Maintain internal Java services."),
    false
  );
});
check("drops frontend-only React developer", () => {
  assert.equal(
    containsFullStack("React Developer", "Build React components and CSS."),
    false
  );
});
check("keeps frontend title when JD is full stack", () => {
  assert.equal(
    containsFullStack(
      "Frontend Engineer",
      "This is a full stack role using React and Node.js APIs."
    ),
    true
  );
});
check("drops backend-only Node developer", () => {
  assert.equal(
    containsFullStack("Backend Engineer", "Design Node.js microservices."),
    false
  );
});
check("drops data scientist without full-stack work", () => {
  assert.equal(
    containsFullStack(
      "Data Scientist",
      "Train models with Python, PyTorch, and SQL."
    ),
    false
  );
});
check("drops recruiter titles", () => {
  assert.equal(looksFullStackTitle("Technical Recruiter"), false);
  assert.equal(containsFullStack("Technical Recruiter", "Full stack hiring."), false);
});
check("lone ChatGPT mention is not enough for SWE", () => {
  assert.equal(
    containsFullStack(
      "Software Engineer",
      "Familiarity with ChatGPT is a plus. Backend Python services."
    ),
    false
  );
});

console.log("capture rules");
check("keeps remote US Full Stack job", () => {
  assert.equal(matchesCaptureRule(job()), true);
});
check("drops hybrid", () => {
  assert.equal(
    captureRuleReason(job({ work_arrangement: "Hybrid" })),
    "not remote"
  );
});
check("drops on-site JD signal", () => {
  assert.equal(
    captureRuleReason(
      job({ description: "Must be on-site 5 days in office. React and Node." })
    ),
    "not remote"
  );
});
check("drops India-only remote", () => {
  assert.equal(
    captureRuleReason(job({ location: "Remote, India" })),
    "location not US"
  );
});
check("drops LinkedIn URL", () => {
  assert.equal(
    captureRuleReason(job({ url: "https://www.linkedin.com/jobs/view/123" })),
    "LinkedIn URL excluded"
  );
});
check("drops low Full Stack relevance", () => {
  assert.equal(
    captureRuleReason(
      job({
        title: "Account Executive",
        description: "Sell our React product.",
      })
    ),
    "low Full Stack relevance"
  );
});

if (!process.exitCode) {
  console.log(`\n${passed} checks passed`);
} else {
  console.error(`\n${passed} checks passed, some failed`);
}
