(() => {
  'use strict';
  const DATA=window.REVERSE_COURSE, levels=DATA.levels;
  const lookup=Object.fromEntries(levels.map(l=>[l.id,l]));
  const mentorForCase=l=>['steve','gabe','ada'][Math.max(0,Math.min(2,l.act))];
  const fresh=()=>({last:'r01',quiz:{},tasks:{},answers:{},slides:{},transcripts:{}});
  function clean(raw) {
    const out=fresh(); if(!raw||typeof raw!=='object')return out;
    if(typeof raw.last==='string'&&Object.hasOwn(lookup,raw.last))out.last=raw.last;
    for(const l of levels) {
      if(raw.quiz?.[l.id]===true)out.quiz[l.id]=true;
      if(raw.tasks?.[l.id]===true)out.tasks[l.id]=true;
      if(typeof raw.answers?.[l.id]==='string')out.answers[l.id]=raw.answers[l.id].slice(0,50000);
      if(Number.isInteger(raw.slides?.[l.id]))out.slides[l.id]=Math.max(0,Math.min(2,raw.slides[l.id]));
    }
    for(const id of ['book',...levels.map(l=>l.id)])if(typeof raw.transcripts?.[id]==='string')out.transcripts[id]=raw.transcripts[id].slice(0,50000);
    return out;
  }
  const tokens=s=>[...s.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[a-zA-Z_]\w*|0[xX][0-9a-fA-F]+(?:ULL|ull|u|U)?|\d+(?:\.\d+)?|::|->|\+\+|--|>=|<=|==|!=|&&|\|\||<<|>>|\+=|-=|\*=|\/=|[^\s]/g)].filter(m=>!m[0].startsWith('//')&&!m[0].startsWith('/*')).map(m=>({value:m[0],index:m.index}));
  function matches(actual,expected,kind='text') {
    if(kind==='hex') {try {return /^0x[0-9a-f]+$/i.test(actual.trim())&&BigInt(actual.trim())===BigInt(expected);}catch{return false;}}
    if(kind==='byte')return actual.trim().replace(/^0x/i,'').toLowerCase()===expected.toLowerCase();
    return JSON.stringify(tokens(actual).map(t=>t.value))===JSON.stringify(tokens(expected).map(t=>t.value));
  }
  function create({state,save,esc,icon,codeBlock,download,copy,toast}) {
    const M=window.Mentors, $=s=>document.querySelector(s);
    const russianSource=url=>'https://translate.yandex.com/translate?lang=en-ru&url='+encodeURIComponent(url);
    let active='r01', mode='brief', trace=0, timer=null, transcriptId='book', transcriptShown=false, zoom=false;
    let quizFeedback=null,taskFeedback=null,hintShown=false,solutionShown=false;
    const done=l=>!!(state.reverse.quiz[l.id]&&state.reverse.tasks[l.id]);
    const count=()=>levels.filter(done).length;
    const next=()=>levels.find(l=>!done(l))||levels[0];
    const rank=()=>count()===18?'Исследователь':count()>=12?'Аналитик':count()>=6?'Наблюдатель':'Новичок';
    function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
    function merge(raw) {
      const incoming=clean(raw);
      for(const key of ['quiz','tasks','answers','slides','transcripts'])Object.assign(state.reverse[key],incoming[key]);
    }
    function banner() {
      return `<section class="campaign-banner"><div><div class="eyebrow">НОВАЯ КАМПАНИЯ · REVERSE ENGINEERING FOR EVERYONE!</div><h2>У каждой программы<br>есть <span>свои следы.</span></h2><p>18 дел по реверс-инжинирингу. Три наставника. Разборы по шагам, которые можно остановить и повторить.</p><div class="button-row"><a class="button primary" href="#level/${next().id}">${count()?'Продолжить расследование':'Открыть первое дело'}</a><a class="button ghost" href="#levels">Карта уровней</a></div><p class="campaign-meta">${count()} / 18 пройдено · ${rank()}</p></div><div class="cast" aria-label="Твои наставники">${['steve','gabe','ada'].map((id,i)=>`<div class="cast-person cast-${i}">${M.portrait(id,'neutral')}<span>${M.people[id].name}</span></div>`).join('')}</div></section>`;
    }
    function overview() {
      return `${banner()}<div class="campaign-overview"><div class="section-head"><div><h1>Карта расследований</h1><p>Знания C++ из базового курса превращаются в инструменты исследования.</p></div><a class="button ghost" href="#transcribe">Код с картинки</a></div>${DATA.acts.map((act,i)=>`<section class="campaign-act"><div class="act-heading"><div><span class="eyebrow">${act.tag}</span><h2>${i+1}. ${act.title}</h2><p>${act.description}</p></div><span class="tag">${levels.filter(l=>l.act===i&&done(l)).length} / 6</span></div><div class="level-grid">${levels.filter(l=>l.act===i).map(l=>`<a class="level-card ${done(l)?'solved':''} ${next().id===l.id?'next-level':''}" href="#level/${l.id}"><div class="level-card-top"><span class="level-number">${String(l.number).padStart(2,'0')}</span><span>${done(l)?'✓ Дело раскрыто':l.id===next().id?'Твой следующий шаг':'Можно открыть'}</span></div><h3>${esc(l.title)}</h3><p>${esc(l.goal)}</p><div class="level-card-bottom"><span>3 слайда · 2 задания</span><span>${l.minutes} мин</span></div></a>`).join('')}</div></section>`).join('')}<div class="panel source-note"><h3>Как устроена эта кампания</h3><p>Это первая серия из 18 самостоятельных упражнений по темам книги Кевина Томаса. Примеры C++ и модельные адреса подготовлены для Simulator. Связь с конкретными разделами и дополнительные темы указаны в каждом деле.</p><p>Повтор базовых тем вынесен в прежний курс. Здесь новые действия: сопоставить доказательства, прочитать машинное состояние и проверить изменение.</p><div class="button-row"><a class="button ghost" href="${esc(russianSource(DATA.url))}" target="_blank" rel="noopener noreferrer">Книга на русском</a><a class="text-link" href="${esc(DATA.url)}" target="_blank" rel="noopener noreferrer">Оригинал на английском</a><a class="text-link" href="reverse-guide.md" download>Источники и отличие от старых заданий</a></div></div></div>`;
    }
    function select(id) {
      const valid=Object.hasOwn(lookup,id)?id:'r01';
      if(valid!==active){stop();active=valid;mode='brief';trace=0;quizFeedback=null;taskFeedback=null;hintShown=false;solutionShown=false;}
      state.reverse.last=active;save();
      return lookup[active];
    }
    function level(id) {
      const l=select(id);
      return `<div class="case-top"><a href="#levels" class="text-link">Карта уровней</a><span>Дело ${String(l.number).padStart(2,'0')} / 18</span><span class="tag" id="case-status">${done(l)?'Раскрыто':'Исследование'}</span></div><div class="case-title"><div class="eyebrow">${DATA.acts[l.act].tag}</div><h1>${esc(l.title)}</h1><p>${esc(l.goal)}</p></div><div class="case-layout"><section class="case-main"><div class="tabs case-tabs" role="tablist" aria-label="Разделы дела">${[['brief','Диалог'],['trace','Разбор по шагам'],['task','Задание']].map(([id,title])=>`<button role="tab" aria-selected="${mode===id}" class="${mode===id?'active':''}" data-r-tab="${id}">${title}</button>`).join('')}</div><div id="case-body">${body(l)}</div></section><aside class="case-aside"><div class="aside-box"><h3>Цель дела</h3><p>${esc(l.goal)}</p><div id="case-checklist">${checklist(l)}</div></div><div class="aside-box"><h3>В книге</h3><a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(russianSource(l.source.url))}">Читать источник на русском</a><p class="small"><a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(l.source.url)}">Оригинал на английском</a></p><p class="small">Перевод автоматический. Команды и код сверяй с оригиналом: они могут переводиться неверно, а надписи на картинках остаются без перевода.</p>${l.supplement?`<p class="small" style="margin-top:14px">${esc(l.supplement)}</p>`:''}<p class="small" style="margin-top:14px">Диалоги — авторская адаптация на русском.</p></div><div class="aside-box"><h3>Практикуй перепечатывание</h3><p>Полный исходник на картинке и редактор рядом.</p><a class="button ghost small" href="#transcribe/${l.id}">Код с картинки</a></div></aside></div><div class="lesson-bottom">${l.number>1?`<a class="button ghost" href="#level/r${String(l.number-1).padStart(2,'0')}">Предыдущее дело</a>`:'<span></span>'}<a class="button" href="${l.number<18?'#level/r'+String(l.number+1).padStart(2,'0'):'#levels'}">${l.number<18?'Следующее дело':'Карта результатов'}</a></div>`;
    }
    function checklist(l) {return `<div class="objective ${state.reverse.quiz[l.id]?'checked':''}"><span>${state.reverse.quiz[l.id]?'✓':'○'}</span>Объяснить принцип</div><div class="objective ${state.reverse.tasks[l.id]?'checked':''}"><span>${state.reverse.tasks[l.id]?'✓':'○'}</span>Решить задачу</div><p class="small" style="margin:15px 0 0">${done(l)?'Оба результата сохранены. Можно повторить опыт.':'Для завершения нужны оба верных ответа.'}</p>`;}
    function body(l) {
      if(mode==='brief')return briefing(l);
      if(mode==='trace')return `<div class="trace-panel"><div class="trace-header"><div><span class="eyebrow">ПОШАГОВАЯ ИНСТРУКЦИЯ</span><h2>Следи за изменением</h2></div><span class="tag">Учебная модель</span></div><p>Нажимай шаги или включи показ. Каждый кадр сопровождается действием и выводом.</p><div id="trace-scene">${traceScene(l)}</div><div class="trace-controls"><button class="button ghost" data-r-step="-1" ${trace===0?'disabled':''}>Назад</button><button class="button primary" data-r-play>${timer?'Пауза':'Воспроизвести'}</button><button class="button" data-r-step="1" ${trace===l.steps.length-1?'disabled':''}>Шаг вперёд</button><button class="icon-btn" data-r-step="reset" aria-label="Сначала">↺</button></div><div class="timeline" aria-label="Шаги разбора">${l.steps.map((s,i)=>`<button class="timeline-step ${trace===i?'active':''}" data-r-frame="${i}" aria-current="${trace===i?'step':'false'}"><span>${i+1}</span>${esc(s.title)}</button>`).join('')}</div></div><div class="case-evidence">${evidence(l)}</div>${source(l)}<button class="button primary" data-r-tab="task">Перейти к заданиям</button>`;
      return task(l);
    }
    function briefing(l) {
      const idx=state.reverse.slides[l.id]||0, scene=l.dialogue[idx], who=mentorForCase(l);
      return `<section class="briefing-stage"><div class="briefing-portrait">${M.portrait(who,'neutral')}<div class="speaker-role">${M.people[who].role}</div></div><div class="briefing-speech" data-voice-who="${who}"><div class="slide-top"><span class="eyebrow">${M.people[who].name.toUpperCase()}</span><span>Слайд ${idx+1} / 3</span></div><p class="mentor-spoken-text">${esc(scene.text)}</p><div class="slide-controls"><button class="button ghost" data-r-slide="-1" ${idx===0?'disabled':''}>Назад</button>${idx<2?'<button class="button primary" data-r-slide="1">Продолжить диалог</button>':'<button class="button primary" data-r-tab="trace">Начать разбор по шагам</button>'}</div><div class="slide-dots">${l.dialogue.map((s,i)=>`<button class="${idx===i?'active':''}" data-r-scene="${i}" aria-label="Слайд ${i+1}: ${M.people[who].name}" aria-pressed="${idx===i}"></button>`).join('')}</div></div></section><div class="lesson-goal"><strong>Твоя задача</strong><p>${esc(l.task)}</p></div><details class="dialogue-transcript"><summary>Все реплики текстом</summary>${l.dialogue.map(s=>M.say(who,s.text,'neutral','Диалог',true)).join('')}</details>`;
    }
    function traceScene(l) {
      const s=l.steps[trace];
      return `<div class="trace-scene" data-step="${trace}"><div class="trace-caption"><span class="trace-count">${trace+1}</span><h3>${esc(s.title)}</h3></div><div class="machine-state">${Object.entries(s.values).map(([label,value])=>`<div class="machine-cell"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div><div class="trace-guide">${M.say(mentorForCase(l),s.explain,trace===l.steps.length-1?'happy':'neutral','Что делать на этом шаге',true)}</div></div>`;
    }
    function evidence(l) {return l.evidence.map(e=>`<section class="evidence-block"><h3>${esc(e.label)}</h3><pre><code>${esc(e.text)}</code></pre></section>`).join('');}
    function source(l) {return `<details class="source-code" open><summary>Полный C++17 · ${l.id}.cpp</summary>${codeBlock(l.code,`<button class="icon-btn" data-r-copy aria-label="Скопировать полный код">${icon('copy')}</button><button class="icon-btn" data-r-download aria-label="Скачать полный код">${icon('download')}</button>`)}<p class="small muted">Программа проверена компилятором. Листинги и анимации с подписью «модель» объясняют отдельное поведение и не запускают произвольный код.</p></details>`;}
    function feedback(which,l) {
      const f=which==='quiz'?quizFeedback:taskFeedback;
      if(f)return M.say(mentorForCase(l),f.text,f.ok?'happy':'neutral',f.ok?'Получилось':'Разберём ошибку',true);
      if((which==='quiz'?state.reverse.quiz:state.reverse.tasks)[l.id])return M.say(mentorForCase(l),'Этот шаг уже выполнен. Можешь проверить себя ещё раз.','happy','Сохранённый результат',true);
      return '';
    }
    function task(l) {
      return `<div class="case-evidence">${evidence(l)}</div>${source(l)}<section class="quiz-box"><div class="eyebrow">ШАГ 1 · ОБЪЯСНИ ПРИНЦИП</div>${M.say(mentorForCase(l),l.quiz.question,'neutral','Мой вопрос',true)}<div class="quiz-options">${l.quiz.options.map((o,i)=>`<button class="quiz-option ${state.reverse.quiz[l.id]&&i===l.quiz.answer?'correct':''}" data-r-quiz="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(o)}</span></button>`).join('')}</div><div id="r-quiz-feedback" aria-live="polite">${feedback('quiz',l)}</div></section><section class="practice-box"><div class="eyebrow">ШАГ 2 · РЕШИ ДЕЛО</div>${M.say(mentorForCase(l),l.task,'neutral','Полное условие',true)}<form id="reverse-answer-form" class="answer-form"><input class="field" id="reverse-answer" aria-label="Ответ на задачу" autocomplete="off" spellcheck="false" placeholder="Введи ответ по условию" value="${esc(state.reverse.answers[l.id]||'')}"><button class="button primary" type="submit">Проверить ответ</button><button type="button" class="button ghost" data-r-hint>Подсказка Гейба</button></form><div id="r-hint" ${hintShown?'':'hidden'}>${M.say(mentorForCase(l),l.hint,'neutral','Подсказка',true)}</div><div id="r-task-feedback" aria-live="polite">${feedback('task',l)}</div><details class="solution" ${solutionShown?'open':''}><summary>Показать полный разбор</summary>${M.say(mentorForCase(l),l.solution,'neutral','Разбор решения',true)}<p class="small">Просмотр разбора сам по себе не засчитывает задачу.</p></details></section><div id="r-completion">${completion(l)}</div>`;
    }
    function completion(l) {return done(l)?`<div class="case-complete">${M.say(mentorForCase(l),l.number===18?'Ты завершил контрольный разбор. Теперь в твоём отчёте есть условия, действие и проверяемый результат.':'Дело раскрыто: принцип объяснён, задача решена. Сохрани в памяти ход рассуждения — он пригодится дальше.','happy','Дело раскрыто')}<div class="button-row"><span class="tag">${count()} из 18 дел</span><a class="button primary" href="${l.number<18?'#level/r'+String(l.number+1).padStart(2,'0'):'#levels'}">${l.number<18?'Открыть следующее дело':'Посмотреть всю кампанию'}</a></div></div>`:'';}
    function updateResult(l) {
      const badge=$('#case-status');if(badge)badge.textContent=done(l)?'Раскрыто':'Исследование';
      if($('#case-checklist'))$('#case-checklist').innerHTML=checklist(l);
      if($('#r-completion'))$('#r-completion').innerHTML=completion(l);
    }
    function repaintBody(){const target=$('#case-body');if(target)target.innerHTML=body(lookup[active]);}
    function updateFrame() {
      if(!$('#trace-scene')){stop();return;}
      $('#trace-scene').innerHTML=traceScene(lookup[active]);
      document.querySelectorAll('[data-r-frame]').forEach((el,i)=>{el.classList.toggle('active',i===trace);el.setAttribute('aria-current',i===trace?'step':'false');});
      $('[data-r-step="-1"]').disabled=trace===0;
      $('[data-r-step="1"]').disabled=trace===lookup[active].steps.length-1;
      $('[data-r-play]').textContent=timer?'Пауза':'Воспроизвести';
    }
    const bookCode='#include <iostream>\n\nint main(int argc, char** argv) {\n    std::cout << "Hello World\\n";\n\n    return 0;\n}\n';
    function transcriptInfo(id) {
      if(id==='book')return {id:'book',title:'Книга · x64 Part 34',code:bookCode,image:'assets/book-cpp-original.jpg',note:'Оригинальная картинка из книги. Код переписан полностью, включая argc и argv. Эти параметры здесь не используются: GCC может предупредить об этом, но программа компилируется.',source:BASE_BOOK};
      const l=lookup[id];return {id:l.id,title:l.number+'. '+l.title,code:l.code,image:'assets/code-cards/'+l.id+'.svg',note:'Учебная карточка создана из полного проверенного исходника этого дела. Текст и изображение содержат один и тот же код.',source:l.source.url};
    }
    const BASE_BOOK='https://0xinfection.xyz/reversing/pages/part-34-x64-c++-1-code-part-1.html';
    const mentorForTranscript=()=>lookup[transcriptId]?mentorForCase(lookup[transcriptId]):'steve';
    function transcribe(id='book') {
      stop();transcriptId=Object.hasOwn(lookup,id)?id:'book';const t=transcriptInfo(transcriptId);
      return `<div class="page-intro"><div class="eyebrow">ПРАКТИКА ПЕРЕПЕЧАТЫВАНИЯ</div><h1>С картинки — в рабочий код.</h1><p>Смотри на изображение и набирай программу полностью. Сверка найдёт пропущенные символы; пробелы и отступы можно оформлять по-своему.</p></div>${M.say(mentorForTranscript(),'Сначала перенеси строки #include и сигнатуру main. Затем тело функции. В конце отдельно проверь кавычки, скобки и точки с запятой.','neutral','Пошаговая инструкция',true)}<div class="toolbar"><select id="transcribe-select" class="field" aria-label="Картинка с кодом"><option value="book" ${transcriptId==='book'?'selected':''}>Книга · исходный пример x64, часть 34</option>${levels.map(l=>`<option value="${l.id}" ${l.id===transcriptId?'selected':''}>${l.number}. ${esc(l.title)}</option>`).join('')}</select><a class="text-link" href="${esc(russianSource(t.source))}" target="_blank" rel="noopener noreferrer">Источник темы на русском</a><a class="text-link" href="${esc(t.source)}" target="_blank" rel="noopener noreferrer">Оригинал</a></div><p class="small muted">Перевод автоматический. Текст на картинках не переводится; команды и код сверяй с оригиналом.</p><div class="transcribe-grid"><section class="transcribe-image panel"><div class="section-head"><h2>1. Посмотри на образец</h2><button class="button small" data-transcribe-zoom>${zoom?'Уместить':'Увеличить'}</button></div><div class="code-image-scroll ${zoom?'zoomed':''}"><img src="${t.image}" alt="Полный код C++ для перепечатывания: ${esc(t.title)}"></div><p class="small" style="margin-top:14px">${esc(t.note)}</p><ol class="image-instructions"><li>Найди все подключённые заголовки.</li><li>Перенеси сигнатуру функции и обе фигурные скобки.</li><li>Набери каждую инструкцию без пропусков.</li><li>Сверь операторы, кавычки, обратный слеш и точки с запятой.</li></ol></section><section><div class="code-panel"><div class="code-toolbar"><span>2. Перепечатай полный код</span><button class="icon-btn" data-transcribe-download aria-label="Скачать набранный код">${icon('download')}</button></div><textarea id="transcribe-editor" class="editor" spellcheck="false" aria-label="Код с картинки" placeholder="Начни с #include…">${esc(state.reverse.transcripts[transcriptId]||'')}</textarea></div><div class="button-row"><button class="button primary" data-transcribe-check>Сверить с картинкой</button><button class="button ghost" data-transcribe-show>${transcriptShown?'Скрыть текст':'Показать распознанный код'}</button></div><div id="transcribe-feedback" aria-live="polite"></div><p class="small muted" style="margin-top:15px">Проверяется совпадение токенов с проверенным исходником. Это не запуск компилятора в браузере. Другой корректный вариант программы может не совпасть с образцом.</p></section></div><div id="transcribe-reference" ${transcriptShown?'':'hidden'}>${M.say(mentorForTranscript(),'Это полный код с изображения. Его можно скопировать и скомпилировать локально. Текст внутри строк должен совпадать точно.','neutral','Проверенный образец',true)}${codeBlock(t.code,`<button class="button small" data-transcribe-copy>Скопировать весь код</button>`)}<p class="small">Для оригинального примера книги ожидаемый вывод: <code>Hello World</code>. Остальные ожидаемые результаты указаны в делах.</p></div>`;
    }
    function summary() {return `<section class="panel reverse-summary"><div class="section-head"><div><h2>Кампания «Следы программы»</h2><p>${count()} / 18 дел · ${rank()}</p></div><a class="button primary" href="#level/${next().id}">Продолжить кампанию</a></div><div class="bar"><div style="width:${count()/18*100}%"></div></div></section>`;}
    const root=$('#content');
    root.addEventListener('click',e=>{
      const el=e.target.closest('button');if(!el)return;const l=lookup[active];
      if(el.dataset.rTab){stop();mode=el.dataset.rTab;repaintBody();document.querySelectorAll('[data-r-tab][role="tab"]').forEach(t=>{t.classList.toggle('active',t.dataset.rTab===mode);t.setAttribute('aria-selected',String(t.dataset.rTab===mode));});}
      if(el.dataset.rSlide){const i=state.reverse.slides[active]||0;state.reverse.slides[active]=Math.max(0,Math.min(2,i+Number(el.dataset.rSlide)));save();repaintBody();}
      if(Object.hasOwn(el.dataset,'rScene')){state.reverse.slides[active]=Number(el.dataset.rScene);save();repaintBody();}
      if(el.dataset.rStep){stop();trace=el.dataset.rStep==='reset'?0:Math.max(0,Math.min(l.steps.length-1,trace+Number(el.dataset.rStep)));updateFrame();}
      if(Object.hasOwn(el.dataset,'rFrame')){stop();trace=Number(el.dataset.rFrame);updateFrame();}
      if(Object.hasOwn(el.dataset,'rPlay')){
        if(timer)stop();else{if(trace===l.steps.length-1)trace=0;timer=setInterval(()=>{trace++;if(trace>=l.steps.length-1){trace=l.steps.length-1;stop();}updateFrame();},2200);}
        updateFrame();
      }
      if(Object.hasOwn(el.dataset,'rQuiz')){
        const choice=Number(el.dataset.rQuiz),ok=choice===l.quiz.answer;
        if(ok)state.reverse.quiz[l.id]=true;
        quizFeedback={ok,text:ok?'Верно. '+l.quiz.options[l.quiz.answer]+' — это нужный принцип.':'Пока не сходится. Проверь этот принцип: '+l.quiz.options[l.quiz.answer]+'.'};
        save();$('#r-quiz-feedback').innerHTML=feedback('quiz',l);
        document.querySelectorAll('[data-r-quiz]').forEach(b=>b.classList.remove('correct','wrong'));el.classList.add(ok?'correct':'wrong');updateResult(l);
      }
      if(Object.hasOwn(el.dataset,'rHint')){hintShown=!hintShown;$('#r-hint').hidden=!hintShown;}
      if(Object.hasOwn(el.dataset,'rCopy'))copy(l.code);
      if(Object.hasOwn(el.dataset,'rDownload'))download(l.id+'.cpp',l.code);
      if(Object.hasOwn(el.dataset,'transcribeZoom')){zoom=!zoom;$('.code-image-scroll').classList.toggle('zoomed',zoom);el.textContent=zoom?'Уместить':'Увеличить';}
      if(Object.hasOwn(el.dataset,'transcribeShow')){transcriptShown=!transcriptShown;$('#transcribe-reference').hidden=!transcriptShown;el.textContent=transcriptShown?'Скрыть текст':'Показать распознанный код';}
      if(Object.hasOwn(el.dataset,'transcribeCopy'))copy(transcriptInfo(transcriptId).code);
      if(Object.hasOwn(el.dataset,'transcribeDownload'))download(transcriptId+'.cpp',$('#transcribe-editor').value);
      if(Object.hasOwn(el.dataset,'transcribeCheck')){
        const actual=$('#transcribe-editor').value,expected=transcriptInfo(transcriptId).code,a=tokens(actual),b=tokens(expected);
        let i=0;while(i<a.length&&i<b.length&&a[i].value===b[i].value)i++;
        const ok=i===a.length&&i===b.length;
        const line=actual.slice(0,a[i]?.index??actual.length).split('\n').length;
        const message=ok?'Все значимые символы совпали. Код перепечатан полностью; пробелы и отступы не мешают. Теперь можешь скачать исходник и запустить его.':!actual.trim()?'Пока редактор пуст. Начни с первой строки изображения.':`Первое расхождение около строки ${line}. ${b[i]?'Ожидается «'+b[i].value+'».':'Образец уже закончился.'} ${a[i]?'В твоём коде здесь «'+a[i].value+'».':'В твоём коде не хватает продолжения.'} Сверь этот участок картинки.`;
        $('#transcribe-feedback').innerHTML=M.say(mentorForTranscript(),message,ok?'happy':'neutral',ok?'Код совпал':'Нашли расхождение',true);
      }
    });
    root.addEventListener('input',e=>{
      if(e.target.id==='reverse-answer'){state.reverse.answers[active]=e.target.value;save();}
      if(e.target.id==='transcribe-editor'){state.reverse.transcripts[transcriptId]=e.target.value;save();}
    });
    root.addEventListener('change',e=>{if(e.target.id==='transcribe-select'){transcriptShown=false;location.hash='transcribe/'+e.target.value;}});
    root.addEventListener('keydown',e=>{if(e.key==='Tab'&&e.target.id==='transcribe-editor'){e.preventDefault();e.target.setRangeText('    ',e.target.selectionStart,e.target.selectionEnd,'end');state.reverse.transcripts[transcriptId]=e.target.value;save();}});
    root.addEventListener('submit',e=>{
      if(e.target.id!=='reverse-answer-form')return;e.preventDefault();const l=lookup[active],value=$('#reverse-answer').value;
      const ok=matches(value,l.expected,l.kind);state.reverse.answers[l.id]=value;if(ok)state.reverse.tasks[l.id]=true;
      taskFeedback={ok,text:ok?'Да, ответ сходится. '+l.solution:'Ответ пока не сходится. '+l.hint};save();$('#r-task-feedback').innerHTML=feedback('task',l);updateResult(l);
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if($('#trace-scene'))updateFrame();}});
    return {overview,level,banner,summary,transcribe,stop,merge,count,next,clean,matches};
  }
  window.ReverseCampaign={create,fresh,clean,matches,tokens};
})();
