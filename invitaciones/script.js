const EVENTOS_CONFIG = {
  whatsappNumber: "593967303778"
};

const COLLECTIONS = {
  boda: {
    cls: "theme-boda",
    kicker: "BODA EDITORIAL · COLECCIÓN ATELIER",
    names: "Mateo <em>&amp;</em> Camila",
    date: "18 · OCTUBRE · 2027",
    seal: "M&C",
    place: "Hacienda San Rafael · 16:30"
  },
  xv: {
    cls: "theme-xv",
    kicker: "MIS QUINCE AÑOS · ROSE NOIR",
    names: "Valentina <em>XV</em>",
    date: "24 · JULIO · 2027",
    seal: "V·XV",
    place: "Salón Cristal · 19:00"
  },
  gala: {
    cls: "theme-gala",
    kicker: "GALA CORPORATIVA · NOIR GOLD",
    names: "Cumbre <em>Andina</em>",
    date: "12 · NOVIEMBRE · 2027",
    seal: "CA",
    place: "Centro de Convenciones · 18:00"
  }
};

function trackEvent(eventName, label) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, label });
  if (typeof window.gtag === "function") window.gtag("event", eventName, { event_label: label });
  if (typeof window.fbq === "function") {
    window.fbq("track", eventName === "generate_lead" ? "Contact" : "ViewContent", { content_name: label });
  }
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
    menu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Ocultar FAB de WhatsApp mientras el Hero esté visible
  const hero = document.getElementById("coleccion");
  const waFloat = document.getElementById("wa-float");
  if (hero && waFloat && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          waFloat.classList.toggle("is-visible", !entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(hero);
  } else if (waFloat) {
    waFloat.classList.add("is-visible");
  }

  // Selector minimalista de 3 estilos en el iPhone preview
  const screen = document.getElementById("iphone-screen");
  const kickerEl = document.getElementById("preview-kicker");
  const namesEl = document.getElementById("preview-names");
  const dateEl = document.getElementById("preview-date");
  const sealEl = document.getElementById("preview-seal");
  const placeEl = document.getElementById("preview-place");

  document.querySelectorAll(".style-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-theme");
      const item = COLLECTIONS[key];
      if (!item || !screen) return;

      document.querySelectorAll(".style-btn").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      screen.className = `iphone-screen ${item.cls}`;
      if (kickerEl) kickerEl.textContent = item.kicker;
      if (namesEl) namesEl.innerHTML = item.names;
      if (dateEl) dateEl.textContent = item.date;
      if (sealEl) sealEl.textContent = item.seal;
      if (placeEl) placeEl.textContent = item.place;
      trackEvent("demo_theme_change", key);
    });
  });

  // Modal legal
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
      body: "Las invitaciones digitales se contratan con 50% al iniciar y 50% contra aprobación final antes de compartir el enlace. El enlace permanece activo durante 12 meses (renovable).\n\nDiseños personalizados: si solicitas un diseño, estilo visual o apertura interactiva nueva fuera del catálogo existente, adquieres el derecho de uso para tu evento durante el período contratado. La propiedad intelectual, código fuente, maquetación, animaciones y el derecho de incorporar la plantilla base al catálogo general (sin ningún dato ni imagen tuya) pertenecen a Nexokora / Kora Atelier.\n\nPrivacidad de tu evento: tus fotografías, nombres, textos personales, ubicaciones privadas y listas de invitados son 100% tuyos y nunca se publican en demos ni redes sin tu autorización expresa.\n\nMarca blanca (Wedding Planners): la invitación se entrega sin logotipo de Nexokora para el evento contratado; el código fuente y la plataforma base no se transfieren ni revenden fuera del convenio."
    }
  };
  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = LEGAL[btn.getAttribute("data-modal")];
      if (d && modal) {
        modalTitle.textContent = d.title;
        modalBody.style.whiteSpace = "pre-line";
        modalBody.textContent = d.body;
        modal.showModal();
      }
    });
  });
  if (modalClose && modal) modalClose.addEventListener("click", () => modal.close());

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
