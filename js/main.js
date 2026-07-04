/* ==========================================================================
   XP Fire Protection — Site scripts
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Sticky header shadow ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile nav ---------- */
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && "IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString() + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      if (prefersReducedMotion) {
        el.textContent = target.toLocaleString() + suffix;
      } else {
        requestAnimationFrame(step);
      }
    };
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            cio.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq__item").forEach((item) => {
    const btn = item.querySelector(".faq__q");
    const panel = item.querySelector(".faq__a");
    if (!btn || !panel) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      // close others in the same group
      item.closest(".faq")?.querySelectorAll(".faq__item.is-open").forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".faq__a").style.maxHeight = null;
        other.querySelector(".faq__q").setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        panel.style.maxHeight = panel.scrollHeight + "px";
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Services page: scroll-spy for side nav ---------- */
  const serviceLinks = document.querySelectorAll(".service-nav a");
  const serviceBlocks = document.querySelectorAll(".service-block");
  if (serviceLinks.length && serviceBlocks.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            serviceLinks.forEach((l) =>
              l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id)
            );
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    serviceBlocks.forEach((b) => spy.observe(b));
  }

  /* ---------- Contact form (front-end only) ---------- */
  const form = document.querySelector("#contactForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      // NOTE: connect this to your form handler / email service (e.g. Formspree,
      // Netlify Forms, or your own backend) before going live.
      form.querySelector(".form-success")?.classList.add("is-visible");
      form.reset();
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ==========================================================================
     Home hero — rising ember / suppression particle animation
     Embers drift upward from the base of the hero and are progressively
     "extinguished" (fade to smoke-grey and dissolve) as they rise — a subtle
     nod to detection + suppression. Water-mist particles occasionally fall.
     ========================================================================== */
  const canvas = document.getElementById("emberCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let width, height, dpr;
    let embers = [];
    let mist = [];
    let running = true;

    const EMBER_COLORS = [
      [255, 122, 61],   // flame orange
      [232, 73, 29],    // flame red
      [255, 179, 71],   // amber
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnEmber() {
      const color = EMBER_COLORS[(Math.random() * EMBER_COLORS.length) | 0];
      embers.push({
        x: Math.random() * width,
        y: height + 10,
        r: 1 + Math.random() * 2.6,
        vy: 0.4 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.5,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.008 + Math.random() * 0.02,
        life: 0,
        color,
        // each ember gets "suppressed" at a random altitude band (top 30–65%)
        extinguishAt: height * (0.3 + Math.random() * 0.35),
      });
    }

    function spawnMist(x, y) {
      for (let i = 0; i < 3; i++) {
        mist.push({
          x: x + (Math.random() - 0.5) * 8,
          y,
          r: 0.6 + Math.random() * 1.2,
          vy: 0.5 + Math.random() * 0.8,
          alpha: 0.5,
        });
      }
    }

    function tick() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      const maxEmbers = Math.min(70, Math.floor(width / 18));
      if (embers.length < maxEmbers && Math.random() < 0.5) spawnEmber();

      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.life++;
        e.sway += e.swaySpeed;
        e.x += e.vx + Math.sin(e.sway) * 0.35;
        e.y -= e.vy;

        // distance into the "suppression zone"
        const fade = e.y < e.extinguishAt
          ? Math.max(0, 1 - (e.extinguishAt - e.y) / 90)
          : 1;

        if (fade <= 0.02) {
          if (Math.random() < 0.25) spawnMist(e.x, e.y);
          embers.splice(i, 1);
          continue;
        }

        const flicker = 0.75 + Math.sin(e.life * 0.15 + e.sway) * 0.25;
        const [r, g, b] = e.color;
        // desaturate toward smoke-grey as the ember is suppressed
        const cr = r + (150 - r) * (1 - fade);
        const cg = g + (150 - g) * (1 - fade);
        const cb = b + (155 - b) * (1 - fade);

        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 4);
        glow.addColorStop(0, `rgba(${cr},${cg},${cb},${0.55 * fade * flicker})`);
        glow.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${0.9 * fade * flicker})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.y += m.vy;
        m.alpha -= 0.008;
        if (m.alpha <= 0) { mist.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(154, 190, 255, ${m.alpha * 0.5})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(tick);
    }

    // pause when the hero is off-screen to save battery
    const heroObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const wasRunning = running;
        running = entry.isIntersecting;
        if (running && !wasRunning) requestAnimationFrame(tick);
      });
    });
    heroObserver.observe(canvas);

    window.addEventListener("resize", resize);
    resize();
    requestAnimationFrame(tick);
  }
})();
