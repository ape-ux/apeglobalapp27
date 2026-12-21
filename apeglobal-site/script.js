const MODE_DATA = {
  ocean: {
    title: "Ocean LCL and FCL quoting",
    description:
      "Compare consolidated and full-container routing options between US gateways and Latin American hubs inside FlowAI, complete with destination charge visibility and CFS tracking.",
    lanes: [
      { corridor: "Miami to Panama City", transit: "4 to 6 days", frequency: "Weekly" },
      { corridor: "Miami to Santos (São Paulo)", transit: "14 to 18 days", frequency: "Weekly" },
      { corridor: "Santos to Miami", transit: "15 to 19 days", frequency: "Weekly" }
    ],
    features: [
      "Side-by-side ocean carrier and CFS comparisons",
      "Automated arrival alerts and last-free-day tracking",
      "Direct handoff from quote approval to booking"
    ]
  },
  air: {
    title: "Time-critical air freight",
    description:
      "Price urgent parcel and consolidated air cargo in seconds with consistent chargeable weight calculations and transparent gateway schedules across the Americas.",
    lanes: [
      { corridor: "Miami to Panama City (PTY)", transit: "1 to 2 days", frequency: "Daily" },
      { corridor: "Miami to São Paulo (GRU)", transit: "2 to 3 days", frequency: "Daily" },
      { corridor: "São Paulo to Miami (MIA)", transit: "2 to 4 days", frequency: "Daily" }
    ],
    features: [
      "Unified dimensional and gross weight calculations",
      "Door-to-airport and door-to-door schedule visibility",
      "Centralized quote history tied to each customer account"
    ]
  },
  ground: {
    title: "Domestic LTL, FTL, and drayage",
    description:
      "Connect port and CFS arrivals directly to inland US delivery with multi-carrier trucking quotes, accessorial selection, and shipment milestone tracking.",
    lanes: [
      { corridor: "Miami CFS to South Florida", transit: "Same or next day", frequency: "On demand" },
      { corridor: "Port of Miami to Atlanta", transit: "2 to 3 days", frequency: "Daily" },
      { corridor: "US Midwest to Miami gateway", transit: "3 to 5 days", frequency: "Daily" }
    ],
    features: [
      "Instant accessorial inclusion (liftgate, residential, appointment)",
      "Integrated nearest-terminal lookup for CFS pickup",
      "Unified document and tracking feed for dispatch teams"
    ]
  }
};

const HUB_DATA = {
  miami: {
    heading: "Miami gateway",
    summary:
      "Primary US consolidation and operations hub connecting North American inland freight with ocean and air lanes into Central and South America.",
    role: "North America HQ and consolidation hub",
    focus: "Ocean LCL, air cargo, domestic trucking",
    timezone: "UTC-5 (EST)"
  },
  panama: {
    heading: "Panama City hub",
    summary:
      "Strategic regional crossroads bridging Caribbean, Pacific, and Atlantic trade routes with rapid transshipment coordination and bilingual operations.",
    role: "Central America and transshipment hub",
    focus: "Canal corridors, regional distribution",
    timezone: "UTC-5 (EST)"
  },
  medellin: {
    heading: "Medellín hub",
    summary:
      "Andean commercial and logistics operations center connecting Colombian exporters and importers with Miami, Panama, and Cartagena/Buenaventura port gateways.",
    role: "Colombia commercial and freight hub (MDE)",
    focus: "Air cargo, ocean consolidation, customs coordination",
    timezone: "UTC-5 (COT)"
  },
  venezuela: {
    heading: "Caracas and Valencia corridor",
    summary:
      "Dual commercial and industrial presence linking Caracas headquarters with Valencia manufacturing and the La Guaira and Puerto Cabello ocean gateways.",
    role: "Venezuela commercial and industrial gateway",
    focus: "Ocean FCL/LCL, US consolidation, port clearance",
    timezone: "UTC-4 (VET)"
  },
  saopaulo: {
    heading: "São Paulo office",
    summary:
      "Commercial and logistics technology anchor in Brazil linking South American importers and exporters to US and regional freight networks.",
    role: "South America gateway (via Santos / GRU)",
    focus: "Import/export automation, enterprise AI",
    timezone: "UTC-3 (BRT)"
  },
  santacruz: {
    heading: "Santa Cruz de la Sierra hub",
    summary:
      "Bolivia's primary commercial and logistics center connecting Viru Viru (VVI) air cargo and inland industry with Pacific and Atlantic ocean gateways.",
    role: "Bolivia commercial and heartland hub (VVI)",
    focus: "Air freight, Pacific/Atlantic port transit, overland",
    timezone: "UTC-4 (BOT)"
  },
  buenosaires: {
    heading: "Buenos Aires gateway",
    summary:
      "Southern Cone maritime and air operations hub coordinating container flows through the Port of Buenos Aires and Ezeiza (EZE) across Atlantic trade lanes.",
    role: "Argentina Atlantic gateway (EZE / BUE)",
    focus: "Ocean freight, air cargo, regional trade",
    timezone: "UTC-3 (ART)"
  },
  santiago: {
    heading: "Santiago hub",
    summary:
      "Pacific corridor operations connecting Santiago with San Antonio and Valparaíso deep-water ports and Arturo Merino Benítez (SCL) air cargo lanes.",
    role: "Chile Pacific gateway (SCL / Valparaíso)",
    focus: "Pacific ocean lanes, perishables, air freight",
    timezone: "UTC-3 / UTC-4 (CLT)"
  },
  mendoza: {
    heading: "Mendoza corridor",
    summary:
      "Bi-oceanic Andean hub bridging Argentina and Chile via the Paso Cristo Redentor corridor, linking inland production with Pacific and Atlantic ports.",
    role: "Andean bi-oceanic overland hub",
    focus: "Cross-border trucking, wine & agri exports, multimodal",
    timezone: "UTC-3 (ART)"
  }
};

