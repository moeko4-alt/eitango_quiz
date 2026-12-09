/*
 * 単語データ
 * ─────────────────────────────────────────
 * ・en   … 英語（読み上げにも使います）
 * ・ja   … 日本語の意味（小学3年生までの漢字＋ひらがな・カタカナ）
 * ・miss … （なくてもOK）日本語→英語の問題でまぜる「つづりまちがい」
 *          書かないときは、アプリが自動で作ります。
 *
 * 単語をふやすときは、words: [ ... ] の中に
 *   { en: "pen", ja: "ペン" },
 * のように1行ずつ足してください。
 * 1回のクイズは、その中からランダムに10問（config.js で変更可）えらばれます。
 *
 * カテゴリをふやすときは { id: ..., name: ..., icon: ..., words: [...] } を
 * まるごと1つ足してください（id は英字で、ほかとかぶらない名前に）。
 *
 * 書きかえたら sw.js の VERSION の数字も1つ上げてください（README参照）。
 */
const CATEGORIES = [
  {
    id: "greetings", name: "あいさつ", icon: "👋",
    words: [
      { en: "hello", ja: "こんにちは", miss: ["helo", "hallo"] },
      { en: "good morning", ja: "おはよう", miss: ["good moning", "gud morning"] },
      { en: "good night", ja: "おやすみ", miss: ["good nite", "good naight"] },
      { en: "goodbye", ja: "さようなら", miss: ["goodby", "gudbye"] },
      { en: "thank you", ja: "ありがとう", miss: ["sank you", "thank yu"] },
      { en: "sorry", ja: "ごめんなさい", miss: ["sory", "solly"] },
      { en: "please", ja: "おねがいします", miss: ["plese", "pleese"] },
      { en: "yes", ja: "はい", miss: ["yse", "yess"] },
      { en: "no", ja: "いいえ", miss: ["noo", "nou"] },
      { en: "nice to meet you", ja: "はじめまして", miss: ["nice to meat you", "nise to meet you"] },
    ],
  },
  {
    id: "family", name: "かぞく", icon: "👪",
    words: [
      { en: "father", ja: "お父さん", miss: ["fathar", "fazer"] },
      { en: "mother", ja: "お母さん", miss: ["mothar", "mather"] },
      { en: "brother", ja: "兄・弟", miss: ["brothar", "blother"] },
      { en: "sister", ja: "姉・妹", miss: ["sistar", "shister"] },
      { en: "grandfather", ja: "おじいさん", miss: ["grandfathar", "granfather"] },
      { en: "grandmother", ja: "おばあさん", miss: ["grandmothar", "granmother"] },
      { en: "family", ja: "家族", miss: ["famiry", "famly"] },
      { en: "baby", ja: "赤ちゃん", miss: ["beby", "babby"] },
      { en: "uncle", ja: "おじさん", miss: ["uncl", "unkle"] },
      { en: "aunt", ja: "おばさん", miss: ["aunto", "anut"] },
    ],
  },
  {
    id: "school", name: "がっこう", icon: "🏫",
    words: [
      { en: "school", ja: "学校", miss: ["scool", "schol"] },
      { en: "teacher", ja: "先生", miss: ["teecher", "techer"] },
      { en: "student", ja: "学生", miss: ["studant", "stoodent"] },
      { en: "book", ja: "本", miss: ["bouk", "boock"] },
      { en: "pencil", ja: "えんぴつ", miss: ["pensil", "pencel"] },
      { en: "desk", ja: "つくえ", miss: ["deks", "desc"] },
      { en: "notebook", ja: "ノート", miss: ["notbook", "noteboock"] },
      { en: "eraser", ja: "消しゴム", miss: ["elaser", "eraiser"] },
      { en: "classroom", ja: "教室", miss: ["clasroom", "classrum"] },
      { en: "bag", ja: "かばん", miss: ["bagg", "bagu"] },
    ],
  },
  {
    id: "animals", name: "どうぶつ", icon: "🐶",
    words: [
      { en: "dog", ja: "犬", miss: ["dogg", "dgo"] },
      { en: "cat", ja: "ねこ", miss: ["kat", "catt"] },
      { en: "rabbit", ja: "うさぎ", miss: ["rabit", "labbit"] },
      { en: "bird", ja: "鳥", miss: ["berd", "brid"] },
      { en: "fish", ja: "魚", miss: ["fich", "fsih"] },
      { en: "horse", ja: "馬", miss: ["hors", "holse"] },
      { en: "cow", ja: "牛", miss: ["kow", "coow"] },
      { en: "bear", ja: "くま", miss: ["baer", "bere"] },
      { en: "lion", ja: "ライオン", miss: ["lian", "liun"] },
      { en: "monkey", ja: "さる", miss: ["monky", "mankey"] },
    ],
  },
  {
    id: "food", name: "たべもの", icon: "🍎",
    words: [
      { en: "apple", ja: "りんご", miss: ["aple", "appel"] },
      { en: "banana", ja: "バナナ", miss: ["bananna", "banane"] },
      { en: "orange", ja: "オレンジ", miss: ["orenge", "olange"] },
      { en: "egg", ja: "たまご", miss: ["eg", "egu"] },
      { en: "milk", ja: "牛にゅう", miss: ["mlik", "milc"] },
      { en: "bread", ja: "パン", miss: ["braed", "blead"] },
      { en: "rice", ja: "ごはん", miss: ["raice", "ricce"] },
      { en: "cake", ja: "ケーキ", miss: ["keke", "caek"] },
      { en: "water", ja: "水", miss: ["wator", "watar"] },
      { en: "juice", ja: "ジュース", miss: ["juse", "jiuce"] },
    ],
  },
  {
    id: "colors", name: "いろ", icon: "🎨",
    words: [
      { en: "red", ja: "赤", miss: ["redd", "rede"] },
      { en: "blue", ja: "青", miss: ["bule", "blu"] },
      { en: "yellow", ja: "黄色", miss: ["yelow", "yellou"] },
      { en: "green", ja: "緑", miss: ["grean", "gleen"] },
      { en: "white", ja: "白", miss: ["whaite", "wite"] },
      { en: "black", ja: "黒", miss: ["brack", "blak"] },
      { en: "pink", ja: "ピンク", miss: ["pinc", "pnik"] },
      { en: "purple", ja: "むらさき", miss: ["purpul", "parple"] },
      { en: "brown", ja: "茶色", miss: ["broun", "brownn"] },
      { en: "color", ja: "色", miss: ["coler", "colar"] },
    ],
  },
  {
    id: "numbers", name: "かず", icon: "🔢",
    words: [
      { en: "one", ja: "1（いち）", miss: ["onn", "wun"] },
      { en: "two", ja: "2（に）", miss: ["tuo", "twu"] },
      { en: "three", ja: "3（さん）", miss: ["sree", "thlee"] },
      { en: "four", ja: "4（よん）", miss: ["foor", "fuor"] },
      { en: "five", ja: "5（ご）", miss: ["fiv", "fibe"] },
      { en: "six", ja: "6（ろく）", miss: ["sixs", "siks"] },
      { en: "seven", ja: "7（なな）", miss: ["sevn", "seben"] },
      { en: "eight", ja: "8（はち）", miss: ["eigth", "eiht"] },
      { en: "nine", ja: "9（きゅう）", miss: ["nain", "nien"] },
      { en: "ten", ja: "10（じゅう）", miss: ["tenn", "tem"] },
    ],
  },
  {
    id: "days", name: "ようび", icon: "📅",
    words: [
      { en: "Sunday", ja: "日曜日", miss: ["Sanday", "Sundey"] },
      { en: "Monday", ja: "月曜日", miss: ["Munday", "Mondey"] },
      { en: "Tuesday", ja: "火曜日", miss: ["Tusday", "Teusday"] },
      { en: "Wednesday", ja: "水曜日", miss: ["Wensday", "Wednsday"] },
      { en: "Thursday", ja: "木曜日", miss: ["Thurday", "Thirsday"] },
      { en: "Friday", ja: "金曜日", miss: ["Fliday", "Fryday"] },
      { en: "Saturday", ja: "土曜日", miss: ["Saterday", "Satday"] },
      { en: "week", ja: "週", miss: ["weeck", "wiik"] },
      { en: "today", ja: "今日", miss: ["tuday", "todey"] },
      { en: "tomorrow", ja: "あした", miss: ["tomorow", "tommorow"] },
    ],
  },
  {
    id: "months", name: "つき", icon: "🗓️",
    words: [
      { en: "January", ja: "1月", miss: ["Januaty", "Janualy"] },
      { en: "February", ja: "2月", miss: ["Febuary", "Feburary"] },
      { en: "March", ja: "3月", miss: ["Mearch", "Marth"] },
      { en: "April", ja: "4月", miss: ["Apriru", "Aplil"] },
      { en: "May", ja: "5月", miss: ["Mey", "Mai"] },
      { en: "June", ja: "6月", miss: ["Juen", "Joon"] },
      { en: "July", ja: "7月", miss: ["Jaly", "Jully"] },
      { en: "August", ja: "8月", miss: ["Agust", "Augast"] },
      { en: "September", ja: "9月", miss: ["Septenber", "Setember"] },
      { en: "October", ja: "10月", miss: ["Octber", "Oktober"] },
      { en: "November", ja: "11月", miss: ["Novenber", "Nobember"] },
      { en: "December", ja: "12月", miss: ["Desember", "Decenber"] },
    ],
  },
  {
    id: "weather", name: "てんき", icon: "☀️",
    words: [
      { en: "weather", ja: "天気", miss: ["wheather", "weathar"] },
      { en: "sunny", ja: "晴れの", miss: ["suny", "sanny"] },
      { en: "cloudy", ja: "くもりの", miss: ["cloudey", "croudy"] },
      { en: "rainy", ja: "雨の", miss: ["reiny", "rainny"] },
      { en: "snowy", ja: "雪の", miss: ["snowey", "snouy"] },
      { en: "windy", ja: "風の強い", miss: ["windey", "windi"] },
      { en: "hot", ja: "暑い", miss: ["hott", "hoto"] },
      { en: "cold", ja: "寒い", miss: ["colde", "kold"] },
      { en: "warm", ja: "あたたかい", miss: ["woarm", "wram"] },
      { en: "cool", ja: "すずしい", miss: ["cuul", "cooll"] },
    ],
  },
  {
    id: "sports", name: "スポーツ", icon: "⚽",
    words: [
      { en: "soccer", ja: "サッカー", miss: ["socker", "sokker"] },
      { en: "baseball", ja: "野球", miss: ["basball", "baseboll"] },
      { en: "tennis", ja: "テニス", miss: ["tenis", "tenniss"] },
      { en: "basketball", ja: "バスケットボール", miss: ["basketboll", "baskettball"] },
      { en: "volleyball", ja: "バレーボール", miss: ["voleyball", "volleybool"] },
      { en: "swimming", ja: "水泳", miss: ["swiming", "swimmimg"] },
      { en: "skiing", ja: "スキー", miss: ["sking", "skeeing"] },
      { en: "badminton", ja: "バドミントン", miss: ["badmintn", "bedminton"] },
      { en: "ball", ja: "ボール", miss: ["bal", "boll"] },
      { en: "team", ja: "チーム", miss: ["taem", "tiim"] },
    ],
  },
  {
    id: "body", name: "からだ", icon: "🖐️",
    words: [
      { en: "head", ja: "頭", miss: ["hed", "haed"] },
      { en: "face", ja: "顔", miss: ["fase", "feis"] },
      { en: "eye", ja: "目", miss: ["eie", "eya"] },
      { en: "ear", ja: "耳", miss: ["eer", "aer"] },
      { en: "nose", ja: "鼻", miss: ["noze", "nouse"] },
      { en: "mouth", ja: "口", miss: ["maus", "mouht"] },
      { en: "hand", ja: "手", miss: ["hund", "hamd"] },
      { en: "foot", ja: "足", miss: ["fuut", "fot"] },
      { en: "hair", ja: "かみの毛", miss: ["hiar", "haire"] },
      { en: "tooth", ja: "歯", miss: ["tooh", "tuuth"] },
    ],
  },
  {
    id: "actions", name: "うごき", icon: "🏃",
    words: [
      { en: "run", ja: "走る", miss: ["runn", "lun"] },
      { en: "walk", ja: "歩く", miss: ["wark", "wolk"] },
      { en: "swim", ja: "泳ぐ", miss: ["swin", "swimm"] },
      { en: "eat", ja: "食べる", miss: ["eet", "aet"] },
      { en: "drink", ja: "飲む", miss: ["dlink", "drinc"] },
      { en: "read", ja: "読む", miss: ["raed", "riid"] },
      { en: "write", ja: "書く", miss: ["wraite", "wlite"] },
      { en: "sing", ja: "歌う", miss: ["sinng", "shing"] },
      { en: "sleep", ja: "ねむる", miss: ["sleap", "slep"] },
      { en: "go", ja: "行く", miss: ["gou", "ggo"] },
    ],
  },
  {
    id: "adjectives", name: "ようす", icon: "😊",
    words: [
      { en: "big", ja: "大きい", miss: ["bigg", "bgi"] },
      { en: "small", ja: "小さい", miss: ["smoll", "smal"] },
      { en: "new", ja: "新しい", miss: ["nwe", "neu"] },
      { en: "old", ja: "古い", miss: ["olde", "oold"] },
      { en: "long", ja: "長い", miss: ["lonng", "rong"] },
      { en: "short", ja: "短い", miss: ["shrt", "shorto"] },
      { en: "happy", ja: "うれしい", miss: ["hapy", "heppy"] },
      { en: "sad", ja: "悲しい", miss: ["sadd", "sed"] },
      { en: "fast", ja: "速い", miss: ["fust", "fasto"] },
      { en: "cute", ja: "かわいい", miss: ["cuet", "kyute"] },
    ],
  },
  {
    id: "questions", name: "しつもんのことば", icon: "❓",
    words: [
      { en: "what", ja: "何", miss: ["wat", "whot"] },
      { en: "who", ja: "だれ", miss: ["hwo", "whoo"] },
      { en: "where", ja: "どこ", miss: ["wher", "whare"] },
      { en: "when", ja: "いつ", miss: ["wen", "whan"] },
      { en: "why", ja: "なぜ", miss: ["wy", "whai"] },
      { en: "how", ja: "どうやって", miss: ["hou", "hoow"] },
      { en: "which", ja: "どれ・どちら", miss: ["wich", "whitch"] },
      { en: "whose", ja: "だれの", miss: ["whos", "hoose"] },
      { en: "how many", ja: "いくつ", miss: ["how meny", "hou many"] },
      { en: "how old", ja: "何さい", miss: ["how olde", "haw old"] },
    ],
  },
];
