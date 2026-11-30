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
  function highlightText(text,terms) {
    if(!terms?.length)return esc(text);
    const escapePattern=term=>Array.from(term,ch=>'.*+?^$[]{}()|\\'.includes(ch)?'\\'+ch:ch).join('');
    const escaped=terms.map(escapePattern).sort((a,b)=>b.length-a.length);
    const re=new RegExp('(^|[^\\p{L}\\p{N}_])('+escaped.join('|')+')(?![\\p{L}\\p{N}_])','giu');
    let result='',at=0,match;
    while((match=re.exec(text))) {
      const pos=match.index+match[1].length;
      result+=esc(text.slice(at,pos))+'<span class="new-concept">'+esc(match[2])+'</span>';
      at=pos+match[2].length;
    }
    return result+esc(text.slice(at));
  }
  function say(who,text,mood='neutral',label='',compact=false,concepts=[]) {
    if(!people[who])who='ada';
    return `<div class="mentor-dialogue ${mood} ${compact?'compact':''}" data-voice-who="${who}">${portrait(who,mood)}<div class="speech"><div class="speech-head"><strong>${people[who].name}</strong><span>${esc(label||people[who].role)}</span></div><p class="mentor-spoken-text">${highlightText(text,concepts)}</p><p class="voice-playback-status" role="status" hidden></p>${voiceEnabled()?'':'<p class="voice-help">Озвучка выключена. <a href="#settings">Включить в настройках</a></p>'}</div></div>`;
  }
  const voiceKey='simulator-voice-enabled';
  let enabled=true, lastSpoken='';
  try { enabled=localStorage.getItem(voiceKey)!=='false'; } catch {}
  function voiceEnabled(){ return enabled; }
  function setVoiceEnabled(on) {
    enabled=!!on;
    try {localStorage.setItem(voiceKey,String(enabled));} catch {}
    window.MentorVoices?.stop();
    lastSpoken='';
  }
  function speakNode(node) {
    if(!enabled || !node || !node.isConnected || !node.getClientRects().length) return;
    const who=({steve:'steven',gabe:'gaben',ada:'ada'})[node.closest('[data-voice-who]')?.dataset.voiceWho];
    const phrase=node.textContent.trim(), key=location.hash+'|'+who+'|'+phrase;
    if(!who || !phrase || key===lastSpoken) return;
    const container=node.closest('.mentor-dialogue') || node.closest('.briefing-stage');
    const portrait=container?.querySelector('.portrait');
    const status=container?.querySelector('.voice-playback-status');
    const report=message=>{if(status){status.textContent=message;status.hidden=!message;}};
    try {
      window.MentorVoices.speak(who,phrase,{onState:state=>{
        if (state==='speaking') { portrait?.classList.add('is-speaking');report(''); }
        if (state==='done' || state==='error' || state==='stopped') portrait?.classList.remove('is-speaking');
        if(state==='error') report('Не удалось включить звук. Проверь настройки звука и наличие русского голоса на устройстве.');
      }});
      lastSpoken=key;
    } catch(error) {
      portrait?.classList.remove('is-speaking');
      report('Не удалось включить звук. Проверь настройки звука и наличие русского голоса на устройстве.');
    }
  }
  // Запуск в обработчике нажатия помогает браузерам с ограничением автозапуска.
  document.addEventListener('click',e=>{
    if(!e.target.closest('button[data-tab],button[data-r-tab],button[data-r-slide],button[data-r-scene]')) return;
    const content=document.getElementById('content');
    const node=content?.querySelector('.mentor-spoken-text');
    if(node) speakNode(node);
  });
  document.addEventListener('DOMContentLoaded',()=>{
    const content=document.getElementById('content');
    if(!content)return;
    let pending;
    new MutationObserver(records=>{
      let found=null;
      for(const record of records)for(const added of record.addedNodes) {
        if(added.nodeType!==1)continue;
        const candidate=added.matches?.('.mentor-spoken-text')?added:added.querySelector?.('.mentor-spoken-text');
        if(candidate && !candidate.closest('details:not([open])')) found=candidate;
      }
      if(found){ clearTimeout(pending); pending=setTimeout(()=>speakNode(found),80); }
    }).observe(content,{childList:true,subtree:true});
    setTimeout(()=>speakNode(content.querySelector('.mentor-spoken-text')),100);
  });
  window.addEventListener('hashchange',()=>{window.MentorVoices?.stop();lastSpoken='';});
  window.Mentors = {people,portrait,say,voiceEnabled,setVoiceEnabled};

})();
