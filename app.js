
(() => {
  "use strict";

  /* =========================================
     STUDIO S — COMPLETE DESIGN STUDIO
     Avatar-Funktionen: vollständig entfernt
  ========================================= */

  const $ = id => document.getElementById(id);

  const STORAGE_KEY = "studioS_designs_v2";
  const COLORS_KEY = "studioS_color_library";
  const FAVORITES_KEY = "studioS_discover_favorites";

  const THREE = window.THREE;

  console.log("STUDIO S THREE:", window.THREE);
console.log("STUDIO S APP.JS NEUE VERSION GELADEN");
  const state = {
    garment: "tshirt",
    fabric: "cotton",
    color: "#d8d2c8",
    print: "none",
    side: "front",
    tool: "draw",
    brushColor: "#292722",
    brushSize: 5,
    textColor: "#292722",
    textSize: 28,
    textFont: "Arial",
    textValue: "",
    name: "Untitled Design",
    details: {},
    strokes: { front: [], back: [] },
    textItems: { front: [], back: [] },
    redo: []
  };

  let currentDesignId = null;
  let currentStroke = null;
  let isDrawing = false;
  let draggingText = null;
  let threeScene = null;
  let threeCamera = null;
  let threeRenderer = null;
  let threeGarment = null;
  let threeMaterial = null;
  let threeAnimationStarted = false;
  let threeResizeObserver = null;

  /* =========================================
     GARMENT SHAPES
  ========================================= */

  const garments = {
    tshirt: {
      name: "T-Shirt",
      points: [
        [-0.65, 1.15], [-1.25, 0.85], [-1.65, 0.35],
        [-1.25, -0.05], [-0.95, 0.25], [-0.95, -1.25],
        [0.95, -1.25], [0.95, 0.25], [1.25, -0.05],
        [1.65, 0.35], [1.25, 0.85], [0.65, 1.15]
      ],
      svg: "M205 115 L255 75 L345 75 L395 115 L480 155 L425 250 L375 220 L375 610 L225 610 L225 220 L175 250 L120 155 Z"
    },
    hoodie: {
      name: "Hoodie",
      points: [
        [-0.65, 1.15], [-1.25, 0.85], [-1.7, 0.3],
        [-1.25, -0.1], [-0.95, 0.25], [-0.95, -1.3],
        [0.95, -1.3], [0.95, 0.25], [1.25, -0.1],
        [1.7, 0.3], [1.25, 0.85], [0.65, 1.15]
      ],
      svg: "M245 105 L270 65 L330 65 L355 105 L410 125 L475 175 L430 260 L385 235 L380 610 L220 610 L215 235 L170 260 L125 175 L190 125 Z"
    },
    shirt: {
      name: "Hemd / Bluse",
      points: [
        [-0.65, 1.2], [-1.2, 0.85], [-1.6, 0.3],
        [-1.25, -0.05], [-0.95, 0.25], [-0.95, -1.25],
        [0.95, -1.25], [0.95, 0.25], [1.25, -0.05],
        [1.6, 0.3], [1.2, 0.85], [0.65, 1.2]
      ],
      svg: "M225 90 L270 65 L330 65 L375 90 L455 145 L420 245 L375 220 L375 610 L225 610 L225 220 L180 245 L145 145 Z"
    },
    sweater: {
      name: "Pullover",
      points: [
        [-0.65, 1.15], [-1.3, 0.85], [-1.65, 0.3],
        [-1.25, -0.1], [-0.95, 0.25], [-0.95, -1.3],
        [0.95, -1.3], [0.95, 0.25], [1.25, -0.1],
        [1.65, 0.3], [1.3, 0.85], [0.65, 1.15]
      ],
      svg: "M220 110 L265 70 L335 70 L380 110 L455 160 L425 270 L380 240 L375 610 L225 610 L220 240 L175 270 L145 160 Z"
    },
    dress: {
      name: "Kleid",
      points: [
        [-0.55, 1.2], [-1.05, 0.8], [-1.1, 0.1],
        [-1.55, -1.3], [1.55, -1.3], [1.1, 0.1],
        [1.05, 0.8], [0.55, 1.2]
      ],
      svg: "M260 70 L340 70 L360 190 L395 265 L460 610 L140 610 L205 265 L240 190 Z"
    },
    skirt: {
      name: "Rock",
      points: [
        [-0.65, 1.1], [0.65, 1.1],
        [1.35, -1.25], [-1.35, -1.25]
      ],
      svg: "M235 110 L365 110 L440 610 L160 610 Z"
    },
    trousers: {
      name: "Hose",
      points: [
        [-0.9, 1.2], [0.9, 1.2], [0.85, 0.1],
        [0.75, -1.3], [0.05, -1.3], [0, 0.05],
        [-0.05, -1.3], [-0.75, -1.3], [-0.85, 0.1]
      ],
      svg: "M205 80 L395 80 L380 610 L315 610 L300 320 L285 610 L220 610 Z"
    },
    jacket: {
      name: "Jacke",
      points: [
        [-0.65, 1.2], [-1.25, 0.85], [-1.65, 0.3],
        [-1.25, -0.1], [-0.95, 0.25], [-0.95, -1.3],
        [0.95, -1.3], [0.95, 0.25], [1.25, -0.1],
        [1.65, 0.3], [1.25, 0.85], [0.65, 1.2]
      ],
      svg: "M230 100 L270 65 L330 65 L370 100 L450 155 L420 270 L375 235 L375 610 L225 610 L225 235 L180 270 L150 155 Z"
    },
    coat: {
      name: "Mantel",
      points: [
        [-0.65, 1.25], [-1.3, 0.85], [-1.7, 0.3],
        [-1.25, -0.1], [-1, 0.25], [-1, -1.5],
        [1, -1.5], [1, 0.25], [1.25, -0.1],
        [1.7, 0.3], [1.3, 0.85], [0.65, 1.25]
      ],
      svg: "M225 90 L270 60 L330 60 L375 90 L460 155 L420 280 L375 245 L380 640 L220 640 L225 245 L180 280 L140 155 Z"
    },
    top: {
      name: "Top",
      points: [
        [-0.55, 1.1], [-1.05, 0.8], [-1.25, 0.2],
        [-0.9, 0], [-0.8, 0.25], [-0.8, -1.2],
        [0.8, -1.2], [0.8, 0.25], [0.9, 0],
        [1.25, 0.2], [1.05, 0.8], [0.55, 1.1]
      ],
      svg: "M245 85 L275 65 L325 65 L355 85 L430 145 L395 230 L355 205 L355 470 L245 470 L245 205 L205 230 L170 145 Z"
    }
  };

  const presets = {
    "quiet-elegance": {
      name: "Quiet Elegance",
      garment: "coat",
      fabric: "linen",
      color: "#d8c9b5",
      details: { collar: true, seams: true }
    },
    "urban-identity": {
      name: "Urban Identity",
      garment: "hoodie",
      fabric: "denim",
      color: "#454545",
      details: { hood: true, cuffs: true }
    },
    "after-dark": {
      name: "After Dark",
      garment: "dress",
      fabric: "satin",
      color: "#171715",
      details: { seams: true }
    },
    "beyond-form": {
      name: "Beyond Form",
      garment: "jacket",
      fabric: "wool",
      color: "#665448",
      details: { collar: true, buttons: true }
    },
    "modern-simplicity": {
      name: "Modern Simplicity",
      garment: "shirt",
      fabric: "cotton",
      color: "#f2f0e9",
      details: { collar: true, buttons: true }
    }
  };

  /* =========================================
     HELPERS
  ========================================= */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function readJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  function notify(message) {
    const element = $("canvas-message");
    if (element) element.textContent = message;
  }

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

  function setValue(id, value) {
    const element = $(id);
    if (element) element.value = value;
  }

  function updateLabels() {
    setText("preview-title", `Dein ${garments[state.garment]?.name || "Design"}`);
    setText("fabric-label", state.fabric.toUpperCase());
    setText("side-label", state.side === "front" ? "VORDERSEITE" : "RÜCKSEITE");
    setText("base-color-value", state.color.toUpperCase());
    setText("brush-color-value", state.brushColor.toUpperCase());
    setText("brush-size-value", state.brushSize);
    setText("text-color-value", state.textColor.toUpperCase());
  }

  function updateControls() {
    setValue("garment-type", state.garment);
    setValue("fabric-type", state.fabric);
    setValue("base-color", state.color);
    setValue("print-type", state.print);
    setValue("design-name", state.name);

    document.querySelectorAll("[data-detail]").forEach(input => {
      input.checked = Boolean(state.details[input.dataset.detail]);
      input.classList.toggle("active", input.checked);
    });

    document.querySelectorAll("[data-side]").forEach(button => {
      button.classList.toggle("active", button.dataset.side === state.side);
    });

    updateLabels();
  }

  /* =========================================
     2D GARMENT RENDERING
  ========================================= */

  function renderDetails2D() {
    let html = "";

    if (state.details.seams) {
      html += `<path d="M225 240 L225 610 M375 240 L375 610" fill="none" stroke="#555" stroke-width="2" stroke-dasharray="5 5"/>`;
    }

    if (state.details.buttons) {
      [240, 300, 360, 420].forEach(y => {
        html += `<circle cx="300" cy="${y}" r="5" fill="#292722" stroke="#fff" stroke-width="1"/>`;
      });
    }

    if (state.details.pocket) {
      html += `<path d="M330 310 L365 310 L365 370 L330 370 Z" fill="none" stroke="#555" stroke-width="2"/>`;
    }

    if (state.details.zipper) {
      html += `<path d="M300 170 V590" stroke="#777" stroke-width="3" stroke-dasharray="3 3"/>`;
    }

    if (state.details.belt) {
      html += `<path d="M220 280 H380" stroke="#555" stroke-width="7"/><rect x="290" y="270" width="20" height="20" fill="none" stroke="#555" stroke-width="3"/>`;
    }

    if (state.details.cuffs) {
      html += `<path d="M155 225 L190 245 M410 245 L445 225" stroke="#555" stroke-width="8"/>`;
    }

    if (state.details.hood) {
      html += `<path d="M240 95 Q300 0 360 95 Q355 160 300 175 Q245 160 240 95" fill="none" stroke="#777" stroke-width="3"/>`;
    }

    if (state.details.collar) {
      html += `<path d="M270 65 L300 125 L330 65" fill="none" stroke="#555" stroke-width="3"/>`;
    }

    return html;
  }

  function renderGarment() {
    const svg = $("garment-svg");
    if (!svg) return;

    const garment = garments[state.garment] || garments.tshirt;
    const path = garment.svg;

    const patterns = {
      cotton: `<pattern id="fabricTexture" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 L8 8 M8 0 L0 8" stroke="#777" stroke-opacity=".09"/></pattern>`,
      denim: `<pattern id="fabricTexture" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 L10 10" stroke="#263d55" stroke-opacity=".25" stroke-width="2"/></pattern>`,
      linen: `<pattern id="fabricTexture" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 2 H12 M0 8 H12 M3 0 V12" stroke="#8d826e" stroke-opacity=".2"/></pattern>`,
      silk: `<pattern id="fabricTexture" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 6 Q12 0 24 6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/></pattern>`,
      satin: `<pattern id="fabricTexture" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M0 0 L28 28" stroke="#fff" stroke-opacity=".2" stroke-width="4"/></pattern>`,
      wool: `<pattern id="fabricTexture" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 3 Q3 -1 6 3 T12 3" fill="none" stroke="#777" stroke-opacity=".22"/></pattern>`,
      jersey: `<pattern id="fabricTexture" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M2 0 Q5 4 2 8" fill="none" stroke="#777" stroke-opacity=".2"/></pattern>`,
      canvas: `<pattern id="fabricTexture" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 H10 M0 5 H10 M0 0 V10" stroke="#777" stroke-opacity=".2"/></pattern>`
    };

    const prints = {
      none: "",
      stripes: `<pattern id="printPattern" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 0 V24" stroke="#333" stroke-opacity=".3" stroke-width="5"/></pattern>`,
      dots: `<pattern id="printPattern" width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="3" fill="#333" fill-opacity=".35"/></pattern>`,
      checks: `<pattern id="printPattern" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 H30 V30 H0 Z M15 0 V30 M0 15 H30" fill="none" stroke="#333" stroke-opacity=".25" stroke-width="2"/></pattern>`,
      waves: `<pattern id="printPattern" width="40" height="25" patternUnits="userSpaceOnUse"><path d="M0 12 Q10 0 20 12 T40 12" fill="none" stroke="#333" stroke-opacity=".3" stroke-width="2"/></pattern>`
    };

    svg.innerHTML = `
      <defs>
        ${patterns[state.fabric] || patterns.cotton}
        ${prints[state.print] || ""}
        <clipPath id="garmentClip">
          <path d="${path}"/>
        </clipPath>
        <linearGradient id="garmentLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fff" stop-opacity=".28"/>
          <stop offset="45%" stop-color="#fff" stop-opacity=".02"/>
          <stop offset="100%" stop-color="#000" stop-opacity=".2"/>
        </linearGradient>
      </defs>

      <path d="${path}" fill="${state.color}" stroke="#77716a" stroke-width="3" stroke-linejoin="round"/>

      <g clip-path="url(#garmentClip)">
        <rect x="100" y="50" width="400" height="600" fill="url(#fabricTexture)"/>
        ${state.print !== "none" ? `<rect x="100" y="50" width="400" height="600" fill="url(#printPattern)"/>` : ""}
        <rect x="100" y="50" width="400" height="600" fill="url(#garmentLight)"/>
      </g>

      <g>${renderDetails2D()}</g>
    `;

    renderStrokes();
    updateLabels();
    refresh3D();
  }

  /* =========================================
     DRAWING AND TEXT
  ========================================= */

  function pointerPosition(event, svg) {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;

    const matrix = svg.getScreenCTM();
    if (!matrix) return null;

    const transformed = point.matrixTransform(matrix.inverse());
    return { x: transformed.x, y: transformed.y };
  }

 
function renderStrokes() {
  const svg = $("drawing-svg");
  if (!svg) return;

  const strokes = state.strokes[state.side] || [];
  const texts = state.textItems[state.side] || [];

  let definitions = `
    <mask id="drawing-eraser-mask"
      maskUnits="userSpaceOnUse"
      x="0" y="0" width="500" height="680">
      <rect width="500" height="680" fill="white"/>
      ${strokes.filter(s => s.type === "eraser").map(stroke => {
        const points = stroke.points.map(p => `${p.x},${p.y}`).join(" ");
        return `<polyline points="${points}"
          fill="none"
          stroke="black"
          stroke-width="${stroke.size}"
          stroke-linecap="round"
          stroke-linejoin="round"/>`;
      }).join("")}
    </mask>
  `;

  // Für jeden Stoff-Pinselstrich eine eigene Stoffstruktur erzeugen
  strokes.forEach((stroke, index) => {
    if (stroke.type === "eraser" || !stroke.points?.length) return;

    const id = `brush-fabric-${index}`;
    const color = /^#[0-9a-f]{6}$/i.test(stroke.color || "")
      ? stroke.color
      : "#292722";

    let texture = "";

    switch (stroke.fabric || "cotton") {
      case "denim":
        texture = `
          <path d="M0 0 L12 12 M-6 0 L6 12 M6 0 L18 12"
            stroke="#ffffff" stroke-opacity=".35" stroke-width="1.5"/>
          <path d="M0 6 L6 0 M6 12 L18 0"
            stroke="#000000" stroke-opacity=".18" stroke-width="1"/>
        `;
        break;

      case "linen":
        texture = `
          <path d="M0 3 H12 M0 9 H12 M3 0 V12 M9 0 V12"
            stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/>
        `;
        break;

      case "silk":
        texture = `
          <path d="M0 4 Q6 -2 12 4 T24 4"
            fill="none" stroke="#ffffff" stroke-opacity=".65" stroke-width="2"/>
          <path d="M0 10 Q6 4 12 10"
            fill="none" stroke="#000000" stroke-opacity=".12"/>
        `;
        break;

      case "satin":
        texture = `
          <path d="M-4 12 L8 0 M4 12 L16 0 M12 12 L24 0"
            stroke="#ffffff" stroke-opacity=".55" stroke-width="2.5"/>
        `;
        break;

      case "wool":
        texture = `
          <path d="M0 3 Q3 -1 6 3 T12 3 M0 9 Q3 5 6 9 T12 9"
            fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="1.5"/>
        `;
        break;

      case "jersey":
        texture = `
          <path d="M2 0 Q8 6 2 12 M8 0 Q14 6 8 12"
            fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="1.5"/>
        `;
        break;

      case "canvas":
        texture = `
          <path d="M0 0 H12 M0 6 H12 M0 12 H12 M0 0 V12 M6 0 V12 M12 0 V12"
            stroke="#ffffff" stroke-opacity=".35" stroke-width="1"/>
        `;
        break;

      default:
        texture = `
          <path d="M0 0 L12 12 M12 0 L0 12"
            stroke="#ffffff" stroke-opacity=".3" stroke-width="1"/>
        `;
    }

    definitions += `
      <pattern id="${id}"
        width="12" height="12"
        patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${escapeHTML(color)}"/>
        ${texture}
      </pattern>
    `;
  });

  let html = `
    <defs>
      ${definitions}
    </defs>
    <g mask="url(#drawing-eraser-mask)">
  `;

  strokes.forEach((stroke, index) => {
    if (!stroke.points?.length || stroke.type === "eraser") return;

    const points = stroke.points
      .map(p => `${p.x},${p.y}`)
      .join(" ");

    const paint = stroke.fabric
      ? `url(#brush-fabric-${index})`
      : escapeHTML(stroke.color);

    if (stroke.points.length === 1) {
      const p = stroke.points[0];

      html += `
        <circle
          cx="${p.x}"
          cy="${p.y}"
          r="${stroke.size / 2}"
          fill="${paint}"
        />
      `;
    } else {
      html += `
        <polyline
          points="${points}"
          fill="none"
          stroke="${paint}"
          stroke-width="${stroke.size}"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      `;
    }
  });

  html += `</g>`;

  texts.forEach((item, index) => {
    html += `
      <text
        data-text-index="${index}"
        x="${item.x}"
        y="${item.y}"
        fill="${escapeHTML(item.color)}"
        font-size="${item.size}"
        font-family="${escapeHTML(item.font)}"
        text-anchor="middle"
        style="cursor:move;user-select:none"
      >${escapeHTML(item.text)}</text>
    `;
  });

  svg.innerHTML = html;
}


  function startDrawing(event) {
    const svg = $("drawing-svg");
    if (!svg) return;

    const textTarget = event.target.closest("[data-text-index]");

    if (textTarget) {
      const index = Number(textTarget.dataset.textIndex);
      const point = pointerPosition(event, svg);
      const item = state.textItems[state.side][index];

      if (point && item) {
        draggingText = {
          index,
          offsetX: point.x - item.x,
          offsetY: point.y - item.y
        };
        svg.setPointerCapture(event.pointerId);
      }
      return;
    }

    if (state.tool === "text") return;

    const point = pointerPosition(event, svg);
    if (!point) return;

    isDrawing = true;
    currentStroke = {
  type: state.tool === "erase" ? "eraser" : "draw",
  color: state.brushColor,
  fabric: state.fabric,
  size: state.brushSize,
  points: [point]
};
    state.strokes[state.side].push(currentStroke);
    svg.setPointerCapture(event.pointerId);
    renderStrokes();
  }

  function moveDrawing(event) {
    const svg = $("drawing-svg");

    if (draggingText) {
      const point = pointerPosition(event, svg);
      const item = state.textItems[state.side][draggingText.index];

      if (point && item) {
        item.x = point.x - draggingText.offsetX;
        item.y = point.y - draggingText.offsetY;
        renderStrokes();
      }
      return;
    }

    if (!isDrawing || !currentStroke) return;

    const point = pointerPosition(event, svg);
    if (!point) return;

    currentStroke.points.push(point);
    renderStrokes();
  }

  function stopDrawing() {
    isDrawing = false;
    currentStroke = null;
    draggingText = null;
  }

  function addText() {
    const input = $("design-text");
    const value = input?.value.trim();

    if (!value) {
      notify("Bitte gib zuerst einen Text ein.");
      return;
    }

    state.textItems[state.side].push({
      text: value,
      x: 250,
      y: 275,
      color: state.textColor,
      size: state.textSize,
      font: state.textFont
    });

    input.value = "";
    renderStrokes();
    notify("Text hinzugefügt. Du kannst ihn mit der Maus verschieben.");
  }

  function undo() {
    const strokes = state.strokes[state.side];

    if (strokes.length) {
      state.redo.push({
        side: state.side,
        type: "stroke",
        item: strokes.pop()
      });
    } else if (state.textItems[state.side].length) {
      state.redo.push({
        side: state.side,
        type: "text",
        item: state.textItems[state.side].pop()
      });
    }

    renderStrokes();
  }

  function redo() {
    const item = state.redo.pop();
    if (!item) return;

    if (item.type === "stroke") {
      state.strokes[item.side].push(item.item);
    } else {
      state.textItems[item.side].push(item.item);
    }

    renderStrokes();
  }

  function clearDrawing() {
    state.strokes[state.side] = [];
    state.textItems[state.side] = [];
    state.redo = [];
    renderStrokes();
    notify("Zeichnung gelöscht.");
  }

  function switchSide(side) {
    state.side = side === "back" ? "back" : "front";

    document.querySelectorAll("[data-side]").forEach(button => {
      button.classList.toggle("active", button.dataset.side === state.side);
    });

    renderStrokes();
    updateLabels();
  }

  
  
/* =========================================
   STUDIO S — FARBFELDER
========================================= */

const colorPresets = [
  "#d8d2c8",
  "#b7a99a",
  "#292722",
  "#f1eee8",
  "#7d8275",
  "#8b5550"
];

function renderColorLibrary() {
  const container = document.getElementById("color-swatches");
  if (!container) return;

  container.innerHTML = "";

  colorPresets.forEach(color => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "color-swatch";
    button.style.backgroundColor = color;
    button.dataset.color = color;
    button.title = color;
    button.setAttribute("aria-label", `Farbe ${color}`);

    if (state.color.toLowerCase() === color.toLowerCase()) {
      button.classList.add("active");
    }

    button.addEventListener("click", () => {
      state.color = color;

      const picker = document.getElementById("base-color");
      if (picker) picker.value = color;

      renderGarment();
      renderColorLibrary();
      refresh3D();
    });

    container.appendChild(button);
  });
}

/* =========================================
   STUDIO S — 2D / 3D MODUS
========================================= */




function setDesignMode(mode) {
  const is3D = mode === "3d";

  const canvas2D = document.querySelector(".studio-canvas");
  const studio3D = document.getElementById("studio-3d-section");

  if (canvas2D) {
    canvas2D.hidden = is3D;
    canvas2D.style.setProperty(
      "display",
      is3D ? "none" : "block",
      "important"
    );
    canvas2D.style.setProperty(
      "visibility",
      is3D ? "hidden" : "visible",
      "important"
    );
    canvas2D.style.setProperty(
      "opacity",
      is3D ? "0" : "1",
      "important"
    );
  }

  if (studio3D) {
    studio3D.hidden = !is3D;
    studio3D.style.setProperty(
      "display",
      is3D ? "block" : "none",
      "important"
    );
  }

  $("mode-2d")?.classList.toggle("active", !is3D);
  $("mode-3d")?.classList.toggle("active", is3D);

  if (is3D) {
    requestAnimationFrame(() => {
      initStudio3D();
      resize3D();
    });
  } else {
    renderGarment();
    renderStrokes();
  }
}

/* =========================================
   3D ANSICHT INITIALISIEREN
========================================= */

let studioScene = null;
let studioCamera = null;
let studioRenderer = null;
let studioGarment = null;
let studioMaterial = null;
let studioPresentationGroup = null;
let studioPresentationMode = "floating";


function createStudioPresentation(mode) {
  const THREE = window.THREE;

  if (!studioScene) return;

  if (studioPresentationGroup) {
    studioScene.remove(studioPresentationGroup);

    studioPresentationGroup.traverse(object => {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }

  studioPresentationGroup = new THREE.Group();
  studioPresentationMode = mode;

  const hangerMaterial = new THREE.MeshStandardMaterial({
    color: "#b49a78",
    roughness: 0.45,
    metalness: 0.15
  });

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: "#d8cfc2",
    roughness: 0.9
  });

  // Kleiderbügel
  if (mode === "hanger" || mode === "both") {
    const points = [
      new THREE.Vector3(-1.15, 1.65, -0.15),
      new THREE.Vector3(0, 1.25, -0.15),
      new THREE.Vector3(1.15, 1.65, -0.15)
    ];

    const hangerShape = new THREE.BufferGeometry().setFromPoints(points);

    const hanger = new THREE.Line(
      hangerShape,
      new THREE.LineBasicMaterial({ color: "#b49a78" })
    );

    studioPresentationGroup.add(hanger);

    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.25, -0.15),
      new THREE.Vector3(0, 1.65, -0.15),
      new THREE.Vector3(0.12, 1.85, -0.15),
      new THREE.Vector3(0.2, 1.72, -0.15)
    ]);

    const hook = new THREE.Mesh(
      new THREE.TubeGeometry(hookCurve, 24, 0.025, 8, false),
      hangerMaterial
    );

    studioPresentationGroup.add(hook);
  }

  // Schneiderpuppe / Körper
  if (mode === "body" || mode === "both") {
    const torsoGeometry = new THREE.CylinderGeometry(
      0.48,
      0.36,
      1.9,
      48,
      12
    );

    const torso = new THREE.Mesh(torsoGeometry, bodyMaterial);
    torso.position.set(0, 0, -0.28);

    studioPresentationGroup.add(torso);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.16, 0.35, 32),
      bodyMaterial
    );

    neck.position.set(0, 1.1, -0.28);
    studioPresentationGroup.add(neck);

    const shoulders = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 32, 24),
      bodyMaterial
    );

    shoulders.scale.set(1.5, 0.38, 0.65);
    shoulders.position.set(0, 0.75, -0.28);

    studioPresentationGroup.add(shoulders);
  }

  studioScene.add(studioPresentationGroup);
}

