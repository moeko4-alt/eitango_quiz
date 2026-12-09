/*
 * 画面の表示と操作
 */
(() => {
  let data = Storage.load();
  let current = null; // いまのプレイヤーID
  let quiz = null;    // クイズ中のじょうたい
  let pendingCat = null; // えらんだカテゴリ（null ならふくしゅう）

  const MODES = [
    { id: "en2ja", title: "えい語 → 日本語", desc: "えい語を 見て、意味を えらぶ", icon: "🔤" },
    { id: "ja2en", title: "日本語 → えい語", desc: "日本語を 見て、えい語を えらぶ", icon: "✏️" },
    { id: "listen", title: "音だけ", desc: "音を 聞いて、意味を えらぶ", icon: "👂" },
  ];
  const PRAISE = ["すごい！", "やったね！", "そのちょうし！", "かんぺき！", "よく できたね！"];

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function players() {
    const n = Math.min(Math.max(1, Number(CONFIG.PLAYER_COUNT) || 1), PetArt.PLAYERS.length);
    return PetArt.PLAYERS.slice(0, n);
  }
  function me() {
    if (!data.players[current]) data.players[current] = Storage.newPlayer();
    return data.players[current];
  }
  function save() {
    Storage.save(data);
  }
  function applySettings() {
    Speech.setRate(data.settings.speechRate === "slow" ? CONFIG.SPEECH_RATE_SLOW : CONFIG.SPEECH_RATE_NORMAL);
  }

  // ───────── 画面切りかえ ─────────
  const RENDER = {};
  function show(name, push = true) {
    Speech.stop();
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const el = $("#s-" + name);
    RENDER[name](el);
    el.classList.add("active");
    window.scrollTo(0, 0);
    if (push) history.pushState({ screen: name }, "");
  }
  window.addEventListener("popstate", (e) => {
    const name = (e.state && e.state.screen) || "player";
    if (name === "quiz" || name === "result") {
      // クイズのとちゅうにはもどらない
      quiz = null;
      show(current ? "home" : "player", false);
      return;
    }
    if (name !== "player" && !current) return show("player", false);
    show(name, false);
  });

  // ───────── モーダル・トースト ─────────
  function modal(html, buttons) {
    return new Promise((resolve) => {
      $("#modal-body").innerHTML = html;
      const box = $("#modal-buttons");
      box.innerHTML = "";
      buttons.forEach((b, i) => {
        const btn = document.createElement("button");
        btn.className = "btn " + (b.cls || (i === buttons.length - 1 ? "btn-main" : "btn-sub"));
        btn.textContent = b.label;
        btn.onclick = () => {
          $("#modal").hidden = true;
          resolve(b.value);
        };
        box.appendChild(btn);
      });
      $("#modal").hidden = false;
    });
  }
  let toastTimer = null;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.hidden = true), 2200);
  }

  const candyIcon = () => `<span class="candy-icon">${PetArt.candy()}</span>`;
  const backBtn = (to, label = "もどる") =>
    `<button class="btn btn-back" data-go="${to}">◀ ${label}</button>`;

  function petSvg(pid, p, opts = {}) {
    const n = Pet.need(p.pet.stage);
    const crack = p.pet.stage === "egg" && n !== null && p.pet.fed >= n - 1 && p.pet.fed > 0;
    return PetArt.pet(pid, p.pet.stage, Object.assign({ crack }, opts));
  }

  // ───────── たまご えらび ─────────
  RENDER.player = (el) => {
    const list = players()
      .map((pl) => {
        const p = data.players[pl.id];
        const last = data.lastPlayer === pl.id;
        const sub = p
          ? `${PetArt.STAGE_NAMES[p.pet.stage]}・あめ ${p.candy}こ`
          : "まだ つかって いないよ";
        return `<button class="player-card ${last ? "last" : ""}" data-player="${pl.id}" style="--pc:${pl.color}">
          ${last ? `<span class="badge">まえに つかった</span>` : ""}
          <span class="player-egg">${PetArt.egg(pl.id)}</span>
          <span class="player-name">${esc(pl.name)}の たまご</span>
          <span class="player-sub">${esc(sub)}</span>
        </button>`;
      })
      .join("");
    el.innerHTML = `
      <h1 class="title">えいたんご クイズ</h1>
      <p class="lead">きみの たまごを えらんでね</p>
      <div class="player-grid">${list}</div>
      <p class="note">たまごは 一人 1つ。じぶんの たまごを おぼえて おいてね。</p>`;
  };

  // ───────── ホーム ─────────
  RENDER.home = (el) => {
    const pl = PetArt.player(current);
    const p = me();
    const nigate = Object.keys(p.nigate).length;
    el.innerHTML = `
      <header class="topbar" style="--pc:${pl.color}">
        <span class="mini-egg">${PetArt.egg(current)}</span>
        <span class="who">${esc(pl.name)}の たまご</span>
        <button class="btn btn-small" data-go="player">たまごを かえる</button>
      </header>
      <div class="home-pet" data-go="room">
        <div class="pet-mini">${petSvg(current, p)}</div>
        <div class="home-info">
          <div class="candy-count">${candyIcon()} あめ <b>${p.candy}</b>こ</div>
          <div>${PetArt.STAGE_NAMES[p.pet.stage]}を そだてて いるよ</div>
        </div>
      </div>
      <nav class="menu">
        <button class="btn menu-btn c-quiz" data-go="category"><span class="mi">📝</span>クイズ</button>
        <button class="btn menu-btn c-review" data-go="review"><span class="mi">🔁</span>にがて ふくしゅう
          ${nigate ? `<span class="count">${nigate}</span>` : ""}</button>
        <button class="btn menu-btn c-room" data-go="room"><span class="mi">🐣</span>とりのへや</button>
        <button class="btn menu-btn c-zukan" data-go="zukan"><span class="mi">📖</span>せいちょうずかん</button>
        <button class="btn menu-btn c-settings" data-go="settings"><span class="mi">⚙️</span>せってい</button>
      </nav>`;
  };

  // ───────── カテゴリ えらび ─────────
  RENDER.category = (el) => {
    const p = me();
    const cards = CATEGORIES.map((c) => {
      const r = p.cleared[c.id];
      const stars = r && r.perfect ? "★★" : r && r.clear ? "★" : "";
      return `<button class="cat-card" data-cat="${esc(c.id)}">
        <span class="cat-icon">${c.icon}</span>
        <span class="cat-name">${esc(c.name)}</span>
        <span class="cat-stars">${stars || "&nbsp;"}</span>
      </button>`;
    }).join("");
    el.innerHTML = `
      ${backBtn("home")}
      <h2 class="h2">どれに する？</h2>
      <p class="note center">★ クリア　★★ ぜんぶ せいかい</p>
      <div class="cat-grid">${cards}</div>`;
  };

  // ───────── 問題の かたち えらび ─────────
  RENDER.mode = (el) => {
    const isReview = !pendingCat;
    const title = isReview ? "にがて ふくしゅう" : `${Quiz.category(pendingCat).icon} ${Quiz.category(pendingCat).name}`;
    const btns = MODES.map((m) => {
      const off = m.id === "listen" && !Speech.supported;
      return `<button class="btn mode-btn" data-mode="${m.id}" ${off ? "disabled" : ""}>
        <span class="mi">${m.icon}</span>
        <span class="mode-title">${m.title}</span>
        <span class="mode-desc">${off ? "この きかいでは 音が 出ません" : m.desc}</span>
      </button>`;
    }).join("");
    el.innerHTML = `
      ${backBtn(isReview ? "review" : "category")}
      <h2 class="h2">${esc(title)}</h2>
      <p class="lead">問題の かたちを えらんでね</p>
      <div class="mode-list">${btns}</div>`;
  };

  // ───────── クイズ ─────────
  function startQuiz(mode) {
    let words;
    if (pendingCat) {
      words = Quiz.category(pendingCat).words.map((w) => Quiz.BY_EN.get(w.en));
    } else {
      words = Object.keys(me().nigate).map((en) => Quiz.BY_EN.get(en)).filter(Boolean);
    }
    if (!words.length) return show("home");
    quiz = { cat: pendingCat, mode, questions: Quiz.makeQuiz(words, mode), index: 0, correct: 0, answered: false, graduated: [] };
    show("quiz");
  }

  RENDER.quiz = (el) => {
    if (!quiz) return;
    const q = quiz.questions[quiz.index];
    const total = quiz.questions.length;
    const dots = quiz.questions
      .map((x, i) => `<span class="dot ${i < quiz.index ? (x.ok ? "ok" : "ng") : i === quiz.index ? "now" : ""}"></span>`)
      .join("");
    const ask = {
      en2ja: "この えい語の 意味は どれ？",
      ja2en: "えい語で どれかな？ つづりに 気をつけてね",
      listen: "よく 聞いて、意味を えらんでね",
    }[q.mode];
    let promptHtml;
    if (q.mode === "listen") {
      promptHtml = `<button class="btn speak-big" data-speak>🔊<span>もう一回 聞く</span></button>
        <div class="word-reveal" id="reveal"></div>`;
    } else if (q.mode === "en2ja") {
      promptHtml = `<div class="word en">${esc(q.prompt)}</div>
        <button class="btn btn-speak" data-speak>🔊 聞く</button>`;
    } else {
      promptHtml = `<div class="word ja">${esc(q.prompt)}</div>
        <div class="word-reveal" id="reveal"></div>`;
    }
    const choices = q.choices
      .map((c, i) => `<button class="btn choice ${q.mode === "ja2en" ? "en" : "ja"}" data-choice="${i}">${esc(c.label)}</button>`)
      .join("");
    el.innerHTML = `
      <div class="quiz-top">
        <button class="btn btn-small" data-quit>やめる</button>
        <span class="progress">${quiz.index + 1} / ${total}問</span>
      </div>
      <div class="dots">${dots}</div>
      <div class="prompt-card">
        <p class="ask">${ask}</p>
        ${promptHtml}
      </div>
      <div class="choices">${choices}</div>
      <div class="feedback" id="feedback" hidden></div>`;
    quiz.answered = false;
    const auto = q.mode === "listen" || (q.mode === "en2ja" && data.settings.autoSpeak);
    if (auto) setTimeout(() => quiz && quiz.questions[quiz.index] === q && Speech.speak(q.word.en), 350);
  };

  function answer(i) {
    if (!quiz || quiz.answered) return;
    quiz.answered = true;
    const q = quiz.questions[quiz.index];
    const chosen = q.choices[i];
    const ok = !!chosen.correct;
    q.ok = ok;
    const p = me();
    p.stats.answered += 1;
    const en = q.word.en;

    if (ok) {
      quiz.correct += 1;
      p.stats.correct += 1;
      const n = p.nigate[en];
      if (n) {
        n.streak = (n.streak || 0) + 1;
        if (n.streak >= CONFIG.NIGATE_GRADUATE_STREAK) {
          delete p.nigate[en];
          quiz.graduated.push(en);
        }
      }
    } else {
      const n = p.nigate[en] || { cat: q.word.cat, miss: 0, streak: 0 };
      n.miss += 1;
      n.streak = 0;
      p.nigate[en] = n;
    }
    save();

    document.querySelectorAll(".choice").forEach((b, j) => {
      b.disabled = true;
      if (q.choices[j].correct) b.classList.add("right");
      else if (j === i) b.classList.add("wrong");
    });
    const reveal = $("#reveal");
    if (reveal) reveal.innerHTML = `<span class="en">${esc(q.word.en)}</span>`;

    const fb = $("#feedback");
    const last = quiz.index + 1 >= quiz.questions.length;
    fb.className = "feedback " + (ok ? "good" : "bad");
    fb.innerHTML = `
      ${ok
        ? `<div class="fb-title">せいかい！</div><div class="fb-sub">${PRAISE[Math.floor(Math.random() * PRAISE.length)]}</div>`
        : `<div class="fb-title">ざんねん…</div><div class="fb-sub">答えは「<b>${esc(q.answerLabel)}</b>」だよ</div>`}
      <div class="fb-pair"><span class="en">${esc(q.word.en)}</span> ＝ <span>${esc(q.word.ja)}</span>
        <button class="btn btn-speak" data-speak>🔊</button></div>
      <button class="btn btn-main btn-next" data-next>${last ? "けっかを 見る" : "つぎへ ▶"}</button>`;
    fb.hidden = false;
    if (q.mode !== "listen") Speech.speak(q.word.en);
    fb.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function next() {
    if (!quiz) return;
    if (quiz.index + 1 < quiz.questions.length) {
      quiz.index += 1;
      RENDER.quiz($("#s-quiz"));
      window.scrollTo(0, 0);
    } else {
      quiz.result = Pet.reward(me(), quiz.cat, quiz.correct, quiz.questions.length);
      save();
      history.replaceState({ screen: "home" }, "");
      show("result");
    }
  }

  // ───────── けっか ─────────
  RENDER.result = (el) => {
    if (!quiz || !quiz.result) return;
    const r = quiz.result;
    const total = quiz.questions.length;
    const candies = r.got > 0 ? `<div class="got">${Array.from({ length: r.got }, candyIcon).join("")}</div>` : "";
    const lines = [];
    if (r.base) lines.push(`あめを <b>${r.base}</b>こ もらったよ！`);
    if (r.bonus) lines.push(`はじめて クリア ボーナス！ あめ <b>+${r.bonus}</b>こ`);
    if (r.reviewTooShort) lines.push(`ふくしゅうは ${CONFIG.QUESTIONS_PER_QUIZ}問 あると あめが もらえるよ`);
    if (!r.clear) lines.push(`${r.needScore}問 せいかいで クリアだよ。もう一回 やってみよう！`);
    const grads = quiz.graduated.length
      ? `<div class="grad">にがて そつぎょう：${quiz.graduated.map(esc).join("、")}</div>`
      : "";
    el.innerHTML = `
      <div class="result-card ${r.clear ? "clear" : ""}">
        <div class="result-title">${r.perfect ? "ぜんぶ せいかい！" : r.clear ? "クリア！" : "おしい！"}</div>
        <div class="score"><b>${quiz.correct}</b> / ${total}問 せいかい</div>
        ${candies}
        ${lines.map((l) => `<p>${l}</p>`).join("")}
        ${grads}
      </div>
      <div class="result-buttons">
        <button class="btn btn-main" data-again>もう一回</button>
        ${r.got > 0 ? `<button class="btn btn-room" data-go="room">とりのへやへ</button>` : ""}
        <button class="btn btn-sub" data-go="home">ホームへ</button>
      </div>`;
  };

  // ───────── にがて ふくしゅう ─────────
  RENDER.review = (el) => {
    const p = me();
    const list = Object.entries(p.nigate)
      .map(([en, n]) => ({ en, n, w: Quiz.BY_EN.get(en) }))
      .filter((x) => x.w)
      .sort((a, b) => b.n.miss - a.n.miss);
    const rows = list
      .map((x) => `<li><span class="pair"><span class="en">${esc(x.en)}</span><span class="ja">${esc(x.w.ja)}</span></span>
        <button class="btn btn-speak small" data-say="${esc(x.en)}">🔊</button></li>`)
      .join("");
    el.innerHTML = `
      ${backBtn("home")}
      <h2 class="h2">にがて ふくしゅう</h2>
      ${list.length
        ? `<p class="lead">にがてな ことば：<b>${list.length}</b>こ</p>
           <p class="note center">${CONFIG.NIGATE_GRADUATE_STREAK}回 つづけて せいかいすると にがて そつぎょう！</p>
           ${list.length < CONFIG.QUESTIONS_PER_QUIZ && CONFIG.REVIEW_GIVES_CANDY
             ? `<p class="note center">（${CONFIG.QUESTIONS_PER_QUIZ}こ あると、ふくしゅうでも あめが もらえるよ）</p>` : ""}
           <button class="btn btn-main big" data-review-start>ふくしゅう する</button>
           <ul class="nigate-list">${rows}</ul>`
        : `<div class="empty">🎉<p>にがてな ことばは ないよ！<br>すごいね！</p></div>`}`;
  };

  // ───────── とりのへや ─────────
  RENDER.room = (el) => {
    const pl = PetArt.player(current);
    const p = me();
    const stage = p.pet.stage;
    const need = Pet.need(stage);
    let info;
    if (stage === "shimaenaga") {
      info = `<p class="big-msg">シマエナガに なったよ！</p>
        <button class="btn btn-main big" data-graduate>📖 ずかんに のせる</button>
        <p class="note center">ずかんに のせると、新しい たまごが もらえるよ</p>`;
    } else {
      const slots = Array.from({ length: need }, (_, i) =>
        `<span class="slot ${i < p.pet.fed ? "filled" : ""}">${i < p.pet.fed ? candyIcon() : ""}</span>`).join("");
      info = `<div class="slots" aria-label="しんかまで">${slots}</div>
        <p class="big-msg">あと <b>${Pet.remaining(p)}</b>こで しんか！</p>
        <button class="btn btn-main big" data-feed ${p.candy <= 0 ? "disabled" : ""}>${candyIcon()} あめを あげる</button>
        ${p.candy <= 0 ? `<p class="note center">クイズを クリアして あめを もらおう！</p>` : ""}`;
    }
    el.innerHTML = `
      ${backBtn("home")}
      <h2 class="h2">とりのへや</h2>
      <div class="room" style="--pc:${pl.color}">
        <div class="room-stats">
          <div>いまの すがた：<b>${PetArt.STAGE_NAMES[stage]}</b></div>
          <div class="candy-count">${candyIcon()} あめ <b id="candy-n">${p.candy}</b>こ</div>
        </div>
        <div class="pet-stage" id="pet-stage">
          <div class="pet-big float" id="pet-big">${petSvg(current, p)}</div>
          <div class="flying-candy" id="flying-candy" hidden>${PetArt.candy()}</div>
        </div>
        <div class="room-info">${info}</div>
        <button class="btn btn-sub" data-go="zukan">📖 せいちょうずかん</button>
      </div>`;
  };

  let feeding = false;
  async function feed() {
    if (feeding) return;
    const p = me();
    const res = Pet.feed(p);
    if (!res.ok) return;
    feeding = true;
    save();
    const fc = $("#flying-candy");
    const big = $("#pet-big");
    fc.hidden = false;
    fc.classList.remove("go");
    void fc.offsetWidth;
    fc.classList.add("go");
    await wait(650);
    fc.hidden = true;
    big.classList.add("munch");
    await wait(500);
    big.classList.remove("munch");
    if (res.evolved) {
      big.classList.remove("float");
      big.classList.add("evolving");
      $("#pet-stage").classList.add("glow");
      await wait(1600);
      big.innerHTML = petSvg(current, p);
      big.classList.remove("evolving");
      big.classList.add("born");
      await wait(500);
      $("#pet-stage").classList.remove("glow");
      await modal(
        `<div class="evolve-msg">✨ しんかした！ ✨</div>
         <div class="evolve-pet">${petSvg(current, p)}</div>
         <p><b>${PetArt.STAGE_NAMES[res.to]}</b>に なったよ！</p>`,
        [{ label: "やったー！", value: true }]
      );
    }
    feeding = false;
    RENDER.room($("#s-room"));
  }

  async function graduate() {
    const p = me();
    const ok = await modal(
      `<p>シマエナガを ずかんに のせて、<br>新しい たまごを もらう？</p>`,
      [{ label: "まだ", value: false }, { label: "のせる！", value: true }]
    );
    if (!ok) return;
    const entry = Pet.graduate(p);
    save();
    await modal(
      `<div class="evolve-msg">📖 ずかんに のったよ！</div>
       <div class="evolve-pet">${PetArt.shimaenaga(current, entry.deco)}</div>
       <p>No.${entry.no}　新しい たまごが きたよ！</p>`,
      [{ label: "OK", value: true }]
    );
    RENDER.room($("#s-room"));
  }

  // ───────── せいちょうずかん ─────────
  RENDER.zukan = (el) => {
    const p = me();
    const decoName = (id) => (PetArt.DECOS.find((d) => d.id === id) || {}).name || "";
    const cards = p.zukan
      .slice()
      .reverse()
      .map((z) => `<div class="zukan-card">
        <div class="zukan-pic">${PetArt.shimaenaga(current, z.deco)}</div>
        <div class="zukan-no">No.${z.no}</div>
        <div class="zukan-date">${esc(z.date)}</div>
        <div class="zukan-deco">${esc(decoName(z.deco))}</div>
      </div>`)
      .join("");
    el.innerHTML = `
      ${backBtn("home")}
      <h2 class="h2">せいちょうずかん</h2>
      ${p.zukan.length
        ? `<p class="lead">そだてた シマエナガ：<b>${p.zukan.length}</b>わ</p><div class="zukan-grid">${cards}</div>`
        : `<div class="empty">📖<p>まだ だれも いないよ。<br>シマエナガまで そだてよう！</p></div>`}`;
  };

  // ───────── せってい ─────────
  RENDER.settings = (el) => {
    const s = data.settings;
    const pl = PetArt.player(current);
    const toggle = (key, val, label) =>
      `<button class="btn toggle ${s[key] === val ? "on" : ""}" data-set="${key}" data-val="${val}">${label}</button>`;
    el.innerHTML = `
      ${backBtn("home")}
      <h2 class="h2">せってい</h2>
      <div class="panel">
        <h3>読み上げの はやさ</h3>
        <div class="row">${toggle("speechRate", "slow", "ゆっくり")}${toggle("speechRate", "normal", "ふつう")}</div>
        <h3>問題が 出たら 自動で 読み上げる</h3>
        <div class="row">${toggle("autoSpeak", true, "する")}${toggle("autoSpeak", false, "しない")}</div>
        <button class="btn btn-sub" data-say="Hello! Let's study English.">🔊 音の テスト</button>
        ${Speech.supported ? "" : `<p class="warn">この きかいでは 読み上げが つかえません</p>`}
      </div>
      <div class="panel">
        <h3>データの バックアップ</h3>
        <p class="note">データは この きかいの 中だけに のこります。インターネットには 送りません。<br>
          ブラウザの データを 消すと きえて しまうので、ときどき 書き出して おいてね。</p>
        ${Storage.isAvailable() ? "" : `<p class="warn">この ブラウザでは データが のこりません（とじると きえます）</p>`}
        <div class="row">
          <button class="btn btn-sub" data-export>⬇ 書き出す</button>
          <button class="btn btn-sub" data-import>⬆ 読みこむ</button>
        </div>
      </div>
      <div class="panel danger">
        <h3>データを 消す</h3>
        <div class="row">
          <button class="btn btn-danger" data-reset="me">${esc(pl.name)}の たまごの データ</button>
          <button class="btn btn-danger" data-reset="all">みんなの データ</button>
        </div>
      </div>
      <p class="note center">えいたんご クイズ　ことば ${Quiz.ALL.length}こ・${CATEGORIES.length}しゅるい</p>`;
  };

  async function resetData(which) {
    const target = which === "all" ? "みんなの" : `${PetArt.player(current).name}の たまごの`;
    const a = await modal(`<p>${target} データを 消すよ。<br>あめ・とり・ずかんも ぜんぶ きえるよ。</p>`,
      [{ label: "やめる", value: false }, { label: "消す", value: true, cls: "btn-danger" }]);
    if (!a) return;
    const b = await modal(`<p>ほんとうに 消して いい？<br>もとに もどせないよ。</p>`,
      [{ label: "やめる", value: false }, { label: "ほんとうに 消す", value: true, cls: "btn-danger" }]);
    if (!b) return;
    if (which === "all") {
      const settings = data.settings;
      data = Storage.load();
      data.players = {};
      data.lastPlayer = null;
      data.settings = settings;
      save();
      current = null;
      toast("みんなの データを 消したよ");
      show("player");
    } else {
      data.players[current] = Storage.newPlayer();
      save();
      toast("データを 消したよ");
      show("home");
    }
  }

  function doExport() {
    Storage.exportData(data);
    toast("ファイルを 書き出したよ");
  }

  function doImport(file) {
    const reader = new FileReader();
    reader.onload = async () => {
      const parsed = Storage.parseImport(String(reader.result));
      if (!parsed) {
        await modal(`<p>この ファイルは 読みこめないよ。<br>書き出した ファイルを えらんでね。</p>`, [{ label: "OK", value: true }]);
        return;
      }
      const ok = await modal(`<p>今の データを、ファイルの データで<br>上書きするよ。いい？</p>`,
        [{ label: "やめる", value: false }, { label: "読みこむ", value: true }]);
      if (!ok) return;
      data = parsed;
      save();
      applySettings();
      toast("読みこんだよ");
      if (current && data.players[current]) show("home");
      else {
        current = null;
        show("player");
      }
    };
    reader.readAsText(file);
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  // ───────── 操作 ─────────
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, [data-go]");
    if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.player) {
      current = d.player;
      data.lastPlayer = current;
      me();
      save();
      return show("home");
    }
    if (d.go) {
      if (d.go === "player") current = null;
      return show(d.go);
    }
    if (d.cat) {
      pendingCat = d.cat;
      return show("mode");
    }
    if (d.mode) return startQuiz(d.mode);
    if ("reviewStart" in d) {
      pendingCat = null;
      return show("mode");
    }
    if ("choice" in d) return answer(Number(d.choice));
    if ("next" in d) return next();
    if ("speak" in d) {
      if (quiz) Speech.speak(quiz.questions[quiz.index].word.en);
      return;
    }
    if (d.say) return Speech.speak(d.say);
    if ("quit" in d) {
      modal(`<p>とちゅうで やめると<br>あめは もらえないよ。やめる？</p>`,
        [{ label: "つづける", value: false }, { label: "やめる", value: true }]).then((y) => {
        if (y) {
          quiz = null;
          show("home");
        }
      });
      return;
    }
    if ("again" in d) {
      const mode = quiz ? quiz.mode : "en2ja";
      if (!pendingCat && !Object.keys(me().nigate).length) return show("review");
      return startQuiz(mode);
    }
    if ("feed" in d) return feed();
    if ("graduate" in d) return graduate();
    if (d.set) {
      let v = d.val;
      if (v === "true") v = true;
      else if (v === "false") v = false;
      data.settings[d.set] = v;
      save();
      applySettings();
      return RENDER.settings($("#s-settings"));
    }
    if ("export" in d) return doExport();
    if ("import" in d) {
      const f = $("#import-file");
      f.value = "";
      return f.click();
    }
    if (d.reset) return resetData(d.reset);
  });

  $("#import-file").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) doImport(file);
  });

  // ───────── はじまり ─────────
  applySettings();
  history.replaceState({ screen: "player" }, "");
  show("player", false);

  // オフラインで使えるようにする（同じフォルダのファイルだけをキャッシュ）
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  // テスト用に中身を見られるようにする
  window.__app = { get data() { return data; }, get quiz() { return quiz; }, get current() { return current; } };
})();