// Sticky header surface transition
const header = document.getElementById("site-header");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

function syncHeaderState() {
  if (!header || header.dataset.staticHeader === "true") return;
  header.classList.toggle("is-scrolled", window.scrollY > 36);
}

window.addEventListener("scroll", syncHeaderState, { passive: true });
syncHeaderState();

if (menuToggle && header && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("is-menu-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      header.classList.remove("is-menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Mode segmented control
const modeButtons = document.querySelectorAll("[data-mode]");
const modeTitle = document.getElementById("mode-title");
const modeDescription = document.getElementById("mode-description");
const modeTableBody = document.getElementById("mode-table-body");
const modeFeatures = document.getElementById("mode-features");

function renderMode(modeKey) {
  const data = MODE_DATA[modeKey];
  if (!data || !modeTitle || !modeDescription || !modeTableBody || !modeFeatures) return;

  modeTitle.textContent = data.title;
  modeDescription.textContent = data.description;

  modeTableBody.innerHTML = data.lanes
    .map(
      (lane) => `
        <tr>
          <td>${lane.corridor}</td>
          <td>${lane.transit}</td>
          <td>${lane.frequency}</td>
        </tr>
      `
    )
    .join("");

  modeFeatures.innerHTML = data.features.map((item) => `<li>${item}</li>`).join("");

  modeButtons.forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.mode === modeKey));
  });
}

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => renderMode(btn.dataset.mode));
});

// Hub tabs
const hubButtons = document.querySelectorAll("[data-hub]");
const hubHeading = document.getElementById("hub-heading");
const hubSummary = document.getElementById("hub-summary");
const hubRole = document.getElementById("hub-role");
const hubFocus = document.getElementById("hub-focus");
const hubTimezone = document.getElementById("hub-timezone");

function renderHub(hubKey) {
  const data = HUB_DATA[hubKey];
  if (!data || !hubHeading || !hubSummary || !hubRole || !hubFocus || !hubTimezone) return;

  hubHeading.textContent = data.heading;
  hubSummary.textContent = data.summary;
  hubRole.textContent = data.role;
  hubFocus.textContent = data.focus;
  hubTimezone.textContent = data.timezone;

  hubButtons.forEach((btn) => {
    btn.setAttribute("aria-selected", String(btn.dataset.hub === hubKey));
  });
}

hubButtons.forEach((btn) => {
  btn.addEventListener("click", () => renderHub(btn.dataset.hub));
});

// Progressive enhancement: browser agents can select the existing public previews.
// These tools do not quote freight, book shipments, or submit contact inquiries.
if (
  modeTitle &&
  hubHeading &&
  navigator.modelContext &&
  typeof navigator.modelContext.registerTool === "function"
) {
  const previewTools = [
    {
      name: "preview_freight_mode",
      description:
        "Select an existing public FlowAI freight-mode preview. Schedules are illustrative, not live rates; no booking is performed.",
      inputSchema: {
        type: "object",
        properties: { mode: { type: "string", enum: ["ocean", "air", "ground"] } },
        required: ["mode"],
        additionalProperties: false
      },
      execute: async ({ mode }) => {
        if (!Object.prototype.hasOwnProperty.call(MODE_DATA, mode)) {
          throw new Error("Unknown freight mode");
        }
        renderMode(mode);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                ...MODE_DATA[mode],
                note: "Illustrative only. Live rates require an invite-only FlowAI account."
              })
            }
          ]
        };
      }
    },
    {
      name: "preview_americas_hub",
      description:
        "Select an existing Ape Global gateway tab and read its public operations summary.",
      inputSchema: {
        type: "object",
        properties: {
          hub: {
            type: "string",
            enum: ["miami", "panama", "medellin", "venezuela", "saopaulo", "santacruz", "buenosaires", "santiago", "mendoza"]
          }
        },
        required: ["hub"],
        additionalProperties: false
      },
      execute: async ({ hub }) => {
        if (!Object.prototype.hasOwnProperty.call(HUB_DATA, hub)) {
          throw new Error("Unknown gateway");
        }
        renderHub(hub);
        return { content: [{ type: "text", text: JSON.stringify(HUB_DATA[hub]) }] };
      }
    }
  ];
  previewTools.forEach((tool) => {
    try {
      navigator.modelContext.registerTool(tool);
    } catch (error) {
      // Experimental API availability must never affect ordinary browser controls.
    }
  });
}

// Request access form (opens pre-filled email draft)
const accessForm = document.getElementById("access-form");
const formStatus = document.getElementById("form-status");

if (accessForm && formStatus) {
  accessForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const interest = document.getElementById("contact-interest").value;
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email) {
      formStatus.textContent = "Please enter your name and work email.";
      return;
    }

    const subject = encodeURIComponent(`Ape Global inquiry: ${interest}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${interest}\n\n${message || "Requesting access to FlowAI."}`
    );

    formStatus.textContent = "Opening your email client to send this request to ape@apeglobal.io.";
    window.location.href = `mailto:ape@apeglobal.io?subject=${subject}&body=${body}`;
  });
}

// Gentle scroll reveal
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -20px 0px" }
  );

  revealItems.forEach((el) => observer.observe(el));
}
