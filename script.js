const STUDIO_CONFIG = {
  brandName: "NexoKora",
  whatsappNumber: "593967303778",
  email: "hola@nexokora.com"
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
    menu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Ocultar FAB de WhatsApp mientras el Hero esté visible
  const hero = document.getElementById("hero-section");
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

  // Flujo interactivo WhatsApp -> IA -> Agenda/CRM
  const flowBtn = document.getElementById("flow-run-btn");
  const flowNodes = document.querySelectorAll("[data-flow-step]");
  const flowLogText = document.getElementById("flow-log-text");
  const flowLogMs = document.getElementById("flow-log-ms");

  if (flowBtn && flowNodes.length === 3 && flowLogText && flowLogMs) {
    let running = false;
    flowBtn.addEventListener("click", () => {
      if (running) return;
      running = true;
      flowBtn.textContent = "Ejecutando...";
      const steps = [
        { idx: 0, log: "01 · Webhook recibido desde WhatsApp Business", ms: "0.2s" },
        { idx: 1, log: "02 · IA calificó intención y propuso 2 horarios", ms: "1.6s" },
        { idx: 2, log: "03 · Lead guardado en CRM + cita confirmada", ms: "1.9s" }
      ];
      steps.forEach((step, i) => {
        setTimeout(() => {
          flowNodes.forEach((n, idx) => n.classList.toggle("is-active", idx === step.idx));
          flowLogText.textContent = step.log;
          flowLogMs.textContent = `latencia ${step.ms}`;
          if (i === steps.length - 1) {
            running = false;
            flowBtn.textContent = "Ejecutar traza →";
          }
        }, i * 520);
      });
    });
  }

  // Mini widget interactivo WhatsApp IA en vivo
  const SIM_SCENARIOS = {
    cita: {
      inMeta: "Cliente · 21:42",
      inText: "Hola, vi su web en Google. ¿Tienen cupo mañana para valoración y qué precio tiene?",
      outMeta: "IA NexoKora · 21:42 (1.8 seg)",
      outText: "¡Hola! La valoración cuesta $25 y mañana tenemos espacio a las 10:30 o 16:00. ¿Cuál horario te queda mejor para separarlo?",
      latency: "en línea · 1.8s"
    },
    precio: {
      inMeta: "Cliente · 22:08",
      inText: "Buenas noches, ¿hacen envíos a Quito y aceptan tarjeta de crédito?",
      outMeta: "IA NexoKora · 22:08 (1.5 seg)",
      outText: "¡Buenas noches! Sí, enviamos a Quito en 24h y aceptamos transferencia o tarjeta. ¿Qué producto te interesa para pasarte el valor exacto?",
      latency: "en línea · 1.5s"
    }
  };

  const waIn = document.getElementById("wa-msg-in");
  const waOut = document.getElementById("wa-msg-out");
  const waLatency = document.getElementById("wa-latency");

  document.querySelectorAll(".wa-prompt-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-sim");
      const data = SIM_SCENARIOS[key];
      if (!data || !waIn || !waOut) return;

      document.querySelectorAll(".wa-prompt-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      waIn.innerHTML = `<span class="wa-meta">${data.inMeta}</span>${data.inText}`;
      waOut.classList.add("is-hidden");
      if (waLatency) waLatency.textContent = "escribiendo...";

      setTimeout(() => {
        waOut.innerHTML = `<span class="wa-meta">${data.outMeta}</span>${data.outText}`;
        waOut.classList.remove("is-hidden");
        if (waLatency) waLatency.textContent = data.latency;
      }, 420);
    });
  });

  // Modal legal (Privacidad / Términos para Google y Meta Ads)
  const modal = document.getElementById("legal-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const LEGAL_COPY = {
    privacidad: {
      title: "Política de Privacidad",
      body: "Los datos que compartas voluntariamente por WhatsApp o correo electrónico se utilizan únicamente para responder tu consulta y elaborar propuestas comerciales. No vendemos ni cedemos tus datos a terceros. Puedes solicitar su eliminación en cualquier momento escribiendo a hola@nexokora.com."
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
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
