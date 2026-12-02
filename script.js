/* =========================================================
   YOUR CONTACT DETAILS: fill these in, then save.
   - whatsapp: your number in international format, digits only.
     Example: 0821234567 becomes "27821234567"
   - email: the address clients should write to.
   Leave a value as "" to hide that option for now.
   ========================================================= */
const CONTACT = {
  whatsapp: "27710335227",
  email: "otengdigital@gmail.com",
};

/* ---------- Contact buttons ---------- */
(function setUpContactButtons() {
  const greeting = "Hi Oteng, I found your website and I'd like a quote for a website";

  document.querySelectorAll("[data-whatsapp]").forEach((el) => {
    if (!CONTACT.whatsapp) return; // stays as a link to the contact section
    const pkg = el.dataset.package;
    const text = pkg ? `${greeting} (${pkg} package).` : `${greeting}.`;
    el.href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
    el.target = "_blank";
    el.rel = "noopener";
  });

  document.querySelectorAll("[data-email]").forEach((el) => {
    if (!CONTACT.email) {
      el.hidden = true;
      return;
    }
    el.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Website quote")}`;
  });

  document.querySelectorAll("[data-email-text]").forEach((el) => {
    if (!CONTACT.email) return;
    el.textContent = "Or email me directly at ";
    const strong = document.createElement("strong");
    strong.textContent = CONTACT.email;
    el.appendChild(strong);
    el.hidden = false;
  });
})();

/* ---------- Mobile menu ---------- */
(function setUpMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
})();

/* ---------- Gentle fade-in as you scroll ---------- */
(function setUpReveal() {
  const items = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -10% 0px" }
  );
  items.forEach((el) => observer.observe(el));
})();

/* ---------- Cards in the same row appear one after another ---------- */
(function staggerReveals() {
  const groups = document.querySelectorAll(".grid, .steps, .faq, #work .container");
  groups.forEach((group) => {
    group.querySelectorAll(":scope > .reveal, :scope > * > .reveal").forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i, 5) * 90}ms`;
      // once it has appeared, remove the delay so hover effects stay snappy
      el.addEventListener("transitionend", () => { el.style.transitionDelay = ""; }, { once: true });
    });
  });
})();

/* ---------- Scrolling strip: pause / play button ---------- */
(function setUpMarquee() {
  const marquee = document.querySelector(".marquee");
  const toggle = marquee && marquee.querySelector(".marquee-toggle");
  if (!toggle) return;
  toggle.addEventListener("click", () => {
    const paused = marquee.classList.toggle("is-paused");
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute("aria-label", paused ? "Play scrolling list" : "Pause scrolling list");
  });
})();

/* ---------- "How it works": draw the connecting line when visible ---------- */
(function setUpStepLine() {
  const steps = document.querySelector(".steps.draw-line");
  if (!steps) return;
  if (!("IntersectionObserver" in window)) {
    steps.classList.add("is-drawn");
    return;
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      steps.classList.add("is-drawn");
      observer.disconnect();
    }
  }, { threshold: 0.4 });
  observer.observe(steps);
})();

/* ---------- Floating WhatsApp button: show after the hero, hide at the contact section ---------- */
(function setUpFloatingWhatsApp() {
  const btn = document.querySelector(".float-wa");
  const hero = document.querySelector(".hero");
  const contact = document.getElementById("contact");
  if (!btn || !hero || !("IntersectionObserver" in window)) {
    if (btn) btn.classList.add("is-shown");
    return;
  }
  let heroVisible = true;
  let contactVisible = false;
  const update = () => btn.classList.toggle("is-shown", !heroVisible && !contactVisible);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
  if (contact) {
    new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; update(); }, { threshold: 0.3 }).observe(contact);
  }
})();

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