function initStudio3D() {
  const container = document.getElementById("studio-3d-canvas");
console.log("3D-INITIALISIERUNG GESTARTET");
console.log("3D CONTAINER:", document.getElementById("studio-3d-canvas"));
console.log("THREE VERFÜGBAR:", !!window.THREE);
console.log("RENDERER VORHANDEN:", !!studioRenderer);
  if (!container || !window.THREE) {
    console.error("3D-Viewer konnte nicht gestartet werden.");
    return;
  }

  const THREE = window.THREE;
// Verhindert eine doppelte Initialisierung des 3D-Viewers
if (studioRenderer) {
    resize3D();
    console.log("3D RENDERER BEREITS INITIALISIERT");
    return;
}
  if (studioRenderer) {
    resize3D();
    refresh3D();
    return;
  }

  // Szene
  studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color("#f3f0e9");

  // Kamera
  studioCamera = new THREE.PerspectiveCamera(
    40,
    container.clientWidth / Math.max(container.clientHeight, 1),
    0.1,
    100
  );

  const defaultCameraPosition = 5;
  studioCamera.position.set(0, 0, defaultCameraPosition);

  // Renderer
  studioRenderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  studioRenderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  studioRenderer.setSize(
    container.clientWidth,
    container.clientHeight
  );

  studioRenderer.outputColorSpace = THREE.SRGBColorSpace;
  studioRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  studioRenderer.toneMappingExposure = 1.15;

  container.innerHTML = "";
  container.appendChild(studioRenderer.domElement);
console.log("3D RENDERER ERSTELLT:", !!studioRenderer);
console.log("3D CANVAS EINGEFÜGT:", !!container.querySelector("canvas"));
console.log("3D GRÖSSE:", container.clientWidth, container.clientHeight);
console.log("3D KLEIDUNGSOBJEKT:", studioGarment);
  const presentationControls = document.createElement("div");

presentationControls.className = "studio-3d-controls";

presentationControls.innerHTML = `
  <label for="studio-presentation">PRESENTATION</label>
  <select id="studio-presentation">
    <option value="floating">Floating</option>
    <option value="hanger">Hanger</option>
    <option value="body">With Body</option>
    <option value="both">Body + Hanger</option>
  </select>
`;

container.parentElement.insertBefore(
  presentationControls,
  container
);

presentationControls
  .querySelector("select")
  .addEventListener("change", event => {
    createStudioPresentation(event.target.value);
  });

  // Beleuchtung
  const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0xb8aa98,
    1.5
  );
  studioScene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
  mainLight.position.set(3, 5, 5);
  studioScene.add(mainLight);

  const fillLight = new THREE.DirectionalLight(0xf2e8dc, 1.2);
  fillLight.position.set(-4, 2, 4);
  studioScene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 2);
  rimLight.position.set(0, 3, -5);
  studioScene.add(rimLight);

  // Material
 studioGarment = create3DGeometry(state.garment);
