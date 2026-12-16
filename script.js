/* ============================================================
   Marcos Cherem, portfolio interactions and content
   ============================================================ */

/* ---------- THEME ---------- */
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const saved = localStorage.getItem("theme");
if (saved) root.setAttribute("data-theme", saved);
toggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  themeLinkedInBadge(next);
});

/* ---------- LINKEDIN BADGE THEMING ----------
   LinkedIn's profile.js only themes a badge once, at render time, so the toggle cannot
   restyle the existing iframe. Instead we keep the original markup and, on each flip,
   swap in a fresh unrendered copy carrying the other data-theme and re-run LIRenderAll.
   The badge in index.html is data-theme="dark" (the site default); the first call below
   corrects it for a returning visitor on light before profile.js loads at the page foot. */
const liBadgeMarkup = (document.querySelector(".LI-profile-badge") || {}).outerHTML;

function themeLinkedInBadge(theme) {
  const current = document.querySelector(".LI-profile-badge");
  if (!current || !liBadgeMarkup) return;
  if (current.getAttribute("data-theme") === theme) return;

  if (!current.hasAttribute("data-rendered")) {
    // profile.js has not touched it yet, so the attribute alone is enough.
    current.setAttribute("data-theme", theme);
    return;
  }
  const holder = document.createElement("div");
  holder.innerHTML = liBadgeMarkup;
  const fresh = holder.firstElementChild;
  fresh.setAttribute("data-theme", theme);
  current.replaceWith(fresh);
  if (typeof window.LIRenderAll === "function") window.LIRenderAll();
  fitLinkedInBadge();
}

/* LinkedIn measures its iframe on load, before the stylesheet inside it applies, so it
   locks in a box wider than the card it holds (310px around a 250px card). The iframe is
   centred but the card is not, which reads as off-centre. Same-origin, so measure the real
   card and size the iframe to it, then keep watching it: fonts and styles inside the iframe
   settle late, and a fixed measurement taken too early would crop the card.

   The same pass drives which of the two states the section shows. The plain link is the
   markup's default so it survives JS being unavailable, and is hidden the moment this runs;
   it comes back only if LinkedIn's script has not delivered a badge within a few seconds,
   which is what a tracker blocker looks like. */
let liObserver = null;

function fitLinkedInBadge() {
  const contact = document.querySelector(".contact");
  if (!contact) return;
  contact.classList.add("li-pending");
  if (liObserver) liObserver.disconnect();

  const showLinkBy = Date.now() + 4000;
  const giveUpBy = Date.now() + 15000;

  const fit = (iframe, card) => {
    const box = card.getBoundingClientRect();
    if (!box.width || !box.height) return;
    // Two spare pixels: a font arriving late inside the iframe must not crop the card.
    iframe.style.width = Math.ceil(box.right) + 2 + "px";
    iframe.style.height = Math.ceil(box.bottom) + 2 + "px";
    contact.classList.add("li-has-badge");
    contact.classList.remove("li-blocked");
  };

  (function tick() {
    const iframe = document.querySelector(".LI-profile-badge iframe");
    const card = iframe && iframe.contentWindow.document.querySelector(".profile-badge");
    if (card) {
      fit(iframe, card);
      if (typeof ResizeObserver === "function") {
        liObserver = new ResizeObserver(() => fit(iframe, card));
        liObserver.observe(card);
        return;
      }
    } else if (Date.now() > showLinkBy) {
      contact.classList.add("li-blocked");
    }
    if (Date.now() < giveUpBy) setTimeout(tick, 200);
  })();
}

themeLinkedInBadge(root.getAttribute("data-theme") === "light" ? "light" : "dark");
fitLinkedInBadge();

/* ---------- NAV SHADOW ON SCROLL ---------- */
const nav = document.querySelector(".nav");
window.addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", window.scrollY > 20);
});

