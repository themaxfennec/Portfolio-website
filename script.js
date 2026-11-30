"use strict";

/* =====================================================================
   YOUR PROJECTS: edit this list only.
   id       short unique name, no spaces (used in the URL: #projects/nas)
   title    project name
   date     when you did it
   summary  one line shown on the home page card
   tech     small tags shown on the card and the project page
   bullets  the "what I did" list on the project page
   image    optional: a picture file like "nas.png" (leave "" for placeholder)
   ===================================================================== */
const PROJECTS = [
  {
    id: "nas",
    title: "DIY NAS System",
    date: "Winter 2026",
    summary: "Raspberry Pi network storage with RAID 1 redundancy.",
    tech: ["Raspberry Pi", "OpenMediaVault", "SSH", "Linux"],
    bullets: [
      "Designed and deployed a Raspberry Pi-based NAS solution providing centralized home network storage.",
      "Installed and configured OpenMediaVault on a headless Raspberry Pi via SSH, troubleshooting network connectivity and permission issues for users during deployment.",
      "Configured a RAID 1 array across multiple drives to ensure zero-data-loss redundancy and high availability for network storage.",
      "Managed disk configuration, users, and permissions through a browser-based interface."
    ],
    image: "Assets/nas.png",
  },
  {
    id: "media-server",
    title: "DIY Media Server",
    date: "Spring 2026",
    summary: "Containerized media environment built with Docker Compose.",
    tech: ["Docker", "Docker Compose", "Git", "GitHub", "Linux"],
    bullets: [
      "Architecting a containerized media environment using Docker and Docker Compose on a Linux-based host.",
      "Leveraged Git and GitHub to source, modify, and deploy configuration files and automated indexing tools.",
      "Configuring persistent volumes and internal Docker networking to ensure data integrity and seamless container communication."
    ]
  },
  {
    id:"basic-agent",
    title: "Basic Agent",
    date:"Fall 2026",
    summary:"Basic agent that can be modified",
    tech: ["Langchain","Python","LLMs","API"],
    bullets:[
    "Built a reusable LLM agent template in Python with tools for reading files, writing files, and searching, so new capabilities can be added with minimal code changes.",
    "Used LangChain to define and register custom tools and connect the agent to an LLM provider through secure API-key configuration."
    ]
  }
];

const EMAIL = "fox38fen@gmail.com";

/* ---------- helpers ---------- */

// Escape text before it goes into innerHTML so project data can never inject markup.
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Only allow http(s) links so a typo like "javascript:..." can't sneak in.
const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "");

const pad = (n) => String(n).padStart(2, "0");

const chips = (list) => list.map((x) => `<span class="chip">${esc(x)}</span>`).join("");

const $ = (id) => document.getElementById(id);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- render ---------- */

function renderCards() {
  $("pcards").innerHTML = PROJECTS.map((p, i) => `
    <div class="card pc" data-p="${esc(p.id)}" role="link" tabindex="0" aria-label="Read more about ${esc(p.title)}">
      <span class="meta">PROJECT_${pad(i + 1)} · ${esc(p.date)}</span>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.summary)}</p>
      <div class="chips">${chips(p.tech)}</div>
      <span class="go">read_more →</span>
    </div>`).join("");
}

function renderDetails() {
  $("pdetail").innerHTML = PROJECTS.map((p, i) => {
    const pic = p.image
      ? `<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" style="width:100%;border:1px solid var(--line)">`
      : "";
    const href = safeUrl(p.link);
    const src = href
      ? `<div class="btns"><a class="btn" href="${esc(href)}" target="_blank" rel="noopener noreferrer">source ↗</a></div>`
      : "";
    return `
      <article class="proj" id="${esc(p.id)}">
        <div class="side"><div class="n">${pad(i + 1)}</div><div>${esc(p.date)}</div></div>
        <div>
          <h2>${esc(p.title)}</h2>
          <p style="color:var(--muted);margin:0 0 14px">${esc(p.summary)}</p>
          ${pic}
          <div class="blk"><h4>What I did</h4><ul>${p.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>
          <div class="blk"><h4>Tech</h4><div class="chips" style="margin:0">${chips(p.tech)}</div></div>
          ${src}
        </div>
      </article>`;
  }).join("");
}

/* ---------- routing ----------*/

const views = { home: $("v-home"), projects: $("v-projects") };
const main = $("main");
let current = null;

function parseHash() {
  const [page, id] = location.hash.replace(/^#/, "").split("/");
  return { view: page === "projects" ? "projects" : "home", id: id || "" };
}

function setView(name) {
  if (name === current) return false;
  current = name;
  for (const k in views) views[k].classList.toggle("on", k === name);
  document.querySelectorAll(".links button").forEach((b) => {
    const active = !!b.dataset.page && name === "projects";
    b.classList.toggle("on", active);
    if (active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  document.title = name === "projects" ? "Projects — Maxwell Remski" : "Maxwell Remski — Portfolio";
  return true;
}

function scrollToEl(el) {
  if (el) el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
  else window.scrollTo({ top: 0 });
}

function route() {
  const { view, id } = parseHash();
  const changed = setView(view);
  requestAnimationFrame(() => {
    if (view === "projects" && id) scrollToEl($(id));
    else if (changed) { window.scrollTo({ top: 0 }); main.focus({ preventScroll: true }); }
  });
}

function go(page, section) {
  const target = page === "projects" ? "projects" : "home";
  if (parseHash().view !== target || location.hash === "") location.hash = target; // fires hashchange -> route()
  else route();
  requestAnimationFrame(() => requestAnimationFrame(() => scrollToEl(section ? $(section) : null)));
}

function openProject(id) {
  location.hash = `projects/${id}`;
}

/* ---------- events ---------- */

document.addEventListener("click", (e) => {
  const card = e.target.closest("[data-p]");
  if (card) return openProject(card.dataset.p);
  const nav = e.target.closest("[data-go]");
  if (nav) go(nav.dataset.go, nav.dataset.s);
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const card = e.target.closest("[data-p]");
  if (!card) return;
  e.preventDefault();
  openProject(card.dataset.p);
});

window.addEventListener("hashchange", route);

$("cf").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const name = f.n.value.trim();
  const subject = `Portfolio message from ${name}`;
  const body = `${f.m.value.trim()}\n\n— ${name} (${f.e.value.trim()})`;
  $("cf-status").textContent = "Opening your email app…";
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

/* ---------- init ---------- */

$("year").textContent = new Date().getFullYear();
renderCards();
renderDetails();
route();
