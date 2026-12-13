/* =========================================================
   PETROPERÚ CONECTA - LÓGICA INTERACTIVA, ROUTING HASH E IA
   Sin frameworks ni backend · Compatible con GitHub Pages
   ========================================================= */

(function () {
  "use strict";

  /* ---------------------------------------------------------
     DATOS FICTICIOS (Objetos consistentes)
     --------------------------------------------------------- */
  const STATIONS = [
    {
      id: "est-norte",
      name: "Estación Norte",
      route: "Panamericana Norte Km 32 · Puente Piedra",
      availability: "Disponible",
      availabilityRank: 1,
      prices: { Diésel: 16.50, GNV: 1.69, Gasolina: 17.40 },
      fuels: ["Diésel", "GNV", "Gasolina"],
      services: ["24h", "Baños", "Estacionamiento pesado"],
      updated: "Hace 10 min"
    },
    {
      id: "est-sur",
      name: "Estación Sur",
      route: "Panamericana Sur Km 48 · Chilca",
      availability: "Bajo stock",
      availabilityRank: 2,
      prices: { Diésel: 16.20, Gasolina: 17.10 },
      fuels: ["Diésel", "Gasolina"],
      services: ["Mayoristas", "Baños"],
      updated: "Hace 18 min"
    },
    {
      id: "est-este",
      name: "Estación Este",
      route: "Carretera Central Km 24 · Chaclacayo",
      availability: "Disponible",
      availabilityRank: 1,
      prices: { Diésel: 16.80, GNV: 1.75, Gasolina: 17.65 },
      fuels: ["Diésel", "GNV", "Gasolina"],
      services: ["24h", "Baños", "Tienda"],
      updated: "Hace 6 min"
    },
    {
      id: "est-callao",
      name: "Estación Callao Logística",
      route: "Av. Néstor Gambetta Km 9 · Callao",
      availability: "Disponible",
      availabilityRank: 1,
      prices: { Diésel: 16.10, GNV: 1.65 },
      fuels: ["Diésel", "GNV"],
      services: ["24h", "Mayoristas", "Estacionamiento pesado"],
      updated: "Hace 4 min"
    },
    {
      id: "est-arequipa",
      name: "Estación Corredor Sur",
      route: "Variante de Uchumayo Km 14 · Arequipa",
      availability: "Sin stock",
      availabilityRank: 3,
      prices: { Diésel: 16.35, Gasolina: 17.25 },
      fuels: ["Diésel", "Gasolina"],
      services: ["Mayoristas", "24h"],
      updated: "Hace 25 min"
    }
  ];

  const CORPORATE_FUEL_PRICES = {
    "Diésel B5 S-50": 15.10,
    "Gasolina Premium": 16.40,
    "Gasolina Regular": 14.90,
    "GLP Granel": 8.30
  };

  const REQUIREMENTS = [
    {
      id: "req-ruc",
      title: "RUC activo y habido ante SUNAT",
      detail: "La razón social debe contar con condición de contribuyente activo y habido para emisión de comprobantes electrónicos."
    },
    {
      id: "req-dgh",
      title: "Registro de Hidrocarburos (OSINERGMIN / DGH)",
      detail: "Obligatorio para consumidores directos con almacenamiento propio superior a la capacidad mínima regulada."
    },
    {
      id: "req-tanque",
      title: "Certificado de hermeticidad y seguridad de tanques",
      detail: "Acredita que el punto de descarga cumple estándares técnicos para evitar fugas o derrames."
    },
    {
      id: "req-seguro",
      title: "Póliza de seguro de responsabilidad civil vigente",
      detail: "Cobertura requerida durante maniobras de recepción y almacenamiento de combustibles líquidos o GLP."
    },
    {
      id: "req-protocolo",
      title: "Responsable de recepción y zona de descarga habilitada",
      detail: "Acceso libre para cisterna, extintores PQS vigentes y señalización de seguridad industrial."
    }
  ];

  const FUELS_CATALOG = [
    {
      id: "gasolina-regular",
      name: "Gasolina Regular",
      category: "Gasolina",
      spec: "90/91 octanos (RON)",
      price: 16.10,
      unit: "gal",
      efficiency: "Estándar",
      emissions: "Moderadas",
      emissionsRank: 3,
      use: "Autos urbanos y motores aspirados convencionales"
    },
    {
      id: "gasolina-premium",
      name: "Gasolina Premium",
      category: "Gasolina",
      spec: "96+ octanos (RON)",
      price: 17.50,
      unit: "gal",
      efficiency: "Alta respuesta",
      emissions: "Moderadas-bajas",
      emissionsRank: 2,
      use: "Motores turbo, inyección directa o alta compresión"
    },
    {
      id: "diesel-b5",
      name: "Diésel B5 S-50",
      category: "Diésel",
      spec: "Bajo azufre (<= 50 ppm)",
      price: 16.40,
      unit: "gal",
      efficiency: "Alto torque y autonomía",
      emissions: "Controladas (Euro IV/V)",
      emissionsRank: 4,
      use: "Pick-ups, SUVs diésel y viajes largos con carga"
    },
    {
      id: "gnv",
      name: "GNV",
      category: "Gas",
      spec: "Gas Natural Vehicular",
      price: 1.69,
      unit: "m³",
      efficiency: "Máximo ahorro urbano",
      emissions: "Muy bajas",
      emissionsRank: 1,
      use: "Vehículos duales certificados con alto kilometraje diario"
    },
    {
      id: "glp",
      name: "GLP Automotriz",
      category: "Gas",
      spec: "Gas Licuado de Petróleo",
      price: 7.45,
      unit: "gal",
      efficiency: "Equilibrio costo/autonomía",
      emissions: "Bajas",
      emissionsRank: 2,
      use: "Vehículos convertidos certificados para ciudad y carretera"
    }
  ];

  const SAFETY_TIPS = [
    {
      id: "safe-1",
      category: "carga",
      title: "Apaga el motor y evita usar el celular al abastecer",
      detail: "Coloca el vehículo en Parking o neutro con freno de mano. Mantén apagados el motor, luces y dispositivos electrónicos para evitar chispas por estática."
    },
    {
      id: "safe-2",
      category: "carga",
      title: "Verifica el combustible antes de iniciar la descarga",
      detail: "Confirma verbalmente con el operario el tipo de combustible (Regular, Premium, Diésel o Gas) y revisa la etiqueta de tu tapa de tanque."
    },
    {
      id: "safe-3",
      category: "carga",
      title: "No sobrellenes el tanque tras el corte automático",
      detail: "Forzar combustible adicional puede dañar el sistema evaporativo (cánister) y provocar derrames peligrosos."
    },
    {
      id: "safe-4",
      category: "ruta",
      title: "Evita circular constantemente en reserva",
      detail: "Mantener al menos un cuarto de tanque protege la bomba de combustible contra sobrecalentamiento y sedimentos."
    },
    {
      id: "safe-5",
      category: "ruta",
      title: "Revisa presión de neumáticos y mantenimiento",
      detail: "Llantas con baja presión aumentan el consumo de combustible hasta en un 5 % y reducen la estabilidad en frenado."
    },
    {
      id: "safe-6",
      category: "emergencia",
      title: "Qué hacer si cargaste combustible equivocado",
      detail: "No enciendas el motor ni pongas contacto. Avisa al personal de la estación y solicita grúa para drenar el tanque de manera segura."
    },
    {
      id: "safe-7",
      category: "emergencia",
      title: "Ante olor persistente a gas o fuga de combustible",
      detail: "Detén el vehículo en una zona ventilada, apaga el motor, evacúa a los ocupantes y evita cualquier fuente de ignición. Contacta asistencia técnica."
    }
  ];

  /* ---------------------------------------------------------
     ESTADO DE LA APLICACIÓN
     --------------------------------------------------------- */
  const state = {
    route: "transportistas",

    // S1
    s1Search: "",
    s1Filters: new Set(),
    s1Sort: "price-asc",
    s1ExpandedStationId: null,
    s1HighlightedStationId: null,
    s1AiEnabled: true,
    s1AiRejectedIds: new Set(),
    s1AiPrefs: { fuel: "Diésel", priority: "balanced", mayoristaOnly: false },
    s1PlannedStops: [],

    // S2
    s2CheckedReqs: new Set(["req-ruc"]),
    s2AiEnabled: true,
    s2AiRejected: false,
    s2AiShowMath: false,
    s2AiPrefs: { fleet: 12, consumption: 140, frequency: "Quincenal", margin: 0.15 },
    s2RequestsFilter: "ALL",
    s2Requests: [
      {
        id: "SOL-2026-104",
        company: "Transportes Pacífico S.A.C.",
        ruc: "20548791234",
        fuel: "Diésel B5 S-50",
        volume: 3500,
        frequency: "Quincenal",
        date: "2026-12-18",
        total: 60484.58,
        status: "Cotizado"
      },
      {
        id: "SOL-2026-105",
        company: "Agroindustrias del Norte S.A.",
        ruc: "20601234987",
        fuel: "Gasolina Premium",
        volume: 1200,
        frequency: "Mensual",
        date: "2026-12-22",
        total: 23222.40,
        status: "En revisión"
      }
    ],

    // S3
    s3FuelCategory: "ALL",
    s3FuelSort: "default",
    s3HighlightedFuelId: null,
    s3AiEnabled: true,
    s3AiRejectedIds: new Set(),
    s3AiPrefs: { engine: "gasolina_estandar", usage: "mixto", priority: "cuidado_motor" },
    s3SafetyCategory: "ALL"
  };

  /* ---------------------------------------------------------
     UTILIDADES
     --------------------------------------------------------- */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(amount) {
    return "S/ " + Number(amount).toLocaleString("es-PE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  let toastTimer = null;
  function showToast(message) {
    const region = document.getElementById("global-status");
    region.innerHTML = `<div class="toast">${escapeHtml(message)}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      region.innerHTML = "";
    }, 4500);
  }

  function loadSavedStops() {
    try {
      const raw = localStorage.getItem("petroperu_conecta_stops");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) state.s1PlannedStops = parsed;
      }
    } catch (_) {
      // Fallback en memoria si localStorage está bloqueado
    }
  }

  function saveStops() {
    try {
      localStorage.setItem("petroperu_conecta_stops", JSON.stringify(state.s1PlannedStops));
    } catch (_) {
      // Ignorar si almacenamiento no está disponible
    }
  }

  /* ---------------------------------------------------------
     NAVEGACIÓN MEDIANTE HASH (Único HTML, 3 interfaces)
     --------------------------------------------------------- */
  const VALID_ROUTES = {
    transportistas: { viewId: "view-transportistas", headingId: "s1-heading", title: "Transportistas · PETROPERÚ Conecta" },
    empresarios: { viewId: "view-empresarios", headingId: "s2-heading", title: "Empresarios · PETROPERÚ Conecta" },
    conductores: { viewId: "view-conductores", headingId: "s3-heading", title: "Conductores · PETROPERÚ Conecta" }
  };

  function getRouteFromHash() {
    const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    return VALID_ROUTES[raw] ? raw : "transportistas";
  }

  function applyRoute(shouldFocusHeading) {
    const route = getRouteFromHash();
    state.route = route;

    Object.keys(VALID_ROUTES).forEach((key) => {
      const section = document.getElementById(VALID_ROUTES[key].viewId);
      const isCurrent = key === route;
      section.hidden = !isCurrent;
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
      const isActive = link.dataset.route === route;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    document.title = VALID_ROUTES[route].title;

    if (shouldFocusHeading) {
      const heading = document.getElementById(VALID_ROUTES[route].headingId);
      if (heading) heading.focus({ preventScroll: false });
    }
  }

  /* =========================================================
     S1: TRANSPORTISTAS
     ========================================================= */
  function getActiveFuelForStation(station) {
    const fuelFilters = ["Diésel", "GNV", "Gasolina"].filter((f) => state.s1Filters.has(f));
    if (fuelFilters.length > 0 && station.prices[fuelFilters[0]] !== undefined) {
      return fuelFilters[0];
    }
    return station.fuels[0];
  }

  function getFilteredStations() {
    const term = state.s1Search.trim().toLowerCase();
    const fuelFilters = ["Diésel", "GNV", "Gasolina"].filter((f) => state.s1Filters.has(f));
    const serviceFilters = ["24h", "Mayoristas"].filter((s) => state.s1Filters.has(s));

    let list = STATIONS.filter((st) => {
      const matchesText =
        !term ||
        st.name.toLowerCase().includes(term) ||
        st.route.toLowerCase().includes(term) ||
        st.fuels.some((f) => f.toLowerCase().includes(term));

      const matchesFuel =
        fuelFilters.length === 0 || fuelFilters.some((f) => st.fuels.includes(f));

      const matchesServices =
        serviceFilters.every((s) => st.services.includes(s));

      return matchesText && matchesFuel && matchesServices;
    });

    list.sort((a, b) => {
      if (state.s1Sort === "price-asc") {
        const pa = a.prices[getActiveFuelForStation(a)] ?? 999;
        const pb = b.prices[getActiveFuelForStation(b)] ?? 999;
        return pa - pb;
      }
      if (state.s1Sort === "availability") {
        return a.availabilityRank - b.availabilityRank;
      }
      return a.name.localeCompare(b.name, "es");
    });

    return list;
  }

  function availabilityBadgeClass(status) {
    if (status === "Disponible") return "badge-ok";
    if (status === "Bajo stock") return "badge-warn";
    return "badge-danger";
  }

  function renderS1Stations() {
    const container = document.getElementById("s1-stations-list");
    const countEl = document.getElementById("s1-results-count");
    const filtered = getFilteredStations();

    countEl.textContent = `Mostrando ${filtered.length} de ${STATIONS.length} estaciones`;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>No se encontraron estaciones con los filtros seleccionados.</p>
          <button type="button" class="btn btn-secondary btn-sm" data-action="s1-clear-filters">Mostrar todas</button>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered
      .map((st) => {
        const mainFuel = getActiveFuelForStation(st);
        const unit = mainFuel === "GNV" ? "m³" : "gal";
        const isExpanded = state.s1ExpandedStationId === st.id;
        const isHighlighted = state.s1HighlightedStationId === st.id;
        const pricesHtml = Object.entries(st.prices)
          .map(([fuel, price]) => `<li><strong>${escapeHtml(fuel)}:</strong> ${formatMoney(price)} / ${fuel === "GNV" ? "m³" : "gal"}</li>`)
          .join("");

        return `
          <article class="station-card ${isHighlighted ? "is-highlighted" : ""}" id="card-${st.id}">
            <div class="station-top">
              <div>
                <h3 class="station-name">${escapeHtml(st.name)}</h3>
                <p class="station-route">${escapeHtml(st.route)}</p>
              </div>
              <span class="badge ${availabilityBadgeClass(st.availability)}">${escapeHtml(st.availability)}</span>
            </div>

            <div class="station-metrics">
              <span class="station-price">${escapeHtml(mainFuel)}: <strong>${formatMoney(st.prices[mainFuel])}</strong> / ${unit}</span>
              <span>Actualizado: ${escapeHtml(st.updated)}</span>
            </div>

            <div class="station-tags" aria-label="Combustibles y servicios">
              ${st.fuels.map((f) => `<span class="tag-pill">${escapeHtml(f)}</span>`).join("")}
              ${st.services.map((s) => `<span class="badge badge-neutral">${escapeHtml(s)}</span>`).join("")}
            </div>

            <div class="btn-row">
              <button
                type="button"
                class="btn btn-secondary btn-sm"
                data-action="s1-toggle-detail"
                data-id="${st.id}"
                aria-expanded="${isExpanded ? "true" : "false"}"
              >
                ${isExpanded ? "Ocultar detalles" : "Ver detalles"}
              </button>
              <button
                type="button"
                class="btn btn-primary btn-sm"
                data-action="s1-select-planner"
                data-id="${st.id}"
              >
                Planificar parada aquí
              </button>
            </div>

            ${
              isExpanded
                ? `
              <div class="station-details">
                <strong>Tarifario referencial completo:</strong>
                <ul>${pricesHtml}</ul>
                <p><strong>Servicios verificados:</strong> ${escapeHtml(st.services.join(", "))}.</p>
              </div>
            `
                : ""
            }
          </article>
        `;
      })
      .join("");
  }

  function computeS1Recommendation() {
    const { fuel, priority, mayoristaOnly } = state.s1AiPrefs;

    const candidates = STATIONS.filter((st) => {
      if (state.s1AiRejectedIds.has(st.id)) return false;
      if (!st.fuels.includes(fuel)) return false;
      if (st.availability === "Sin stock") return false;
      if (mayoristaOnly && !st.services.includes("Mayoristas")) return false;
      return true;
    });

    if (candidates.length === 0) return null;

    const scored = candidates.map((st) => {
      const price = st.prices[fuel];
      const has24h = st.services.includes("24h");
      const fullStock = st.availability === "Disponible";
      let score = 100 - price * 3;
      if (priority === "price") score = 100 - price * 5 + (fullStock ? 6 : 0);
      if (priority === "24h") score += has24h ? 30 : -15;
      if (priority === "balanced") score += (fullStock ? 18 : 0) + (has24h ? 10 : 0);
      return { station: st, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0].station;
  }

  function renderS1AI() {
    const disabledBox = document.getElementById("s1-ai-disabled-msg");
    const body = document.getElementById("s1-ai-body");
    const statusText = document.getElementById("s1-ai-status-text");
    const out = document.getElementById("s1-ai-recommendation");

    statusText.textContent = state.s1AiEnabled ? "Activa" : "Desactivada";
    disabledBox.hidden = state.s1AiEnabled;
    body.hidden = !state.s1AiEnabled;
    if (!state.s1AiEnabled) return;

    const rec = computeS1Recommendation();
    const { fuel, priority, mayoristaOnly } = state.s1AiPrefs;

    if (!rec) {
      out.innerHTML = `
        <h3 class="ai-suggestion-title">Sin sugerencias activas con los criterios actuales</h3>
        <p class="card-desc">Has rechazado las opciones compatibles o no hay estaciones disponibles con los filtros elegidos.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary btn-sm" data-action="s1-ai-reset">Restablecer sugerencias</button>
        </div>
      `;
      return;
    }

    const priorityText =
      priority === "price"
        ? "menor precio por unidad"
        : priority === "24h"
        ? "atención continua 24h"
        : "equilibrio entre precio competitivo y disponibilidad";

    const unit = fuel === "GNV" ? "m³" : "gal";

    out.innerHTML = `
      <h3 class="ai-suggestion-title">Sugerencia: ${escapeHtml(rec.name)}</h3>
      <p style="margin:0 0 0.4rem;font-size:0.9rem;">
        <strong>${escapeHtml(fuel)}:</strong> ${formatMoney(rec.prices[fuel])} / ${unit} ·
        <span class="badge ${availabilityBadgeClass(rec.availability)}">${escapeHtml(rec.availability)}</span>
      </p>
      <div class="ai-explanation">
        <strong>¿Por qué esta estación?</strong> Evaluamos tu preferencia de <em>${escapeHtml(fuel)}</em> priorizando <em>${priorityText}</em>${mayoristaOnly ? " con atención a mayoristas" : ""}. Esta estación ofrece stock verificado (${escapeHtml(rec.availability)}) en ${escapeHtml(rec.route)}.
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary btn-sm" data-action="s1-ai-verify" data-id="${rec.id}">Verificar estación</button>
        <button type="button" class="btn btn-accent btn-sm" data-action="s1-ai-accept" data-id="${rec.id}">Aplicar al planificador</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-action="s1-ai-reject" data-id="${rec.id}">Rechazar</button>
      </div>
    `;
  }

  function populateS1PlannerStations() {
    const select = document.getElementById("s1-plan-station");
    select.innerHTML = STATIONS.map(
      (st) => `<option value="${st.id}">${escapeHtml(st.name)} (${escapeHtml(st.availability)})</option>`
    ).join("");
  }

  function renderS1PlannedStops() {
    const listEl = document.getElementById("s1-plan-list");
    const summaryEl = document.getElementById("s1-plan-summary");

    if (state.s1PlannedStops.length === 0) {
      summaryEl.textContent = "Aún no tienes paradas programadas en tu ruta.";
      listEl.innerHTML = "";
      return;
    }

    const totalCost = state.s1PlannedStops.reduce((acc, item) => acc + item.estimatedCost, 0);
    summaryEl.textContent = `${state.s1PlannedStops.length} parada(s) planificada(s) · Costo referencial total: ${formatMoney(totalCost)}`;

    listEl.innerHTML = state.s1PlannedStops
      .map((item) => {
        const unit = item.fuel === "GNV" ? "m³" : "gal";
        return `
          <li class="planned-item">
            <div>
              <strong>${escapeHtml(item.stationName)}</strong> · ${escapeHtml(item.fuel)} (${item.volume} ${unit})<br>
              <span>Ruta: ${escapeHtml(item.route)} · ${escapeHtml(item.datetime.replace("T", " "))}</span><br>
              <span>Estimado: <strong>${formatMoney(item.estimatedCost)}</strong></span>
            </div>
            <button type="button" class="btn-link" data-action="s1-remove-stop" data-id="${item.id}" aria-label="Eliminar parada en ${escapeHtml(item.stationName)}">Quitar</button>
          </li>
        `;
      })
      .join("");
  }

  /* =========================================================
     S2: EMPRESARIOS
     ========================================================= */
  function calculateQuoteValues(fuel, volume) {
    const unitPrice = CORPORATE_FUEL_PRICES[fuel] || 15.10;
    let discountRate = 0;
    if (volume >= 8000) discountRate = 0.05;
    else if (volume >= 3000) discountRate = 0.03;

    const gross = unitPrice * volume;
    const discount = gross * discountRate;
    const subtotal = gross - discount;
    const igv = subtotal * 0.18;
    const total = subtotal + igv;

    return { unitPrice, discountRate, discount, subtotal, igv, total };
  }

  function validateS2Form(requireAll) {
    const company = document.getElementById("s2-company");
    const ruc = document.getElementById("s2-ruc");
    const fuel = document.getElementById("s2-fuel");
    const volume = document.getElementById("s2-volume");
    const frequency = document.getElementById("s2-frequency");
    const date = document.getElementById("s2-date");
    const address = document.getElementById("s2-address");
    const errorEl = document.getElementById("s2-form-error");

    [company, ruc, volume, date, address].forEach((el) => el.removeAttribute("aria-invalid"));
    errorEl.hidden = true;

    const volNum = Number(volume.value);
    if (!Number.isFinite(volNum) || volNum < 500 || volNum > 100000) {
      volume.setAttribute("aria-invalid", "true");
      errorEl.textContent = "Ingresa un volumen entre 500 y 100,000 galones.";
      errorEl.hidden = false;
      volume.focus();
      return null;
    }

    if (requireAll) {
      if (company.value.trim().length < 3) {
        company.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Ingresa una razón social válida (mínimo 3 caracteres).";
        errorEl.hidden = false;
        company.focus();
        return null;
      }

      if (!/^(10|20)\d{9}$/.test(ruc.value.trim())) {
        ruc.setAttribute("aria-invalid", "true");
        errorEl.textContent = "El RUC debe tener 11 dígitos numéricos e iniciar con 10 o 20.";
        errorEl.hidden = false;
        ruc.focus();
        return null;
      }

      if (!date.value) {
        date.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Selecciona una fecha estimada de entrega.";
        errorEl.hidden = false;
        date.focus();
        return null;
      }

      if (address.value.trim().length < 6) {
        address.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Ingresa la dirección completa de planta o almacén.";
        errorEl.hidden = false;
        address.focus();
        return null;
      }
    }

    return {
      company: company.value.trim(),
      ruc: ruc.value.trim(),
      fuel: fuel.value,
      volume: volNum,
      frequency: frequency.value,
      date: date.value,
      address: address.value.trim()
    };
  }

  function renderS2Quote(fuel, volume) {
    const box = document.getElementById("s2-quote-result");
    const q = calculateQuoteValues(fuel, volume);

    box.hidden = false;
    box.innerHTML = `
      <h3>Resumen de cotización referencial (Simulación)</h3>
      <div class="quote-grid">
        <span><strong>Combustible:</strong> ${escapeHtml(fuel)}</span>
        <span><strong>Volumen:</strong> ${volume.toLocaleString("es-PE")} gal</span>
        <span><strong>Precio base:</strong> ${formatMoney(q.unitPrice)} / gal</span>
        <span><strong>Descuento volumen:</strong> ${q.discountRate > 0 ? `${(q.discountRate * 100).toFixed(0)} % (-${formatMoney(q.discount)})` : "No aplica (< 3,000 gal)"}</span>
        <span><strong>Subtotal:</strong> ${formatMoney(q.subtotal)}</span>
        <span><strong>IGV (18 %):</strong> ${formatMoney(q.igv)}</span>
      </div>
      <div class="quote-total">
        <span>Total estimado referencial</span>
        <span>${formatMoney(q.total)}</span>
      </div>
    `;
  }

  function renderS2Requirements() {
    const list = document.getElementById("s2-req-list");
    const progressEl = document.getElementById("s2-req-progress");
    const barEl = document.getElementById("s2-req-bar");

    const checkedCount = state.s2CheckedReqs.size;
    const pct = Math.round((checkedCount / REQUIREMENTS.length) * 100);
    progressEl.textContent = `${checkedCount} de ${REQUIREMENTS.length} verificados`;
    barEl.style.width = `${pct}%`;

    list.innerHTML = REQUIREMENTS.map((req) => {
      const checked = state.s2CheckedReqs.has(req.id);
      return `
        <div class="req-item">
          <div class="req-row">
            <input type="checkbox" id="${req.id}" data-req-id="${req.id}" ${checked ? "checked" : ""}>
            <label for="${req.id}">${escapeHtml(req.title)}</label>
          </div>
          <details>
            <summary>Ver detalle del requisito</summary>
            <p>${escapeHtml(req.detail)}</p>
          </details>
        </div>
      `;
    }).join("");
  }

  function computeS2Recommendation() {
    const { fleet, consumption, frequency, margin } = state.s2AiPrefs;
    const weeksMap = { Semanal: 1, Quincenal: 2, Mensual: 4 };
    const weeks = weeksMap[frequency] || 2;
    const baseVolume = fleet * consumption * weeks;
    const rawTotal = baseVolume * (1 + margin);
    const recommendedVolume = Math.max(500, Math.round(rawTotal / 50) * 50);

    let tierNote = "No alcanza escala de descuento corporativo (desde 3,000 gal).";
    if (recommendedVolume >= 8000) {
      tierNote = "Califica a escala referencial de 5 % de descuento por volumen.";
    } else if (recommendedVolume >= 3000) {
      tierNote = "Califica a escala referencial de 3 % de descuento por volumen.";
    }

    return { fleet, consumption, frequency, weeks, margin, baseVolume, recommendedVolume, tierNote };
  }

  function renderS2AI() {
    const disabledBox = document.getElementById("s2-ai-disabled-msg");
    const body = document.getElementById("s2-ai-body");
    const statusText = document.getElementById("s2-ai-status-text");
    const out = document.getElementById("s2-ai-recommendation");

    statusText.textContent = state.s2AiEnabled ? "Activa" : "Desactivada";
    disabledBox.hidden = state.s2AiEnabled;
    body.hidden = !state.s2AiEnabled;
    if (!state.s2AiEnabled) return;

    if (state.s2AiRejected) {
      out.innerHTML = `
        <h3 class="ai-suggestion-title">Sugerencia rechazada</h3>
        <p class="card-desc">Puedes ingresar el volumen manualmente en el formulario o recalcular con nuevos criterios.</p>
        <button type="button" class="btn btn-secondary btn-sm" data-action="s2-ai-restore">Volver a generar sugerencia</button>
      `;
      return;
    }

    const r = computeS2Recommendation();

    out.innerHTML = `
      <h3 class="ai-suggestion-title">Volumen sugerido: ${r.recommendedVolume.toLocaleString("es-PE")} gal (${escapeHtml(r.frequency)})</h3>
      <div class="ai-explanation">
        <strong>¿Por qué este volumen?</strong> Considera ${r.fleet} unidad(es) con un consumo promedio de ${r.consumption} gal/semana durante ${r.weeks} semana(s), más un ${Math.round(r.margin * 100)} % de margen de seguridad operativa. ${r.tierNote}
      </div>
      ${
        state.s2AiShowMath
          ? `
        <div class="summary-strip">
          Cálculo verificable: (${r.fleet} × ${r.consumption} × ${r.weeks}) = ${r.baseVolume.toLocaleString("es-PE")} gal + ${Math.round(r.margin * 100)} % = ${r.recommendedVolume.toLocaleString("es-PE")} gal (redondeado a múltiplos de 50).
        </div>
      `
          : ""
      }
      <div class="btn-row">
        <button type="button" class="btn btn-primary btn-sm" data-action="s2-ai-verify">
          ${state.s2AiShowMath ? "Ocultar cálculo" : "Verificar cálculo"}
        </button>
        <button type="button" class="btn btn-accent btn-sm" data-action="s2-ai-accept">Aplicar al formulario</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-action="s2-ai-reject">Rechazar</button>
      </div>
    `;
  }

  function renderS2Requests() {
    const container = document.getElementById("s2-requests-list");
    const filtered = state.s2Requests.filter(
      (req) => state.s2RequestsFilter === "ALL" || req.status === state.s2RequestsFilter
    );

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">No hay solicitudes con el estado seleccionado.</div>`;
      return;
    }

    container.innerHTML = filtered
      .map((req) => {
        const badgeCls =
          req.status === "Cotizado"
            ? "badge-ok"
            : req.status === "En revisión"
            ? "badge-warn"
            : "badge-danger";

        return `
          <article class="request-card">
            <div class="request-top">
              <span class="request-id">${escapeHtml(req.id)}</span>
              <span class="badge ${badgeCls}">${escapeHtml(req.status)}</span>
            </div>
            <p class="request-meta">
              <strong>${escapeHtml(req.company)}</strong> (RUC ${escapeHtml(req.ruc)})<br>
              ${escapeHtml(req.fuel)} · ${req.volume.toLocaleString("es-PE")} gal (${escapeHtml(req.frequency)})<br>
              Entrega estimada: ${escapeHtml(req.date)} · Total ref.: <strong>${formatMoney(req.total)}</strong>
            </p>
            ${
              req.status !== "Cancelada"
                ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="s2-cancel-req" data-id="${req.id}">Cancelar simulación</button>`
                : `<span class="field-help">Solicitud anulada por el usuario.</span>`
            }
          </article>
        `;
      })
      .join("");
  }

  /* =========================================================
     S3: CONDUCTORES PARTICULARES
     ========================================================= */
  function renderS3Comparator() {
    const tbody = document.getElementById("s3-compare-tbody");

    let items = FUELS_CATALOG.filter(
      (f) => state.s3FuelCategory === "ALL" || f.category === state.s3FuelCategory
    );

    if (state.s3FuelSort === "price-asc") {
      items = [...items].sort((a, b) => a.price - b.price);
    } else if (state.s3FuelSort === "emissions") {
      items = [...items].sort((a, b) => a.emissionsRank - b.emissionsRank);
    }

    tbody.innerHTML = items
      .map((f) => {
        const isHighlighted = state.s3HighlightedFuelId === f.id;
        return `
          <tr id="fuel-row-${f.id}" class="${isHighlighted ? "is-highlighted" : ""}">
            <td><strong>${escapeHtml(f.name)}</strong></td>
            <td>${escapeHtml(f.spec)}</td>
            <td>${formatMoney(f.price)} / ${escapeHtml(f.unit)}</td>
            <td>${escapeHtml(f.efficiency)}</td>
            <td>${escapeHtml(f.emissions)}</td>
            <td>${escapeHtml(f.use)}</td>
          </tr>
        `;
      })
      .join("");
  }

  function evaluateCompatibility(engine, targetFuel, year) {
    // Reglas técnicas orientativas
    if (engine === "diesel") {
      if (targetFuel === "Diésel B5 S-50") {
        return {
          status: "ok",
          title: "Compatible (Referencial)",
          detail: "Los motores diésel requieren exclusivamente Diésel B5 S-50 de bajo azufre para proteger inyectores y filtros."
        };
      }
      return {
        status: "danger",
        title: "No compatible · Riesgo mecánico severo",
        detail: `No cargues ${targetFuel} en un motor diésel. Puede ocasionar fallas graves en la bomba de inyección y el motor.`
      };
    }

    if (targetFuel === "Diésel B5 S-50") {
      return {
        status: "danger",
        title: "No compatible · Riesgo mecánico severo",
        detail: "El Diésel no debe utilizarse en motores gasolineros o duales. Verifica siempre la etiqueta del surtidor."
      };
    }

    if (targetFuel === "GNV") {
      if (engine === "dual_gnv") {
        return {
          status: "ok",
          title: "Compatible (Sistema GNV certificado)",
          detail: "Tu vehículo dual con conversión certificada puede operar con GNV manteniendo revisiones anuales vigentes."
        };
      }
      return {
        status: "danger",
        title: "No compatible sin conversión certificada",
        detail: "El GNV requiere un kit de conversión homologado y cilindro inspeccionado."
      };
    }

    if (targetFuel === "GLP Automotriz") {
      if (engine === "dual_glp") {
        return {
          status: "ok",
          title: "Compatible (Sistema GLP certificado)",
          detail: "Tu vehículo dual con sistema GLP certificado puede abastecerse con GLP Automotriz."
        };
      }
      return {
        status: "danger",
        title: "No compatible sin conversión certificada",
        detail: "Solo vehículos con sistema de conversión a GLP autorizado pueden utilizar este combustible."
      };
    }

    if (engine === "gasolina_turbo") {
      if (targetFuel === "Gasolina Premium") {
        return {
          status: "ok",
          title: "Compatible y recomendada (Referencial)",
          detail: "Los motores turbo o de alta compresión requieren mayor octanaje para prevenir detonaciones (cascabeleo)."
        };
      }
      return {
        status: "warn",
        title: "Uso con precaución",
        detail: "La Gasolina Regular puede resultar de octanaje insuficiente para motores turbo o de alta compresión. Consulta el octanaje mínimo exigido en tu manual."
      };
    }

    // Motor gasolinero estándar o dual operando en gasolina
    if (targetFuel === "Gasolina Regular") {
      return {
        status: "ok",
        title: "Compatible (Referencial)",
        detail: year >= 2018
          ? "Generalmente apta para motores aspirados estándar; verifica si tu modelo moderno exige octanaje Premium."
          : "Apta para la mayoría de motores gasolineros aspirados estándar."
      };
    }

    return {
      status: "ok",
      title: "Compatible (Mayor octanaje)",
      detail: "La Gasolina Premium es compatible con motores gasolineros estándar y ofrece aditivos de limpieza adicionales."
    };
  }

  function computeS3Recommendation() {
    const { engine, usage, priority } = state.s3AiPrefs;

    // Lista ordenada de opciones compatibles según motor y prioridad
    let rankedIds = [];
    if (engine === "diesel") {
      rankedIds = ["diesel-b5"];
    } else if (engine === "dual_gnv") {
      rankedIds = priority === "cuidado_motor" ? ["gasolina-premium", "gnv", "gasolina-regular"] : ["gnv", "gasolina-regular", "gasolina-premium"];
    } else if (engine === "dual_glp") {
      rankedIds = priority === "cuidado_motor" ? ["gasolina-premium", "glp", "gasolina-regular"] : ["glp", "gasolina-regular", "gasolina-premium"];
    } else if (engine === "gasolina_turbo") {
      rankedIds = ["gasolina-premium"];
    } else {
      // Gasolina estándar
      if (priority === "ahorro") rankedIds = ["gasolina-regular", "gasolina-premium"];
      else if (priority === "emisiones" || priority === "cuidado_motor" || usage === "carretera") {
        rankedIds = ["gasolina-premium", "gasolina-regular"];
      } else {
        rankedIds = ["gasolina-regular", "gasolina-premium"];
      }
    }

    const availableId = rankedIds.find((id) => !state.s3AiRejectedIds.has(id));
    if (!availableId) return null;
    return FUELS_CATALOG.find((f) => f.id === availableId) || null;
  }

  function renderS3AI() {
    const disabledBox = document.getElementById("s3-ai-disabled-msg");
    const body = document.getElementById("s3-ai-body");
    const statusText = document.getElementById("s3-ai-status-text");
    const out = document.getElementById("s3-ai-recommendation");

    statusText.textContent = state.s3AiEnabled ? "Activa" : "Desactivada";
    disabledBox.hidden = state.s3AiEnabled;
    body.hidden = !state.s3AiEnabled;
    if (!state.s3AiEnabled) return;

    const rec = computeS3Recommendation();
    const { engine, usage, priority } = state.s3AiPrefs;

    if (!rec) {
      out.innerHTML = `
        <h3 class="ai-suggestion-title">Has descartado las sugerencias compatibles</h3>
        <p class="card-desc">No sugerimos combustibles incompatibles con tu motor para prevenir daños mecánicos. Puedes restablecer o comparar manualmente.</p>
        <button type="button" class="btn btn-secondary btn-sm" data-action="s3-ai-reset">Restablecer orientación</button>
      `;
      return;
    }

    const priorityLabel = {
      ahorro: "ahorro por recorrido",
      cuidado_motor: "protección del motor",
      emisiones: "menores emisiones"
    }[priority];

    const engineLabel = {
      gasolina_estandar: "gasolina estándar",
      gasolina_turbo: "gasolina turbo / alta compresión",
      diesel: "diésel",
      dual_gnv: "dual con GNV",
      dual_glp: "dual con GLP"
    }[engine];

    out.innerHTML = `
      <h3 class="ai-suggestion-title">Orientación: ${escapeHtml(rec.name)}</h3>
      <p style="margin:0 0 0.4rem;font-size:0.9rem;">
        ${escapeHtml(rec.spec)} · <strong>${formatMoney(rec.price)} / ${escapeHtml(rec.unit)}</strong>
      </p>
      <div class="ai-explanation">
        <strong>¿Por qué esta orientación?</strong> Para un motor <em>${engineLabel}</em> con uso <em>${escapeHtml(usage)}</em> y prioridad en <em>${priorityLabel}</em>, esta alternativa ofrece el mejor balance técnico. <strong>Verifica siempre el manual del fabricante antes de cargar.</strong>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary btn-sm" data-action="s3-ai-verify" data-id="${rec.id}">Ver en comparador</button>
        <button type="button" class="btn btn-accent btn-sm" data-action="s3-ai-test" data-name="${escapeHtml(rec.name)}">Probar compatibilidad</button>
        <button type="button" class="btn btn-danger-outline btn-sm" data-action="s3-ai-reject" data-id="${rec.id}">Rechazar</button>
      </div>
    `;
  }

  function renderS3Safety() {
    const container = document.getElementById("s3-safety-list");
    const items = SAFETY_TIPS.filter(
      (tip) => state.s3SafetyCategory === "ALL" || tip.category === state.s3SafetyCategory
    );

    container.innerHTML = items
      .map(
        (tip) => `
        <details class="safety-item">
          <summary>${escapeHtml(tip.title)}</summary>
          <p>${escapeHtml(tip.detail)}</p>
        </details>
      `
      )
      .join("");
  }

  /* =========================================================
     EVENTOS E INICIALIZACIÓN
     ========================================================= */
  function bindS1Events() {
    document.getElementById("s1-search").addEventListener("input", (e) => {
      state.s1Search = e.target.value;
      renderS1Stations();
    });

    document.getElementById("s1-sort").addEventListener("change", (e) => {
      state.s1Sort = e.target.value;
      renderS1Stations();
    });

    document.getElementById("s1-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      const filter = btn.dataset.filter;
      if (state.s1Filters.has(filter)) {
        state.s1Filters.delete(filter);
        btn.classList.remove("is-active");
        btn.setAttribute("aria-pressed", "false");
      } else {
        state.s1Filters.add(filter);
        btn.classList.add("is-active");
        btn.setAttribute("aria-pressed", "true");
      }
      renderS1Stations();
    });

    const resetS1Filters = () => {
      state.s1Search = "";
      state.s1Filters.clear();
      state.s1Sort = "price-asc";
      document.getElementById("s1-search").value = "";
      document.getElementById("s1-sort").value = "price-asc";
      document.querySelectorAll("#s1-filters .chip").forEach((c) => {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
      renderS1Stations();
      showToast("Filtros de estaciones restablecidos.");
    };

    document.getElementById("s1-reset-filters").addEventListener("click", resetS1Filters);

    document.getElementById("s1-stations-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;

      if (action === "s1-clear-filters") {
        resetS1Filters();
      } else if (action === "s1-toggle-detail") {
        state.s1ExpandedStationId = state.s1ExpandedStationId === id ? null : id;
        renderS1Stations();
      } else if (action === "s1-select-planner") {
        const station = STATIONS.find((s) => s.id === id);
        if (!station) return;
        document.getElementById("s1-plan-station").value = station.id;
        document.getElementById("s1-plan-fuel").value = station.fuels[0];
        document.getElementById("s1-plan-volume").focus();
        showToast(`${station.name} seleccionada en el planificador.`);
      }
    });

    // Eventos IA S1
    document.getElementById("s1-ai-toggle").addEventListener("change", (e) => {
      state.s1AiEnabled = e.target.checked;
      renderS1AI();
      showToast(state.s1AiEnabled ? "IA recomendadora de estaciones activada." : "IA recomendadora desactivada.");
    });

    document.getElementById("s1-ai-prefs-toggle").addEventListener("click", (e) => {
      const panel = document.getElementById("s1-ai-prefs-panel");
      const open = panel.hidden;
      panel.hidden = !open;
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("s1-ai-apply-prefs").addEventListener("click", () => {
      state.s1AiPrefs.fuel = document.getElementById("s1-ai-fuel").value;
      state.s1AiPrefs.priority = document.getElementById("s1-ai-priority").value;
      state.s1AiPrefs.mayoristaOnly = document.getElementById("s1-ai-mayorista").checked;
      state.s1AiRejectedIds.clear();
      renderS1AI();
      showToast("Preferencias de IA actualizadas.");
    });

    document.getElementById("s1-ai-recommendation").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;

      if (action === "s1-ai-verify") {
        state.s1HighlightedStationId = id;
        state.s1ExpandedStationId = id;
        renderS1Stations();
        const card = document.getElementById(`card-${id}`);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
        showToast("Estación resaltada en el listado para verificación.");
      } else if (action === "s1-ai-accept") {
        const st = STATIONS.find((s) => s.id === id);
        if (!st) return;
        document.getElementById("s1-plan-station").value = st.id;
        document.getElementById("s1-plan-fuel").value = state.s1AiPrefs.fuel;
        document.getElementById("s1-plan-volume").focus();
        showToast(`Sugerencia aplicada: ${st.name} cargada en tu planificador.`);
      } else if (action === "s1-ai-reject") {
        state.s1AiRejectedIds.add(id);
        renderS1AI();
        showToast("Sugerencia rechazada. Se evaluará otra alternativa.");
      } else if (action === "s1-ai-reset") {
        state.s1AiRejectedIds.clear();
        renderS1AI();
        showToast("Sugerencias de estaciones restablecidas.");
      }
    });

    // Planificador S1
    document.getElementById("s1-planner-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const stationId = document.getElementById("s1-plan-station").value;
      const fuel = document.getElementById("s1-plan-fuel").value;
      const volumeInput = document.getElementById("s1-plan-volume");
      const routeInput = document.getElementById("s1-plan-route");
      const dtInput = document.getElementById("s1-plan-datetime");
      const errorEl = document.getElementById("s1-plan-error");

      [volumeInput, routeInput, dtInput].forEach((el) => el.removeAttribute("aria-invalid"));
      errorEl.hidden = true;

      const station = STATIONS.find((s) => s.id === stationId);
      const volume = Number(volumeInput.value);

      if (!station || !station.fuels.includes(fuel)) {
        errorEl.textContent = `${station ? station.name : "La estación"} no ofrece ${fuel}. Elige un combustible disponible.`;
        errorEl.hidden = false;
        return;
      }

      if (!Number.isFinite(volume) || volume <= 0 || volume > 500) {
        volumeInput.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Ingresa un volumen válido entre 1 y 500.";
        errorEl.hidden = false;
        volumeInput.focus();
        return;
      }

      if (routeInput.value.trim().length < 3) {
        routeInput.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Especifica la ruta o tramo de tu viaje.";
        errorEl.hidden = false;
        routeInput.focus();
        return;
      }

      if (!dtInput.value) {
        dtInput.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Selecciona la fecha y hora estimada de parada.";
        errorEl.hidden = false;
        dtInput.focus();
        return;
      }

      const estimatedCost = station.prices[fuel] * volume;
      state.s1PlannedStops.push({
        id: "stop-" + Date.now(),
        stationId: station.id,
        stationName: station.name,
        fuel,
        volume,
        route: routeInput.value.trim(),
        datetime: dtInput.value,
        estimatedCost
      });

      saveStops();
      renderS1PlannedStops();
      volumeInput.value = "";
      routeInput.value = "";
      showToast(`Parada agregada en ${station.name}.`);
    });

    document.getElementById("s1-plan-clear").addEventListener("click", () => {
      state.s1PlannedStops = [];
      saveStops();
      renderS1PlannedStops();
      showToast("Planificación vaciada.");
    });

    document.getElementById("s1-plan-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action='s1-remove-stop']");
      if (!btn) return;
      state.s1PlannedStops = state.s1PlannedStops.filter((item) => item.id !== btn.dataset.id);
      saveStops();
      renderS1PlannedStops();
      showToast("Parada eliminada del plan.");
    });
  }

  function bindS2Events() {
    document.getElementById("s2-calc-btn").addEventListener("click", () => {
      const data = validateS2Form(false);
      if (!data) return;
      renderS2Quote(data.fuel, data.volume);
      showToast("Cotización referencial calculada.");
    });

    document.getElementById("s2-quote-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const data = validateS2Form(true);
      if (!data) return;

      const quote = calculateQuoteValues(data.fuel, data.volume);
      renderS2Quote(data.fuel, data.volume);

      const nextNum = 106 + state.s2Requests.length;
      const newReq = {
        id: `SOL-2026-${nextNum}`,
        company: data.company,
        ruc: data.ruc,
        fuel: data.fuel,
        volume: data.volume,
        frequency: data.frequency,
        date: data.date,
        total: quote.total,
        status: "En revisión"
      };

      state.s2Requests.unshift(newReq);
      renderS2Requests();
      showToast(`Solicitud simulada ${newReq.id} registrada (sin operación comercial real).`);
    });

    document.getElementById("s2-reset-btn").addEventListener("click", () => {
      document.getElementById("s2-quote-form").reset();
      document.getElementById("s2-form-error").hidden = true;
      document.getElementById("s2-quote-result").hidden = true;
      showToast("Formulario de cotización limpiado.");
    });

    document.getElementById("s2-req-list").addEventListener("change", (e) => {
      const cb = e.target.closest("input[type='checkbox']");
      if (!cb) return;
      const id = cb.dataset.reqId;
      if (cb.checked) state.s2CheckedReqs.add(id);
      else state.s2CheckedReqs.delete(id);
      renderS2Requirements();
    });

    // Eventos IA S2
    document.getElementById("s2-ai-toggle").addEventListener("change", (e) => {
      state.s2AiEnabled = e.target.checked;
      renderS2AI();
      showToast(state.s2AiEnabled ? "IA recomendadora de volúmenes activada." : "IA de volúmenes desactivada.");
    });

    document.getElementById("s2-ai-prefs-toggle").addEventListener("click", (e) => {
      const panel = document.getElementById("s2-ai-prefs-panel");
      const open = panel.hidden;
      panel.hidden = !open;
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("s2-ai-apply-prefs").addEventListener("click", () => {
      const fleet = Math.max(1, Number(document.getElementById("s2-ai-fleet").value) || 1);
      const consumption = Math.max(10, Number(document.getElementById("s2-ai-consumption").value) || 10);
      const frequency = document.getElementById("s2-ai-freq").value;
      const margin = Number(document.getElementById("s2-ai-margin").value) || 0.15;

      state.s2AiPrefs = { fleet, consumption, frequency, margin };
      state.s2AiRejected = false;
      renderS2AI();
      showToast("Volumen sugerido recalculado con tus criterios.");
    });

    document.getElementById("s2-ai-recommendation").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === "s2-ai-verify") {
        state.s2AiShowMath = !state.s2AiShowMath;
        renderS2AI();
      } else if (action === "s2-ai-accept") {
        const rec = computeS2Recommendation();
        const fuel = document.getElementById("s2-fuel").value;
        document.getElementById("s2-volume").value = rec.recommendedVolume;
        document.getElementById("s2-frequency").value = rec.frequency;
        renderS2Quote(fuel, rec.recommendedVolume);
        document.getElementById("s2-volume").focus();
        showToast(`Volumen de ${rec.recommendedVolume.toLocaleString("es-PE")} gal aplicado a la cotización.`);
      } else if (action === "s2-ai-reject") {
        state.s2AiRejected = true;
        renderS2AI();
        showToast("Sugerencia de volumen rechazada.");
      } else if (action === "s2-ai-restore") {
        state.s2AiRejected = false;
        renderS2AI();
      }
    });

    document.getElementById("s2-requests-filter").addEventListener("change", (e) => {
      state.s2RequestsFilter = e.target.value;
      renderS2Requests();
    });

    document.getElementById("s2-requests-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action='s2-cancel-req']");
      if (!btn) return;
      const req = state.s2Requests.find((r) => r.id === btn.dataset.id);
      if (!req) return;
      req.status = "Cancelada";
      renderS2Requests();
      showToast(`Solicitud simulada ${req.id} cancelada.`);
    });
  }

  function bindS3Events() {
    document.getElementById("s3-fuel-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.s3FuelCategory = btn.dataset.category;
      document.querySelectorAll("#s3-fuel-filters .chip").forEach((c) => {
        const active = c === btn;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      renderS3Comparator();
    });

    document.getElementById("s3-fuel-sort").addEventListener("change", (e) => {
      state.s3FuelSort = e.target.value;
      renderS3Comparator();
    });

    document.getElementById("s3-compat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const yearInput = document.getElementById("s3-vehicle-year");
      const vehicleType = document.getElementById("s3-vehicle-type").value;
      const engine = document.getElementById("s3-engine-type").value;
      const targetFuel = document.getElementById("s3-target-fuel").value;
      const errorEl = document.getElementById("s3-compat-error");
      const resultEl = document.getElementById("s3-compat-result");

      yearInput.removeAttribute("aria-invalid");
      errorEl.hidden = true;

      const year = Number(yearInput.value);
      if (!Number.isFinite(year) || year < 1990 || year > 2026) {
        yearInput.setAttribute("aria-invalid", "true");
        errorEl.textContent = "Ingresa un año de vehículo válido entre 1990 y 2026.";
        errorEl.hidden = false;
        yearInput.focus();
        return;
      }

      const res = evaluateCompatibility(engine, targetFuel, year);
      resultEl.hidden = false;
      resultEl.className = `compat-box status-${res.status}`;
      resultEl.innerHTML = `
        <h3>${escapeHtml(res.title)} · ${escapeHtml(targetFuel)}</h3>
        <p><strong>Vehículo evaluado:</strong> ${escapeHtml(vehicleType)} (${year})</p>
        <p>${escapeHtml(res.detail)}</p>
        <p><strong>Recordatorio obligatorio:</strong> Confirma siempre esta compatibilidad en las especificaciones del fabricante (manual del vehículo o etiqueta de la tapa de combustible).</p>
      `;
      showToast("Verificación orientativa de compatibilidad completada.");
    });

    // Eventos IA S3
    document.getElementById("s3-ai-toggle").addEventListener("change", (e) => {
      state.s3AiEnabled = e.target.checked;
      renderS3AI();
      showToast(state.s3AiEnabled ? "IA orientadora de combustibles activada." : "IA orientadora desactivada.");
    });

    document.getElementById("s3-ai-prefs-toggle").addEventListener("click", (e) => {
      const panel = document.getElementById("s3-ai-prefs-panel");
      const open = panel.hidden;
      panel.hidden = !open;
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });

    document.getElementById("s3-ai-apply-prefs").addEventListener("click", () => {
      state.s3AiPrefs.engine = document.getElementById("s3-ai-engine").value;
      state.s3AiPrefs.usage = document.getElementById("s3-ai-usage").value;
      state.s3AiPrefs.priority = document.getElementById("s3-ai-priority").value;
      state.s3AiRejectedIds.clear();
      renderS3AI();
      showToast("Preferencias de orientación actualizadas.");
    });

    document.getElementById("s3-ai-recommendation").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === "s3-ai-verify") {
        state.s3FuelCategory = "ALL";
        state.s3HighlightedFuelId = btn.dataset.id;
        document.querySelectorAll("#s3-fuel-filters .chip").forEach((c) => {
          const isAll = c.dataset.category === "ALL";
          c.classList.toggle("is-active", isAll);
          c.setAttribute("aria-pressed", String(isAll));
        });
        renderS3Comparator();
        const row = document.getElementById(`fuel-row-${btn.dataset.id}`);
        if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
        showToast("Combustible resaltado en la tabla comparativa.");
      } else if (action === "s3-ai-test") {
        document.getElementById("s3-engine-type").value = state.s3AiPrefs.engine;
        document.getElementById("s3-target-fuel").value = btn.dataset.name;
        document.getElementById("s3-compat-form").requestSubmit();
      } else if (action === "s3-ai-reject") {
        state.s3AiRejectedIds.add(btn.dataset.id);
        renderS3AI();
        showToast("Orientación rechazada.");
      } else if (action === "s3-ai-reset") {
        state.s3AiRejectedIds.clear();
        renderS3AI();
        showToast("Orientación de IA restablecida.");
      }
    });

    document.getElementById("s3-safety-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      state.s3SafetyCategory = btn.dataset.safety;
      document.querySelectorAll("#s3-safety-filters .chip").forEach((c) => {
        const active = c === btn;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      renderS3Safety();
    });
  }

  function setDefaultDates() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

    const s2Date = document.getElementById("s2-date");
    if (s2Date) {
      s2Date.min = todayIso;
      s2Date.value = todayIso;
    }

    const s1Dt = document.getElementById("s1-plan-datetime");
    if (s1Dt) {
      s1Dt.value = `${todayIso}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
    }
  }

  function init() {
    loadSavedStops();
    setDefaultDates();

    // Render inicial
    populateS1PlannerStations();
    renderS1Stations();
    renderS1AI();
    renderS1PlannedStops();

    renderS2Requirements();
    renderS2AI();
    renderS2Requests();

    renderS3Comparator();
    renderS3AI();
    renderS3Safety();

    // Eventos
    bindS1Events();
    bindS2Events();
    bindS3Events();

    // Hash routing
    if (!window.location.hash) {
      history.replaceState(null, "", "#transportistas");
    }
    applyRoute(false);
    window.addEventListener("hashchange", () => applyRoute(true));
  }

  document.addEventListener("DOMContentLoaded", init);
})();