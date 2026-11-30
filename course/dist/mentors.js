(() => {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const people = {
    ada: {name:'Ада',role:'Логика и точные вопросы',tip:'Сначала предскажи результат. Потом проверь себя. Так каждая строка становится понятной.'},
    gabe: {name:'Гейб',role:'Эксперименты и отладка',tip:'Меняй по одной детали. Маленький эксперимент помогает увидеть причину, а не только результат.'},
    steve: {name:'Стив',role:'Ясность и выводы',tip:'Попробуй объяснить программу одним предложением. Если получилось, ты уже видишь её смысл.'}
  };
  const moods = {neutral:'объясняет',concerned:'помогает разобраться',happy:'радуется результату'};
  function portrait(who='ada',mood='neutral',extra='') {
    if(!people[who])who='ada';if(!moods[mood])mood='neutral';
    return `<div class="portrait ${who} ${mood} ${extra}" role="img" aria-label="${people[who].name} ${moods[mood]}"></div>`;
  }
  function say(who,text,mood='neutral',label='',compact=false) {
    if(!people[who])who='ada';
    return `<div class="mentor-dialogue ${mood} ${compact?'compact':''}">${portrait(who,mood)}<div class="speech"><div class="speech-head"><strong>${people[who].name}</strong><span>${esc(label||people[who].role)}</span></div><p class="mentor-spoken-text">${esc(text)}</p>${voiceControls(who)}</div></div>`;
  }
  function voiceControls(who) {
    return `<div class="mentor-audio"><button type="button" class="mentor-voice" data-speak-mentor="${who}">🔊 Озвучить</button><button type="button" class="mentor-voice" data-stop-mentor>Остановить</button><span class="mentor-voice-status" role="status"></span></div>`;
  }
  document.addEventListener('click', e => {
    const button=e.target.closest('[data-speak-mentor], [data-stop-mentor]');
    if(!button) return;
    const voice=window.MentorVoices, box=button.closest('.speech, .briefing-speech'), status=box?.querySelector('.mentor-voice-status');
    if(!voice?.supported){if(status)status.textContent='Озвучка недоступна в этом браузере.';return;}
    if(button.hasAttribute('data-stop-mentor')){voice.stop();if(status)status.textContent='';return;}
    const who=({steve:'steven',gabe:'gaben',ada:'ada'})[button.dataset.speakMentor];
    const phrase=box?.querySelector('.mentor-spoken-text')?.textContent;
    try { voice.speak(who,phrase||'',{onState:(state)=>{if(status)status.textContent=state==='error'?'Не удалось включить озвучку.':state==='speaking'?'Наставник говорит…':'';}}); }
    catch(error){if(status)status.textContent=error.message;}
  });
  window.addEventListener('hashchange',()=>window.MentorVoices?.stop());
  window.Mentors = {people,portrait,say,voiceControls};
})();