/* ---------- TYPED SUBTITLE ---------- */
const phrases = [
  "A Platform & Workplace Engineering Leader.",
  "A DevOps & Infrastructure Leader.",
  "A Platform Engineering Innovator.",
  "A Cloud & FinOps Strategist.",
  "An AI Infrastructure Builder.",
  "A Martial Artist.",
];
const typedEl = document.getElementById("typed");
let pi = 0, ci = 0, deleting = false;
function typeLoop() {
  const word = phrases[pi];
  typedEl.textContent = word.slice(0, ci);
  if (!deleting && ci < word.length) {
    ci++;
    setTimeout(typeLoop, 55);
  } else if (deleting && ci > 0) {
    ci--;
    setTimeout(typeLoop, 28);
  } else {
    if (!deleting) {
      deleting = true;
      setTimeout(typeLoop, 1600);
    } else {
      deleting = false;
      pi = (pi + 1) % phrases.length;
      setTimeout(typeLoop, 250);
    }
  }
}
typeLoop();

/* ---------- PROJECTS / FLAGSHIP WORK ---------- */
const projects = [
  {
    title: "Recovery & Resilience 🛡️",
    desc: "Leading disaster recovery and resilience at Funding Circle. Planned and co-led an end-to-end recovery exercise that walked every runbook in order and gave every gap it found an owner, with cross-region backup for the critical applications now in build and a full restore test to follow.",
    tags: ["Disaster Recovery", "AWS", "Resilience", "Risk Reporting"],
    meta: "Funding Circle · 2026",
  },
  {
    title: "Internal Developer Platform 🚀",
    desc: "Designed and shipped a self-serve Internal Developer Platform as an internal product for 200+ engineers, with golden paths and a service catalogue that cut platform-team ticket volume and sped up onboarding.",
    tags: ["IDP", "Golden Paths", "Terraform", "AWS"],
    meta: "Awin · 2025",
  },
  {
    title: "FinOps Cost Program 💰",
    desc: "Stood up a dedicated FinOps function that delivered $1.1M in cloud savings in 2025, plus a further $500K through vendor renegotiation and SaaS consolidation, by rightsizing, reserved instances, and killing idle spend.",
    tags: ["FinOps", "AWS Cost Explorer", "Vendor Strategy"],
    meta: "Awin · 2024–25",
  },
  {
    title: "LLM Triage → MCP Server 🤖",
    desc: "Built an internal LLM on Llama to auto-classify and route operational tickets, then evolved it into a Model Context Protocol server that exposes internal tooling to AI agents under governed, controlled access.",
    tags: ["Llama", "MCP", "AI Agents", "Python"],
    meta: "Awin · 2025",
  },
  {
    title: "Observability Modernisation 📊",
    desc: "Led the migration from Prometheus and Grafana to Datadog across 1,461 VMware VMs, 806 Docker containers, and AWS workloads, redesigning monitoring, logging, alerting, and tracing with service ownership across every team.",
    tags: ["Datadog", "SRE", "DORA", "Observability"],
    meta: "Awin",
  },
  {
    title: "AWS Landing Zone 🏗️",
    desc: "Designed and built the AWS landing zone from scratch: multi-account governance, security baselines, network topology, and hybrid connectivity from the Equinix data centre, all codified in Terraform and Terragrunt.",
    tags: ["AWS", "Terraform", "Terragrunt", "IaC"],
    meta: "Awin",
  },
  {
    title: "Zero-Trust & SASE 🔐",
    desc: "Replaced legacy VPN with a zero-trust posture using Palo Alto Prisma SASE, tied into IAM lifecycle, and ran endpoint and supply-chain security with CrowdStrike and Snyk inside an ISO 27001 aligned framework.",
    tags: ["SASE", "Zero Trust", "CrowdStrike", "ISO 27001"],
    meta: "Awin",
  },
  {
    title: "Elnath 🐂",
    desc: "AI job search that will not let you lie. I am building Elnath to productise the hiring pipeline I run on myself: profile, role discovery, tailored CVs and cover letters, interview prep, and negotiation. Its Honesty Engine is the point, refusing to invent experience or metrics, so the application stays the candidate sharpened rather than a bot hallucinating. In private testing with real candidates.",
    tags: ["Founder", "Honesty Engine", "LLM Pipeline", "Product"],
    meta: "Founder · Since 2026",
    link: "https://elnath.careers",
  },
  {
    title: "Elemental Stride 🏃",
    desc: "The same analytical rigour I bring to IT, applied to human performance. A science-backed wellness blog I founded, write, and grow, covering running, swimming, nutrition, recovery, and the wearable tech worth owning. Publishing weekly since April 2026.",
    tags: ["Founder", "Writer", "Health & Performance", "SEO Growth"],
    meta: "Founder and Editor · Since April 2026",
    link: "https://elementalstride.com",
  },
  {
    title: "Foodie! 🍲",
    desc: "An AI meal planner built for the Thermomix and Cookidoo, planning the week around recipes the machine can actually cook. Running locally for now and tuned to my own family's tastes, with a public version to follow.",
    tags: ["AI", "Meal Planning", "Thermomix", "Cookidoo"],
    meta: "Personal project · In build",
  },
  {
    title: "Martial Arts Instructor 🥋",
    desc: "Certified Freestyle Martial Arts instructor and 3rd Dan black belt, teaching classes in Buckingham and Towcester. Training since 2017 alongside my son, I qualified as an instructor in 2024 and am now working toward my 4th Dan black belt and grading examiner certification.",
    tags: ["3rd Dan Black Belt", "Chief Instructor", "Buckingham & Towcester"],
    meta: "Freestyle Martial Arts · Since 2017",
    link: "https://www.freestylemartialarts.com/buckingham",
  },
];

