(() => {
  const navbar = document.getElementById("navbar");
  const topbar = document.getElementById("topbar");
  const topbarClose = document.getElementById("topbarClose");
  const scrollTopBtn = document.getElementById("scrollTop");

  const hamburger = document.getElementById("hamburger");
  const drawer = document.getElementById("navDrawer");
  const drawerClose = document.getElementById("drawerClose");
  const drawerOverlay = document.getElementById("drawerOverlay");

  const toastEl = document.getElementById("toast");

  const TOPBAR_KEY = "mns_topbar_collapsed_v1";

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  // Lucide + AOS init (once libraries are loaded)
  window.addEventListener("load", () => {
    try {
      if (window.lucide?.createIcons) window.lucide.createIcons();
    } catch {}
    try {
      if (window.AOS?.init) {
        window.AOS.init({
          duration: 700,
          easing: "ease-out-cubic",
          once: true,
          offset: 80,
        });
      }
    } catch {}
  });

  // Topbar collapse with localStorage
  if (topbar) {
    const collapsed = localStorage.getItem(TOPBAR_KEY) === "1";
    if (collapsed) topbar.classList.add("is-collapsed");

    topbarClose?.addEventListener("click", () => {
      topbar.classList.add("is-collapsed");
      localStorage.setItem(TOPBAR_KEY, "1");
      showToast("Top bar hidden. Refresh to restore from localStorage by clearing site data.");
    });
  }

  // Navbar scroll behavior + hide on scroll down
  let lastScrollY = window.scrollY || 0;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY || 0;
    navbar?.classList.toggle("scrolled", y > 60);

    if (y > 80 && y > lastScrollY + 6) {
      navbar?.classList.add("nav-hidden");
    } else if (y < lastScrollY - 6) {
      navbar?.classList.remove("nav-hidden");
    }
    lastScrollY = y;

    if (scrollTopBtn) {
      scrollTopBtn.classList.toggle("show", y > 400);
    }
  }

  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      onScroll();
      ticking = false;
    });
  });
  onScroll();

  // Smooth scroll with offset for sticky nav
  function scrollToHash(hash) {
    const id = hash?.replace("#", "");
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    const navH = navbar?.offsetHeight || 0;
    const y = el.getBoundingClientRect().top + window.scrollY - navH + 8;
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  document.addEventListener("click", (e) => {
    const a = e.target?.closest?.("a[href^='#']");
    if (!a) return;
    const href = a.getAttribute("href");
    if (!href || href === "#") return;
    e.preventDefault();
    scrollToHash(href);
  });

  scrollTopBtn?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Mobile drawer + focus trap
  let lastFocus = null;
  function getFocusable(root) {
    if (!root) return [];
    return Array.from(
      root.querySelectorAll(
        "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ),
    ).filter((el) => !el.hasAttribute("hidden") && el.offsetParent !== null);
  }

  function openDrawer() {
    if (!drawer || !drawerOverlay) return;
    lastFocus = document.activeElement;
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    drawerOverlay.hidden = false;
    drawerOverlay.classList.add("show");
    hamburger?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";

    const focusables = getFocusable(drawer);
    (focusables[0] || drawerClose || drawer).focus?.();
  }

  function closeDrawer() {
    if (!drawer || !drawerOverlay) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawerOverlay.classList.remove("show");
    hamburger?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";

    window.setTimeout(() => {
      drawerOverlay.hidden = true;
    }, 250);

    lastFocus?.focus?.();
  }

  hamburger?.addEventListener("click", openDrawer);
  drawerClose?.addEventListener("click", closeDrawer);
  drawerOverlay?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (drawer?.classList.contains("open")) closeDrawer();
    }
    if (e.key === "Tab" && drawer?.classList.contains("open")) {
      const focusables = getFocusable(drawer);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  drawer?.addEventListener("click", (e) => {
    const closeLink = e.target?.closest?.("[data-close-drawer]");
    if (closeLink) closeDrawer();
  });

  // Drawer accordion panels
  document.querySelectorAll(".drawer-acc").forEach((btn) => {
    const panelId = btn.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });

  // Desktop dropdown menus: hover-delay open, close on outside click
  const dropdownTriggers = Array.from(document.querySelectorAll(".nav-trigger"));
  const dropdownPanels = new Map();
  dropdownTriggers.forEach((t) => {
    const key = t.getAttribute("data-dropdown");
    const panel = key ? document.querySelector(`[data-dropdown-panel='${key}']`) : null;
    if (key && panel) dropdownPanels.set(key, panel);
  });

  let hoverTimer = null;
  function closeAllDropdowns() {
    dropdownTriggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
    dropdownPanels.forEach((p) => p.classList.remove("is-open"));
  }

  function openDropdown(key) {
    closeAllDropdowns();
    const trigger = dropdownTriggers.find((t) => t.getAttribute("data-dropdown") === key);
    const panel = dropdownPanels.get(key);
    if (!trigger || !panel) return;
    trigger.setAttribute("aria-expanded", "true");
    panel.classList.add("is-open");
  }

  dropdownTriggers.forEach((trigger) => {
    const key = trigger.getAttribute("data-dropdown");
    const panel = key ? dropdownPanels.get(key) : null;
    if (!key || !panel) return;

    // Hover (desktop)
    trigger.addEventListener("mouseenter", () => {
      hoverTimer && window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => openDropdown(key), 150);
    });
    trigger.addEventListener("mouseleave", () => {
      hoverTimer && window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => closeAllDropdowns(), 150);
    });
    panel.addEventListener("mouseenter", () => {
      hoverTimer && window.clearTimeout(hoverTimer);
      openDropdown(key);
    });
    panel.addEventListener("mouseleave", () => {
      hoverTimer && window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => closeAllDropdowns(), 150);
    });

    // Click (mobile/keyboard)
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      if (expanded) closeAllDropdowns();
      else openDropdown(key);
    });
  });

  document.addEventListener("click", (e) => {
    const isTrigger = e.target?.closest?.(".nav-trigger");
    const isPanel = e.target?.closest?.(".mega-dropdown");
    if (!isTrigger && !isPanel) closeAllDropdowns();
  });

  // Contact form validation + submit UX (S11)
  const claimForm = document.getElementById("claimForm");
  const claimSubmit = document.getElementById("claimSubmit");

  function setFieldState(input, ok, message) {
    const wrap = input?.closest?.(".form-grid > div");
    const msg = input?.parentElement?.querySelector?.(".field-msg");
    if (wrap) {
      wrap.classList.toggle("is-valid", ok);
      wrap.classList.toggle("is-invalid", !ok);
    }
    if (msg) msg.textContent = message || (ok ? "" : "Please check this field.");
    if (msg?.id) input.setAttribute("aria-describedby", msg.id);
  }

  function validateClaimField(input) {
    const val = (input.value || "").trim();
    const required = input.hasAttribute("required");
    if (required && !val) {
      setFieldState(input, false, "This field is required.");
      return false;
    }
    if (input.type === "email" && val) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      setFieldState(input, ok, ok ? "" : "Please enter a valid email.");
      return ok;
    }
    if (input.id === "phone" && val) {
      const ok = /^[+0-9()\-\s]{7,}$/.test(val);
      setFieldState(input, ok, ok ? "" : "Please enter a valid phone number.");
      return ok;
    }
    setFieldState(input, true, "");
    return true;
  }

  if (claimForm) {
    const inputs = Array.from(claimForm.querySelectorAll("input, select, textarea"));
    inputs.forEach((i) => i.addEventListener("blur", () => validateClaimField(i)));

    claimForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const required = inputs.filter((i) => i.hasAttribute("required"));
      const ok = required.every((i) => validateClaimField(i));
      if (!ok) {
        showToast("Please fix the highlighted fields.");
        return;
      }

      claimSubmit?.classList.add("is-loading");
      claimSubmit?.setAttribute("disabled", "true");

      window.setTimeout(() => {
        claimSubmit?.classList.remove("is-loading");
        claimSubmit?.removeAttribute("disabled");
        claimForm.reset();
        inputs.forEach((i) => {
          const wrap = i.closest(".form-grid > div");
          wrap?.classList.remove("is-valid", "is-invalid");
          const msg = i.parentElement?.querySelector?.(".field-msg");
          if (msg) msg.textContent = "";
        });
        showToast("✅ Claim submitted! We'll contact you within 24 hours.");
      }, 900);
    });
  }

  // Active nav link by section visibility (40%)
  const sectionEls = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-links .nav-link[href^='#']"));
  const linkById = new Map(navLinks.map((a) => [a.getAttribute("data-section"), a]));

  if (sectionEls.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        let best = null;
        for (const ent of entries) {
          if (!ent.isIntersecting) continue;
          if (!best || ent.intersectionRatio > best.intersectionRatio) best = ent;
        }
        if (!best) return;
        const id = best.target.id;
        navLinks.forEach((a) => a.classList.remove("active"));
        const a = linkById.get(id);
        a?.classList.add("active");
      },
      { threshold: [0.4, 0.55, 0.7] },
    );
    sectionEls.forEach((s) => obs.observe(s));
  }
})();

