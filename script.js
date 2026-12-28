(() => {
  const STORAGE_KEY = "resume_data_v3";
  const THEME_KEY = "ananya_resume_theme_v1";
  const PHOTO_KEY = "resume_photo_v1";
  const DEFAULT_PHOTO = "assets/profile.jpg";

  const DEFAULT_DATA = {
    name: "DHANUSH K R",
    role: "Frontend & Full-Stack Developer",
    status: "Open to 2026 Internships & Graduate Roles",
    tagline: "Engineering student exploring software development, data visualization and computer networks.",
    email: "krdhanush139@gmail.com",
    phone: "+91 8073268246",
    location: "Chitradurga, India",
    nationality: "Indian",
    dob: "13 September 2005",
    degree: "B.Tech in Computer Science & Engineering",
    college: "PES Institute Of Technology And Management, Shivamogga",
    batch: "2025–2028",
    cgpa: "8.00",
    github: "github.com/danuweponze-png",
    linkedin: "",
    objective:
      "Detail-oriented Computer Science undergraduate passionate about building fast, accessible web applications and clean APIs. Seeking a software engineering role where I can turn complex user workflows into calm, reliable digital products while learning from experienced engineering teams.",
    languages: "English, Kannada, Hindi",
    interests: "Web Accessibility, Street Photography, Badminton, Open Source",
    strengths: "Structured problem-solving, clear technical writing, collaborative design feedback, fast prototyping."
  };

  const SKILLS = [
    { name: "HTML", level: 92, cat: "frontend" },
    { name: "CSS", level: 90, cat: "frontend" },
    { name: "JavaScript", level: 85, cat: "frontend" },
    { name: "Java", level: 82, cat: "backend" },
    { name: "Python", level: 84, cat: "backend" },
    { name: "SQL", level: 80, cat: "backend" },
    { name: "Tableau", level: 82, cat: "tools" },
    { name: "Packet Tracer", level: 80, cat: "tools" }
  ];

  // -------------------- Helpers --------------------
  const getInitials = (fullName) => {
    const parts = (fullName || "AN").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const loadPhoto = () => {
    try {
      return localStorage.getItem(PHOTO_KEY) || DEFAULT_PHOTO;
    } catch {
      return DEFAULT_PHOTO;
    }
  };

  const applyPhoto = (src) => {
    const target = src || DEFAULT_PHOTO;
    document.querySelectorAll("[data-photo]").forEach((img) => {
      img.src = target;
    });
  };

  const OLD_DEFAULT_TAGLINE =
    "Information Science student crafting responsive interfaces, full-stack web apps, and thoughtful design systems.";

  const loadData = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return { ...DEFAULT_DATA };
      const parsed = JSON.parse(saved);
      if (parsed.tagline === OLD_DEFAULT_TAGLINE) {
        parsed.tagline = DEFAULT_DATA.tagline;
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...DEFAULT_DATA, ...parsed }));
      }
      return { ...DEFAULT_DATA, ...parsed };
    } catch {
      return { ...DEFAULT_DATA };
    }
  };

  const saveData = (data) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota issues
    }
  };

  let state = loadData();
  let toastTimer = null;

  const showToast = (msg) => {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  };

  const escapeHtml = (str) =>
    String(str).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  // -------------------- Data Binding --------------------
  const applyData = () => {
    const initials = getInitials(state.name);
    document.title = `${state.name} — Interactive Resume & Bio-data`;
    document.querySelectorAll("[data-photo]").forEach((img) => {
      img.alt = `Profile photo of ${state.name}`;
    });

    document.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.dataset.field;
      if (key === "initials") {
        el.textContent = initials;
      } else if (state[key] !== undefined) {
        el.textContent = state[key];
      }
    });

    document.querySelectorAll("[data-optional-field]").forEach((el) => {
      const key = el.dataset.optionalField;
      const val = (state[key] || "").trim();
      el.hidden = !val;
    });

    // Render Interests Chips
    const interestsEl = document.getElementById("interestsContainer");
    if (interestsEl) {
      const list = state.interests.split(",").map((s) => s.trim()).filter(Boolean);
      interestsEl.innerHTML = list
        .map((item, idx) => `<span class="chip${idx === 0 ? " accent" : ""}">${escapeHtml(item)}</span>`)
        .join("");
    }

    // Render Languages dots on Bio-data
    const langEl = document.getElementById("languagesList");
    if (langEl) {
      const langs = state.languages.split(",").map((s) => s.trim()).filter(Boolean);
      langEl.innerHTML = langs
        .map((lang, i) => {
          const filled = i === 0 ? 5 : i === 1 ? 5 : 4;
          const dots = Array.from({ length: 5 }, (_, d) => `<i class="${d < filled ? "" : "off"}"></i>`).join("");
          return `<div class="lang-item"><span>${escapeHtml(lang)}</span><span class="lang-dots" aria-label="${filled} out of 5">${dots}</span></div>`;
        })
        .join("");
    }
  };

  // -------------------- Skills Filter --------------------
  const renderSkills = (filter = "all") => {
    const container = document.getElementById("skillsList");
    if (!container) return;
    const items = filter === "all" ? SKILLS : SKILLS.filter((s) => s.cat === filter);
    container.innerHTML = items
      .map((s) => {
        const cls = s.cat === "backend" ? " bar-violet" : s.cat === "tools" ? " bar-emerald" : "";
        return `
          <div class="skill-meter">
            <div class="skill-meter-top">
              <span>${escapeHtml(s.name)}</span>
              <span>${s.level}%</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill${cls}" style="--w: ${s.level}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  };

  document.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSkills(btn.dataset.filter);
    });
  });

  // -------------------- Pill Navigation & Views --------------------
  const pillButtons = Array.from(document.querySelectorAll(".pill-btn"));
  const indicator = document.getElementById("pillIndicator");
  const views = {
    overview: document.getElementById("view-overview"),
    resume: document.getElementById("view-resume"),
    biodata: document.getElementById("view-biodata")
  };

  const moveIndicator = () => {
    const active = pillButtons.find((b) => b.classList.contains("active"));
    if (!active || !indicator) return;
    const x = active.offsetLeft - 4;
    indicator.style.width = `${active.offsetWidth}px`;
    indicator.style.transform = `translateX(${x}px)`;
  };

  const switchView = (target, updateHash = true) => {
    if (!views[target]) target = "overview";
    Object.entries(views).forEach(([name, sec]) => {
      sec.classList.toggle("active", name === target);
    });
    pillButtons.forEach((btn) => {
      const isActive = btn.dataset.view === target;
      btn.classList.toggle("active", isActive);
      if (isActive) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    moveIndicator();
    if (updateHash && location.hash !== `#${target}`) {
      history.replaceState(null, "", `#${target}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  pillButtons.forEach((btn) => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  document.querySelectorAll("[data-view-link]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      switchView(el.dataset.viewLink);
    });
  });

  window.addEventListener("resize", moveIndicator);
  window.addEventListener("hashchange", () => {
    const target = location.hash.replace("#", "") || "overview";
    switchView(target, false);
  });

  // -------------------- Theme Toggle --------------------
  const themeBtn = document.getElementById("themeToggle");
  const applyTheme = (mode) => {
    if (mode === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      themeBtn?.setAttribute("aria-pressed", "true");
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeBtn?.setAttribute("aria-pressed", "false");
    }
    try { localStorage.setItem(THEME_KEY, mode); } catch {}
  };

  const savedTheme = (() => {
    try { return localStorage.getItem(THEME_KEY); } catch { return null; }
  })();
  applyTheme(savedTheme || "light");

  themeBtn?.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(isDark ? "light" : "dark");
  });

  // -------------------- Live Clock --------------------
  const updateClock = () => {
    const el = document.getElementById("liveClock");
    if (!el) return;
    try {
      const now = new Date();
      const time = now.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
      el.textContent = `${time.toUpperCase()} IST`;
    } catch {
      el.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
  };
  updateClock();
  setInterval(updateClock, 30000);

  // -------------------- Copy Email --------------------
  document.getElementById("copyEmailBtn")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.email);
      showToast("Email copied to clipboard");
    } catch {
      showToast(state.email);
    }
  });

  // -------------------- Print / PDF --------------------
  document.getElementById("printResumeBtn")?.addEventListener("click", () => {
    switchView("resume", true);
    setTimeout(() => window.print(), 120);
  });

  document.getElementById("printBiodataBtn")?.addEventListener("click", () => {
    switchView("biodata", true);
    setTimeout(() => window.print(), 120);
  });

  // -------------------- Live Edit Drawer --------------------
  const drawer = document.getElementById("editDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const form = document.getElementById("editForm");

  const openDrawer = () => {
    if (!form || !drawer || !backdrop) return;
    Object.keys(DEFAULT_DATA).forEach((key) => {
      if (form.elements[key]) form.elements[key].value = state[key] ?? "";
    });
    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    backdrop.hidden = true;
    drawer.hidden = true;
    document.body.style.overflow = "";
  };

  ["editToggle", "resumeEditBtn", "biodataEditBtn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openDrawer);
  });
  document.getElementById("drawerClose")?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer && !drawer.hidden) closeDrawer();
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = { ...state };
    Object.keys(DEFAULT_DATA).forEach((key) => {
      if (form.elements[key]) updated[key] = form.elements[key].value.trim();
    });
    state = updated;
    saveData(state);
    applyData();
    closeDrawer();
    showToast("Resume updated & saved locally");
  });

  document.getElementById("resetBtn")?.addEventListener("click", () => {
    state = { ...DEFAULT_DATA };
    saveData(state);
    applyData();
    Object.keys(DEFAULT_DATA).forEach((key) => {
      if (form.elements[key]) form.elements[key].value = state[key];
    });
    showToast("Sample details restored");
  });

  // -------------------- Photo Upload --------------------
  document.getElementById("photoInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      applyPhoto(dataUrl);
      try { localStorage.setItem(PHOTO_KEY, dataUrl); } catch {}
      showToast("Profile photo updated");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("resetPhotoBtn")?.addEventListener("click", () => {
    try { localStorage.removeItem(PHOTO_KEY); } catch {}
    applyPhoto(DEFAULT_PHOTO);
    showToast("Default photo restored");
  });

  // -------------------- Init --------------------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  applyPhoto(loadPhoto());
  applyData();
  renderSkills("all");

  const initialView = location.hash.replace("#", "") || "overview";
  switchView(initialView, false);
  requestAnimationFrame(moveIndicator);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(moveIndicator);
  }
})();