document.getElementById("cards").innerHTML = projects
  .map(
    (p) => `
    <article class="card reveal">
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div class="tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
      <div class="meta">${p.meta}</div>
      ${p.link ? `<a class="card-link" href="${p.link}" target="_blank" rel="noopener">View profile ↗</a>` : ""}
    </article>`
  )
  .join("");

/* ---------- SKILLS ---------- */
const skills = [
  "AWS", "Terraform", "Terragrunt", "Cloud Infrastructure as Code", "Docker",
  "GitHub Actions", "Datadog", "Ansible", "Chef", "Internal Developer Platforms",
  "FinOps", "SRE / DORA", "Palo Alto Prisma (SASE)", "CrowdStrike", "Snyk",
  "ISO 27001", "Zero Trust", "IAM Lifecycle", "Okta Identity Governance",
  "Disaster Recovery", "Cloud & AI Cost Governance", "Claude Enterprise", "Llama / LLMs",
  "MCP Servers (Model Context Protocol)", "Claude Code", "AI Vibecoding", "Python",
  "VMware", "Equinix", "M&A Integration", "Business Continuity",
  "Engineering Leadership", "Polyglot 🌍", "Star Citizen (3,000 hrs) 🚀", "Coffee ☕",
];
document.getElementById("pills").innerHTML = skills
  .map((s) => `<span class="pill reveal">${s}</span>`)
  .join("");