studioScene.add(studioGarment);
console.log("3D MODELL ERSTELLT:", studioGarment);
console.log("3D MODELL IN SZENE:", studioScene.children.includes(studioGarment));
console.log("3D MODELL-KIND:", studioGarment?.children?.length);

  const canvas = studioRenderer.domElement;

  // Drehen
  let dragging = false;
  let previousX = 0;
  let previousY = 0;

  canvas.addEventListener("pointerdown", event => {
    dragging = true;
    previousX = event.clientX;
    previousY = event.clientY;

    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", event => {
    if (!dragging || !studioGarment) return;

    studioGarment.rotation.y +=
      (event.clientX - previousX) * 0.01;

    studioGarment.rotation.x +=
      (event.clientY - previousY) * 0.006;

    previousX = event.clientX;
    previousY = event.clientY;
  });

  const stopDragging = () => {
    dragging = false;
  };

  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);

  // Hinein- und Herauszoomen mit dem Mausrad
  canvas.addEventListener("wheel", event => {
    event.preventDefault();

    const zoomSpeed = 0.004;
    const zoom = studioCamera.position.z;

    studioCamera.position.z = THREE.MathUtils.clamp(
      zoom + event.deltaY * zoomSpeed,
      2.5,
      9
    );
  }, { passive: false });

  // Doppelklick setzt die Ansicht zurück
  canvas.addEventListener("dblclick", () => {
    studioCamera.position.set(0, 0, defaultCameraPosition);
    studioCamera.lookAt(0, 0, 0);

    if (studioGarment) {
      studioGarment.rotation.set(0, 0, 0);
    }
  });

  // Animation
  function animate() {
    requestAnimationFrame(animate);
    studioRenderer.render(studioScene, studioCamera);
  }

  animate();
  resize3D();
}


