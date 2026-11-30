(() => {
  const profiles = Object.freeze({
    steven: Object.freeze({ name: 'Стивен', gender: 'male', rate: 0.99, pitch: 1.0 }),
    gaben: Object.freeze({ name: 'Габен', gender: 'male', rate: 0.9, pitch: 0.92 }),
    ada: Object.freeze({ name: 'Ада', gender: 'female', rate: 0.97, pitch: 1.04 }),
  });

  // SpeechSynthesisVoice exposes a name but no gender field.
  const voiceNames = {
    male: ['yuri', 'yury', 'юрий', 'pavel', 'павел', 'dmitry', 'dmitri', 'дмитрий',
      'nikolai', 'николай', 'aleksandr', 'alexander', 'александр', 'artem', 'артем', 'артём',
      'aidar', 'айдар', 'eugene', 'евгений', 'lev', 'лев'],
    female: ['milena', 'милена', 'katya', 'катя', 'irina', 'ирина', 'svetlana', 'светлана',
      'tatyana', 'татьяна', 'alena', 'алена', 'алёна', 'zariya', 'заря', 'dariya', 'дарья',
      'xenia', 'kseniya', 'ксения', 'masha', 'маша'],
  };

  const engine = window.speechSynthesis;
  const supported = Boolean(engine && window.SpeechSynthesisUtterance);
  let activeUtterance = null;
  let activeOnState = null;

  function russianVoices() {
    return supported
      ? engine.getVoices().filter(voice => /^ru(?:[-_]|$)/i.test(voice.lang))
      : [];
  }

  function voicesFor(character) {
    if (!Object.hasOwn(profiles, character)) return [];
    const names = voiceNames[profiles[character].gender];
    return russianVoices().filter(voice => {
      const tokens = voice.name.toLowerCase().split(/[^\p{L}]+/u);
      return tokens.some(token => names.includes(token.replace(/neural$/, '')));
    });
  }

  function stop() {
    if (!activeUtterance) return;
    activeUtterance = null;
    const onState = activeOnState;
    activeOnState = null;
    engine.cancel();
    if (onState) onState('stopped');
  }

  function speak(character, text, { voiceURI, onState = () => {} } = {}) {
    if (!supported) throw new Error('Этот браузер не поддерживает озвучку.');
    if (!Object.hasOwn(profiles, character)) throw new Error('Выбери персонажа.');
    const phrase = text.trim();
    if (!phrase) throw new Error('Напиши, что должен сказать персонаж.');

    const profile = profiles[character];
    const voices = voicesFor(character);
    const firstVoice = voices.find(item => item.default) ?? voices[0];
    const alternate = character === 'gaben' && firstVoice
      ? voices.find(item => item.voiceURI !== firstVoice.voiceURI && item.name !== firstVoice.name)
      : undefined;
    const voice = voices.find(item => item.voiceURI === voiceURI)
      ?? alternate
      ?? firstVoice;
    if (!voice) {
      const kind = profile.gender === 'female' ? 'женский' : 'мужской';
      throw new Error(`Для персонажа «${profile.name}» не найден ${kind} русский голос. Проверь голоса синтеза речи в настройках устройства.`);
    }

    stop();
    activeOnState = onState;
    // Short utterances avoid engines cutting off long paragraphs.
    const parts = phrase.match(/.{1,150}(?:[.!?…](?=\s|$)|(?=\s|$))|.{1,150}/gu);
    const chunks = parts.map(part => part.trim()).filter(Boolean);

    function play(index) {
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = 'ru-RU';
      utterance.rate = profile.rate;
      utterance.pitch = profile.pitch;
      utterance.voice = voice;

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
        activeOnState = null;
        onState('done');
      };
      utterance.onerror = event => {
        if (activeUtterance !== utterance) return;
        activeUtterance = null;
        activeOnState = null;
        onState('error', event.error);
      };

      activeUtterance = utterance;
      try {
        engine.speak(utterance);
      } catch (error) {
        activeUtterance = null;
        activeOnState = null;
        throw error;
      }
    }

    play(0);
  }

  window.MentorVoices = Object.freeze({ profiles, supported, russianVoices, voicesFor, speak, stop });
})();
