/*
 * 英語の読み上げ（ブラウザの読み上げ機能 Web Speech API を使用）
 * 外部サービスには接続しません。
 */
const Speech = (() => {
  const supported = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  let voice = null;
  let rate = 0.85;

  function pickVoice() {
    if (!supported) return;
    const voices = window.speechSynthesis.getVoices() || [];
    const en = voices.filter((v) => /^en[-_]/i.test(v.lang) || /^en$/i.test(v.lang));
    // アメリカ英語 → イギリス英語 → そのほかの英語 の順にえらぶ
    voice =
      en.find((v) => /en[-_]US/i.test(v.lang) && v.localService) ||
      en.find((v) => /en[-_]US/i.test(v.lang)) ||
      en.find((v) => /en[-_]GB/i.test(v.lang)) ||
      en[0] ||
      null;
  }

  if (supported) {
    pickVoice();
    if ("onvoiceschanged" in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = pickVoice;
    }
  }

  function setRate(r) {
    rate = r;
  }

  function speak(text) {
    if (!supported || !text) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : "en-US";
      if (voice) u.voice = voice;
      u.rate = rate;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  function stop() {
    if (supported) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* なにもしない */ }
    }
  }

  return { supported, speak, stop, setRate };
})();
