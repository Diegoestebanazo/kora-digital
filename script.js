const STUDIO_CONFIG = {
  brandName: "Kora Digital",
  whatsappNumber: "593993991075",
  email: "hola@koradigital.ec"
};

function trackLead(plan) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "generate_lead", source: "whatsapp", plan });
  if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { event_label: plan });
  if (typeof window.fbq === "function") window.fbq("track", "Contact", { content_name: plan });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-brand-name]").forEach((el) => {
    el.textContent = STUDIO_CONFIG.brandName;
  });

  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    const msg = el.getAttribute("data-wa-link") || "Hola, quiero más información.";
    const plan = el.getAttribute("data-plan") || "General";
    el.setAttribute("href", `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
    el.addEventListener("click", () => trackLead(plan));
  });

  document.querySelectorAll("[data-email-link]").forEach((el) => {
    el.setAttribute("href", `mailto:${STUDIO_CONFIG.email}?subject=${encodeURIComponent("Cotización de proyecto web")}`);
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

  // Simulador interactivo de cliente -> WhatsApp -> CRM
  const replayBtn = document.getElementById("sim-replay");
  const replyMsg = document.getElementById("sim-reply");
  const crmBox = document.getElementById("sim-crm");
  if (replayBtn && replyMsg && crmBox) {
    replayBtn.addEventListener("click", () => {
      replyMsg.classList.remove("show");
      crmBox.classList.remove("pulse");
      replayBtn.textContent = "Respondiendo...";
      setTimeout(() => {
        replyMsg.classList.add("show");
        crmBox.classList.add("pulse");
        replayBtn.textContent = "Simular otro cliente";
      }, 650);
    });
  }

  // Modal legal (Privacidad / Términos para Google y Meta Ads)
  const modal = document.getElementById("legal-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const LEGAL_COPY = {
    privacidad: {
      title: "Política de Privacidad",
      body: "Los datos que compartas voluntariamente por WhatsApp o correo electrónico se utilizan únicamente para responder tu consulta y elaborar propuestas comerciales. No vendemos ni cedemos tus datos a terceros. Puedes solicitar su eliminación en cualquier momento escribiendo a hola@koradigital.ec."
    },
    terminos: {
      title: "Términos del Servicio",
      body: "Los proyectos web y de automatización se contratan bajo alcance acordado por escrito (50% al iniciar y 50% contra entrega). El dominio permanece siempre a nombre del cliente. El mantenimiento mensual cubre hosting, SSL, respaldos y actualizaciones menores."
    }
  };
  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const data = LEGAL_COPY[btn.getAttribute("data-modal")];
      if (data && modal) {
        modalTitle.textContent = data.title;
        modalBody.textContent = data.body;
        modal.showModal();
      }
    });
  });
  if (modalClose && modal) modalClose.addEventListener("click", () => modal.close());

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