/* =========================================
   3D KLEIDUNGSMODELL
========================================= */



function create3DGeometry(type) {
  const THREE = window.THREE;
  const group = new THREE.Group();

  const fabric = new THREE.MeshStandardMaterial({
    color: state.color,
    roughness: 0.94,
    metalness: 0,
    side: THREE.DoubleSide
  });

  const seamMaterial = new THREE.MeshStandardMaterial({
    color: "#a69b8e",
    roughness: 1
  });

  function addMesh(geometry, material = fabric, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }

  function addSeam(points, radius = 0.009) {
    const curve = new THREE.CatmullRomCurve3(
      points.map(p => new THREE.Vector3(p[0], p[1], p[2]))
    );

    addMesh(
      new THREE.TubeGeometry(curve, 48, radius, 6, false),
      seamMaterial
    );
  }

  function addSleeve(side, length = 0.85) {
    const sleeve = addMesh(
      new THREE.CylinderGeometry(
        0.27,
        0.19,
        length,
        32,
        12,
        true
      ),
      fabric,
      side * 1.05,
      0.35,
      0
    );

    sleeve.rotation.z = side * -0.48;

    addMesh(
      new THREE.TorusGeometry(0.19, 0.018, 8, 32),
      seamMaterial,
      side * 1.05,
      0.35 - length * 0.42,
      0
    ).rotation.x = Math.PI / 2;
  }

  function addBody(width, height, depth, y = -0.05) {
    const geometry = new THREE.CylinderGeometry(
      width * 0.40,
      width * 0.48,
      height,
      48,
      32,
      true
    );

    const body = addMesh(geometry, fabric, 0, y, 0);
    body.scale.z = depth;
    body.geometry.computeVertexNormals();

    // Vorder- und Rückseite
    const front = addMesh(
      new THREE.SphereGeometry(1, 48, 32),
      fabric,
      0,
      y,
      0
    );

    front.scale.set(width * 0.48, height * 0.5, depth * 0.35);
    front.position.z = 0.03;

    // Natürliche Stofffalten als dezente räumliche Linien
    for (let i = -2; i <= 2; i++) {
      const x = i * width * 0.12;

      addSeam([
        [x, y + height * 0.35, 0.17],
        [x + 0.025, y, 0.19],
        [x - 0.015, y - height * 0.35, 0.17]
      ], 0.006);
    }
  }

  function addCollar() {
    const collar = addMesh(
      new THREE.TorusGeometry(0.24, 0.055, 12, 48),
      fabric,
      0,
      0.93,
      0
    );

    collar.scale.set(1, 0.55, 0.8);
  }

  function addHem(width, y, z = 0.02) {
    addSeam([
      [-width / 2, y, z],
      [-width / 4, y - 0.012, z],
      [0, y, z],
      [width / 4, y - 0.012, z],
      [width / 2, y, z]
    ], 0.012);
  }

  // T-SHIRT
  if (type === "tshirt" || type === "top") {
    addBody(type === "top" ? 0.95 : 1.25, 1.8, 1.1, -0.05);
    addSleeve(-1, 0.75);
    addSleeve(1, 0.75);
    addCollar();
    addHem(1.1, -0.95);
  }

  // HOODIE
  else if (type === "hoodie") {
    addBody(1.35, 1.9, 1.15, -0.05);
    addSleeve(-1, 0.9);
    addSleeve(1, 0.9);
    addCollar();

    const hood = addMesh(
      new THREE.SphereGeometry(0.38, 32, 24),
      fabric,
      0,
      1.05,
      -0.28
    );
    hood.scale.set(0.8, 1, 0.75);

    addHem(1.2, -0.98);
  }

  // HEMD
  else if (type === "shirt") {
    addBody(1.3, 1.9, 1.05, -0.05);
    addSleeve(-1, 0.9);
    addSleeve(1, 0.9);
    addCollar();

    addSeam([[0, 0.8, 0.22], [0, 0, 0.24], [0, -0.95, 0.22]], 0.012);

    for (let y = 0.55; y > -0.8; y -= 0.25) {
      addMesh(
        new THREE.SphereGeometry(0.025, 12, 12),
        seamMaterial,
        0,
        y,
        0.25
      );
    }

    addHem(1.2, -1);
  }

  // PULLOVER
  else if (type === "sweater") {
    addBody(1.35, 1.9, 1.15, -0.05);
    addSleeve(-1, 1.05);
    addSleeve(1, 1.05);
    addCollar();
    addHem(1.25, -1);
  }

  // JACKE / MANTEL
  else if (type === "jacket" || type === "coat") {
    const height = type === "coat" ? 2.5 : 1.9;

    addBody(1.4, height, 1.15, type === "coat" ? -0.35 : -0.05);
    addSleeve(-1, 1);
    addSleeve(1, 1);
    addCollar();

    addSeam([[0, 1, 0.22], [0, 0, 0.24], [0, -height / 2, 0.22]], 0.012);
    addHem(1.3, -height / 2);
  }

  // KLEID
  else if (type === "dress") {
    addBody(1.15, 1.1, 1.0, 0.35);

    const skirt = addMesh(
      new THREE.CylinderGeometry(0.38, 0.95, 1.55, 48, 24, true),
      fabric,
      0,
      -0.95,
      0
    );

    skirt.scale.z = 0.8;
    addCollar();
    addHem(1.8, -1.75);
  }

  // ROCK
  else if (type === "skirt") {
    addMesh(
      new THREE.CylinderGeometry(0.35, 0.9, 1.5, 48, 24, true),
      fabric,
      0,
      -0.25,
      0
    );

    addHem(1.8, -1);
  }

  // HOSE
  else if (type === "trousers") {
    addMesh(
      new THREE.CylinderGeometry(0.65, 0.65, 0.45, 48),
      fabric,
      0,
      0.65,
      0
    );

    for (const side of [-1, 1]) {
      addMesh(
        new THREE.CylinderGeometry(0.29, 0.23, 1.75, 32, 24, true),
        fabric,
        side * 0.34,
        -0.45,
        0
      );

      addHem(0.45, -1.35);
    }
  }

  else {
    // Kein unbekanntes Kleidungsstück stillschweigend als T-Shirt darstellen
    console.warn("Kein 3D-Modell für Kleidungsstück:", type);
    addBody(1.25, 1.8, 1.1, -0.05);
  }

  group.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  return group;
}

