/*
 * かんたん設定ファイル
 * ここの数字を書きかえると、アプリのルールが変わります。
 * 書きかえたら sw.js の VERSION の数字も1つ上げてください（README参照）。
 */
const CONFIG = {
  // 1回のクイズの問題数
  QUESTIONS_PER_QUIZ: 10,

  // この数以上正解すると「クリア」（10問中8問なら 8）
  CLEAR_SCORE: 8,

  // クリアでもらえるあめの数
  CANDY_CLEAR: 1,

  // 全問正解でもらえるあめの数（CANDY_CLEAR のかわりにもらえる）
  CANDY_PERFECT: 2,

  // そのカテゴリをはじめてクリアしたときのボーナス
  CANDY_FIRST_CLEAR_BONUS: 1,

  // 進化に必要なあめの数
  EVOLVE: {
    egg: 3,     // たまご → ことり
    kotori: 5,  // ことり → シマエナガ
  },

  // にがてリストから外れるのに必要な「つづけて正解」の回数
  NIGATE_GRADUATE_STREAK: 2,

  // にがてふくしゅうでもあめをもらえるか（true / false）
  // ※ふくしゅうの問題数が QUESTIONS_PER_QUIZ に足りないときは、あめはもらえません
  REVIEW_GIVES_CANDY: true,

  // 日本語→英語の問題で、まぜる「つづりまちがい」の数（最小〜最大）
  MISSPELL_MIN: 1,
  MISSPELL_MAX: 2,

  // つかう人の数（たまごの数）。1〜6
  PLAYER_COUNT: 4,

  // 読み上げのはやさ（せってい画面で切りかえられます）
  SPEECH_RATE_SLOW: 0.6,
  SPEECH_RATE_NORMAL: 0.85,
};
