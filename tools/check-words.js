#!/usr/bin/env node
/*
 * 単語データの検査スクリプト（開発用・アプリには不要）
 *   node tools/check-words.js          … 検査
 *   node tools/check-words.js --list   … 全単語の一覧も表示
 *   node tools/check-words.js --auto   … 自動つづりまちがいの候補も表示
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const ctx = { console, module: undefined };
vm.createContext(ctx);
for (const f of ["config.js", "words.js", "js/pets-svg.js", "js/quiz.js"]) {
  vm.runInContext(read(f).replace(/^const (\w+) =/m, "var $1 ="), ctx, { filename: f });
}
const { CONFIG, CATEGORIES, Quiz } = ctx;

// 小学校1〜3年で習う漢字（学年別漢字配当表）
const KANJI = {
  1: "一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六",
  2: "引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話",
  3: "悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和",
};
const ALLOWED = new Set((KANJI[1] + KANJI[2] + KANJI[3]).split(""));
const KANJI_RE = /[一-鿿々]/g;

const errors = [];
const warns = [];
const err = (m) => errors.push(m);

// ── 単語データ ──
const ids = new Set();
const enAll = new Map();
let total = 0;
for (const c of CATEGORIES) {
  if (!c.id || ids.has(c.id)) err(`カテゴリIDが空かかぶっています: ${c.id}`);
  ids.add(c.id);
  if (!c.name) err(`カテゴリ名が空: ${c.id}`);
  if (!Array.isArray(c.words) || c.words.length < 4) err(`${c.id}: 単語は最低4こ必要です`);
  if (c.words.length < CONFIG.QUESTIONS_PER_QUIZ) warns.push(`${c.id}: 単語が ${c.words.length}こ（${CONFIG.QUESTIONS_PER_QUIZ}問に足りません）`);
  const jaSet = new Set();
  for (const w of c.words) {
    total++;
    if (!w.en || !w.ja) { err(`${c.id}: en か ja が空です ${JSON.stringify(w)}`); continue; }
    if (w.en !== w.en.trim() || w.ja !== w.ja.trim()) err(`${c.id}: 前後に空白 ${w.en}`);
    if (!/^[A-Za-z][A-Za-z '\-]*$/.test(w.en)) err(`${c.id}: 英語に使えない文字 ${w.en}`);
    const key = w.en.toLowerCase();
    if (enAll.has(key)) err(`英語がかぶっています: ${w.en}（${enAll.get(key)} と ${c.id}）`);
    enAll.set(key, c.id);
    if (jaSet.has(w.ja)) err(`${c.id}: 日本語がかぶっています: ${w.ja}`);
    jaSet.add(w.ja);
    for (const k of w.ja.match(KANJI_RE) || []) {
      if (!ALLOWED.has(k)) err(`${c.id}: 「${w.ja}」の「${k}」は小学4年生以上の漢字です`);
    }
    if (w.miss) {
      const seen = new Set();
      for (const m of w.miss) {
        if (m.toLowerCase() === key) err(`${w.en}: miss に正解と同じものがあります`);
        if (seen.has(m)) err(`${w.en}: miss がかぶっています ${m}`);
        seen.add(m);
      }
    }
  }
}
// miss が別の正しい単語になっていないか
for (const c of CATEGORIES) for (const w of c.words) for (const m of w.miss || []) {
  if (enAll.has(m.toLowerCase())) err(`${w.en}: miss「${m}」は単語リストにある本物の単語です`);
}

// ── 問題づくりのテスト ──
for (const w of Quiz.ALL) {
  const avail = new Set([...(w.miss || []), ...Quiz.autoMisspellings(w.en)]);
  if (avail.size < CONFIG.MISSPELL_MAX) warns.push(`${w.en}: つづりまちがいの候補が ${avail.size}こ しかありません`);
  for (const mode of ["en2ja", "ja2en", "listen"]) {
    for (let t = 0; t < 30; t++) {
      const q = Quiz.makeQuestion(w, mode);
      const labels = q.choices.map((c) => c.label);
      if (q.choices.length !== 4) err(`${w.en}/${mode}: 選択肢が4つではありません`);
      if (new Set(labels).size !== labels.length) err(`${w.en}/${mode}: 選択肢がかぶっています ${labels}`);
      if (q.choices.filter((c) => c.correct).length !== 1) err(`${w.en}/${mode}: 正解が1つではありません`);
      if (mode === "ja2en") {
        const n = q.choices.filter((c) => c.misspell).length;
        if (n < Math.min(CONFIG.MISSPELL_MIN, avail.size) || n > CONFIG.MISSPELL_MAX) err(`${w.en}: つづりまちがいの数 ${n}`);
        // ほかの単語の選択肢が、正解と同じ意味になっていないか
        for (const c of q.choices) {
          const o = Quiz.BY_EN.get(c.label);
          if (o && o.en !== w.en && o.ja === w.ja) err(`${w.en}: 同じ意味の選択肢 ${o.en}`);
        }
      }
      if (errors.length > 50) break;
    }
  }
}

// ── 画面の文言の漢字チェック（コメントは除く） ──
function stripComments(src, html) {
  if (html) return src.replace(/<!--[\s\S]*?-->/g, "");
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
}
for (const f of ["index.html", "js/app.js", "js/pets-svg.js", "js/pet.js", "js/quiz.js", "js/speech.js", "js/storage.js", "manifest.webmanifest"]) {
  const src = stripComments(read(f), f.endsWith(".html"));
  const bad = new Set((src.match(KANJI_RE) || []).filter((k) => !ALLOWED.has(k)));
  if (bad.size) err(`${f}: 小学4年生以上の漢字があります → ${[...bad].join(" ")}`);
}

// ── 表示 ──
if (process.argv.includes("--list")) {
  for (const c of CATEGORIES) {
    console.log(`\n【${c.name}】(${c.id}) ${c.words.length}語`);
    for (const w of c.words) console.log(`  ${w.en.padEnd(18)} ${w.ja}    miss: ${(w.miss || []).join(", ")}`);
  }
}
if (process.argv.includes("--auto")) {
  console.log("\n自動つづりまちがいの候補:");
  for (const w of Quiz.ALL) console.log(`  ${w.en}: ${Quiz.autoMisspellings(w.en).join(" ")}`);
}

console.log(`\nカテゴリ ${CATEGORIES.length}こ／単語 ${total}こ`);
warns.forEach((w) => console.log("⚠ " + w));
if (errors.length) {
  errors.forEach((e) => console.log("✖ " + e));
  console.log(`\nエラー ${errors.length}こ`);
  process.exit(1);
}
console.log("✔ エラーなし");