/* =========================================
   3D AKTUALISIEREN
========================================= */


function refresh3D() {
  if (!studioGarment || !window.THREE) return;

  const oldGarment = studioGarment;
  const newGarment = create3DGeometry(state.garment);

  newGarment.rotation.copy(oldGarment.rotation);
  newGarment.position.copy(oldGarment.position);
  newGarment.scale.copy(oldGarment.scale);

  studioScene.remove(oldGarment);
  studioScene.add(newGarment);

  studioGarment = newGarment;
}


function resize3D() {
  const container = document.getElementById("studio-3d-canvas");

  if (!container || !studioRenderer || !studioCamera) return;

  const width = container.clientWidth;
  const height = container.clientHeight;

  if (!width || !height) return;

  studioCamera.aspect = width / height;
  studioCamera.updateProjectionMatrix();
  studioRenderer.setSize(width, height);
}


  /* =========================================
     COLOR LIBRARY
  ========================================= */

  function getSavedColors() {
    return readJSON(COLORS_KEY, []).filter(color =>
      /^#[0-9a-f]{6}$/i.test(color)
    );
  }
window.addEventListener("resize", resize3D);
  function renderColorLibrary() {
    const container = $("color-swatches");
    if (!container) return;

    const defaults = [
      "#d8d2c8", "#b7a99a", "#292722",
      "#f1eee8", "#7d8275", "#8b5550"
    ];

    const colors = [...new Set([...defaults, ...getSavedColors()])];

    container.innerHTML = "";

    colors.forEach(color => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "color-swatch";
      button.dataset.color = color;
      button.style.setProperty("--swatch-color", color);
      button.title = color;
      button.setAttribute("aria-label", `Farbe ${color}`);

      if (color.toLowerCase() === state.color.toLowerCase()) {
        button.classList.add("active");
      }

      container.appendChild(button);
    });
  }

  /* =========================================
     SAVE AND LOAD DESIGNS
  ========================================= */

  function collectDesign() {
    return {
      id: currentDesignId || String(Date.now()),
      name: state.name,
      garment: state.garment,
      fabric: state.fabric,
      color: state.color,
      print: state.print,
      side: state.side,
      details: { ...state.details },
      strokes: JSON.parse(JSON.stringify(state.strokes)),
      textItems: JSON.parse(JSON.stringify(state.textItems)),
      updatedAt: new Date().toISOString()
    };
  }

  