/* ---------- EXPERIENCE ---------- */
const experience = [
  {
    company: "Funding Circle",
    role: "Platform & Workplace Engineering Director",
    date: "Sep 2026 – Present",
    short:
      "Lead Cloud Platform, Enterprise Services, and Product Operations, about 20 people in London and Sofia through three managers, at a listed UK fintech lender. It is the first time the three teams have sat under one leader.",
    more:
      "Own the AWS platform and its direction, from the landing zone to the target architecture, and lead disaster recovery and resilience, reporting progress to the Technology Risk Committee. Hold the budget for the three teams, the AWS bill, and AI tooling, with cloud and AI cost run as a KPI. So far: built the case for a three-year AWS enterprise discount agreement, planned and co-led an end-to-end recovery exercise across every runbook, sponsored cross-region backup for the critical applications and Okta Identity Governance for time-limited access to sensitive data, started the first AWS Well-Architected review, and set up a single view of AI spend across Claude and Copilot.",
  },
  {
    company: "Awin",
    role: "Director of DevOps & IT Infrastructure",
    date: "Nov 2020 – Sep 2026",
    short:
      "Led a 24-person platform engineering organisation supporting 200+ developers on a hybrid AWS and Equinix estate, with a €4M budget.",
    more:
      "Unified Systems Engineering, Network Operations, and IT Operations into a single DevOps function; cut AWS infrastructure code drift from 25% to 0% with a periodic Terraform drift-detection service on ECS (one task per Terragrunt stack, plans consolidated, no-deletion drift auto-applied and the rest reported); delivered $1.6M in savings through FinOps and vendor strategy; shipped an Internal Developer Platform; built an LLM-to-MCP AI capability; co-authored the AI governance framework; and led M&A integration and due diligence for ShareASale and Singleview.",
  },
  {
    company: "Improbable",
    role: "Senior Technical Delivery Manager",
    date: "Sep 2019 – Mar 2020",
    short:
      "Delivered the Western launch of Nostos on the SpatialOS distributed simulation platform at this Series-B, $600M+ funded technology company.",
    more:
      "Aligned infrastructure scaling, engineering delivery, and partner coordination across distributed platform teams, and introduced Scaled Agile Framework practices into the Distributed Operating Platform unit to improve cross-team predictability.",
  },
  {
    company: "IPsoft",
    role: "R&D Senior Project Manager",
    date: "May 2017 – Sep 2019",
    short:
      "Directed European R&D delivery for the IPcenter and 1Desk enterprise AI and automation platforms.",
    more:
      "Coordinated engineering, product, and integration teams across European R&D sites; delivered integrations with Jira, ServiceNow, and customer CRM systems; and embedded GDPR and security review steps into the release process.",
  },
  {
    company: "Crytek",
    role: "Head of Network Operations",
    date: "Sep 2015 – Apr 2017",
    short:
      "Ran a globally distributed Network Operations Centre across 10+ locations, keeping live online services up for CryEngine titles.",
    more:
      "Structured follow-the-sun rotations and formal incident response, managed engineers in Frankfurt and Kiev, and cut latency and annual CDN, data centre, and cloud spend through vendor consolidation and renegotiation.",
  },
  {
    company: "European Central Bank (via Serco)",
    role: "Senior IT Project Manager",
    date: "Sep 2013 – Sep 2015",
    short:
      "Delivered enterprise-wide IT service management, monitoring, server automation, and vulnerability management in a highly regulated central-banking environment.",
    more:
      "Managed cross-vendor delivery teams, defined acceptance criteria against internal control frameworks, and sequenced changes with careful rollback planning to protect a regulated, low-latency financial estate.",
  },
  {
    company: "AIG (via Atos)",
    role: "Senior IT Project Manager",
    date: "Dec 2011 – Sep 2013",
    short:
      "Led AIG's global data centre consolidation into Fort Worth, Texas, migrating 250+ servers per weekend with no rollbacks.",
    more:
      "Created and standardised the go-live process across 30+ sites in two months, lifting migration throughput from 25 to 250+ servers per weekend, and built executive dashboards to track the programme for VPs and stakeholders.",
  },
  {
    company: "HSBC",
    role: "IT Operations Director, Unix",
    date: "Aug 2010 – Dec 2011",
    short:
      "Owned a 1,000+ Unix server estate behind the bank's core applications, with 40+ direct reports and 20+ Oracle consultants.",
    more:
      "Consolidated all Latin American data centres into a Tier 4 site in Mexico, virtualised the estate into a cloud-like environment, and refreshed average server age from 10 years to under 5 while improving high availability and disaster recovery.",
  },
  {
    company: "Nortel Networks",
    role: "Global Product Support Manager",
    date: "2008 – 2010",
    short:
      "Built a global product support organisation of about 110 engineers from scratch and led M&A due diligence and asset transition through Nortel's bankruptcy and sale.",
    more:
      "Stood up about ten teams across voice over IP, routing, and firewall specialisms in three to four months by hiring the managers first and having them hire beneath them, surpassed the previous team's metrics within three months, and kept performance and morale high through Chapter 11 headcount reductions while coordinating asset handovers with legal, finance, and acquiring entities.",
  },
  {
    company: "Thomson Reuters",
    role: "Data Center Operations Manager",
    date: "2006 – 2008",
    short:
      "Ran data centre operations for continuous customer service across networking, telecoms, and data security.",
    more:
      "Achieved 90% business continuity across the customer base, cut telecom cost 20% while improving reliability, implemented ITIL best practices, and stood up disaster-recovery infrastructure and RSA-secured VPN access.",
  },
];

document.getElementById("timeline").innerHTML = experience
  .map(
    (e) => `
    <div class="tl-item reveal">
      <span class="tl-dot"></span>
      <span class="tl-date">${e.date}</span>
      <div class="tl-card">
        <h3>${e.company}</h3>
        <div class="role">${e.role}</div>
        <p>${e.short}</p>
        <p class="more">${e.more}</p>
        <button class="read-more">read more ▾</button>
      </div>
    </div>`
  )
  .join("");

document.querySelectorAll(".read-more").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".tl-card");
    const open = card.classList.toggle("open");
    btn.textContent = open ? "read less ▴" : "read more ▾";
  });
});

/* ---------- REVEAL ON SCROLL ---------- */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
