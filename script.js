(function () {
  "use strict";

  const WHATSAPP_NUMBER = "918700001648";

  // Dynamic footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky header shadow on scroll
  const header = document.getElementById("site-header");
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  // Mobile menu toggle
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // Speciality filter tabs
  const tabs = document.querySelectorAll(".filter-tab");
  const deptCards = document.querySelectorAll(".dept-card");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      deptCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // Pre-select department and scroll smoothly to booking form
  const deptSelect = document.getElementById("patient-dept");
  const nameInput = document.getElementById("patient-name");
  document.querySelectorAll("[data-book-dept]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetDept = btn.getAttribute("data-book-dept");
      if (deptSelect && targetDept) {
        deptSelect.value = targetDept;
        deptSelect.classList.remove("has-error");
        const deptError = document.getElementById("error-dept");
        if (deptError) deptError.textContent = "";
      }
      const section = document.getElementById("appointment");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.setTimeout(() => {
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 550);
    });
  });

  // Minimum date for appointment picker = today
  const dateInput = document.getElementById("preferred-date");
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      // Close siblings cleanly
      faqTriggers.forEach((other) => {
        other.setAttribute("aria-expanded", "false");
        const otherPanel = other.nextElementSibling;
        if (otherPanel) otherPanel.hidden = true;
      });
      if (!isOpen) {
        trigger.setAttribute("aria-expanded", "true");
        const panel = trigger.nextElementSibling;
        if (panel) panel.hidden = false;
      }
    });
  });

  // WhatsApp Appointment Booking Form
  const form = document.getElementById("booking-form");
  const statusBox = document.getElementById("form-status");
  const statusWaLink = document.getElementById("status-wa-link");
  const copyBtn = document.getElementById("copy-msg-btn");
  let lastPreparedMessage = "";

  const setFieldError = (inputId, errorId, message) => {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);
    if (input) input.classList.toggle("has-error", Boolean(message));
    if (err) err.textContent = message;
  };

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = (document.getElementById("patient-name")?.value || "").trim();
      const phone = (document.getElementById("patient-phone")?.value || "").trim();
      const dept = (document.getElementById("patient-dept")?.value || "").trim();
      const date = (document.getElementById("preferred-date")?.value || "").trim();
      const slot = (document.getElementById("preferred-slot")?.value || "Morning OPD: 10 AM – 2 PM (All Days)").trim();
      const insurance = (document.getElementById("insurance-type")?.value || "Not specified").trim();
      const notes = (document.getElementById("patient-notes")?.value || "").trim();

      let valid = true;

      if (name.length < 2) {
        setFieldError("patient-name", "error-name", "Please enter the patient's full name.");
        valid = false;
      } else {
        setFieldError("patient-name", "error-name", "");
      }

      const digitsOnly = phone.replace(/\D/g, "");
      if (digitsOnly.length < 10) {
        setFieldError("patient-phone", "error-phone", "Please enter a valid 10-digit phone number.");
        valid = false;
      } else {
        setFieldError("patient-phone", "error-phone", "");
      }

      if (!dept) {
        setFieldError("patient-dept", "error-dept", "Please select a speciality.");
        valid = false;
      } else {
        setFieldError("patient-dept", "error-dept", "");
      }

      if (!valid) return;

      const lines = [
        "Hello Goyal Hospital,",
        "I would like to request an appointment.",
        "",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Department: ${dept}`,
        `Preferred Date: ${date || "Earliest available"}`,
        `Preferred Session: ${slot}`,
        `Payment / Insurance: ${insurance}`,
      ];
      if (notes) {
        lines.push(`Details: ${notes}`);
      }

      lastPreparedMessage = lines.join("\n");
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lastPreparedMessage)}`;

      if (statusWaLink) statusWaLink.href = waUrl;
      if (statusBox) statusBox.hidden = false;

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });

    // Clear inline errors on edit
    ["patient-name", "patient-phone", "patient-dept"].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", () => {
        el.classList.remove("has-error");
        const errId = id.replace("patient-", "error-");
        const errEl = document.getElementById(errId);
        if (errEl) errEl.textContent = "";
      });
      el.addEventListener("change", () => {
        el.classList.remove("has-error");
        const errId = id.replace("patient-", "error-");
        const errEl = document.getElementById(errId);
        if (errEl) errEl.textContent = "";
      });
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!lastPreparedMessage) return;
      try {
        await navigator.clipboard.writeText(lastPreparedMessage);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1800);
      } catch {
        copyBtn.textContent = "Copy manually via WhatsApp";
      }
    });
  }

  // Reveal on scroll with IntersectionObserver (progressive enhancement)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("js-reveal");

    // Immediately show elements already inside/near the initial viewport
    const revealVisibleNow = () => {
      const limit = window.innerHeight * 1.1;
      reveals.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < limit) {
          el.classList.add("is-visible");
        }
      });
    };
    revealVisibleNow();

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );
    reveals.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Active navigation highlight on scroll
  const navLinks = document.querySelectorAll(".main-nav a[href^='#']");
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle("is-active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => navObserver.observe(s));
  }
})();