function saveDesign() {
  state.name =
    $("design-name")?.value.trim() || "Untitled Design";

  const design = collectDesign();

  // Aktuelles Design für save.html zwischenspeichern
  sessionStorage.setItem(
    "studioS_pending_design",
    JSON.stringify(design)
  );

  // Zur Speicher-Seite weiterleiten
  window.location.href = "save.html";
}


  function loadDesign(id) {
    const design = readJSON(STORAGE_KEY, []).find(item => item.id === id);
    if (!design) return;

    state.name = design.name || "Untitled Design";
    state.garment = design.garment || "tshirt";
    state.fabric = design.fabric || "cotton";
    state.color = design.color || "#d8d2c8";
    state.print = design.print || "none";
    state.side = design.side || "front";
    state.details = design.details || {};
    state.strokes = design.strokes || { front: [], back: [] };
    state.textItems = design.textItems || { front: [], back: [] };

    currentDesignId = design.id;

    updateControls();
    renderGarment();
    renderStrokes();

    document.querySelector(".design-mode-switch")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });

    notify("Design geladen.");
  }

  function deleteDesign(id) {
    const designs = readJSON(STORAGE_KEY, []);
    const updated = designs.filter(item => item.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (currentDesignId === id) currentDesignId = null;

    renderCollection();
    notify("Design gelöscht.");
  }

  function renderCollection() {
    const list = $("design-list");
    const empty = $("empty-state");
    if (!list) return;

    const designs = readJSON(STORAGE_KEY, []);

    list.innerHTML = "";

    if (empty) empty.hidden = designs.length > 0;

    designs.forEach(design => {
      const card = document.createElement("article");
      card.className = "saved-design-card";

      const garment = garments[design.garment] || garments.tshirt;

      card.innerHTML = `
        <div class="saved-design-preview">
          <svg viewBox="0 0 500 550" aria-label="Design Vorschau">
            <path d="${garment.svg}" fill="${escapeHTML(design.color || "#d8d2c8")}" stroke="#777" stroke-width="3"/>
          </svg>
        </div>
        <div class="saved-design-info">
          <p class="eyebrow">${escapeHTML(design.fabric || "cotton")}</p>
          <h3>${escapeHTML(design.name || "Untitled Design")}</h3>
          <p>${escapeHTML(garment.name)}</p>
          <div class="saved-design-actions">
            <button type="button" data-open="${escapeHTML(design.id)}">OPEN DESIGN</button>
            <button type="button" data-delete="${escapeHTML(design.id)}">DELETE</button>
          </div>
        </div>
      `;

      list.appendChild(card);
    });
  }

  function resetDesign() {
    state.garment = "tshirt";
    state.fabric = "cotton";
    state.color = "#d8d2c8";
    state.print = "none";
    state.side = "front";
    state.tool = "draw";
    state.details = {};
    state.strokes = { front: [], back: [] };
    state.textItems = { front: [], back: [] };
    state.redo = [];
    state.name = "Untitled Design";

    currentDesignId = null;

    updateControls();
    renderGarment();
    renderColorLibrary();
    renderStrokes();

    notify("Neues Design erstellt.");
  }

  /* =========================================
     PNG EXPORT
  ========================================= */

  
function createDesignPNGBlob() {
  return new Promise((resolve, reject) => {
    const garmentSVG = $("garment-svg");
    const drawingSVG = $("drawing-svg");

    if (!garmentSVG || !drawingSVG) {
      reject(new Error("Design konnte nicht gefunden werden."));
      return;
    }

    const combined = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="1200" height="1320"
           viewBox="0 0 500 550">
        ${garmentSVG.innerHTML}
        ${drawingSVG.innerHTML}
      </svg>
    `;

    const blob = new Blob([combined], {
      type: "image/svg+xml;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1320;

      const context = canvas.getContext("2d");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, 1200, 1320);

      canvas.toBlob(png => {
        URL.revokeObjectURL(url);

        if (!png) {
          reject(new Error("PNG-Erstellung fehlgeschlagen."));
          return;
        }

        resolve(png);
      }, "image/png");
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Das Designbild konnte nicht erstellt werden."));
    };

    image.src = url;
  });
}

async function exportPNG() {
  
  try {
    const png = await createDesignPNGBlob();

    const downloadUrl = URL.createObjectURL(png);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = `${state.name.replace(/[^a-z0-9-_]/gi, "-")}.png`;
    link.click();

    URL.revokeObjectURL(downloadUrl);

    notify("PNG erfolgreich exportiert.");
  } catch (error) {
    console.error(error);
    notify("PNG-Export fehlgeschlagen.");
  }
}
  
async function publishDesign() {
  const button = $("publish-btn");

  if (!button) return;

  const client = window.supabaseClient;

  if (!client) {
    notify("Die Community-Verbindung konnte nicht geladen werden.");
    return;
  }

  button.disabled = true;
  button.textContent = "PUBLISHING...";

  let uploadedPath = null;

  try {
    // Prüfen, ob ein Benutzer angemeldet ist
    const { data, error: authError } = await client.auth.getUser();

    if (authError || !data.user) {
      notify("Bitte melde dich zuerst an, um Designs zu veröffentlichen.");
      return;
    }

    const user = data.user;

    // Design als PNG erstellen
    const png = await createDesignPNGBlob();

    // Eindeutigen Dateinamen erstellen
    const fileName = `${Date.now()}-${crypto.randomUUID()}.png`;
    uploadedPath = `${user.id}/${fileName}`;

    // Bild in Supabase Storage hochladen
    const { error: uploadError } = await client.storage
      .from("community-designs")
      .upload(uploadedPath, png, {
        contentType: "image/png",
        upsert: false
      });

    if (uploadError) throw uploadError;

    // Öffentliche Bildadresse abrufen
    const { data: imageData } = client.storage
      .from("community-designs")
      .getPublicUrl(uploadedPath);

    // Namen des Designers ermitteln, ohne E-Mail zu veröffentlichen
    const metadata = user.user_metadata || {};

    const designerName =
      metadata.display_name ||
      metadata.full_name ||
      metadata.username ||
      "STUDIO S Member";

    const designTitle =
      $("design-name")?.value.trim() ||
      state.name ||
      "Untitled Design";

    const garmentName =
      $("garment-type")?.selectedOptions[0]?.textContent.trim() ||
      state.garment;

    // Design in der Community-Datenbank veröffentlichen
    const { error: insertError } = await client
      .from("community_designs")
      .insert({
        user_id: user.id,
        designer_name: designerName,
        title: designTitle,
        description: "",
        garment: garmentName,
        image_url: imageData.publicUrl,
        is_published: true
      });

    if (insertError) throw insertError;

    notify("Dein Design wurde erfolgreich veröffentlicht!");

  } catch (error) {
    console.error("Community-Veröffentlichung:", error);

    // Hochgeladenes Bild wieder entfernen, falls das Speichern fehlschlägt
    if (uploadedPath) {
      await client.storage
        .from("community-designs")
        .remove([uploadedPath]);
    }

    notify(error.message || "Veröffentlichung fehlgeschlagen.");

  } finally {
    button.disabled = false;
    button.textContent = "PUBLISH TO COMMUNITY ↗";
  }
}



  /* =========================================
     DISCOVER
  ========================================= */

  function applyPreset(key) {
    const preset = presets[key];
    if (!preset) return;

    state.name = preset.name;
    state.garment = preset.garment;
    state.fabric = preset.fabric;
    state.color = preset.color;
    state.print = "none";
    state.side = "front";
    state.details = { ...preset.details };
    state.strokes = { front: [], back: [] };
    state.textItems = { front: [], back: [] };
    state.redo = [];

    currentDesignId = null;

    updateControls();
    renderGarment();
    renderColorLibrary();
    renderStrokes();

    $("studio-view")?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    notify(`${preset.name} ist bereit.`);
  }

  function filterDiscover() {
    const search = $("discover-search")?.value.toLowerCase().trim() || "";
    const activeFilter = document.querySelector(".discover-filter.active");
    const category = activeFilter?.dataset.category || "all";

    let visible = 0;

    document.querySelectorAll(".discover-design-card").forEach(card => {
      const cardCategory = card.dataset.category || "";
      const keywords = (card.dataset.keywords || card.textContent).toLowerCase();

      const matchesCategory = category === "all" || cardCategory === category;
      const matchesSearch = !search || keywords.includes(search);

      card.hidden = !(matchesCategory && matchesSearch);

      if (!card.hidden) visible++;
    });

    setText("discover-result-count", `${visible} DESIGNS STUDIO S SELECTION`);

    const noResults = $("discover-no-results");
    if (noResults) noResults.hidden = visible > 0;
  }

  function bindDiscover() {
    $("discover-search")?.addEventListener("input", filterDiscover);

    document.querySelectorAll(".discover-filter").forEach(button => {
      button.addEventListener("click", () => {
        document.querySelectorAll(".discover-filter").forEach(item => {
          item.classList.toggle("active", item === button);
        });
        filterDiscover();
      });
    });

    document.querySelectorAll(".discover-save").forEach(button => {
      const key = button.dataset.preset;
      if (!key) return;

      const favorites = readJSON(FAVORITES_KEY, []);
      button.classList.toggle("active", favorites.includes(key));

      button.addEventListener("click", event => {
        event.stopPropagation();

        const saved = readJSON(FAVORITES_KEY, []);
        const index = saved.indexOf(key);

        if (index >= 0) {
          saved.splice(index, 1);
          button.classList.remove("active");
        } else {
          saved.push(key);
          button.classList.add("active");
        }

        localStorage.setItem(FAVORITES_KEY, JSON.stringify(saved));
      });
    });

    document.querySelectorAll(".discover-create-link").forEach(link => {
      link.addEventListener("click", event => {
        event.preventDefault();
        const key = link.dataset.preset;
        if (key) applyPreset(key);
        else $("studio-view")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    document.querySelectorAll(".discover-design-card").forEach(card => {
      card.addEventListener("click", event => {
        if (event.target.closest(".discover-save") ||
            event.target.closest(".discover-create-link")) return;

        const key = card.dataset.preset;
        if (key) applyPreset(key);
      });
    });

    filterDiscover();
  }

  /* =========================================
     EVENT BINDINGS
  ========================================= */

  function bind() {
    $("mode-2d")?.addEventListener("click", () => setDesignMode("2d"));
    $("mode-3d")?.addEventListener("click", () => setDesignMode("3d"));

    $("garment-type")?.addEventListener("change", event => {
      state.garment = event.target.value;
      renderGarment();
      notify(`${garments[state.garment]?.name || "Kleidungsstück"} ausgewählt.`);
    });

    $("fabric-type")?.addEventListener("change", event => {
      state.fabric = event.target.value;
      renderGarment();
    });

    $("base-color")?.addEventListener("input", event => {
      state.color = event.target.value;
      renderGarment();
      renderColorLibrary();
      updateLabels();
    });

    $("print-type")?.addEventListener("change", event => {
      state.print = event.target.value;
      renderGarment();
    });

    $("color-swatches")?.addEventListener("click", event => {
      const button = event.target.closest("[data-color]");
      if (!button) return;

      state.color = button.dataset.color;
      setValue("base-color", state.color);
      renderGarment();
      renderColorLibrary();
    });

    $("add-color-btn")?.addEventListener("click", () => {
      const colors = getSavedColors();

      if (!colors.includes(state.color)) {
        colors.push(state.color);
        localStorage.setItem(COLORS_KEY, JSON.stringify(colors));
      }

      renderColorLibrary();
      notify("Farbe gespeichert.");
    });

    $("brush-color")?.addEventListener("input", event => {
      state.brushColor = event.target.value;
      updateLabels();
    });

    $("brush-size")?.addEventListener("input", event => {
      state.brushSize = Number(event.target.value);
      updateLabels();
    });

    $("text-color")?.addEventListener("input", event => {
      state.textColor = event.target.value;
      updateLabels();
    });

    $("text-size")?.addEventListener("input", event => {
      state.textSize = Math.max(8, Math.min(100, Number(event.target.value) || 28));
    });

    $("text-font")?.addEventListener("change", event => {
      state.textFont = event.target.value;
    });

    $("design-name")?.addEventListener("input", event => {
      state.name = event.target.value;
    });

    document.querySelectorAll("[data-detail]").forEach(input => {
      input.addEventListener("change", () => {
        state.details[input.dataset.detail] = input.checked;
        renderGarment();
      });
    });

    document.querySelectorAll("[data-side]").forEach(button => {
      button.addEventListener("click", () => switchSide(button.dataset.side));
    });

    document.querySelectorAll("[data-tool]").forEach(button => {
      button.addEventListener("click", () => {
        state.tool = button.dataset.tool;

        document.querySelectorAll("[data-tool]").forEach(item => {
          item.classList.toggle("active", item === button);
        });

        const drawing = $("drawing-svg");
        if (drawing) {
          drawing.style.cursor = state.tool === "erase" ? "cell" : "crosshair";
        }
      });
    });

    const drawing = $("drawing-svg");

    if (drawing) {
      drawing.addEventListener("pointerdown", startDrawing);
      drawing.addEventListener("pointermove", moveDrawing);
      drawing.addEventListener("pointerup", stopDrawing);
      drawing.addEventListener("pointercancel", stopDrawing);
      drawing.addEventListener("lostpointercapture", stopDrawing);
    }

    $("place-text-btn")?.addEventListener("click", addText);
    $("undo-btn")?.addEventListener("click", undo);
    $("redo-btn")?.addEventListener("click", redo);
    $("clear-drawing-btn")?.addEventListener("click", clearDrawing);
    $("save-btn")?.addEventListener("click", saveDesign);
    $("publish-btn")?.addEventListener("click", publishDesign);
    $("export-btn")?.addEventListener("click", exportPNG);
    $("new-design-btn")?.addEventListener("click", resetDesign);

    $("design-list")?.addEventListener("click", event => {
      const openButton = event.target.closest("[data-open]");
      const deleteButton = event.target.closest("[data-delete]");

      if (openButton) loadDesign(openButton.dataset.open);
      if (deleteButton) deleteDesign(deleteButton.dataset.delete);
    });
  }

  /* =========================================
     INITIALIZATION
  ========================================= */

 
function init() {
  if (!document.body) return;

  bind();
  bindDiscover();

  updateControls();
  renderGarment();
  renderStrokes();
  renderCollection();
  renderColorLibrary();

  // Beim Laden immer mit der 2D-Kleidungsansicht beginnen
  setDesignMode("2d");

  const params = new URLSearchParams(window.location.search);

  if (params.get("create") === "scratch") {
    resetDesign();

    document.getElementById("studio-view")
      ?.scrollIntoView({ behavior: "smooth" });

    document.querySelector('[data-tool="draw"]')
      ?.classList.add("active");

    document.querySelector('[data-side="front"]')
      ?.classList.add("active");
  }
}


  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

})();
