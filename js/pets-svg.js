/*
 * ペットのイラスト（オリジナルSVG）
 * たまご／ことり／シマエナガ と、あめ・かざり
 */
const PetArt = (() => {
  // つかう人（たまご）の色ともよう。config.js の PLAYER_COUNT の数だけ前から使います
  const PLAYERS = [
    { id: "pink", name: "ピンク", color: "#ff7fa8", pattern: "heart" },
    { id: "sky", name: "水色", color: "#4fb6ea", pattern: "star" },
    { id: "yellow", name: "黄色", color: "#f2b705", pattern: "dot" },
    { id: "green", name: "緑", color: "#4fbf6e", pattern: "stripe" },
    { id: "purple", name: "むらさき", color: "#a879e0", pattern: "diamond" },
    { id: "orange", name: "オレンジ", color: "#ff9a3d", pattern: "flower" },
  ];

  const DECOS = [
    { id: "ribbon", name: "りぼん" },
    { id: "flower", name: "はな" },
    { id: "star", name: "ほし" },
    { id: "leaf", name: "はっぱ" },
    { id: "crown", name: "かんむり" },
    { id: "heart", name: "ハート" },
  ];

  let uid = 0;
  const nextId = (p) => `${p}${++uid}`;

  const HEART = "M10 17 C 3 12 0 8 3 4.5 C 5.5 2 8.5 3 10 5.5 C 11.5 3 14.5 2 17 4.5 C 20 8 17 12 10 17 Z";
  const STAR = "M10 1 L12.6 7 L19 7.6 L14.2 11.8 L15.6 18.2 L10 14.8 L4.4 18.2 L5.8 11.8 L1 7.6 L7.4 7 Z";

  function shape(kind, x, y, size, color) {
    const s = size / 20;
    const t = `transform="translate(${x - size / 2} ${y - size / 2}) scale(${s})"`;
    switch (kind) {
      case "heart":
        return `<path ${t} d="${HEART}" fill="${color}"/>`;
      case "star":
        return `<path ${t} d="${STAR}" fill="${color}" stroke="${color}" stroke-width="1" stroke-linejoin="round"/>`;
      case "dot":
        return `<circle cx="${x}" cy="${y}" r="${size / 2.4}" fill="${color}"/>`;
      case "diamond":
        return `<rect x="${x - size / 3}" y="${y - size / 3}" width="${size / 1.5}" height="${size / 1.5}" rx="2" fill="${color}" transform="rotate(45 ${x} ${y})"/>`;
      case "flower": {
        let g = "";
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 - 90) * (Math.PI / 180);
          g += `<circle cx="${(x + Math.cos(a) * size * 0.28).toFixed(1)}" cy="${(y + Math.sin(a) * size * 0.28).toFixed(1)}" r="${size * 0.2}" fill="${color}"/>`;
        }
        return g + `<circle cx="${x}" cy="${y}" r="${size * 0.14}" fill="#fff3b0"/>`;
      }
      default:
        return "";
    }
  }

  function player(id) {
    return PLAYERS.find((p) => p.id === id) || PLAYERS[0];
  }

  // ───────── たまご ─────────
  const EGG_PATH = "M100 22 C 140 22 166 90 166 128 C 166 166 138 186 100 186 C 62 186 34 166 34 128 C 34 90 60 22 100 22 Z";

  function egg(playerId, opts = {}) {
    const p = player(playerId);
    const g = nextId("eg");
    const c = nextId("ec");
    let pattern = "";
    if (p.pattern === "stripe") {
      pattern = `<g clip-path="url(#${c})">
        <path d="M20 92 Q 60 80 100 92 T 180 92 L180 106 Q 140 94 100 106 T 20 106 Z" fill="${p.color}" opacity=".85"/>
        <path d="M20 140 Q 60 128 100 140 T 180 140 L180 154 Q 140 142 100 154 T 20 154 Z" fill="${p.color}" opacity=".85"/>
      </g>`;
    } else {
      const pos = [[92, 62, 18], [64, 108, 20], [130, 98, 20], [98, 136, 22], [138, 152, 18], [62, 158, 18]];
      pattern = pos.map(([x, y, s]) => shape(p.pattern, x, y, s, p.color)).join("");
    }
    const crack = opts.crack
      ? `<path d="M58 112 L72 104 L80 116 L94 102 L104 116 L118 104 L128 114 L142 106" fill="none" stroke="#b89a64" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      : "";
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name}のたまご">
      <defs>
        <radialGradient id="${g}" cx="40%" cy="35%" r="75%">
          <stop offset="0" stop-color="#fffef9"/><stop offset="1" stop-color="#f7e9c9"/>
        </radialGradient>
        <clipPath id="${c}"><path d="${EGG_PATH}"/></clipPath>
      </defs>
      <ellipse cx="100" cy="190" rx="54" ry="7" fill="rgba(0,0,0,.08)"/>
      <path d="${EGG_PATH}" fill="url(#${g})" stroke="#e3cf9f" stroke-width="3"/>
      ${pattern}
      ${crack}
      <ellipse cx="76" cy="66" rx="10" ry="19" transform="rotate(25 76 66)" fill="#fff" opacity=".75"/>
    </svg>`;
  }

  // ───────── ことり ─────────
  function kotori(playerId) {
    const p = player(playerId);
    const g = nextId("kg");
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ことり">
      <defs>
        <radialGradient id="${g}" cx="45%" cy="35%" r="70%">
          <stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffe17a"/>
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="188" rx="50" ry="7" fill="rgba(0,0,0,.08)"/>
      <g stroke="#f29a2e" stroke-width="5" stroke-linecap="round">
        <path d="M86 170 L84 184 M84 184 L76 188 M84 184 L90 189"/>
        <path d="M114 170 L116 184 M116 184 L110 189 M116 184 L124 188"/>
      </g>
      <path d="M156 128 Q 178 120 182 104 Q 170 128 160 140 Z" fill="#ffd95e" stroke="#efc24e" stroke-width="2"/>
      <ellipse cx="100" cy="120" rx="62" ry="58" fill="url(#${g})" stroke="#efc95a" stroke-width="3"/>
      <ellipse cx="100" cy="140" rx="36" ry="28" fill="#fffaea"/>
      <ellipse cx="44" cy="128" rx="13" ry="24" transform="rotate(18 44 128)" fill="#ffd862" stroke="#ecbf4c" stroke-width="2"/>
      <ellipse cx="156" cy="128" rx="13" ry="24" transform="rotate(-18 156 128)" fill="#ffd862" stroke="#ecbf4c" stroke-width="2"/>
      <g fill="${p.color}">
        <path d="M100 64 Q 90 48 96 40 Q 100 52 104 64 Z"/>
        <path d="M104 64 Q 110 46 120 46 Q 110 54 108 66 Z"/>
      </g>
      <ellipse cx="80" cy="108" rx="7" ry="9" fill="#3a2a20"/>
      <ellipse cx="120" cy="108" rx="7" ry="9" fill="#3a2a20"/>
      <circle cx="82.5" cy="104.5" r="2.6" fill="#fff"/>
      <circle cx="122.5" cy="104.5" r="2.6" fill="#fff"/>
      <path d="M91 121 L100 114 L109 121 L100 129 Z" fill="#ffa62b" stroke="#e88a15" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M91 121 L109 121" stroke="#e88a15" stroke-width="1.5"/>
      <ellipse cx="66" cy="126" rx="9" ry="6" fill="${p.color}" opacity=".5"/>
      <ellipse cx="134" cy="126" rx="9" ry="6" fill="${p.color}" opacity=".5"/>
    </svg>`;
  }

  // ───────── かざり（ずかん用） ─────────
  function deco(kind, color) {
    const x = 134, y = 50;
    switch (kind) {
      case "ribbon":
        return `<g transform="translate(${x} ${y}) rotate(15)">
          <path d="M0 0 L-18 -10 L-18 10 Z" fill="${color}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M0 0 L18 -10 L18 10 Z" fill="${color}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>
          <circle r="5" fill="${color}" stroke="#fff" stroke-width="1.5"/></g>`;
      case "flower":
        return shape("flower", x, y, 30, color);
      case "star":
        return `<g stroke="#fff" stroke-width="1">${shape("star", x, y, 30, color)}</g>`;
      case "leaf":
        return `<g transform="translate(${x} ${y}) rotate(-30)">
          <path d="M0 14 Q -14 0 0 -16 Q 14 0 0 14 Z" fill="#5cbf60" stroke="#3f9a45" stroke-width="1.5"/>
          <path d="M0 12 L0 -12" stroke="#3f9a45" stroke-width="1.5"/></g>`;
      case "crown":
        return `<g transform="translate(${x - 16} ${y - 12})">
          <path d="M0 22 L0 4 L8 12 L16 0 L24 12 L32 4 L32 22 Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="16" cy="15" r="3" fill="${color}"/></g>`;
      case "heart":
        return shape("heart", x, y, 28, color);
      default:
        return "";
    }
  }

  // ───────── シマエナガ ─────────
  function shimaenaga(playerId, decoKind) {
    const p = player(playerId);
    const g = nextId("sg");
    // ふわふわのふち
    let fluff = "";
    const n = 22;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const cx = 100 + Math.cos(a) * 70;
      const cy = 112 + Math.sin(a) * 60;
      fluff += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="11" fill="#fbf8f4"/>`;
    }
    return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="シマエナガ">
      <defs>
        <radialGradient id="${g}" cx="45%" cy="35%" r="70%">
          <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f1ebe3"/>
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="190" rx="56" ry="7" fill="rgba(0,0,0,.08)"/>
      <g>
        <path d="M146 146 L198 180 L192 190 L138 158 Z" fill="#3a3332"/>
        <path d="M150 140 L198 170 L196 176 L146 148 Z" fill="#7d716b"/>
      </g>
      <g stroke="#4a3f3c" stroke-width="3.5" stroke-linecap="round">
        <path d="M88 170 L86 184 M86 184 L80 188 M86 184 L91 189"/>
        <path d="M112 170 L114 184 M114 184 L109 189 M114 184 L120 188"/>
      </g>
      <g stroke="#e4ddd4" stroke-width="2">${fluff}</g>
      ${fluff}
      <ellipse cx="100" cy="112" rx="72" ry="62" fill="url(#${g})"/>
      <ellipse cx="100" cy="146" rx="40" ry="22" fill="#fbf1e6"/>
      <path d="M34 112 Q 28 156 74 170 Q 56 144 58 110 Z" fill="#3a3332"/>
      <path d="M42 120 Q 40 148 66 160 Q 54 142 54 118 Z" fill="#b8896b"/>
      <path d="M166 112 Q 172 156 126 170 Q 144 144 142 110 Z" fill="#3a3332"/>
      <path d="M158 120 Q 160 148 134 160 Q 146 142 146 118 Z" fill="#b8896b"/>
      <circle cx="84" cy="100" r="5.8" fill="#1f1a1a"/>
      <circle cx="116" cy="100" r="5.8" fill="#1f1a1a"/>
      <circle cx="85.8" cy="98" r="1.8" fill="#fff"/>
      <circle cx="117.8" cy="98" r="1.8" fill="#fff"/>
      <path d="M95 108 L105 108 L100 115 Z" fill="#2a2222" stroke="#2a2222" stroke-width="1.5" stroke-linejoin="round"/>
      <ellipse cx="71" cy="115" rx="9" ry="5" fill="${p.color}" opacity=".45"/>
      <ellipse cx="129" cy="115" rx="9" ry="5" fill="${p.color}" opacity=".45"/>
      ${decoKind ? deco(decoKind, p.color) : ""}
    </svg>`;
  }

  // ───────── あめ ─────────
  function candy() {
    const g = nextId("cg");
    return `<svg viewBox="0 0 64 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><radialGradient id="${g}" cx="40%" cy="35%" r="70%">
        <stop offset="0" stop-color="#ffd0e0"/><stop offset="1" stop-color="#ff6f9f"/></radialGradient></defs>
      <path d="M18 20 L4 8 Q 2 20 4 32 Z" fill="#ffb3cb" stroke="#f0789f" stroke-width="2" stroke-linejoin="round"/>
      <path d="M46 20 L60 8 Q 62 20 60 32 Z" fill="#ffb3cb" stroke="#f0789f" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="32" cy="20" r="15" fill="url(#${g})" stroke="#f0789f" stroke-width="2"/>
      <path d="M22 12 Q 32 20 26 33 M32 6 Q 42 18 36 35" fill="none" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/>
    </svg>`;
  }

  function pet(playerId, stage, opts = {}) {
    if (stage === "kotori") return kotori(playerId);
    if (stage === "shimaenaga") return shimaenaga(playerId, opts.deco);
    return egg(playerId, opts);
  }

  const STAGE_NAMES = { egg: "たまご", kotori: "ことり", shimaenaga: "シマエナガ" };

  return { PLAYERS, DECOS, STAGE_NAMES, egg, kotori, shimaenaga, candy, pet, player };
})();
