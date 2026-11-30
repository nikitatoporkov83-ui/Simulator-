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
    return `<div class="mentor-dialogue ${mood} ${compact?'compact':''}">${portrait(who,mood)}<div class="speech"><div class="speech-head"><strong>${people[who].name}</strong><span>${esc(label||people[who].role)}</span></div><p>${esc(text)}</p></div></div>`;
  }
  window.Mentors = {people,portrait,say};
})();
