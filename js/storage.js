/*
 * 端末の中（localStorage）だけにデータを保存します。
 * 外部へは送信しません。
 */
const Storage = (() => {
  const KEY = "eitango_quiz_v1";
  const DATA_VERSION = 1;
  let memoryFallback = null; // localStorage が使えないときの予備
  let available = true;

  function newPlayer() {
    return {
      candy: 0,            // いま持っているあめ
      totalCandy: 0,       // これまでにもらったあめ
      pet: { stage: "egg", fed: 0 }, // fed = いまのすがたで食べたあめ
      zukan: [],           // [{ no, date, deco }]
      cleared: {},         // { catId: { clear, perfect, best } }
      nigate: {},          // { en: { cat, miss, streak } }
      stats: { quizzes: 0, answered: 0, correct: 0 },
    };
  }

  function newData() {
    return {
      app: "eitango_quiz",
      version: DATA_VERSION,
      lastPlayer: null,
      settings: { speechRate: "normal", autoSpeak: true },
      players: {},
    };
  }

  // 足りない項目をおぎなう（古いデータや読みこんだデータ用）
  function normalize(data) {
    const base = newData();
    const out = Object.assign(base, data || {});
    out.settings = Object.assign(newData().settings, out.settings || {});
    out.players = out.players && typeof out.players === "object" ? out.players : {};
    for (const id of Object.keys(out.players)) {
      const p = Object.assign(newPlayer(), out.players[id] || {});
      p.pet = Object.assign({ stage: "egg", fed: 0 }, p.pet || {});
      p.stats = Object.assign(newPlayer().stats, p.stats || {});
      if (!Array.isArray(p.zukan)) p.zukan = [];
      if (!p.cleared || typeof p.cleared !== "object") p.cleared = {};
      if (!p.nigate || typeof p.nigate !== "object") p.nigate = {};
      p.candy = Math.max(0, Number(p.candy) || 0);
      p.totalCandy = Math.max(0, Number(p.totalCandy) || 0);
      out.players[id] = p;
    }
    out.version = DATA_VERSION;
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return normalize(raw ? JSON.parse(raw) : null);
    } catch (e) {
      available = false;
      return normalize(memoryFallback);
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      available = false;
      memoryFallback = JSON.parse(JSON.stringify(data));
    }
  }

  function isAvailable() {
    try {
      const t = "__t";
      localStorage.setItem(t, "1");
      localStorage.removeItem(t);
      return available;
    } catch (e) {
      return false;
    }
  }

  // 書き出し：ファイルをダウンロード
  function exportData(data) {
    const json = JSON.stringify(Object.assign({ exportedAt: new Date().toISOString() }, data), null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const name = `eitango-backup-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
    return name;
  }

  // 読みこみ：ファイルの中身をチェックして返す（だめなら null）
  function parseImport(text) {
    try {
      const obj = JSON.parse(text);
      if (!obj || typeof obj !== "object" || obj.app !== "eitango_quiz") return null;
      if (!obj.players || typeof obj.players !== "object") return null;
      delete obj.exportedAt;
      return normalize(obj);
    } catch (e) {
      return null;
    }
  }

  return { load, save, newPlayer, exportData, parseImport, isAvailable };
})();
