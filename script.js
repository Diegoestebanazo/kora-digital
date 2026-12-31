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
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Ocultar FAB mientras Hero, Planes, CTA Final o Footer estén visibles (cero solapamiento en móvil)
  const waFloat = document.getElementById("wa-float");
  const hideZones = [
    document.getElementById("hero-section"),
    document.getElementById("planes"),
    document.getElementById("contacto"),
    document.querySelector("footer")
  ].filter(Boolean);

  if (waFloat && hideZones.length > 0 && "IntersectionObserver" in window) {
    const activeHidden = new Set();
    const fabObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) activeHidden.add(e.target);
          else activeHidden.delete(e.target);
        });
        waFloat.classList.toggle("is-visible", activeHidden.size === 0);
      },
      { threshold: 0.08 }
    );
    hideZones.forEach((el) => fabObs.observe(el));
  } else if (waFloat) {
    waFloat.classList.add("is-visible");
  }

  // 1. SCROLL REVEAL CHOREOGRAPHY
  const revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  // 2. SMOOTH LERP 3D MOTION ON STATIC HIT-AREA (ZERO EDGE JITTER BUG!)
  const hitArea = document.getElementById("stage-3d-hitarea");
  const rig = document.getElementById("device-3d-rig");
  if (hitArea && rig && !prefersReduced) {
    let targetRx = 4;
    let targetRy = -8;
    let currentRx = 4;
    let currentRy = -8;
    let isPointerInside = false;
    let startTime = performance.now();

    if (window.matchMedia("(pointer: fine)").matches) {
      hitArea.addEventListener("pointerenter", () => {
        isPointerInside = true;
      });
      hitArea.addEventListener("pointermove", (e) => {
        const rect = hitArea.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetRy = nx * 20;
        targetRx = -ny * 14;
      });
      hitArea.addEventListener("pointerleave", () => {
        isPointerInside = false;
      });
    }

    const animatePhone3D = (now) => {
      const t = (now - startTime) * 0.001;
      if (!isPointerInside) {
        targetRx = 4.5 + Math.sin(t * 1.1) * 2.5;
        targetRy = -7 + Math.cos(t * 0.85) * 3.5;
      }
      currentRx += (targetRx - currentRx) * 0.08;
      currentRy += (targetRy - currentRy) * 0.08;
      const floatY = Math.sin(t * 1.25) * 7;
      rig.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg)`;
      requestAnimationFrame(animatePhone3D);
    };
    requestAnimationFrame(animatePhone3D);
  }

  // Smooth zero-jitter 3D tilt + specular spotlight sheen on static wrappers
  if (!prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt-wrap]").forEach((wrap) => {
      const inner = wrap.firstElementChild;
      if (!inner) return;
      wrap.addEventListener("pointermove", (e) => {
        const r = wrap.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * 100;
        const py = ((e.clientY - r.top) / r.height) * 100;
        const x = px / 100 - 0.5;
        const y = py / 100 - 0.5;
        inner.style.setProperty("--mx", `${px.toFixed(1)}%`);
        inner.style.setProperty("--my", `${py.toFixed(1)}%`);
        inner.style.transform = `rotateX(${(-y * 5.5).toFixed(2)}deg) rotateY(${(x * 5.5).toFixed(2)}deg) translateY(-4px)`;
      });
      wrap.addEventListener("pointerleave", () => {
        inner.style.transform = "";
      });
    });
  }

  // Smooth lerp 3D tilt on Closing CTA Horizon Portal (zero edge jitter)
  const ctaHit = document.getElementById("cta-3d-hitarea");
  const ctaCard = document.getElementById("cta-3d-card");
  if (ctaHit && ctaCard && !prefersReduced && window.matchMedia("(pointer: fine)").matches) {
    let ctaTx = 0;
    let ctaTy = 0;
    let ctaCx = 0;
    let ctaCy = 0;
    let ctaRaf = null;

    const tickCta = () => {
      ctaCx += (ctaTx - ctaCx) * 0.08;
      ctaCy += (ctaTy - ctaCy) * 0.08;
      ctaCard.style.transform = `rotateX(${ctaCx.toFixed(2)}deg) rotateY(${ctaCy.toFixed(2)}deg)`;
      if (Math.abs(ctaTx - ctaCx) > 0.02 || Math.abs(ctaTy - ctaCy) > 0.02) {
        ctaRaf = requestAnimationFrame(tickCta);
      } else {
        ctaRaf = null;
      }
    };

    ctaHit.addEventListener("pointermove", (e) => {
      const r = ctaHit.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      ctaTy = nx * 8;
      ctaTx = -ny * 6;
      if (!ctaRaf) ctaRaf = requestAnimationFrame(tickCta);
    });

    ctaHit.addEventListener("pointerleave", () => {
      ctaTx = 0;
      ctaTy = 0;
      if (!ctaRaf) ctaRaf = requestAnimationFrame(tickCta);
    });
  }

  // 2B. 60FPS SCROLL-DRIVEN 3D CHOREOGRAPHY (updates --scroll-p & --scroll-abs)
  const scroll3DEls = document.querySelectorAll("[data-scroll-3d]");
  if (scroll3DEls.length > 0 && !prefersReduced) {
    let scrollTicking = false;
    const updateScroll3D = () => {
      scrollTicking = false;
      const vh = window.innerHeight || 800;
      scroll3DEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height * 0.5;
        // Normalized progress from -1 (entering bottom) to 0 (centered) to +1 (exiting top)
        const raw = (vh * 0.5 - center) / (vh * 0.65);
        const p = Math.max(-1, Math.min(1, raw));
        const absFocus = Math.max(0, 1 - Math.abs(p));
        el.style.setProperty("--scroll-p", p.toFixed(3));
        el.style.setProperty("--scroll-abs", absFocus.toFixed(3));
      });
    };

    const onScroll3D = () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScroll3D);
      }
    };

    window.addEventListener("scroll", onScroll3D, { passive: true });
    window.addEventListener("resize", onScroll3D, { passive: true });
    updateScroll3D();
  }

  // 3. AUTONOMOUS LIVING HERO WHATSAPP ANIMATION (AUTO-CYCLES WITHOUT CLICKING)
  const HERO_DEMOS = {
    clinica: {
      avatar: "CL",
      biz: "Clínica Dental",
      latency: "1.8s",
      b1: "Hola, ¿tienen cupo mañana para valoración?",
      b2: "¡Hola! Sí, mañana tenemos 10:30 AM o 4:00 PM ($25). ¿Cuál prefieres?",
      b3: "10:30 AM por favor",
      b4: "¡Listo! Cita reservada para mañana 10:30 AM.",
      toastTitle: "Cita agendada",
      toastSub: "Calendar + CRM"
    },
    tienda: {
      avatar: "TD",
      biz: "Tienda Online",
      latency: "1.5s",
      b1: "Buenas noches, ¿envían a Quito y aceptan transferencia?",
      b2: "¡Buenas noches! Sí, enviamos en 24h a todo el país con transferencia o tarjeta.",
      b3: "Quiero pedir 2 unidades",
      b4: "¡Genial! Pedido registrado ($64). Te envío los datos de pago ahora.",
      toastTitle: "Pedido registrado",
      toastSub: "Alerta a ventas"
    },
    servicios: {
      avatar: "SV",
      biz: "Servicios Pro",
      latency: "1.7s",
      b1: "Hola, vi su web en Google. ¿Me ayudan con una cotización?",
      b2: "¡Hola! Con gusto. ¿Para qué ciudad necesitas el servicio?",
      b3: "Guayaquil, esta semana",
      b4: "Perfecto, tenemos espacio el jueves 11:00 AM. ¿Agendamos?",
      toastTitle: "Lead calificado",
      toastSub: "Listo para cierre"
    }
  };

  const indOrder = ["clinica", "tienda", "servicios"];
  let currentIndIdx = 0;
  let demoTimers = [];
  let autoLoopTimer = null;

  const indBtns = document.querySelectorAll("[data-ind]");
  const demoAvatar = document.getElementById("demo-avatar");
  const demoBiz = document.getElementById("demo-biz");
  const demoLatency = document.getElementById("demo-latency");
  const demoB1 = document.getElementById("demo-b1");
  const demoB2 = document.getElementById("demo-b2");
  const demoB3 = document.getElementById("demo-b3");
  const demoB4 = document.getElementById("demo-b4");
  const demoTyping = document.getElementById("demo-typing");
  const demoToastTitle = document.getElementById("demo-toast-title");
  const demoToastSub = document.getElementById("demo-toast-sub");

  const playDemoScenario = (key) => {
    demoTimers.forEach((id) => clearTimeout(id));
    demoTimers = [];

    const d = HERO_DEMOS[key];
    if (!d || !demoB1 || !demoB2 || !demoB3 || !demoB4) return;

    indBtns.forEach((b) => {
      const active = b.getAttribute("data-ind") === key;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });

    if (demoAvatar) demoAvatar.textContent = d.avatar;
    if (demoBiz) demoBiz.textContent = d.biz;
    if (demoLatency) demoLatency.textContent = d.latency;
    if (demoToastTitle) demoToastTitle.textContent = d.toastTitle;
    if (demoToastSub) demoToastSub.textContent = d.toastSub;

    if (prefersReduced) {
      demoB1.innerHTML = `${d.b1}<span class="chat-time">21:14</span>`;
      demoB2.innerHTML = `${d.b2}<span class="chat-time">21:14 ✓✓</span>`;
      demoB3.innerHTML = `${d.b3}<span class="chat-time">21:15</span>`;
      demoB4.innerHTML = `${d.b4}<span class="chat-time">21:15 ✓✓</span>`;
      [demoB1, demoB2, demoB3, demoB4].forEach((el) => el.classList.remove("is-hidden"));
      return;
    }

    [demoB1, demoB2, demoB3, demoB4].forEach((el) => el.classList.add("is-hidden"));
    if (demoTyping) demoTyping.classList.remove("is-typing");

    demoTimers.push(
      setTimeout(() => {
        demoB1.innerHTML = `${d.b1}<span class="chat-time">21:14</span>`;
        demoB1.classList.remove("is-hidden");
      }, 150),
      setTimeout(() => {
        if (demoTyping) demoTyping.classList.add("is-typing");
      }, 650),
      setTimeout(() => {
        if (demoTyping) demoTyping.classList.remove("is-typing");
        demoB2.innerHTML = `${d.b2}<span class="chat-time">21:14 ✓✓</span>`;
        demoB2.classList.remove("is-hidden");
      }, 1450),
      setTimeout(() => {
        demoB3.innerHTML = `${d.b3}<span class="chat-time">21:15</span>`;
        demoB3.classList.remove("is-hidden");
      }, 2400),
      setTimeout(() => {
        demoB4.innerHTML = `${d.b4}<span class="chat-time">21:15 ✓✓</span>`;
        demoB4.classList.remove("is-hidden");
      }, 3150)
    );
  };

  const scheduleNextDemo = () => {
    if (prefersReduced) return;
    clearTimeout(autoLoopTimer);
    autoLoopTimer = setTimeout(() => {
      currentIndIdx = (currentIndIdx + 1) % indOrder.length;
      playDemoScenario(indOrder[currentIndIdx]);
      scheduleNextDemo();
    }, 6800);
  };

  indBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-ind");
      currentIndIdx = indOrder.indexOf(key);
      playDemoScenario(key);
      scheduleNextDemo();
    });
  });

  playDemoScenario("clinica");
  scheduleNextDemo();

  // Cards stay calm at rest and react smoothly in 3D on user hover (no auto-blinking loops)

  // 5. AUTO-TRIGGERED SPEED RACE ON SCROLL + REPLAY BUTTON
  const speedCard = document.getElementById("speed-card");
  const raceBtn = document.getElementById("race-run-btn");
  const fastBar = document.getElementById("race-fast-bar");
  const slowBar = document.getElementById("race-slow-bar");
  const fastTime = document.getElementById("race-fast-time");
  const slowTime = document.getElementById("race-slow-time");

  const runSpeedRace = () => {
    if (!fastBar || !slowBar) return;
    fastBar.style.transition = "none";
    slowBar.style.transition = "none";
    fastBar.style.width = "0%";
    slowBar.style.width = "0%";
    if (fastTime) fastTime.textContent = "0.0s";
    if (slowTime) slowTime.textContent = "cargando...";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fastBar.style.transition = "width 0.75s cubic-bezier(0.16, 1, 0.3, 1)";
        slowBar.style.transition = "width 2.4s linear";
        fastBar.style.width = "100%";
        slowBar.style.width = "24%";
        setTimeout(() => {
          if (fastTime) fastTime.textContent = "0.8s ✓";
        }, 720);
        setTimeout(() => {
          if (slowTime) slowTime.textContent = "6.4s ✕";
        }, 2000);
      });
    });
  };

  if (raceBtn) raceBtn.addEventListener("click", runSpeedRace);

  if (speedCard && "IntersectionObserver" in window && !prefersReduced) {
    const raceObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runSpeedRace();
            raceObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    raceObs.observe(speedCard);
  }

  // 6. CALCULADORA INTERACTIVA DE CHATS RESCATADOS
  const slider = document.getElementById("chat-slider");
  const sliderVal = document.getElementById("chat-slider-val");
  const calcRescued = document.getElementById("calc-rescued");
  const calcHours = document.getElementById("calc-hours");

  if (slider && sliderVal && calcRescued && calcHours) {
    const updateCalc = () => {
      const daily = Number(slider.value);
      const rescuedMonth = Math.round(daily * 30 * 0.3);
      const hoursWeek = Math.max(3, Math.round((daily * 7 * 4.5) / 60));
      sliderVal.textContent = `${daily} / día`;
      calcRescued.textContent = `~${rescuedMonth}`;
      calcHours.textContent = `~${hoursWeek} h`;
    };
    slider.addEventListener("input", updateCalc);
    updateCalc();
  }

  // 7. SELECTOR INTERACTIVO DE 3 TABS EN WHATSAPP IA
  const WA_TIERS = {
    simple: {
      price: "$290",
      recurring: "+ $45/mes servidor, monitoreo y soporte",
      note: "Ideal para empezar · Responde dudas 24/7 sin perder tu celular.",
      bullets: [
        "IA 24/7 entrenada con tus precios y servicios",
        "Mantienes tu WhatsApp normal en tu celular",
        "Alertas a tu número cuando un cliente quiere comprar"
      ],
      ctaText: "Cotizar Bot Simple ($290 + $45/mes)",
      planLabel: "WhatsApp IA — Bot Simple ($290 + $45/mes)",
      waMessage: "Hola, me interesa el plan Bot Simple ($290 + $45/mes) de WhatsApp IA."
    },
    n8n: {
      price: "$590",
      recurring: "+ $75/mes servidor, monitoreo y soporte",
      note: "Recomendado · WhatsApp IA + agenda en Google Calendar / CRM.",
      bullets: [
        "WhatsApp IA 24/7 con flujos n8n a medida",
        "Agendamiento automático en Google Calendar / CRM",
        "Seguimiento y alerta inmediata a tu celular"
      ],
      ctaText: "Cotizar n8n + Agenda ($590 + $75/mes)",
      planLabel: "WhatsApp IA — n8n + Agenda ($590 + $75/mes)",
      waMessage: "Hola, me interesa el plan n8n + Agenda ($590 + $75/mes) de WhatsApp IA."
    },
    bundle: {
      price: "$790",
      recurring: "+ $95/mes hosting, servidor IA y soporte completo",
      note: "Todo en uno · Landing Page Pro + Bot WhatsApp IA + Agenda/CRM.",
      bullets: [
        "Landing Page Pro (< 1s) lista para Google y Meta Ads",
        "Bot WhatsApp IA 24/7 con agendamiento y CRM",
        "Hosting, SSL y soporte mensual completo incluido"
      ],
      ctaText: "Cotizar Web + Bot IA ($790 + $95/mes)",
      planLabel: "WhatsApp IA — Web + Bot IA ($790 + $95/mes)",
      waMessage: "Hola, me interesa el plan Web + Bot IA ($790 + $95/mes)."
    }
  };

  const tierTabs = document.querySelectorAll("[data-wa-tier]");
  const tierPanel = document.getElementById("wa-plan-panel");
  const tierPrice = document.getElementById("wa-tier-price");
  const tierRecurring = document.getElementById("wa-tier-recurring");
  const tierNote = document.getElementById("wa-tier-note");
  const tierBullets = document.getElementById("wa-tier-bullets");
  const tierCta = document.getElementById("wa-tier-cta");

  const selectTier = (key) => {
    const tier = WA_TIERS[key];
    if (!tier || !tierPanel || !tierPrice || !tierRecurring || !tierNote || !tierBullets || !tierCta) return;

    tierTabs.forEach((tab) => {
      const active = tab.getAttribute("data-wa-tier") === key;
      tab.setAttribute("aria-selected", String(active));
      if (active) tierPanel.setAttribute("aria-labelledby", tab.id);
    });

    tierPanel.classList.add("is-switching");
    setTimeout(() => {
      tierPrice.textContent = tier.price;
      tierRecurring.textContent = tier.recurring;
      tierNote.textContent = tier.note;
      tierBullets.innerHTML = tier.bullets.map((item) => `<li>${item}</li>`).join("");
      tierCta.textContent = tier.ctaText;
      tierCta.setAttribute("data-plan", tier.planLabel);
      tierCta.setAttribute("data-wa-link", tier.waMessage);
      tierCta.setAttribute(
        "href",
        `https://wa.me/${STUDIO_CONFIG.whatsappNumber}?text=${encodeURIComponent(tier.waMessage)}`
      );
      tierPanel.classList.remove("is-switching");
    }, 100);
  };

  tierTabs.forEach((tab) => {
    tab.addEventListener("click", () => selectTier(tab.getAttribute("data-wa-tier")));
    tab.addEventListener("keydown", (e) => {
      const list = Array.from(tierTabs);
      const idx = list.indexOf(tab);
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = list[(idx + 1) % list.length];
        next.focus();
        selectTier(next.getAttribute("data-wa-tier"));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = list[(idx - 1 + list.length) % list.length];
        prev.focus();
        selectTier(prev.getAttribute("data-wa-tier"));
      }
    });
  });

  // Modal legal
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
