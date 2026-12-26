/**
 * Portfolio Interactive Script — Mohamed Ahmed Elazab
 * Pure Vanilla JavaScript (ES6+)
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileNav();
  initActiveNavAndScrollProgress();
  initScrollReveal();
  initSkillMeters();
  initSkillFilters();
  initProjectFilters();
  initProjectModal();
  initPlaceholderLinks();
  initContactForm();
  initCurrentYear();
});

/* --------------------------------------------------------------------------
   1. Dark / Light Theme Toggle with localStorage Persistence
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const THEME_KEY = "mohamed-elazab-portfolio-theme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");

  if (!toggleBtn) return;

  const applyTheme = (theme) => {
    const resolvedTheme = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", resolvedTheme);
    const isLight = resolvedTheme === "light";
    toggleBtn.setAttribute("aria-pressed", String(isLight));
    toggleBtn.setAttribute(
      "aria-label",
      isLight ? "Switch to Dark Mode" : "Switch to Light Mode"
    );
  };

  let savedTheme = "dark";
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") {
      savedTheme = stored;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }

  applyTheme(savedTheme);

  toggleBtn.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  });
}

/* --------------------------------------------------------------------------
   2. Responsive Mobile Navigation Menu & Smooth Scrolling
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  if (!navToggle || !navMenu) return;

  const setMenuState = (open) => {
    navMenu.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  };

  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
  });

  // Close menu when a navigation link is clicked
  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  // Close menu on Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
      setMenuState(false);
      navToggle.focus();
    }
  });

  // Close menu when clicking outside the header
  document.addEventListener("click", (event) => {
    if (
      header &&
      navMenu.classList.contains("is-open") &&
      !header.contains(event.target)
    ) {
      setMenuState(false);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Active Section Detection & Top Scroll Progress Bar
   -------------------------------------------------------------------------- */
function initActiveNavAndScrollProgress() {
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const progressBar = document.getElementById("scroll-progress");
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.section === sectionId;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateScrollState = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    // Highlight active section based on scroll offset
    const headerOffset = 120;
    let activeId = sections[0]?.id || "home";

    for (const section of sections) {
      if (section.offsetTop - headerOffset <= scrollTop) {
        activeId = section.id;
      }
    }

    // Ensure Contact highlights when scrolled to the bottom of the page
    if (docHeight > 0 && scrollTop >= docHeight - 24 && sections.length > 0) {
      activeId = sections[sections.length - 1].id;
    }

    setActiveLink(activeId);
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollState();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  updateScrollState();
}

/* --------------------------------------------------------------------------
   4. Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll(".reveal");
  if (!revealElements.length) return;

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   5. Animated Skill Level Indicators
   -------------------------------------------------------------------------- */
