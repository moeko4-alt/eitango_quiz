/*
 * あめ・進化・ずかん のルール
 */
const Pet = (() => {
  const NEXT = { egg: "kotori", kotori: "shimaenaga" };

  // いまのすがたから進化するのに必要なあめの数（シマエナガは null）
  function need(stage) {
    return NEXT[stage] ? Math.max(1, Number(CONFIG.EVOLVE[stage]) || 1) : null;
  }

  // あと何こで進化するか
  function remaining(player) {
    const n = need(player.pet.stage);
    return n === null ? 0 : Math.max(0, n - player.pet.fed);
  }

  // あめを1こあげる
  function feed(player) {
    if (player.pet.stage === "shimaenaga") return { ok: false, reason: "adult" };
    if (player.candy <= 0) return { ok: false, reason: "nocandy" };
    player.candy -= 1;
    player.pet.fed += 1;
    const n = need(player.pet.stage);
    if (player.pet.fed >= n) {
      const from = player.pet.stage;
      player.pet.stage = NEXT[from];
      player.pet.fed = 0;
      return { ok: true, evolved: true, from, to: player.pet.stage };
    }
    return { ok: true, evolved: false };
  }

  // シマエナガを ずかんに のせて、新しいたまごにする
  function graduate(player) {
    if (player.pet.stage !== "shimaenaga") return null;
    // かざりは、なるべく前の子とちがうものに
    const recent = player.zukan.slice(-3).map((z) => z.deco);
    const pool = PetArt.DECOS.map((d) => d.id).filter((id) => !recent.includes(id));
    const list = pool.length ? pool : PetArt.DECOS.map((d) => d.id);
    const deco = list[Math.floor(Math.random() * list.length)];
    const d = new Date();
    const entry = {
      no: player.zukan.length + 1,
      date: `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`,
      deco,
    };
    player.zukan.push(entry);
    player.pet = { stage: "egg", fed: 0 };
    return entry;
  }

  /*
   * クイズのけっかから、あめの数を計算して player に入れる
   * catId: カテゴリID（ふくしゅうのときは null）
   */
  function reward(player, catId, correct, total) {
    const isReview = !catId;
    const needScore = Quiz.clearScoreFor(total);
    const clear = total > 0 && correct >= needScore;
    const perfect = total > 0 && correct === total;
    let base = 0;
    let bonus = 0;
    let firstClear = false;
    let reviewTooShort = false;

    if (clear) {
      if (isReview) {
        if (CONFIG.REVIEW_GIVES_CANDY && total >= CONFIG.QUESTIONS_PER_QUIZ) {
          base = perfect ? CONFIG.CANDY_PERFECT : CONFIG.CANDY_CLEAR;
        } else if (CONFIG.REVIEW_GIVES_CANDY) {
          reviewTooShort = true;
        }
      } else {
        base = perfect ? CONFIG.CANDY_PERFECT : CONFIG.CANDY_CLEAR;
        const rec = player.cleared[catId];
        if (!rec || !rec.clear) {
          firstClear = true;
          bonus = CONFIG.CANDY_FIRST_CLEAR_BONUS;
        }
      }
    }

    if (!isReview) {
      const rec = player.cleared[catId] || { clear: false, perfect: false, best: 0 };
      rec.clear = rec.clear || clear;
      rec.perfect = rec.perfect || perfect;
      rec.best = Math.max(rec.best || 0, correct);
      player.cleared[catId] = rec;
    }

    const got = base + bonus;
    player.candy += got;
    player.totalCandy += got;
    player.stats.quizzes += 1;
    return { clear, perfect, base, bonus, firstClear, got, needScore, reviewTooShort };
  }

  return { need, remaining, feed, graduate, reward };
})();
