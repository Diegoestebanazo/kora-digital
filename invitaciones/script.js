const EVENTOS_CONFIG = {
  whatsappNumber: "593967303778"
};

const COLLECTIONS = {
  boda: {
    cls: "theme-boda",
    kicker: "BODA EDITORIAL · ATELIER",
    names: "Mateo & Camila",
    date: "18 · OCTUBRE · 2027",
    seal: "M&C",
    place: "Hacienda San Rafael · 16:30",
    guest: "Familia Mendoza",
    status: "2 cupos confirmados · Mesa 04"
  },
  xv: {
    cls: "theme-xv",
    kicker: "MIS QUINCE AÑOS · ROSE NOIR",
    names: "Valentina XV",
    date: "24 · JULIO · 2027",
    seal: "V·XV",
    place: "Salón Cristal · 19:00",
    guest: "Camila & Amigas",
    status: "3 cupos confirmados · VIP"
  },
  gala: {
    cls: "theme-gala",
    kicker: "GALA CORPORATIVA · NOIR GOLD",
    names: "Cumbre Andina",
    date: "12 · NOVIEMBRE · 2027",
    seal: "CA",
    place: "Centro de Convenciones · 18:00",
    guest: "Invitado Especial",
    status: "Pase VIP validado · Mesa 01"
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

  // 3D Smooth Lerp on Hero iPhone (static hit-area = zero edge jitter)
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hitArea = document.getElementById("atelier-3d-hitarea");
  const rig = document.getElementById("atelier-3d-rig");
  if (hitArea && rig && !prefersReduced) {
    let tx = 4;
    let ty = -7;
    let cx = 4;
    let cy = -7;
    let inside = false;
    const t0 = performance.now();

    if (window.matchMedia("(pointer: fine)").matches) {
      hitArea.addEventListener("pointerenter", () => { inside = true; });
      hitArea.addEventListener("pointermove", (e) => {
        const r = hitArea.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        ty = nx * 18;
        tx = -ny * 12;
      });
      hitArea.addEventListener("pointerleave", () => { inside = false; });
    }

    const tick = (now) => {
      const t = (now - t0) * 0.001;
      if (!inside) {
        tx = 4 + Math.sin(t * 1.05) * 2.2;
        ty = -6.5 + Math.cos(t * 0.8) * 3.2;
      }
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      const fy = Math.sin(t * 1.15) * 6.5;
      rig.style.transform = `translate3d(0, ${fy.toFixed(2)}px, 0) rotateX(${cx.toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Selector de 3 colecciones en la Suite 3D (sin parpadeos bruscos)
  const kickerEl = document.getElementById("preview-kicker");
  const namesEl = document.getElementById("preview-names");
  const dateEl = document.getElementById("preview-date");
  const sealEl = document.getElementById("preview-seal");
  const placeEl = document.getElementById("preview-place");
  const guestEl = document.getElementById("pass-guest");
  const statusEl = document.getElementById("pass-status");

  const applyCollection = (key, userInitiated) => {
    const item = COLLECTIONS[key];
    if (!item || !rig) return;

    document.querySelectorAll(".style-btn").forEach((b) => {
      const active = b.getAttribute("data-theme") === key;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });

    rig.className = `stationery-rig ${item.cls}`;
    if (kickerEl) kickerEl.textContent = item.kicker;
    if (namesEl) namesEl.textContent = item.names;
    if (dateEl) dateEl.textContent = item.date;
    if (sealEl) sealEl.textContent = item.seal;
    if (placeEl) placeEl.textContent = item.place;
    if (guestEl) guestEl.textContent = item.guest;
    if (statusEl) statusEl.textContent = item.status;

    if (userInitiated) trackEvent("demo_theme_change", key);
  };

  document.querySelectorAll(".style-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyCollection(btn.getAttribute("data-theme"), true);
    });
  });

  applyCollection("boda", false);

  // 60FPS Scroll-Driven 3D Choreography for Section 2 showcases
  const scroll3DEls = document.querySelectorAll("[data-scroll-3d]");
  if (scroll3DEls.length > 0 && !prefersReduced) {
    let ticking = false;
    const updateScroll3D = () => {
      ticking = false;
      const vh = window.innerHeight || 800;
      scroll3DEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        const raw = (vh * 0.5 - center) / (vh * 0.65);
        const p = Math.max(-1, Math.min(1, raw));
        const absFocus = Math.max(0, 1 - Math.abs(p));
        el.style.setProperty("--scroll-p", p.toFixed(3));
        el.style.setProperty("--scroll-abs", absFocus.toFixed(3));
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScroll3D);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateScroll3D();
  }

  // Smooth zero-jitter 3D tilt + specular champagne glint on Couture Rate Cards
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-atelier-tilt]").forEach((wrap) => {
      const card = wrap.firstElementChild;
      if (!card) return;
      wrap.addEventListener("pointermove", (e) => {
        const r = wrap.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * 100;
        const py = ((e.clientY - r.top) / r.height) * 100;
        const x = px / 100 - 0.5;
        const y = py / 100 - 0.5;
        card.style.setProperty("--mx", `${px.toFixed(1)}%`);
        card.style.setProperty("--my", `${py.toFixed(1)}%`);
        card.style.transform = `rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-4px)`;
      });
      wrap.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  // Toggle Pago total / Reserva 50% en #paquetes
  const payBtns = document.querySelectorAll("[data-pay-mode]");
  const priceEls = document.querySelectorAll("[data-price-full]");
  const suffixEls = document.querySelectorAll("[data-price-suffix]");

  payBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-pay-mode");
      payBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      priceEls.forEach((el) => {
        el.textContent = mode === "deposit" ? el.getAttribute("data-price-deposit") : el.getAttribute("data-price-full");
      });
      suffixEls.forEach((el) => {
        el.textContent = mode === "deposit" ? "para iniciar hoy (50%)" : "pago único";
      });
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
