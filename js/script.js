// Shared behaviour for all pages
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;

  /* Dark / light mode, remembered between pages */

  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {}
  root.dataset.theme =
    saved ||
    (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document.querySelector(".theme-toggle")?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
  });

  /* --------- Mobile hamburger menu --------- */

  // Toggle menu open/closed, and update toggle button text and aria-expanded
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.getElementById("menu");
  const setMenu = (open) => {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "✕" : "☰";
  };
  toggle?.addEventListener("click", () =>
    setMenu(!menu.classList.contains("open")),
  );
  menu?.addEventListener("click", (e) => {
    if (e.target.tagName === "A") setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  /* --------- Highlight Current page link + footer year --------- */
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* --------- Scroll-reveal animation --------- */
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("visible");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add("visible"));

  /* --------- Projects category filter --------- */

  // Filter buttons and projects are only present on the projects page
  const buttons = document.querySelectorAll(".filter-btn");
  const projects = document.querySelectorAll(".project");
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      projects.forEach((p) => {
        p.hidden = !(f === "all" || p.dataset.category === f);
        if (!p.hidden) p.classList.add("visible");
      });
    }),
  );

  /* --------- Contact form validation --------- */
  const form = document.getElementById("contact-form");
  if (form) {
    const status = document.getElementById("form-status");
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Returns an error message if the field is invalid, or an empty string if valid
    const check = (f) => {
      const v = f.value.trim();
      if (!v) return "This field is required.";
      if (f.minLength > 0 && v.length < f.minLength)
        return `Please enter at least ${f.minLength} characters.`;
      if (f.type === "email" && !emailRe.test(v))
        return "Please enter a valid email address.";
      return "";
    };

    // Show error message for a field, and return true if valid
    const show = (f) => {
      const msg = check(f);
      document.getElementById(f.id + "-err").textContent = msg;
      f.classList.toggle("invalid", !!msg);
      f.setAttribute("aria-invalid", String(!!msg));
      return !msg;
    };

    // Validate all fields on submit, and show confirmation if valid
    const fields = [...form.querySelectorAll("input, textarea")];
    fields.forEach((f) => f.addEventListener("blur", () => show(f)));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = fields.map(show); // true if valid
      if (ok.includes(false)) {
        status.textContent = ""; // clear status message
        fields[ok.indexOf(false)].focus(); // focus first invalid field
        return;
      }

      // No backend: show confirmation (connect Formspree/Netlify Forms here if needed)
      status.textContent = `Thanks, ${form.name.value.trim()}! Your message has been sent. I'll reply soon.`;
      form.reset();
    });
  }
});
