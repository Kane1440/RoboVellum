// The website ID identifies a public collector, never an account/API key.
const site = "42c5f2a8-81cd-40a1-9f6b-a99cac9dbba4";
const base = "/RoboVellum/";
function enabled() {
  if (
    location.origin !== "https://kane1440.github.io" ||
    !location.pathname.startsWith(base) ||
    navigator.globalPrivacyControl ||
    ["1", "yes"].includes(navigator.doNotTrack)
  )
    return false;
  try {
    return !localStorage.getItem("umami.disabled");
  } catch {
    return false;
  }
}

function loadTracker() {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://cloud.umami.is/script.js";
    script.referrerPolicy = "no-referrer";
    script.dataset.websiteId = site;
    // The app reports only successfully rendered routes, including hash changes.
    script.dataset.autoTrack = "false";
    script.dataset.autoPageview = "false";
    script.dataset.doNotTrack = "true";
    script.onload = () => resolve(window.umami);
    script.onerror = () => resolve(null);
    document.head.append(script);
  });
}

function source() {
  try {
    const ref = new URL(document.referrer);
    if (
      ["http:", "https:"].includes(ref.protocol) &&
      ref.origin !== location.origin
    )
      return ref.origin + "/";
  } catch {
    // Direct visit.
  }
  return "";
}

function campaign() {
  const query = new URLSearchParams(location.search);
  const tags = new URLSearchParams();
  for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
    const value = query.get(key);
    if (value && /^[a-z0-9._-]{1,64}$/i.test(value)) tags.set(key, value);
  }
  return tags.size ? "?" + tags : "";
}

let ready, current;
function track(payload) {
  ready ??= loadTracker();
  ready
    .then((umami) => umami?.track((defaults) => ({ ...defaults, ...payload })))
    .catch(() => {}); // Content and navigation must work if analytics is blocked.
}

const counter = "https://api.counterapi.dev/v2/zhujhs-team-6653/robovellum-pv";
let total;
function renderTotal() {
  const el = document.querySelector("[data-pv]");
  if (!el || total === undefined) return;
  el.querySelector("b").textContent = total.toLocaleString("en-US");
  el.hidden = false;
}

async function countView() {
  try {
    // The edge can cache GET /up for hours despite cache: "no-store".
    // Use a fresh, unpersisted cache key, unrelated to any page or visitor.
    const request = new URL(counter + "/up");
    request.searchParams.set("r", Math.random().toString(36).slice(2));
    const response = await fetch(request, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      keepalive: true,
    });
    if (!response.ok) return;
    const { data } = await response.json();
    // CounterAPI batches writes. Ignore delayed, older responses.
    if (Number.isSafeInteger(data?.up_count) && data.up_count >= 0) {
      total = Math.max(total ?? 0, data.up_count);
      renderTotal();
    }
  } catch {
    // Use the last confirmed value or leave the counter hidden.
  }
}

export function pageView(path) {
  if (!enabled()) return;
  renderTotal();
  if (current?.path === path) return;
  countView();
  // Keep fragment routes navigable from Umami reports.
  const url = base + (current ? "" : campaign()) + "#/" + path;
  const referrer = current ? current.url : source();
  const title = document.title;
  current = { path, url, title, referrer };
  track({ url, title, referrer });
}

export function starClick() {
  if (!current || !enabled()) return;
  const { url, title, referrer } = current;
  track({ url, title, referrer, name: "github-star-click" });
}
