/*
 * クイズの問題づくり・つづりまちがいづくり
 */
const Quiz = (() => {
  // すべての単語（カテゴリ情報つき）
  const ALL = [];
  for (const c of CATEGORIES) {
    for (const w of c.words) ALL.push(Object.assign({ cat: c.id }, w));
  }
  const BY_EN = new Map(ALL.map((w) => [w.en, w]));
  const EN_SET = new Set(ALL.map((w) => w.en.toLowerCase()));

  // 自動のつづりまちがいで出てほしくない「本当にある英単語」
  const REAL_WORDS = new Set([
    "tow", "to", "too", "on", "of", "off", "an", "and", "at", "it", "is", "in", "if", "as", "us",
    "hat", "hit", "hut", "bad", "bed", "bid", "bud", "bug", "beg", "big", "bog", "dig", "dug",
    "cot", "cut", "kit", "cap", "cop", "cup", "pan", "pen", "pin", "pun", "ran", "rat", "rot",
    "sat", "set", "sit", "son", "sun", "sin", "tan", "tin", "ton", "tun", "wan", "wen", "won",
    "ant", "art", "are", "ate", "ear", "era", "eye", "for", "fore", "form", "from", "free", "tree",
    "three", "there", "their", "these", "those", "shirt", "short", "shot", "shoot", "sheet",
    "sang", "sung", "song", "rang", "rung", "ring", "wrote", "write", "white", "while", "whale",
    "hippy", "hoppy", "wheat", "what", "whet", "math", "mach", "much", "march", "match",
    "mouse", "moth", "mouth", "lion", "loin", "line", "lime", "time", "tame", "team", "teem",
    "bear", "beer", "bare", "boar", "bore", "hear", "heir", "here", "hare", "hair", "fair",
    "fare", "warm", "worm", "word", "ward", "cool", "coal", "coil", "cold", "cord", "card",
    "week", "weak", "wake", "woke", "read", "reed", "red", "rid", "rod", "rude", "ride", "road",
    "rice", "rise", "race", "lice", "nice", "mice", "dice", "bread", "bred", "breed", "broad",
    "brown", "brow", "blown", "blow", "crown", "drown", "frown", "grown", "groan", "green",
    "greed", "great", "grain", "rain", "ruin", "rainy", "runny", "sunny", "funny", "bunny",
    "windy", "wendy", "wind", "wine", "wire", "wise", "walk", "talk", "milk", "silk", "mill",
    "sing", "sign", "sink", "sick", "sock", "suck", "snow", "slow", "show", "know", "now",
    "sleep", "slip", "slap", "steep", "sheep", "swim", "slim", "skim", "skin", "spin",
    "drink", "drank", "drunk", "brink", "dark", "desk", "disk", "dusk", "deck", "duck",
    "book", "look", "cook", "hook", "took", "boot", "bold", "bald", "ball", "bell", "bill",
    "bull", "hall", "hell", "hill", "hull", "tall", "tell", "till", "toll", "fall", "fill",
    "full", "fell", "dell", "doll", "dull", "pool", "poll", "pull", "pill", "fool", "feel",
    "foot", "fort", "foul", "four", "hour", "your", "pour", "sour", "tour", "fast", "fist",
    "past", "post", "vast", "last", "lost", "list", "lest", "cast", "cost", "best", "test",
    "west", "rest", "nest", "vest", "face", "fact", "fade", "fake", "fame", "lace", "pace",
    "race", "case", "cake", "make", "take", "lake", "bake", "rake", "cane", "came", "cape",
    "egg", "ego", "ague", "aunt", "ant", "hunt", "haunt", "bunt", "hand", "band", "land",
    "sand", "wand", "hind", "head", "heed", "held", "herd", "hard", "lead", "mead", "dead",
    "deed", "need", "seed", "feed", "fees", "nose", "rose", "hose", "pose", "lose", "lost",
    "close", "chose", "whose", "who", "how", "now", "cow", "row", "low", "law", "raw", "saw",
    "paw", "jaw", "few", "new", "now", "knew", "news", "old", "odd", "add", "aid", "led", "lad",
    "lid", "long", "lung", "along", "belong", "song", "tongue", "wrong", "sad", "said", "seed",
    "cut", "cute", "acute", "mute", "lute", "jute", "dog", "dot", "dig", "cat", "cot", "car",
    "cart", "fish", "dish", "wish", "fist", "bird", "bard", "burd", "word", "horse", "house",
    "hose", "worse", "nurse", "purse", "curse", "apple", "ample", "eraser", "erase", "raiser",
    "laser", "monkey", "money", "donkey", "mother", "other", "father", "farther", "feather",
    "brother", "bother", "sister", "mister", "water", "waiter", "wafer", "later", "hater",
    "uncle", "ankle", "baby", "babe", "family", "smell", "small", "stall", "shall", "spell",
    "happy", "hippo", "nappy", "sappy", "tooth", "teeth", "booth", "truth", "today", "toady",
    "five", "fire", "fine", "file", "life", "dive", "hive", "live", "nine", "mine", "none",
    "nun", "one", "once", "on", "own", "ten", "tan", "tin", "ton", "teen", "seven", "even",
    "eight", "weight", "height", "six", "sex", "fix", "mix", "fox", "box", "two", "twin",
    "run", "rum", "ram", "rim", "ran", "eat", "east", "neat", "beat", "heat", "meat", "seat",
    "sea", "see", "bee", "go", "got", "god", "goo", "ago", "yes", "yet", "eyes", "no", "not",
    "nod", "note", "noon", "moon", "soon", "spoon", "sore", "sorry", "worry", "lorry", "please",
    "pleas", "plea", "lease", "hello", "hallo", "halo", "hell", "jelly", "goodbye", "school",
    "pencil", "stencil", "notebook", "student", "teacher", "classroom", "rabbit", "habit",
    "orange", "banana", "bandana", "juice", "jute", "color", "colour", "collar", "cellar",
    "yellow", "fellow", "mellow", "hello", "pink", "punk", "link", "mink", "wink", "sink",
    "black", "block", "blank", "back", "lack", "slack", "white", "purple", "people", "whip",
    "sunday", "monday", "friday", "march", "may", "mai", "june", "july", "april", "august",
    "weather", "whether", "wither", "wether", "leather", "cloudy", "clouds", "snowy", "showy",
    "hot", "hit", "hut", "hat", "lot", "pot", "not", "got", "soccer", "sucker", "tennis",
    "basketball", "volleyball", "baseball", "swimming", "skiing", "skiving", "badminton",
    "team", "tram", "tame", "steam", "mouth", "month", "south", "youth", "eye", "dye", "bye",
    "rye", "lye", "aye", "ear", "eat", "err", "eel", "tear", "fear", "dear", "gear", "near",
    "rear", "year", "wear", "pear", "sear", "hair", "pair", "lair", "chair", "fair", "stair",
    "go", "do", "so", "lo", "big", "bag", "bog", "beg", "pig", "wig", "fig", "rig", "gig",
    "short", "sort", "snort", "sport", "port", "part", "what", "chat", "that", "hat", "where",
    "were", "wear", "here", "there", "when", "then", "than", "hen", "why", "shy", "thy", "whey",
    "which", "witch", "wich", "rich", "whose", "hose", "hoes", "shoes", "many", "mane", "money",
    "god", "sonny", "hail", "fats", "brothel", "jury", "writ", "nike", "col", "eta", "ord", "bleu",
    "foto", "mood", "moth", "lame", "lime", "mane", "meny", "omen", "amen", "dung", "damn", "hell",
  ]);

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function isLetter(ch) {
    return /[a-z]/i.test(ch);
  }

  // 大文字・小文字をもとの単語にあわせる
  function matchCase(original, s) {
    if (original[0] && original[0] === original[0].toUpperCase() && /[A-Z]/.test(original[0])) {
      return s.charAt(0).toUpperCase() + s.slice(1);
    }
    return s;
  }

  // 自動で「つづりまちがい」の候補を作る
  function autoMisspellings(word) {
    const w = word.toLowerCase();
    const out = new Set();
    const vowels = { a: "e", e: "a", i: "e", o: "u", u: "o" };
    const confuse = { c: "k", k: "c", l: "r", r: "l", b: "v", v: "b", s: "z" };
    const longEnough = w.replace(/[^a-z]/g, "").length >= 5;

    for (let i = 0; i < w.length; i++) {
      const ch = w[i];
      if (!isLetter(ch)) continue;
      // となりの文字と入れかえ
      if (i + 1 < w.length && isLetter(w[i + 1]) && w[i + 1] !== ch && i > 0) {
        out.add(w.slice(0, i) + w[i + 1] + ch + w.slice(i + 2));
      }
      // 同じ文字が2つ続くところを1つにする
      if (i + 1 < w.length && w[i + 1] === ch) {
        out.add(w.slice(0, i) + w.slice(i + 1));
      }
      // 子音を2つにする（最初の文字はさける）
      if (i > 0 && !"aeiouy".includes(ch) && w[i + 1] !== ch && w[i - 1] !== ch && longEnough) {
        out.add(w.slice(0, i) + ch + w.slice(i));
      }
      // よくまちがえる文字に置きかえ
      if (confuse[ch] && i > 0) {
        out.add(w.slice(0, i) + confuse[ch] + w.slice(i + 1));
      }
      // 母音を置きかえ（長い単語だけ）
      if (vowels[ch] && i > 0 && longEnough) {
        out.add(w.slice(0, i) + vowels[ch] + w.slice(i + 1));
      }
    }
    // 最後の e をとる
    if (longEnough && w.endsWith("e")) out.add(w.slice(0, -1));

    // 変わった部分（スペースで区切ったことば）が本当にある単語になっていないか
    const orig = w.split(" ");
    const okToken = (s) =>
      s.split(" ").every((tok, i) => tok === orig[i] || (!EN_SET.has(tok) && !REAL_WORDS.has(tok)));
    return [...out]
      .filter((s) => s !== w && !EN_SET.has(s) && !REAL_WORDS.has(s) && okToken(s))
      .map((s) => matchCase(word, s));
  }

  // 正解の単語に対する「つづりまちがい」を n こえらぶ
  function pickMisspellings(word, n) {
    const result = [];
    const manual = shuffle((word.miss || []).filter((m) => m && m !== word.en && !EN_SET.has(m.toLowerCase())));
    for (const m of manual) {
      if (result.length >= n) break;
      if (!result.includes(m)) result.push(m);
    }
    if (result.length < n) {
      for (const m of shuffle(autoMisspellings(word.en))) {
        if (result.length >= n) break;
        if (!result.includes(m)) result.push(m);
      }
    }
    return result;
  }

  // ほかの単語を k こえらぶ（同じカテゴリ優先・意味がかぶらないもの）
  function pickOtherWords(word, k, excludeEn) {
    const ok = (w) => w.en !== word.en && w.ja !== word.ja && !excludeEn.has(w.en);
    const same = shuffle(ALL.filter((w) => w.cat === word.cat && ok(w)));
    const other = shuffle(ALL.filter((w) => w.cat !== word.cat && ok(w)));
    const picked = [];
    const usedJa = new Set([word.ja]);
    for (const w of same.concat(other)) {
      if (picked.length >= k) break;
      if (usedJa.has(w.ja)) continue;
      usedJa.add(w.ja);
      picked.push(w);
    }
    return picked;
  }

  /*
   * 1問を作る
   * mode: "en2ja" | "ja2en" | "listen"
   * 返り値: { word, mode, prompt, choices:[{label, correct}], answerLabel }
   */
  function makeQuestion(word, mode) {
    let choices;
    if (mode === "ja2en") {
      const lo = Math.max(0, CONFIG.MISSPELL_MIN);
      const hi = Math.max(lo, Math.min(3, CONFIG.MISSPELL_MAX));
      const want = lo + Math.floor(Math.random() * (hi - lo + 1));
      const miss = pickMisspellings(word, want);
      const others = pickOtherWords(word, 3 - miss.length, new Set(miss));
      choices = [{ label: word.en, correct: true }]
        .concat(miss.map((m) => ({ label: m, correct: false, misspell: true })))
        .concat(others.map((w) => ({ label: w.en, correct: false })));
    } else {
      const others = pickOtherWords(word, 3, new Set());
      choices = [{ label: word.ja, correct: true }].concat(others.map((w) => ({ label: w.ja, correct: false })));
    }
    return {
      word,
      mode,
      prompt: mode === "ja2en" ? word.ja : word.en,
      choices: shuffle(choices),
      answerLabel: mode === "ja2en" ? word.en : word.ja,
    };
  }

  // カテゴリの問題をまとめて作る
  function makeQuiz(words, mode) {
    const list = shuffle(words).slice(0, CONFIG.QUESTIONS_PER_QUIZ);
    return list.map((w) => makeQuestion(w, mode));
  }

  // クリアに必要な正解数（問題数が少ないときは同じわりあいにする）
  function clearScoreFor(total) {
    if (total >= CONFIG.QUESTIONS_PER_QUIZ) return CONFIG.CLEAR_SCORE;
    return Math.ceil((total * CONFIG.CLEAR_SCORE) / CONFIG.QUESTIONS_PER_QUIZ);
  }

  function category(id) {
    return CATEGORIES.find((c) => c.id === id);
  }

  return {
    ALL, BY_EN, shuffle, autoMisspellings, pickMisspellings, makeQuestion, makeQuiz,
    clearScoreFor, category,
  };
})();

if (typeof module !== "undefined") module.exports = Quiz;
