(() => {
  const profiles = Object.freeze({
    steven: Object.freeze({ name: 'Стивен', rate: 0.98, pitch: 1.02 }),
    gaben: Object.freeze({ name: 'Габен', rate: 0.86, pitch: 0.78 }),
    ada: Object.freeze({ name: 'Ада', rate: 1.02, pitch: 1.22 }),
  });

  const engine = window.speechSynthesis;
  const supported = Boolean(engine && window.SpeechSynthesisUtterance);
  let activeUtterance = null;

  function russianVoices() {
    return supported
      ? engine.getVoices().filter(voice => /^ru(?:[-_]|$)/i.test(voice.lang))
      : [];
  }

  function stop() {
    if (!activeUtterance) return;
    activeUtterance = null;
    engine.cancel();
  }

  function speak(character, text, { voiceURI, onState = () => {} } = {}) {
    if (!supported) throw new Error('Этот браузер не поддерживает озвучку.');
    if (!Object.hasOwn(profiles, character)) throw new Error('Выбери персонажа.');
    const phrase = text.trim();
    if (!phrase) throw new Error('Напиши, что должен сказать персонаж.');

    stop();
    const profile = profiles[character];
    const voices = russianVoices();
    const preferredNames = character === 'ada'
      ? /milena|katya|irina|svetlana|tatyana|alena|zariya|милена|катя|ирина|светлана|татьяна|ал[её]на|заря/i
      : /yuri|dmitry|dmitri|pavel|nikolai|aleksandr|artem|юрий|дмитрий|павел|николай|александр|арт[её]м/i;
    const voice = voices.find(item => item.voiceURI === voiceURI)
      ?? voices.find(item => preferredNames.test(item.name))
      ?? voices.find(item => item.default)
      ?? voices[0];

    // Short utterances avoid engines cutting off long paragraphs.
    const parts = phrase.match(/.{1,150}(?:[.!?…](?=\s|$)|(?=\s|$))|.{1,150}/gu);
    const chunks = parts.map(part => part.trim()).filter(Boolean);

    function play(index) {
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = 'ru-RU';
      utterance.rate = profile.rate;
      utterance.pitch = profile.pitch;
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        if (activeUtterance === utterance && index === 0) onState('speaking');
      };
      utterance.onend = () => {
        if (activeUtterance !== utterance) return;
        if (index + 1 < chunks.length) {
          play(index + 1);
          return;
        }
        activeUtterance = null;
        onState('done');
      };
      utterance.onerror = event => {
        if (activeUtterance !== utterance) return;
        activeUtterance = null;
        onState('error', event.error);
      };

      activeUtterance = utterance;
      try {
        engine.speak(utterance);
      } catch (error) {
        activeUtterance = null;
        throw error;
      }
    }

    play(0);
  }

  window.MentorVoices = Object.freeze({ profiles, supported, russianVoices, speak, stop });
})();
