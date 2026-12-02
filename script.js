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
  const calculator = document.getElementById("calculator");
  let heroVisible = true;
  let contactVisible = false;
  let calcVisible = false;
  const update = () => btn.classList.toggle("is-shown", !heroVisible && !contactVisible && !calcVisible);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; update(); }).observe(hero);
  if (contact) {
    new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; update(); }, { threshold: 0.3 }).observe(contact);
  }
  // the calculator has its own WhatsApp button, so keep the corner free there
  if (calculator) {
    new IntersectionObserver(([e]) => { calcVisible = e.isIntersecting; update(); }).observe(calculator);
  }
})();

/* ---------- Price calculator ----------
   To change prices, edit the data-price numbers in index.html
   (and EXTRA_PAGE_PRICE below).
*/
(function setUpCalculator() {
  const form = document.getElementById("calc-form");
  if (!form) return;

  const EXTRA_PAGE_PRICE = 450;
  const MAX_EXTRA_PAGES = 10;

  const linesEl = document.getElementById("summary-lines");
  const totalEl = document.getElementById("calc-total");
  const monthlyEl = document.getElementById("calc-monthly");
  const depositEl = document.getElementById("calc-deposit");
  const sendBtn = document.getElementById("calc-send");
  const pagesRow = document.getElementById("pages-row");
  const pagesHint = document.getElementById("pages-hint");
  const pagesOut = document.getElementById("pages-count");
  const [minusBtn, plusBtn] = pagesRow.querySelectorAll(".stepper-btn");
  let extraPages = 0;
  let lastTotal = null;

  const rand = (n) => "R" + n.toLocaleString("en-US");

  function addLine(label, amount) {
    const li = document.createElement("li");
    const a = document.createElement("span");
    const b = document.createElement("span");
    a.textContent = label;
    b.textContent = amount;
    li.append(a, b);
    linesEl.appendChild(li);
  }

  function update() {
    const pkg = form.querySelector('input[name="package"]:checked');
    const isStarter = pkg.value === "starter";

    // Starter is a one-page site, so extra pages only apply to bigger packages
    if (isStarter) extraPages = 0;
    pagesRow.classList.toggle("is-disabled", isStarter);
    pagesHint.textContent = isStarter
      ? "Choose Business or Online Shop to add pages"
      : "Beyond the pages in your package";
    minusBtn.disabled = isStarter || extraPages === 0;
    plusBtn.disabled = isStarter || extraPages >= MAX_EXTRA_PAGES;
    pagesOut.textContent = String(extraPages);

    linesEl.textContent = "";
    const pkgPrice = Number(pkg.dataset.price);
    let total = pkgPrice;
    addLine(`${pkg.dataset.label} package`, rand(pkgPrice));

    const extras = [...form.querySelectorAll('input[name="extra"]:checked')];
    extras.forEach((x) => {
      const price = Number(x.dataset.price);
      total += price;
      addLine(x.dataset.label, rand(price));
    });

    if (extraPages > 0) {
      const price = extraPages * EXTRA_PAGE_PRICE;
      total += price;
      addLine(`${extraPages} extra page${extraPages > 1 ? "s" : ""}`, rand(price));
    }

    const care = document.getElementById("care").checked;
    monthlyEl.hidden = !care;
    monthlyEl.textContent = care ? "+ Website Care plan: R350/month" : "";

    totalEl.textContent = rand(total);
    depositEl.textContent = `Pay 50% (${rand(Math.round(total / 2))}) to start, the rest when you're happy.`;
    if (lastTotal !== null && lastTotal !== total) {
      totalEl.classList.remove("bump");
      void totalEl.offsetWidth; // restart the little "bump" animation
      totalEl.classList.add("bump");
    }
    lastTotal = total;

    // Build the WhatsApp message
    const parts = [
      "Hi Oteng, I used the price calculator on your website.",
      `Package: ${pkg.dataset.label} (${rand(pkgPrice)})`,
    ];
    if (extras.length) parts.push(`Extras: ${extras.map((x) => x.dataset.label).join(", ")}`);
    if (extraPages > 0) parts.push(`Extra pages: ${extraPages}`);
    if (care) parts.push("Website Care plan: yes (R350/month)");
    parts.push(`Estimated total: ${rand(total)}`);
    parts.push("Can we chat about my website?");

    if (CONTACT.whatsapp) {
      sendBtn.href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(parts.join("\n"))}`;
      sendBtn.target = "_blank";
      sendBtn.rel = "noopener";
    }
  }

  form.addEventListener("change", update);
  pagesRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".stepper-btn");
    if (!btn || btn.disabled) return;
    extraPages = Math.min(MAX_EXTRA_PAGES, Math.max(0, extraPages + Number(btn.dataset.step)));
    update();
  });

  update();
})();

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
