const EVENTOS_CONFIG = {
  whatsappNumber: "593993991075"
};

const THEMES = {
  boda: {
    cls: "theme-boda",
    kicker: "INVITACIÓN EDITORIAL · BODA DEMO",
    date: "18 · OCTUBRE · 2027",
    names: "Camila <em>&amp;</em> Mateo",
    place: "Hacienda San Rafael · 16:30"
  },
  xv: {
    cls: "theme-xv",
    kicker: "MIS QUINCE AÑOS · ROSE NOIR DEMO",
    date: "24 · JULIO · 2027",
    names: "Valentina <em>XV</em>",
    place: "Salón Cristal · 19:00"
  },
  gala: {
    cls: "theme-gala",
    kicker: "EVENTO CORPORATIVO · GALA DEMO",
    date: "12 · NOVIEMBRE · 2027",
    names: "Cumbre <em>Andina</em>",
    place: "Centro de Convenciones · 18:00"
  }
};

function trackEvent(eventName, label) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, label });
  if (typeof window.gtag === "function") window.gtag("event", eventName, { event_label: label });
  if (typeof window.fbq === "function") window.fbq("track", eventName === "generate_lead" ? "Contact" : "ViewContent", { content_name: label });
}

document.addEventListener("DOMContentLoaded", () => {
  // WhatsApp links + tracking
  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    const msg = el.getAttribute("data-wa-link") || "Hola, quiero cotizar una invitación digital con QR.";
    const plan = el.getAttribute("data-plan") || "Eventos";
    el.setAttribute("href", `https://wa.me/${EVENTOS_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
    el.addEventListener("click", () => trackEvent("generate_lead", plan));
  });

  // Menú móvil
  const toggle = document.getElementById("menu-toggle");
  const menu = document.getElementById("main-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));
  }

  // Selector de estilos en vivo
  const phoneFrame = document.getElementById("phone-frame");
  document.querySelectorAll(".style-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-theme");
      const t = THEMES[key];
      if (!t || !phoneFrame) return;
      document.querySelectorAll(".style-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      phoneFrame.className = `phone-frame ${t.cls}`;
      document.getElementById("demo-kicker").textContent = t.kicker;
      document.getElementById("demo-date").textContent = t.date;
      document.getElementById("demo-names").innerHTML = t.names;
      document.getElementById("demo-place").textContent = t.place;
      trackEvent("demo_theme_change", key);
    });
  });

  // Tabs del celular interactivo
  const switchTab = (viewName) => {
    document.querySelectorAll(".p-tab").forEach((t) => {
      const active = t.getAttribute("data-view") === viewName;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".p-view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${viewName}`);
    });
  };
  document.querySelectorAll(".p-tab").forEach((tab) => {
    tab.addEventListener("click", () => switchTab(tab.getAttribute("data-view")));
  });

  // RSVP interactivo -> Genera pase QR personalizado
  let confirmedCount = 142;
  let checkedCount = 86;
  let currentGuest = "Sofía Mendoza";
  let currentSeats = "2";

  const form = document.getElementById("rsvp-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameVal = document.getElementById("guest-name").value.trim();
      const seatsVal = document.getElementById("guest-seats").value;
      currentGuest = nameVal || "Sofía Mendoza";
      currentSeats = seatsVal;
      confirmedCount += Number(seatsVal);
      document.getElementById("pass-guest").textContent = currentGuest;
      document.getElementById("pass-meta").textContent = `${currentSeats} ${currentSeats === "1" ? "cupo asignado" : "cupos asignados"} · Mesa 04`;
      document.getElementById("stat-confirmed").textContent = String(confirmedCount);
      switchTab("pase");
      trackEvent("demo_rsvp_submit", currentSeats);
    });
  }

  const goScanner = document.getElementById("go-scanner");
  if (goScanner) goScanner.addEventListener("click", () => switchTab("escaner"));

  // Simulador de escaneo QR en puerta
  const scanBtn = document.getElementById("btn-run-scan");
  const scanBox = document.getElementById("scanner-box");
  const scanStatus = document.getElementById("scan-status");
  if (scanBtn && scanBox && scanStatus) {
    scanBtn.addEventListener("click", () => {
      scanBox.classList.remove("approved");
      scanStatus.textContent = "Validando código QR...";
      setTimeout(() => {
        checkedCount += Number(currentSeats);
        scanBox.classList.add("approved");
        scanStatus.textContent = `✓ Acceso aprobado · ${currentGuest} (${currentSeats} cupos · Mesa 04)`;
        document.getElementById("stat-checked").textContent = String(checkedCount);
        trackEvent("demo_qr_scan", currentGuest);
      }, 650);
    });
  }

  // Modal legal (Ads)
  const modal = document.getElementById("legal-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const LEGAL = {
    privacidad: {
      title: "Política de Privacidad",
      body: "Los datos enviados por WhatsApp o registrados en el panel de invitados se usan exclusivamente para la creación y gestión de tu evento. No compartimos listas de invitados con terceros."
    },
    terminos: {
      title: "Términos del Servicio",
      body: "Las invitaciones digitales se contratan con 50% al iniciar y 50% contra aprobación final antes de compartir el enlace. El enlace permanece activo durante 12 meses."
    }
  };
  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = LEGAL[btn.getAttribute("data-modal")];
      if (d && modal) {
        modalTitle.textContent = d.title;
        modalBody.textContent = d.body;
        modal.showModal();
      }
    });
  });
  if (modalClose && modal) modalClose.addEventListener("click", () => modal.close());

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