function initSkillMeters() {
  const meters = document.querySelectorAll(".skill-meter__fill[data-level]");
  if (!meters.length) return;

  const fillMeter = (meter) => {
    const level = Number(meter.dataset.level);
    if (!Number.isNaN(level)) {
      meter.style.width = `${Math.max(0, Math.min(100, level))}%`;
    }
  };

  if (!("IntersectionObserver" in window)) {
    meters.forEach(fillMeter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fillMeter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  meters.forEach((meter) => observer.observe(meter));
}

/* --------------------------------------------------------------------------
   6. Interactive Skill Category Filter
   -------------------------------------------------------------------------- */
function initSkillFilters() {
  const filterButtons = document.querySelectorAll("[data-skill-filter]");
  const skillGroups = document.querySelectorAll("[data-skill-category]");

  if (!filterButtons.length || !skillGroups.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.skillFilter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });

      skillGroups.forEach((group) => {
        const matches = target === "all" || group.dataset.skillCategory === target;
        group.hidden = !matches;
        if (matches) {
          group.classList.add("is-visible");
          group.querySelectorAll(".skill-meter__fill[data-level]").forEach((fill) => {
            fill.style.width = `${fill.dataset.level}%`;
          });
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   7. Interactive Project Status Filter
   -------------------------------------------------------------------------- */
function initProjectFilters() {
  const filterButtons = document.querySelectorAll("[data-project-filter]");
  const projectCards = document.querySelectorAll("[data-project-status]");

  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.dataset.projectFilter;

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });

      projectCards.forEach((card) => {
        const matches = target === "all" || card.dataset.projectStatus === target;
        card.hidden = !matches;
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });
}

/* --------------------------------------------------------------------------
   8. Direct Project & Game Launching on Card Click
   -------------------------------------------------------------------------- */
function initProjectModal() {
  const launchCards = document.querySelectorAll(".project-card[data-project-url]");
  if (!launchCards.length) return;

  launchCards.forEach((card) => {
    card.addEventListener("click", (event) => {
      // Do not override clicks on inner buttons/links (e.g., GitHub placeholder or launch link)
      if (event.target.closest("a, button")) return;
      const targetUrl = card.dataset.projectUrl;
      if (targetUrl) {
        window.location.href = targetUrl;
      }
    });
  });
}

/* --------------------------------------------------------------------------
   9. Placeholder Link Handler (Prevents Broken Links & Shows Clear Notice)
   -------------------------------------------------------------------------- */
let toastTimeoutId = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  if (toastTimeoutId) {
    window.clearTimeout(toastTimeoutId);
  }

  toastTimeoutId = window.setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}

function initPlaceholderLinks() {
  const placeholderLinks = document.querySelectorAll(".placeholder-link");
  placeholderLinks.forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      const label = el.dataset.placeholderName || "This link";
      showToast(
        `${label} is currently a placeholder and will be updated once Mohamed adds the real URL.`
      );
    });
  });
}

/* --------------------------------------------------------------------------
   10. Contact Form Validation & Honest Front-End Feedback
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const feedback = document.getElementById("form-feedback");

  if (!form || !feedback) return;

  const fields = {
    fullName: {
      input: document.getElementById("full-name"),
      error: document.getElementById("full-name-error"),
      validate: (val) => {
        if (!val.trim()) return "Please enter your full name.";
        if (val.trim().length < 2) return "Full name must be at least 2 characters.";
        return "";
      },
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate: (val) => {
        const trimmed = val.trim();
        if (!trimmed) return "Please enter your email address.";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(trimmed)) return "Please enter a valid email address.";
        return "";
      },
    },
    subject: {
      input: document.getElementById("subject"),
      error: document.getElementById("subject-error"),
      validate: (val) => {
        if (!val.trim()) return "Please enter a subject.";
        if (val.trim().length < 3) return "Subject must be at least 3 characters.";
        return "";
      },
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate: (val) => {
        if (!val.trim()) return "Please write a message.";
        if (val.trim().length < 10) return "Message should be at least 10 characters.";
        return "";
      },
    },
  };

  const validateField = (fieldKey) => {
    const field = fields[fieldKey];
    if (!field || !field.input || !field.error) return true;

    const errorMessage = field.validate(field.input.value);
    field.error.textContent = errorMessage;
    field.input.classList.toggle("is-invalid", Boolean(errorMessage));
    field.input.setAttribute("aria-invalid", String(Boolean(errorMessage)));
    return !errorMessage;
  };

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.input) return;

    field.input.addEventListener("blur", () => validateField(key));
    field.input.addEventListener("input", () => {
      if (field.input.classList.contains("is-invalid")) {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const results = Object.keys(fields).map((key) => validateField(key));
    const allValid = results.every(Boolean);

    feedback.hidden = false;
    feedback.classList.remove("form-feedback--success", "form-feedback--error");

    if (!allValid) {
      feedback.classList.add("form-feedback--error");
      feedback.textContent =
        "Please fix the highlighted fields before submitting.";
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const senderName = fields.fullName.input.value.trim();
    feedback.classList.add("form-feedback--success");
    feedback.textContent = `Thank you, ${senderName}! Your message passed local validation. Note: This portfolio runs purely on the front end, so messages are not actually sent without a connected email service or backend.`;
    form.reset();

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      if (field.input && field.error) {
        field.error.textContent = "";
        field.input.classList.remove("is-invalid");
        field.input.removeAttribute("aria-invalid");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   11. Automatic Copyright Year
   -------------------------------------------------------------------------- */
function initCurrentYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
