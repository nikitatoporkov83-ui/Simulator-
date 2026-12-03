/* Simulator: buildless, offline-first C++ learning interface. */
(() => {
  'use strict';
  const { modules, lessons } = window.COURSE;
  const byId = Object.assign(Object.create(null), Object.fromEntries(lessons.map(l => [l.id, l])));
  const PDF = 'https://linux-doc.ru/programming/assembler/book/RE4B-RU.pdf';
  const KEY = 'simulator-cpp-course-v2' + (new URLSearchParams(location.search).has('qa') ? '-qa' : '');
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const initial = () => ({version:2,last:'l01',quiz:{},practice:{},answers:{},notes:{},bookmarks:[],drafts:{},practiceDrafts:{},errors:[],pendingErrors:{},mentor:'ada',reverse:window.ReverseCampaign.fresh()});

  const icons = {
    home:'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',
    book:'M12 5v16 M12 5C8 2 4 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-4-1-7-2-10 1Z',
    code:'m8 7-5 5 5 5 m8-10 5 5-5 5 M14 4l-4 16',
    branch:'M6 3v13a4 4 0 0 0 8 0V7 M11 10l3-3 3 3 M3 6h6',
    grid:'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z',
    memory:'M6 6h12v12H6Z M9 9h6v6H9Z M9 2v4 M15 2v4 M9 18v4 M15 18v4 M2 9h4 M2 15h4 M18 9h4 M18 15h4',
    cube:'m12 2 9 5v10l-9 5-9-5V7Z M3 7l9 5 9-5 M12 12v10',
    spark:'m13 2-9 12h7l-1 8 10-13h-8Z',
    scan:'M8 3H3v5 M16 3h5v5 M3 16v5h5 M21 16v5h-5 M7 9h10 M7 15h10 M9 12h6',
    flask:'M9 2h6 M10 2v7L4 19q-1 3 2 3h12q3 0 2-3L14 9V2 M7 16h10',
    chart:'M4 3v18h18 M8 16v-4 M13 16V8 M18 16V4',
    note:'M5 3h14v18H5Z M8 7h8 M8 11h8 M8 15h5',
    arrow:'M4 12h16 m-6-6 6 6-6 6',
    clock:'M12 8v5l3 2 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',
    check:'m5 12 4 4L19 6',
    bookmark:'M6 3h12v19l-6-4-6 4Z',
    copy:'M9 9h12v12H9Z M15 5V3H3v12h2',
    download:'M12 3v12 m-5-5 5 5 5-5 M4 17v4h16v-4'
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name] || icons.code}"/></svg>`;
  const done = l => !!(state.quiz[l.id] && state.practice[l.id]);
  const pendingFor = l => state.pendingErrors[l.id] || {};
  const needsReview = l => !!(pendingFor(l).quiz || pendingFor(l).practice);
  const firstPending = () => lessons.find(needsReview);
  function clearPending(l, kind) {
    const p = state.pendingErrors[l.id];
    if (!p) return;
    delete p[kind];
    if (!p.quiz && !p.practice) delete state.pendingErrors[l.id];
  }
  function reviewBanner(l) {
    const p = pendingFor(l);
    if (!p.quiz && !p.practice) return '';
    const items = [p.quiz ? 'вопрос' : '', p.practice ? 'код' : ''].filter(Boolean).join(' и ');
    return `<div class="review-notice" role="status"><strong>🔧 Работа над ошибками</strong><p>Повтори ${items} в этом уроке. Пока есть неисправленная ошибка, следующие уроки закрыты; предыдущие можно повторять.</p><button class="button" type="button" data-tab="check">Исправить ошибки</button></div>`;
  }
  const members = id => lessons.filter(l => l.module === id);
  const completed = () => lessons.filter(done).length;
  const next = () => lessons.find(l => !done(l)) || lessons[0];
  const pct = (n,d) => Math.round(n / d * 100);
  const playerLevel = count => 1 + Math.floor(Math.min(count,40) / 5);
  const rewardMilestones=[{n:1,name:'Первый шаг',tone:'bronze'},{n:5,name:'Первые победы',tone:'silver'},{n:10,name:'Уверенный старт',tone:'gold'},{n:20,name:'На полпути',tone:'blue'},{n:30,name:'Мастер практики',tone:'purple'},{n:40,name:'Весь курс',tone:'gold'}];
  function rewardsCard(){
    const count=completed();
    return `<section class="reward-section" aria-labelledby="rewards-title"><div class="reward-heading"><div><span class="xp-label">ТВОИ ДОСТИЖЕНИЯ</span><h2 id="rewards-title">Коллекция наград</h2></div><small>Открыто ${rewardMilestones.filter(m=>count>=m.n).length} из ${rewardMilestones.length}</small></div><div class="reward-grid">${rewardMilestones.map(m=>{const unlocked=count>=m.n;return `<div class="reward-item"><div class="reward-medal ${unlocked?m.tone:'locked'}" role="img" aria-label="${unlocked?'Открыта':'Закрыта'}: ${m.name}, ${m.n} уроков"><span>${m.n}</span>${unlocked?'':'<b class="reward-lock" aria-hidden="true">🔒</b>'}</div><strong>${m.name}</strong><small>${unlocked?'Получена':'Пройди '+m.n+' уроков'}</small></div>`}).join('')}</div></section>`;
  }
  function levelCard() {
    const count=completed(), level=playerLevel(count), within=count===40?5:count%5;
    return `<section class="xp-card" aria-label="Уровень прогресса"><div><span class="xp-label">ТВОЙ УРОВЕНЬ</span><strong class="xp-level">${level}</strong></div><div class="xp-body"><div class="xp-top"><strong>${count===40?'Максимальный уровень!':'Продолжай в том же духе'}</strong><span>${count*100} XP</span></div><div class="xp-bar"><span style="width:${within*20}%"></span></div><small>${count===40?'Все 40 уроков пройдены':within+' из 5 уроков до следующего уровня'}</small></div></section>`;
  }
  const bookLink = page => `${PDF}#page=${page + 20}`;
  let state = initial();
  function cleanState(raw) {
    if (!raw || raw.version !== 2 || typeof raw !== 'object') throw Error('Нужен файл прогресса Simulator версии 2.');
    const out = initial();
    if (typeof raw.last === 'string' && byId[raw.last]) out.last = raw.last;
    if (['ada','gabe','steve'].includes(raw.mentor)) out.mentor = raw.mentor;
    for (const k of ['quiz','practice','answers','notes','drafts','practiceDrafts']) {
      if (!raw[k] || typeof raw[k] !== 'object' || Array.isArray(raw[k])) continue;
      for (const l of lessons) {
        const v = raw[k][l.id];
        if (['quiz','practice'].includes(k)) { if (v === true) out[k][l.id] = true; }
        else if (typeof v === 'string') out[k][l.id] = v.slice(0,50000);
      }
    }
    if(Array.isArray(raw.errors)) out.errors=raw.errors.filter(e=>e&&typeof e==='object'&&byId[e.lesson]&&['practice','quiz'].includes(e.kind)&&typeof e.message==='string'&&Number.isFinite(e.at)).slice(-200).map(e=>({lesson:e.lesson,kind:e.kind,message:e.message.slice(0,500),at:e.at}));
    if (raw.pendingErrors && typeof raw.pendingErrors === 'object' && !Array.isArray(raw.pendingErrors)) {
      for (const l of lessons) {
        const p = raw.pendingErrors[l.id];
        if (p && (p.quiz === true || p.practice === true)) out.pendingErrors[l.id] = {quiz:p.quiz === true, practice:p.practice === true};
      }
    }
    if (Array.isArray(raw.bookmarks)) out.bookmarks = [...new Set(raw.bookmarks.filter(id => typeof id === 'string' && byId[id]))];
    out.reverse = window.ReverseCampaign.clean(raw.reverse);
    return out;
  }
  try { const saved = localStorage.getItem(KEY); if (saved) state = cleanState(JSON.parse(saved)); }
  catch (_) { $('#storage-warning').hidden = false; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); $('#storage-warning').hidden = true; return true; }
    catch (_) { $('#storage-warning').hidden = false; return false; }
  }
  let toastTimer;
  function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'),2600); }
  function download(name, data, type='text/plain;charset=utf-8') {
    const url = URL.createObjectURL(new Blob([data],{type}));
    const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('Код скопирован'); }
    catch (_) { toast('Копирование недоступно. Выдели код или скачай файл.'); }
  }
  const cppGlossary = {
    'std::array': 'Массив фиксированного размера: количество элементов задаётся заранее.',
    'std::vector': 'Динамический массив, который может изменять количество элементов.',
    'std::string': 'Строка текста, которая хранит символы и управляет своей памятью.',
    'std::map': 'Контейнер, который хранит пары ключ — значение.',
    'std::unique_ptr': 'Указатель, который единолично владеет объектом и освобождает его автоматически.',
    'std::make_unique': 'Создаёт объект и возвращает управляющий им std::unique_ptr.',
    'std::sort': 'Сортирует элементы указанного диапазона.',
    'std::find': 'Ищет значение в указанном диапазоне.',
    'std::count_if': 'Считает элементы диапазона, которые удовлетворяют условию.',
    '#include': 'Подключает заголовочный файл с объявлениями, которые понадобятся программе. Например, <iostream> нужен для ввода и вывода.',
    'int': 'Тип целого числа. Например, int age = 12; создаёт переменную age со значением 12.',
    'if': 'Проверяет условие и выполняет код в фигурных скобках, если условие истинно. Например: if (age > 10) { ... }',
    'else': 'Выполняет другую ветку, если условие перед if оказалось ложным.',
    'return': 'Завершает функцию и может передать её результат обратно. В main return 0 обычно означает успешное завершение программы.',
    'main': 'Главная функция: с неё начинается выполнение обычной программы C++.',
    'std::cout': 'Поток вывода: с его помощью программа показывает текст и числа. Например: std::cout << "Привет";',
    'std::cin': 'Поток ввода: с его помощью программа читает данные, введённые пользователем.',
    'std::endl': 'Переводит вывод на новую строку и сбрасывает буфер вывода.',
    'for': 'Цикл, который повторяет действия, пока выполняется условие. Часто используется, когда известен счётчик повторений.',
    'while': 'Цикл: повторяет действия, пока его условие истинно.',
    'break': 'Сразу завершает ближайший цикл или оператор switch.',
    'continue': 'Переходит к следующему повторению ближайшего цикла, пропуская оставшийся код текущего повторения.' ,
    'const': 'Объявляет значение, которое нельзя изменить после создания.',
    'bool': 'Логический тип с двумя значениями: true (истина) и false (ложь).',
    'true': 'Логическое значение «истина».',
    'false': 'Логическое значение «ложь».',
    'double': 'Тип числа с дробной частью, например 3.14.',
    'float': 'Тип числа с дробной частью, обычно менее точный, чем double.',
    'char': 'Тип для хранения одного символа, например \'A\'.',
    'void': 'Обозначает отсутствие возвращаемого значения у функции, например void hello().',
    'auto': 'Просит компилятор вывести тип переменной по её начальному значению.',
    'class': 'Объявляет класс — описание собственного типа данных и его поведения.',
    'struct': 'Объявляет структуру — собственный тип, объединяющий данные и функции.',
    'public': 'Раздел класса, члены которого доступны снаружи.',
    'private': 'Раздел класса, доступ к членам которого извне ограничен.',
    'namespace': 'Создаёт пространство имён, которое помогает различать одинаковые имена.',
    'using': 'Помогает использовать имена или создавать псевдонимы типов.',
    'static_cast': 'Явно преобразует значение в другой тип, например static_cast<double>(3).',
    'sizeof': 'Возвращает размер типа или объекта в байтах.',
    'nullptr': 'Специальное значение, обозначающее пустой указатель.',
    'new': 'Создаёт объект в динамической памяти; в современном C++ часто используют более безопасные автоматические средства управления.',
    'delete': 'Освобождает объект, созданный с помощью new.',
    'constexpr': 'Обозначает объект или функцию, подходящие для вычисления во время компиляции при соблюдении нужных условий.',
    'unsigned': 'Обозначает целочисленный тип без знака: он хранит неотрицательные значения.',
    'template': 'Позволяет писать обобщённый код, который работает с разными типами.',
    'typename': 'В шаблонах обозначает тип или параметр типа.',
    'try': 'Начинает блок, в котором программа может перехватить исключение.',
    'catch': 'Обрабатывает исключение, возникшее в связанном блоке try.',
    'throw': 'Выбрасывает исключение, чтобы сообщить об ошибочной ситуации.',
    'virtual': 'Позволяет переопределённой функции вызываться в зависимости от реального типа объекта.',
    'override': 'Помечает функцию, которая переопределяет виртуальную функцию базового класса.',
    'explicit': 'Ограничивает неявные преобразования, например через конструктор с одним аргументом.'
  };
  const cppWordExamples = {
    int: 'int age = 12;',
    if: 'if (age > 10) {\n    std::cout << "Больше десяти";\n}',
    'std::cout': 'std::cout << "Привет!";',
    'std::cin': 'std::cin >> age;',
    return: 'return 0;',
    for: 'for (int i = 0; i < 3; ++i) {\n    std::cout << i;\n}',
    while: 'while (age > 0) {\n    --age;\n}'
  };
  function explainCppWord(word,line,tail=line) {
    if(word==='int') {
      const main=/^int\s+main\s*\(/.test(tail);
      if(main)return 'Здесь int означает, что функция main возвращает целое число. Например, return 0 сообщает об успешном завершении программы.';
      const match=tail.match(/^int\s+([a-zA-Z_]\w*)/);
      if(match)return 'Здесь int создаёт переменную '+match[1]+', в которой можно хранить целое число.';
    }
    if(word==='if'){
      const input=tail.match(/!\s*\(\s*std::cin\s*>>\s*([a-zA-Z_]\w*)\s*\)\s*\|\|\s*\1\s*<\s*0/);
      if(input)return 'Здесь if проверяет два варианта: не удалось прочитать '+input[1]+' или значение '+input[1]+' меньше нуля. Если хотя бы один из них верен, выполнится код внутри фигурных скобок.';
      const comparison=tail.match(/^if\s*\(\s*([a-zA-Z_]\w*)\s*(>=|<=|==|!=|>|<)\s*(-?\d+)\s*\)/);
      if(comparison){
        const meanings={'>':'больше','<':'меньше','>=':'больше или равно','<=':'меньше или равно','==':'равно','!=':'не равно'};
        return 'Здесь if проверяет, что '+comparison[1]+' '+meanings[comparison[2]]+' '+comparison[3]+'. Если условие верно, выполняется код внутри следующих фигурных скобок.';
      }
      return 'Здесь if проверяет условие в показанной строке. Если оно истинно, выполняется код внутри следующих фигурных скобок.';
    }
    if(word==='while'){
      const comparison=tail.match(/^while\s*\(\s*([a-zA-Z_]\w*)\s*(>=|<=|==|!=|>|<)\s*(-?\d+)\s*\)/);
      if(comparison){
        const meanings={'>':'больше','<':'меньше','>=':'больше или равно','<=':'меньше или равно','==':'равно','!=':'не равно'};
        return 'Здесь while повторяет код в фигурных скобках, пока '+comparison[1]+' '+meanings[comparison[2]]+' '+comparison[3]+'.';
      }
    }
    return cppGlossary[word];
  }
  // Ключевые темы для каждого урока: отдельно объяснение и пример кода.
  const lessonTopics = [
    null,
    [['программа','программы','main'], ['main']],
    [['переменная','переменные','типы','int','double','bool'], ['int','double','bool']],
    [['вывод','вывода','std::cout'], ['std::cout']],
    [['ввод','ввода','std::cin'], ['std::cin']],
    [['const','область видимости'], ['const']],
    [['if','else','условие','условия','сравнения'], ['if','else']],
    [['for'], ['for']],
    [['while'], ['while']],
    [['функция','функции','параметры','square'], ['square']],
    [['рекурсия','рекурсии','factorial'], ['factorial']],
    [['массив','массива','std::array'], ['std::array']],
    [['строка','строки','std::string'], ['std::string']],
    [['std::vector','vector','массив'], ['std::vector']],
    [['struct','структура','структуры'], ['struct']],
    [['граница','границы','границу','границ'], ['index','size']],
    [['указатель','указателя','адрес','разыменование'], ['pointer','&','*']],
    [['ссылка','ссылки','ссылку'], ['&']],
    [['время жизни','nullptr'], ['nullptr']],
    [['RAII','ресурс','ресурса'], ['Guard']],
    [['std::unique_ptr','unique_ptr','владение','владения'], ['std::make_unique','std::unique_ptr']],
    [['класс','класса','class','методы'], ['class','Counter']],
    [['конструктор','конструктора','инициализация'], ['Lesson']],
    [['инкапсуляция','инвариант'], ['Progress']],
    [['виртуальная','виртуальной','virtual','override'], ['virtual','override']],
    [['шаблон','шаблона','шаблонов','template','typename'], ['template','typename']],
    [['итератор','итератора','итераторы','begin','end'], ['begin','end']],
    [['алгоритмы','алгоритм','std::sort','std::find'], ['std::sort','std::find']],
    [['лямбда','захват','захвата'], ['limit']],
    [['std::map','map','ключ','ключа','значение'], ['std::map']],
    [['исключение','исключения','throw','catch','try'], ['try','catch','throw']],
    [['биты','бит','маска','маски'], ['flags','mask','&']],
    [['байты','байтов','байта','байтовый порядок'], ['bytes']],
    [['плавающей точкой','вещественные','double'], ['double']],
    [['стек вызовов','стека вызовов','ABI'], ['inner','outer']],
    [['ассемблер','ассемблера','инструкция','инструкции'], ['increment']],
    [['отладка','отладчик','отладчика'], ['sum']],
    [['оптимизация','оптимизации','оптимизатор','компилятор'], ['sum']],
    [['заголовок','заголовка','сигнатура','сигнатуры'], ['bytes']],
    [['XOR','исключающее ИЛИ'], ['^']],
    [['анализ','сессий','длительности'], ['minutes']]
  ];
  const topicText=lesson=>lessonTopics[lesson.number]?.[0]||[];
  const topicCode=lesson=>lessonTopics[lesson.number]?.[1]||[];
  function syntax(text, interactive=false, concepts=[]) {
    const re = /(\/\/[^\n]*|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#include\b|\bstd::[A-Za-z_]\w*\b|\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)\b|\b[A-Za-z_]\w*\b|&&|\|\||<<|>>|==|!=|<=|>=|[&*^])/g;
    let result='', at=0;
    for (const m of text.matchAll(re)) {
      result += esc(text.slice(at,m.index));
      const t=m[0], cls=t.startsWith('//')||t.startsWith('/*')?'comment':/^["']/.test(t)?'string':/^\d/.test(t)?'number':Object.hasOwn(cppGlossary,t)?'keyword':'name';
      result += interactive && Object.hasOwn(cppGlossary,t)
        ? `<button type="button" class="syntax-${cls} cpp-word ${concepts.includes(t)&&cls!=='comment'&&cls!=='string'?'new-concept':''}" data-cpp-word="${esc(t)}" data-cpp-line="${esc(text.trim())}" data-cpp-tail="${esc(text.slice(m.index).trim())}" aria-label="Что означает ${esc(t)}?${concepts.includes(t)?' Главное понятие урока.':''}">${esc(t)}</button>`
        : `<span class="syntax-${cls} ${concepts.includes(t)&&cls!=='comment'&&cls!=='string'?'new-concept':''}">${esc(t)}</span>`;
      at=m.index+t.length;
    }
    return result + esc(text.slice(at));
  }
  function codeBlock(code, controls='', interactive=false, concepts=[]) {
    return `<div class="code-panel"><div class="code-toolbar"><span>main.cpp <span class="muted">/ C++17</span></span><div>${controls}</div></div><pre class="code-view"><code>${code.trimEnd().split('\n').map((line,i)=>`<span class="code-line"><span class="line-no" aria-hidden="true">${i+1}</span>${syntax(line,interactive,concepts)}</span>`).join('')}</code></pre></div>${interactive?`<section id="cpp-word-explanation" class="cpp-word-explanation" aria-live="polite" hidden><div><small class="cpp-word-label">ЗНАЧЕНИЕ В C++</small><strong id="cpp-word-title"></strong><p id="cpp-word-description"></p><pre id="cpp-word-example" class="cpp-word-example" hidden></pre></div><button type="button" class="cpp-word-close" data-cpp-close aria-label="Закрыть объяснение">×</button></section>`:''}`;
  }
  function intro(label,title,description) { return `<div class="page-intro"><div class="eyebrow">${label}</div><h1>${title}</h1><p>${description}</p></div>`; }
  let route='home', current=null, lessonTab='theory', filter='Все', query='', labTab='pointer', pointerValue=42, bits=42, stackStep=0, endian='little';
  const views = [['home','home','Обзор'],['levels','scan','Сюжетные уровни'],['transcribe','code','Код с картинки'],['course','book','Мой курс'],['games','grid','Игры'],['practice','code','Практика'],['lab','flask','Лаборатория'],['book','scan','Карта книги'],['progress','chart','Мой прогресс'],['errors','spark','Ошибки'],['notes','note','Заметки'],['settings','spark','Настройки']];
  function renderNav() {
    $('#nav').innerHTML = views.map(([id,ico,name])=>`<a class="nav-item ${route===id || (id==='course'&&route==='lesson') || (id==='levels'&&route==='level')?'active':''}" href="#${id}" ${route===id?'aria-current="page"':''}>${icon(ico)}<span>${name}</span>${id==='course'?'<small>40</small>':id==='levels'?'<small>18</small>':id==='errors'&&state.errors.length?'<small>'+state.errors.length+'</small>':''}</a>`).join('');
    $('#page-name').textContent = route==='level'?'Дело '+(Number(location.hash.split('/')[1]?.slice(1))||1):route==='lesson'?'Урок '+current.number:(views.find(v=>v[0]===route)?.[2]||'Обзор');

  }
  const mentors = window.Mentors.people;
  const say = window.Mentors.say;
  const mentorForLesson = l => ({'Начальный':'steve','Средний':'gabe','Продвинутый':'ada'}[modules.find(m=>m.id===l.module)?.level] || 'steve');
  const campaign = window.ReverseCampaign.create({state,save,esc,icon,codeBlock,download,copy,toast});
  function home() {
    const n=next(), mentorId=mentorForLesson(n), mentor=mentors[mentorId], count=completed();
    return `<div class="greeting"><div><h1>Привет, Никита <span style="color:var(--yellow)">✦</span></h1><p>Ещё один шаг от «работает» к «понимаю, почему».</p></div><span>ТВОЯ ЛИЧНАЯ ЛАБОРАТОРИЯ</span></div>
    ${campaign.banner()}<section class="hero"><div><div class="eyebrow">УЧИСЬ. ЭКСПЕРИМЕНТИРУЙ. ПОНИМАЙ.</div><h2>Посмотри на C++<br><span>изнутри.</span></h2><p>От первой программы до памяти и машинного кода. Короткие уроки, понятные примеры и маленькие открытия каждый день.</p><div class="button-row"><a class="button primary" href="#lesson/${n.id}">${count?'Продолжить обучение':'Начать обучение'} ${icon('arrow')}</a><a class="button ghost" href="#course">Весь курс</a></div><div class="hero-meta"><span>${icon('book')}40 уроков</span><span>${icon('clock')}8–14 мин / урок</span><span>${icon('code')}C++17</span></div></div>
    <div class="code-art" aria-label="Пример указателя C++"><div class="art-window"><div class="window-head"><i></i><i></i><i></i><span>curiosity.cpp</span></div><code class="art-code">${syntax('#include <iostream>\n\nint main() {\n    int curiosity = 42;\n    int* insight = &curiosity;\n\n    std::cout << *insight;\n    return 0;\n}')}</code><div class="art-output">› 42 <span class="muted">&nbsp; // всё начинается с любопытства</span></div></div><div class="memory-float"><div><small>curiosity</small><strong>42</strong></div><span class="address">&amp;curiosity<br>↑ insight</span></div></div></section>
    ${levelCard()}<div class="stats"><div class="stat"><span class="stat-icon">${icon('check')}</span><div><strong>${count}<small>/ 40</small></strong><p>Уроков пройдено</p></div></div><div class="stat"><span class="stat-icon">${icon('grid')}</span><div><strong>${modules.filter(m=>members(m.id).every(done)).length}<small>/ 8</small></strong><p>Модулей освоено</p></div></div><div class="stat"><span class="stat-icon">${icon('bookmark')}</span><div><strong>${state.bookmarks.length}</strong><p>В закладках</p></div></div></div>
    <div class="dashboard-grid"><section><div class="section-head"><h2>Твой маршрут</h2><a href="#course" class="text-link">Все модули ↗</a></div>${modules.slice(0,3).map(m=>`<a class="journey" href="#course/${m.id}"><span class="module-icon">${icon(m.icon)}</span><div><h3>${m.title}</h3><p>${m.description}</p></div><small>${members(m.id).filter(done).length}/5 →</small></a>`).join('')}<p class="footer-note">Все темы открыты. Начни с основ или выбери то, что интересно сейчас.</p></section><section><div class="section-head"><h2>Взгляд наставника</h2><span class="tag">Совет</span></div><div class="mentor-card"><div class="mentor-top">${window.Mentors.portrait(mentorId,'neutral')}<div><h3>${mentor.name}</h3><p>${mentor.role}</p></div></div><p class="mentor-quote">${mentor.tip}</p><a class="button" href="#lab">Открыть лабораторию ${icon('arrow')}</a></div><a href="#book" class="book-strip">${icon('book')}<div><strong>Основано на RE4B</strong><small>Карта книги и маршрут чтения ↗</small></div></a></section></div>`;
  }
  function course() {
    return `${intro('01 / МАРШРУТ ОБУЧЕНИЯ','Большие идеи. Маленькие шаги.','8 модулей — от синтаксиса до исследования своего кода. Каждый урок: объяснение, пример, вопрос и короткая задача.')}<div class="toolbar"><div class="chips">${['Все','Начальный','Средний','Продвинутый'].map(f=>`<button class="chip ${f===filter?'active':''}" data-filter="${f}">${f}</button>`).join('')}</div><input id="course-search" class="field" placeholder="Найти урок…" aria-label="Поиск по курсу" value="${esc(query)}"></div><div id="course-list" class="course-grid">${courseCards()}</div>`;
  }
  function courseCards(moduleId=null) {
    const selected=modules.filter(m=>(filter==='Все'||m.level===filter)&&(moduleId===null||m.id===moduleId));
    const cards=selected.map(m=>{
      const all=members(m.id), rows=all.filter(l=>(l.title+' '+l.description+' '+l.theory.join(' ')).toLowerCase().includes(query.toLowerCase()));
      if(!rows.length) return '';
      return `<section class="module-card"><div class="module-head"><span class="module-icon">${icon(m.icon)}</span><div><small>МОДУЛЬ ${m.id+1} · ${m.level.toUpperCase()}</small><h2>${m.title}</h2></div></div><div class="bar"><div style="width:${pct(all.filter(done).length,all.length)}%"></div></div>${rows.map(l=>`<a href="#lesson/${l.id}" class="lesson-row ${done(l)?'done':state.last===l.id?'current':''}"><span class="number">${done(l)?'✓':String(l.number).padStart(2,'0')}</span><span>${esc(l.title)}</span><small>${l.minutes} мин</small></a>`).join('')}</section>`;
    }).join('');
    return cards||'<div class="empty">Ничего не найдено. Попробуй другой запрос.</div>';
  }
  function lesson() {
    const l=current, m=modules[l.module];
    return `<div class="lesson-layout"><section class="lesson-main"><a class="text-link" href="#course">← К курсу</a><h1>${esc(l.title)}</h1><div class="lesson-meta"><span>Урок ${l.number} / 40</span><span>·</span><span>${l.minutes} минут</span><span class="tag" id="lesson-status">${needsReview(l)?'Нужно исправить':done(l)?'Пройден':'В процессе'}</span><button class="icon-btn ${state.bookmarks.includes(l.id)?'active':''}" data-bookmark="${l.id}" aria-label="${state.bookmarks.includes(l.id)?'Убрать закладку':'Добавить закладку'}">${icon('bookmark')}</button></div><div id="lesson-review-banner">${reviewBanner(l)}</div><div class="tabs" role="tablist" aria-label="Разделы урока">${[['theory','Разобраться'],['example','Пример C++'],['check','Проверить себя']].map(([id,label])=>`<button role="tab" aria-selected="${id===lessonTab}" class="${id===lessonTab?'active':''}" data-tab="${id}">${label}</button>`).join('')}</div><div id="lesson-body">${lessonBody(l)}</div><div class="lesson-bottom">${l.number>1?`<a href="#lesson/l${String(l.number-1).padStart(2,'0')}" class="text-link">← Предыдущий</a>`:'<span></span>'}<a class="button" href="${l.number<40?'#lesson/l'+String(l.number+1).padStart(2,'0'):'#progress'}">${l.number<40?'Следующий урок':'Мой прогресс'} ${icon('arrow')}</a></div></section><aside class="lesson-aside"><div class="aside-box"><p class="eyebrow">МОДУЛЬ ${m.id+1}</p><h3>${m.title}</h3>${members(l.module).map(x=>`<a class="aside-link ${x.id===l.id?'active':''}" href="#lesson/${x.id}"><small>${done(x)?'✓':String(x.number).padStart(2,'0')}</small><span>${esc(x.title)}</span></a>`).join('')}</div><div class="aside-box"><h3>Загляни в книгу</h3><p>${esc(l.ref)}</p><a class="text-link" href="${bookLink(l.page)}" target="_blank" rel="noopener">Страница ${l.page} ↗</a><p class="small" style="margin:12px 0 0">Печатная нумерация. В PDF это страница ${l.page+20}.</p></div><div class="aside-box"><h3>Твоя заметка</h3><textarea class="field note-area" data-note="${l.id}" aria-label="Заметка к уроку" placeholder="Что стало понятнее?">${esc(state.notes[l.id]||'')}</textarea><div class="save-status">Сохраняется в этом браузере</div></div></aside></div>`;
  }
  function lessonBody(l) {
    if (lessonTab==='theory') return `<div class="prose">${say(mentorForLesson(l),l.theory.join('\n\n'),'neutral','Объяснение',true,topicText(l))}</div><div class="callout">Читай исходник как эксперимент: что программа получает, какие данные меняет и что выводит?</div><button class="button primary" data-tab="example">Перейти к примеру ${icon('arrow')}</button>`;
    if (lessonTab==='example') return `<p>${esc(l.description)} Сначала попробуй предсказать вывод.</p><p class="cpp-word-intro">Нажми на подчёркнутое слово в коде, чтобы узнать, что оно означает. <span class="concept-key">Красным отмечена главная тема урока.</span></p>${codeBlock(l.code,`<button class="icon-btn" data-copy="example" aria-label="Скопировать пример">${icon('copy')}</button><button class="icon-btn" data-download="example" aria-label="Скачать пример">${icon('download')}</button>`,true,topicCode(l))}${l.stdin?`<p class="small">Ввод для этого примера: <code>${esc(l.stdin.trimEnd())}</code></p>`:''}<div class="button-row"><button class="button primary" data-show-output>Показать вывод</button><a class="button ghost" href="#practice/${l.id}">Изменить в редакторе</a></div><div id="example-output" class="code-output" hidden><small>ПРОВЕРЕННЫЙ ВЫВОД ПРИМЕРА</small><pre>${esc(l.output)}</pre></div><p class="footer-note">Вывод заранее проверен компилятором. Эта кнопка не запускает произвольный C++ в браузере.</p><button class="button" data-tab="check">Проверить понимание ${icon('arrow')}</button>`;
    return `<p>Два шага: ответь на вопрос, затем напиши программу самостоятельно. Урок засчитывается после обоих.</p><section class="quiz-box"><div class="eyebrow">01 / ПОНИМАНИЕ</div><h3>${esc(l.quiz.question)}</h3><div class="quiz-options">${l.quiz.options.map((o,i)=>`<button class="quiz-option ${state.quiz[l.id]&&i===l.quiz.answer?'correct':''}" data-quiz="${i}"><small>${String.fromCharCode(65+i)}</small><span>${esc(o)}</span></button>`).join('')}</div><div id="quiz-feedback" class="feedback correct" ${state.quiz[l.id]||pendingFor(l).quiz?'':'hidden'}>${state.quiz[l.id]&&!pendingFor(l).quiz?'✓ Уже пройдено. '+esc(l.quiz.explanation):pendingFor(l).quiz?'Нужно ответить на вопрос ещё раз.':''}</div></section><section class="practice-box"><div class="eyebrow">02 / ПРАКТИКА</div>${say(mentorForLesson(l),`Напиши полную программу для задания «${l.title}». Если забудешь, открой пример — он не вставит код в редактор.`,'neutral','Задание',true)}<form id="answer-form"><div class="code-panel practice-terminal"><div class="code-toolbar practice-toolbar"><span class="terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>main.cpp</span></div><textarea id="practice-code" class="editor" aria-label="Напиши программу C++" placeholder="Напиши программу здесь…" spellcheck="false">${esc(state.practiceDrafts[l.id]||'')}</textarea><div id="typing-suggestion" class="typing-suggestion" aria-live="polite" hidden></div></div><div class="button-row"><button class="button primary" type="submit">Проверить код</button><button class="button ghost" type="button" data-example-toggle aria-expanded="false">Посмотреть пример</button><button class="button ghost" type="button" data-hint>Подсказка</button></div></form><div id="practice-example" hidden><p class="small">Пример только для просмотра</p>${codeBlock(l.code,'',false,topicCode(l))}</div><p class="hint" id="hint" hidden>${esc(l.hint)}</p><div id="answer-feedback" class="feedback correct" role="status" aria-live="polite" ${state.practice[l.id]||pendingFor(l).practice?'':'hidden'}>${pendingFor(l).practice?'Нужно исправить код и проверить его ещё раз.':state.practice[l.id]?'✓ Задание уже выполнено. Можно повторить.':''}</div><div id="practice-output" class="code-output" hidden></div><a id="practice-next" class="button primary" href="${l.number<40?'#lesson/l'+String(l.number+1).padStart(2,'0'):'#progress'}" ${done(l)&&!needsReview(l)?'':'hidden'}>${l.number<40?'Следующий урок':'Мой прогресс'}</a><p class="small muted">Учебная проверка сравнивает программу с примером и допустимыми вариантами. Это не компиляция C++; другие правильные решения могут не совпасть.</p></section>`;


  }
  function editorPage() {
    const l=current||byId[state.last];
    current=l;
    return `${intro('02 / СВОЙ ЭКСПЕРИМЕНТ','Дай идее форму кода.','Открой пример, поменяй детали и сохрани свой исходник. Черновики остаются в этом браузере.')}<div class="toolbar"><select class="field" id="editor-lesson" aria-label="Выбрать пример">${lessons.map(x=>`<option value="${x.id}" ${x.id===l.id?'selected':''}>${x.number}. ${esc(x.title)}</option>`).join('')}</select><a href="#lesson/${l.id}" class="text-link">К объяснению ↗</a></div><div class="code-panel"><div class="code-toolbar"><span>${l.id}.cpp · C++17</span><div><button class="button small" data-copy="editor">Копировать</button><button class="button small" data-download="editor">Скачать .cpp</button></div></div><textarea id="editor" class="editor" spellcheck="false" aria-label="Редактор C++">${esc(state.drafts[l.id]??l.code)}</textarea></div><div class="button-row"><a href="https://godbolt.org/" target="_blank" rel="noopener" class="button primary">Открыть Compiler Explorer ↗</a><button class="button ghost" data-reset-draft>Вернуть пример</button><span class="save-status" id="draft-status">Сохраняется автоматически</span></div><div class="callout blue">Чтобы запустить свой код онлайн, скопируй его в Compiler Explorer, выбери C++ и добавь исполнитель (Executor). Здесь код только редактируется; автоматической отправки нет.</div><details class="panel"><summary>Как запустить локально</summary><p style="margin-top:15px">С установленным GCC или Clang сохрани файл как main.cpp. В терминале выполни:</p><pre style="overflow:auto"><code>g++ -std=c++17 -Wall -Wextra -pedantic main.cpp -o main
./main</code></pre><p class="small">В Windows исполняемый файл обычно называется main.exe. Для примеров с вводом введи данные в терминал после запуска.</p></details>`;
  }
  const stackFrames = [
    {label:'main вызывает outer(5)',frames:['main()'],code:'int result = outer(5);',detail:'Создан контекст main. Следующий шаг — вход в outer.'},
    {label:'outer вызывает inner(5)',frames:['main()','outer(x = 5)'],code:'return inner(x) + 1;',detail:'outer ждёт результат inner. В этой модели каждому вызову соответствует отдельный кадр.'},
    {label:'inner возвращает 10',frames:['main()','outer(x = 5)','inner(x = 5)'],code:'return x * 2;  // 10',detail:'Самый вложенный вызов завершится первым.'},
    {label:'outer возвращает 11',frames:['main()','outer(x = 5)'],code:'return 10 + 1;  // 11',detail:'Кадр inner уже завершён. outer прибавляет единицу.'},
    {label:'main получает 11',frames:['main(): result = 11'],code:'std::cout << result;  // 11',detail:'Управление вернулось в main. Обе вложенные функции завершены.'}
  ];
  function lab() { return `${intro('03 / НАГЛЯДНЫЕ ЭКСПЕРИМЕНТЫ','Увидеть то, что скрыто.','Четыре интерактивные модели помогают связать C++ с представлением данных и выполнением программы.')}<div class="chips lab-tabs">${[['pointer','Указатели'],['bits','Биты'],['endian','Порядок байтов'],['stack','Стек вызовов']].map(([id,title])=>`<button class="chip ${id===labTab?'active':''}" data-lab="${id}">${title}</button>`).join('')}</div><div id="lab-body">${labBody()}</div>`; }
  function labBody() {
    if(labTab==='pointer') return `<div class="lab-grid"><section class="panel"><h2>Одно значение. Два способа доступа.</h2><p><code>p</code> хранит адрес объекта <code>value</code>. Выражение <code>*p</code> обращается к этому же объекту.</p><label class="range-label" for="pointer-range">Измени value <output id="pointer-number">${pointerValue}</output></label><input id="pointer-range" type="range" min="0" max="100" value="${pointerValue}"><div id="pointer-code">${pointerCode()}</div><a class="text-link" href="#lesson/l16">Урок 16: указатели ↗</a></section><section class="panel"><p class="eyebrow">МОДЕЛЬ ПАМЯТИ</p><div class="memory-visual"><div class="memory-cell"><div><small>value · условный адрес 0x1000</small><strong id="memory-value">${pointerValue}</strong></div><code>int</code></div><div class="pointer-relation">↑ p указывает на value</div><div class="memory-cell pointer"><div><small>p · указатель</small><strong>0x1000</strong></div><code>int*</code></div></div><p class="footer-note">Адрес выбран для иллюстрации. Настоящий адрес и размещение объекта зависят от программы, платформы и компилятора.</p></section></div>`;
    if(labTab==='bits') return `<div class="lab-grid"><section class="panel"><h2>Собери число из восьми битов.</h2><p>Нажми на бит, чтобы включить или выключить его. Число равно сумме весов включённых битов.</p><div class="bits">${Array.from({length:8},(_,i)=>{const p=7-i,on=!!(bits&(1<<p));return `<button class="bit ${on?'active':''}" data-bit="${p}" aria-label="Бит ${p}, вес ${1<<p}" aria-pressed="${on}"><small>${1<<p}</small>${on?1:0}</button>`;}).join('')}</div><div class="range-label"><span>Десятичное</span><output>${bits}</output></div><div class="range-label"><span>Шестнадцатеричное</span><output>0x${bits.toString(16).toUpperCase().padStart(2,'0')}</output></div></section><section class="panel"><h2>Что происходит в C++?</h2>${codeBlock('unsigned value = '+bits+';\n// Переключить младший бит:\nvalue ^= 1u;\n// Получится: '+(bits^1))}<p>Оператор <code>^</code> — побитовое исключающее ИЛИ (XOR). При XOR с единицей бит меняется на противоположный.</p><a href="#lesson/l31" class="text-link">Урок 31: битовые операции ↗</a></section></div>`;
    if(labTab==='endian') return `<div class="lab-grid"><section class="panel"><h2>Число одно. Порядок разный.</h2><p>Четырёхбайтовое беззнаковое значение <code>0x12345678</code>. Слева — меньший адрес.</p><div class="chips"><button data-endian="little" class="chip ${endian==='little'?'active':''}">Little-endian</button><button data-endian="big" class="chip ${endian==='big'?'active':''}">Big-endian</button></div><div class="bytes">${(endian==='little'?['78','56','34','12']:['12','34','56','78']).map(b=>`<div class="byte">${b}</div>`).join('')}</div><p>${endian==='little'?'Младший байт расположен по меньшему адресу.':'Старший байт расположен по меньшему адресу.'}</p></section><section class="panel"><h2>Когда это пригодится?</h2><p>При чтении двоичных файлов и сетевых форматов порядок байтов нужно учитывать явно. Он не меняет математическое значение числа.</p><div class="callout">Каждая ячейка здесь — один 8-битный байт. Такой размер байта типичен для платформ, которые рассматриваются в курсе.</div><a href="#lesson/l32" class="text-link">Урок 32: порядок байтов ↗</a></section></div>`;
    const step=stackFrames[stackStep];
    return `<div class="lab-grid"><section class="panel"><div class="eyebrow">ШАГ ${stackStep+1} / 5</div><h2>${step.label}</h2>${codeBlock(step.code)}<p>${step.detail}</p><div class="button-row"><button class="button ghost" data-stack="-1" ${stackStep===0?'disabled':''}>← Назад</button><button class="button primary" data-stack="1" ${stackStep===4?'disabled':''}>Следующий шаг →</button><button class="button ghost" data-stack="reset">Сначала</button></div></section><section class="panel"><h2>Активные вызовы</h2>${step.frames.slice().reverse().map((f,i)=>`<div class="stack-frame ${i===0?'active':''}">${esc(f)}</div>`).join('')}<p class="footer-note">Модель порядка вызовов. Оптимизатор может встраивать функции и менять реальное устройство стека.</p><a href="#lesson/l34" class="text-link">Урок 34: ABI и стек ↗</a></section></div>`;
  }
  function pointerCode() { return codeBlock(`int value = ${pointerValue};\nint* p = &value;\nstd::cout << *p;  // ${pointerValue}`); }
  const chapterLessons={1:[1,6,7,10,11,14,15],2:[2,31,32,33],3:[16,17,19,21,24,26,29],5:[35,38],6:[30,34],7:[36],8:[40],9:[32,38,39],10:[37],appendix:[35,36]};
  function book() {
    return `<section class="panel" style="margin-bottom:25px"><div class="eyebrow">ВТОРАЯ КНИГА</div><h2>Reverse Engineering for Everyone!</h2><p>Кевин Томас · 18 новых дел с диалогами, пошаговыми моделями и оригинальными упражнениями.</p><div class="button-row"><a class="button primary" href="#levels">Открыть кампанию</a><a class="button ghost" href="https://0xinfection.xyz/reversing/" target="_blank" rel="noopener">Читать книгу</a><a class="text-link" href="reverse-guide.md" download>Источники и адаптация</a></div></section>${intro('04 / КНИГА → ПРАКТИКА','Карта большого исследования.','Денис Юричев · Reverse Engineering for Beginners. Русская редакция 2018 года: от простых фрагментов к устройству программ.')}<section class="book-header panel"><div class="book-cover"><small>DENNIS YURICHEV</small>REVERSE<br>ENGINEERING<br>FOR BEGINNERS<small>RE4B · РУССКАЯ ВЕРСИЯ · 2018</small></div><div><h2>Читай с понятной целью.</h2><p>В книге много C, ассемблера и платформенных деталей. Здесь её темы связаны с самостоятельными уроками C++17: сначала исходник и результат, затем взгляд внутрь.</p><div class="button-row"><a href="${PDF}" target="_blank" rel="noopener" class="button primary">Открыть бесплатный PDF ↗</a><a class="button ghost" href="book-analysis.md" download>Скачать разбор книги</a></div></div></section><div class="callout">Разобраны структура всех 12 глав и ключевые разделы для курса. Это учебный маршрут из 40 уроков, а не построчный разбор всех 1056 страниц. Java, специфические инструменты и большие кейсы оставлены для дополнительного чтения.</div><div class="chapter-list">${window.BOOK_MAP.map(c=>`<details class="chapter"><summary><span>${esc(c.id==='appendix'?'A':c.id)}</span><strong>${esc(c.title)}</strong><small>стр. ${c.page}–${c.endPage}</small></summary><div class="chapter-body"><p>${esc(c.summary)}</p><div class="button-row">${c.topics.map(t=>`<span class="topic">${esc(t)}</span>`).join('')}</div><p style="margin:18px 0 5px">${esc(c.relevance)}</p><div class="chapter-links">${(chapterLessons[c.id]||[]).map(n=>`<a href="#lesson/l${String(n).padStart(2,'0')}">${n}. ${esc(lessons[n-1].title)}</a>`).join('')}</div><a class="text-link" target="_blank" rel="noopener" href="${bookLink(c.page)}">Открыть главу в PDF ↗</a></div></details>`).join('')}</div><section class="panel" style="margin-top:25px"><h2>Как читать технические детали</h2><p>Различай правила языка и поведение конкретной сборки. Размеры типов, расположение STL и машинные инструкции зависят от ABI, библиотеки, архитектуры и оптимизации. У старых примеров из книги эти условия могут отличаться от твоих.</p><p class="small">Книга: Денис Юричев, редакция от 2 октября 2018, CC BY-SA 4.0. Объяснения и задачи курса написаны заново; ссылки ведут к соответствующим разделам. Дополнение: <a class="text-link" href="https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines" target="_blank" rel="noopener">C++ Core Guidelines ↗</a>.</p></section>`;
  }
  function progress() {
    const count=completed(), percent=pct(count,40);
    return `${intro('05 / ТВОЙ ПРОГРЕСС','Понимание складывается из шагов.','Пройденным считается урок, в котором верно решены и вопрос, и практическая задача.')}${campaign.summary()}<section class="progress-hero panel"><div class="ring" style="--percent:${percent}%"><div><strong>${percent}%</strong><small>${count} из 40 уроков</small></div></div><div><h2>${count===40?'Весь маршрут пройден. Отличная работа.':count?'Продолжай с того, где остановился.':'Первая понятная программа — уже начало.'}</h2><p>Прогресс, закладки, заметки и черновики хранятся в этом браузере. Экспортируй их для переноса или резервной копии.</p><div class="button-row"><a class="button primary" href="#lesson/${next().id}">К следующему уроку ${icon('arrow')}</a><button class="button" data-export>Экспорт</button><button class="button ghost" data-import>Импорт</button><input id="import-file" type="file" accept="application/json,.json" hidden></div><p class="footer-note">Импорт объединяет пройденные уроки и закладки. Заметки и черновики из файла заменят совпадающие записи.</p></div></section>${levelCard()}${rewardsCard()}<section class="panel progress-bars">${modules.map(m=>{const all=members(m.id),n=all.filter(done).length;return `<div><div class="progress-label"><a href="#course/${m.id}">${m.id+1}. ${m.title}</a><span>${n} / ${all.length}</span></div><div class="bar"><div style="width:${pct(n,all.length)}%"></div></div></div>`;}).join('')}</section>`;
  }
  function errorsPage() {
    const entries=state.errors.slice().reverse();
    const pending = lessons.filter(needsReview);
    return `${intro('РАЗБОР ОШИБОК','Учимся на попытках.','Здесь сохраняются неудачные проверки в вопросах и практике — максимум 200 последних попыток в этом браузере. Несовпадение с образцом не всегда означает ошибку C++.')}${pending.length ? `<section class="review-notice" role="status"><strong>Нужно исправить: ${pending.length} ${pending.length===1?'урок':'уроков'}</strong><p>Пока ошибки не исправлены, следующие уроки закрыты.</p><div class="button-row">${pending.map(l=>`<a class="button" href="#lesson/${esc(l.id)}/check">Урок ${l.number}: исправить</a>`).join('')}</div></section>` : ''}<div class="error-summary"><strong>Ошибки <span>${entries.length}</span></strong><small>Учитываются с момента добавления журнала</small></div>${entries.length?'<div class="error-list">'+entries.map(e=>{const l=byId[e.lesson];const date=new Date(e.at).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'});const advice=e.kind==='quiz'?'Повтори объяснение темы и попробуй ответить своими словами.':(l.hint||'Повтори пример урока и сравни указанное место со своим кодом.');return `<article class="panel error-card"><div class="error-card-top"><strong>Урок ${l.number}: ${esc(l.title)}</strong><small>${esc(date)}</small></div><p><b>${e.kind==='quiz'?'Вопрос':'Практика'}:</b> ${esc(e.message)}</p><p><b>Что повторить:</b> ${esc(advice)}</p><div class="button-row"><a class="button" href="#lesson/${l.id}">Объяснение урока</a>${l.id==='l02'?'<a class="button ghost" href="https://learn.microsoft.com/ru-ru/cpp/cpp/cpp-type-system-modern-cpp?view=msvc-170" target="_blank" rel="noopener">Статья · типы и переменные</a>':`<a class="button ghost" href="${bookLink(l.page)}" target="_blank" rel="noopener">Книга · стр. ${l.page}</a>`}</div><p class="small muted">${l.id==='l02'?'Microsoft Learn: типы, переменные и инициализация.':'Раздел книги: '+esc(l.ref)}</p></article>`}).join('')+'</div>':'<div class="empty">Пока записей нет. Если ответ при проверке не совпадёт с ожидаемым, здесь появится разбор.</div>'}`;
  }
  function recordError(lesson,kind,message){
    state.errors.push({lesson:lesson.id,kind,message:String(message).slice(0,500),at:Date.now()});
    (state.pendingErrors[lesson.id] ||= {})[kind] = true;
    if(state.errors.length>200)state.errors=state.errors.slice(-200);

  }
  function notes() {
    const ids=lessons.filter(l=>Object.hasOwn(state.notes,l.id));
    return `${intro('06 / СОБЕРИ СВОИ ОТКРЫТИЯ','Самое полезное — своими словами.','Запиши, как ты понял идею. Вернись к ней после следующего эксперимента.')}<div class="toolbar"><select id="new-note-lesson" class="field" aria-label="Урок для новой заметки">${lessons.map(l=>`<option value="${l.id}">${l.number}. ${esc(l.title)}</option>`).join('')}</select><button class="button primary" data-new-note>Добавить заметку</button></div><div class="notes-grid">${ids.length?ids.map(l=>`<section class="panel note-card"><div class="section-head"><h3>${l.number}. ${esc(l.title)}</h3><a class="text-link" href="#lesson/${l.id}">↗</a></div><textarea class="field note-area" data-note="${l.id}" aria-label="Заметка: ${esc(l.title)}">${esc(state.notes[l.id])}</textarea><div class="save-status">Сохраняется в этом браузере</div></section>`).join(''):'<div class="empty">Пока здесь чистый лист. Добавь свою первую заметку.</div>'}</div><div class="section-head" style="margin-top:35px"><h2>Закладки</h2></div>${state.bookmarks.length?`<div class="course-grid">${state.bookmarks.map(id=>{const l=byId[id];return `<a class="journey" href="#lesson/${id}"><span class="module-icon">${icon('bookmark')}</span><div><h3>${esc(l.title)}</h3><p>Урок ${l.number} · ${modules[l.module].title}</p></div></a>`;}).join('')}</div>`:'<div class="empty">Нажми на значок закладки рядом с названием урока.</div>'}`;
  }
  function voiceSettings() {
    const enabled=window.Mentors.voiceEnabled();
    return `${intro('НАСТРОЙКИ','Настройки','Управляй озвучкой наставников.')}<div class="voice-settings"><div class="eyebrow">ОЗВУЧКА</div><h2>Голос наставника</h2><label class="voice-switch"><span><strong>Озвучивать объяснения и задания</strong><small>Наставник читает текст автоматически, когда открывается урок или подсказка.</small></span><input id="voice-enabled" type="checkbox" role="switch" ${enabled?'checked':''}><span class="switch-track" aria-hidden="true"></span></label><p class="small muted">Голоса зависят от настроек устройства. На некоторых устройствах может потребоваться установить русский голос.</p><p id="voice-settings-status" class="small" role="status"></p></div>`;
  }
  function gamesPage() {
    const count = completed(), unlocked = lessons.length === 40 && count === 40;
    return `${intro('ИГРЫ И ПРАКТИКА','Учись в игре','Исследуй задачи программирования в своём темпе.')}
    <section class="games-card">
      <div class="games-art" aria-hidden="true"><span>⚔</span><strong>ELDEN<br>STACK</strong><small>БАШНЯ ПАМЯТИ</small></div>
      <div class="games-content"><div class="games-tags"><span>5 уровней</span><span>Продвинутый</span><span>Язык C</span></div>
        <h2>Elden Stack</h2><p>Прыгай по платформам и помогай герою разбираться с указателями, памятью и структурами данных.</p>
        <p class="games-note">Подойдёт после знакомства с указателями. В игре задания на языке C; проверка ищет нужные элементы в коде и не запускает компилятор.</p>
        ${unlocked ? `<div class="button-row"><a class="button primary" href="games/elden-stack.html?v=20261201-unlock">Играть</a><a class="text-link" href="games/README-Elden-Stack.md" target="_blank" rel="noopener">Об игре и авторе</a></div>` : `<div class="games-lock" role="status"><strong>🔒 Игра откроется после 40 уроков</strong><p>Пройдено ${count} из 40. Чтобы пройти урок, ответь на вопрос и выполни практику.</p><div class="bar" role="progressbar" aria-label="Прогресс курса" aria-valuemin="0" aria-valuemax="40" aria-valuenow="${count}"><div style="width:${pct(count,40)}%"></div></div><div class="button-row"><a class="button primary" href="#lesson/${next().id}">Продолжить обучение</a><a class="text-link" href="games/README-Elden-Stack.md" target="_blank" rel="noopener">Об игре и авторе</a></div></div>`} 
        <p class="small muted">Управление: стрелки или A/D, прыжок — пробел, W или ↑. Прогресс хранится в этом браузере.</p>
      </div>
    </section>`;
  }
  function render() {
    renderNav();
    $('#content').innerHTML = ({home,course,lesson,games:gamesPage,practice:editorPage,lab,book,progress,errors:errorsPage,notes,settings:voiceSettings,levels:campaign.overview,level:()=>campaign.level(location.hash.split('/')[1]),transcribe:()=>campaign.transcribe(location.hash.split('/')[1])}[route]||home)();
  }
  function navigate() {
    const [r,id,section]=location.hash.slice(1).split('/');
    const target = byId[id];
    const blocker = firstPending();
    if ((r === 'lesson' || r === 'practice') && target && blocker && target.number > blocker.number) {
      toast('Сначала исправь ошибки в уроке ' + blocker.number + '.');
      location.hash = '#lesson/' + blocker.id + '/check';
      return;
    }
    campaign.stop();
    if (lessonMap.open) lessonMap.close();
    route=['levels','level','transcribe','home','course','lesson','games','practice','lab','book','progress','errors','notes','settings'].includes(r)?r:'home';

    current=byId[id]||byId[state.last];
    if(route==='lesson') { state.last=current.id; save(); lessonTab=section==='check'?'check':'theory'; }
    if(route==='course') { filter='Все'; query=''; }
    render();
    if(route==='course' && /^\d+$/.test(id||'') && modules[Number(id)]) {
      $('#course-list').innerHTML=courseCards(Number(id));
      $('#course-list').insertAdjacentHTML('beforebegin','<p><a href="#course" class="text-link">← Показать все модули</a></p>');
    }
    $('#sidebar').classList.remove('open'); $('#menu').setAttribute('aria-expanded','false');
    if($('#search-dialog').open) $('#search-dialog').close();
    window.scrollTo(0,0);
  }
  function celebrateCompletion(lesson, oldCount) {
    const count=completed();
    if(count<=oldCount || needsReview(lesson))return;
    const previousLevel=playerLevel(oldCount), level=playerLevel(count), reward=rewardMilestones.find(m=>m.n>oldCount&&m.n<=count);
    const dialog=document.createElement('dialog');
    dialog.className='completion-dialog';
    dialog.setAttribute('aria-labelledby','celebration-title');
    const pieces=Array.from({length:18},(_,i)=>'<i style="--i:'+i+'"></i>').join('');
    dialog.innerHTML='<div class="celebration-confetti" aria-hidden="true">'+pieces+'</div><div class="completion-star" aria-hidden="true">★</div><div class="completion-kicker">УРОК ПРОЙДЕН</div><h2 id="celebration-title"></h2><p class="completion-xp">+100 XP</p><p class="completion-level"></p><p class="completion-reward" hidden></p><div class="completion-actions"><a class="button primary completion-next">Следующий урок</a><button class="button ghost completion-close" type="button">Остаться</button></div>';
    dialog.querySelector('h2').textContent=lesson.title;
    dialog.querySelector('.completion-level').textContent=level>previousLevel?'Новый уровень: '+level+'!':'Уровень '+level+' · '+(count%5)+' из 5 уроков до следующего';
    if(reward){const notice=dialog.querySelector('.completion-reward');notice.hidden=false;notice.textContent='Новая награда: '+reward.name+' · '+reward.n+' уроков';}
    const nextLink=dialog.querySelector('.completion-next');
    nextLink.href=lesson.number<lessons.length?'#lesson/l'+String(lesson.number+1).padStart(2,'0'):'#progress';
    nextLink.textContent=lesson.number<lessons.length?'Следующий урок':'Мой прогресс';
    document.body.appendChild(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.querySelector('.completion-close').addEventListener('click',()=>dialog.close());
    nextLink.addEventListener('click',()=>dialog.close());
    dialog.showModal();
  }
  function updateLessonStatus() {
    if($('#lesson-status')) $('#lesson-status').textContent=needsReview(current)?'Нужно исправить':'Пройден' ;
    if($('#lesson-status') && !needsReview(current) && !done(current)) $('#lesson-status').textContent='В процессе';
    if($('#lesson-review-banner')) $('#lesson-review-banner').innerHTML=reviewBanner(current);
    renderNav();
  }
  function renderLessonMap() {
    const count = completed();
    $('#lesson-map-progress').textContent = 'Пройдено ' + count + ' из ' + lessons.length;
    $('#lesson-map-grid').innerHTML = lessons.map(l => {
      const isCurrent = route === 'lesson' && current.id === l.id;
      const isDone = done(l);
      const blocker = firstPending();
      const isBlocked = !!blocker && l.number > blocker.number;
      const status = isCurrent ? 'текущий урок' + (isDone ? ', пройден' : '') : isDone ? 'пройден' : 'не пройден';
      const access = isBlocked ? ', сначала исправь ошибки в уроке ' + blocker.number : needsReview(l) ? ', нужно исправить ошибки' : '';
      return `<a href="#lesson/${esc(l.id)}" class="lesson-map-item ${isDone ? 'is-complete' : ''} ${isBlocked ? 'is-blocked' : ''} ${needsReview(l) ? 'needs-review' : ''} ${isCurrent ? 'is-current' : ''}" ${isCurrent ? 'aria-current="page"' : ''} aria-label="Урок ${l.number}: ${esc(l.title)}, ${status}${access}" title="${esc(l.title)}"><span>${l.number}</span>${isBlocked ? '<span class="lesson-map-check" aria-hidden="true">🔒</span>' : needsReview(l) ? '<span class="lesson-map-check" aria-hidden="true">!</span>' : isDone ? '<span class="lesson-map-check" aria-hidden="true">✓</span>' : ''}</a>`;
    }).join('');
  }
  const lessonMap = $('#lesson-map');
  $('#lesson-map-open').addEventListener('click', () => {
    renderLessonMap();
    lessonMap.showModal();
  });
  $('#lesson-map-close').addEventListener('click', () => lessonMap.close());
  $('#lesson-map-grid').addEventListener('click', e => {
    if (e.target.closest('a')) lessonMap.close();
  });
  lessonMap.addEventListener('click', e => {
    if (e.target === lessonMap) lessonMap.close();
  });
  function search() {
    const q=$('#search-input').value.toLowerCase().trim();
    const entries=[...window.REVERSE_COURSE.levels.map(l=>({title:`Дело ${l.number}. ${l.title}`,description:l.goal,text:l.title+' '+l.goal+' '+l.task,href:'#level/'+l.id})),...lessons.map(l=>({title:`Урок ${l.number}. ${l.title}`,description:l.description,text:l.title+' '+l.description+' '+l.theory.join(' '),href:'#lesson/'+l.id}))];
    const matches=entries.filter(l=>l.text.toLowerCase().includes(q));
    $('#search-results').innerHTML=matches.length?matches.slice(0,16).map(l=>`<a class="search-result" href="${l.href}"><strong>${esc(l.title)}</strong><p>${esc(l.description)}</p></a>`).join(''):'<div class="empty">Попробуй другой запрос.</div>';
  }
  function openSearch() { $('#search-dialog').showModal(); $('#search-input').value=''; search(); $('#search-input').focus(); }
  $('#search-open').addEventListener('click',openSearch);
  $('#search-close').addEventListener('click',()=>$('#search-dialog').close());
  $('#search-input').addEventListener('input',search);
  $('#search-results').addEventListener('click',e=>{if(e.target.closest('a')) $('#search-dialog').close();});
  $('#menu').addEventListener('click',()=>{const open=$('#sidebar').classList.toggle('open'); $('#menu').setAttribute('aria-expanded',String(open));});
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.ctrlKey&&!e.metaKey) {e.preventDefault();openSearch();}
    if(e.key==='Escape') {$('#sidebar').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');}
    if(e.key==='Tab'&&e.target.id==='practice-code') {e.preventDefault();const el=e.target;el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');state.practiceDrafts[current.id]=el.value;save();}
    if(e.key==='Tab'&&e.target.id==='editor') {e.preventDefault();const el=e.target;el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');state.drafts[current.id]=el.value;save();}
  });
  function nextSuggestion(text, lesson) {
    if (!text || /\s$/.test(text)) return '';
    const current = cppTokens(text);
    const expected = cppTokens(lesson.code);
    if (!current.length || current.length > expected.length) return '';
    const pos = current.length - 1;
    if (current.slice(0, pos).some((t, i) => t.value !== expected[i]?.value)) return '';
    const typed = current[pos].value, target = expected[pos]?.value;
    if (!target || !/^[A-Za-z_]\w*$/.test(typed) || !/^[A-Za-z_]\w*$/.test(target)) return '';
    return target.startsWith(typed) && target !== typed ? target : '';
  }
  function updateTypingSuggestion(el) {
    const hint=$('#typing-suggestion'); if(!hint)return;
    const word=el.selectionStart===el.value.length && el.selectionEnd===el.value.length ? nextSuggestion(el.value,current) : '';
    hint.hidden=!word;
    hint.textContent=word?'Возможно, ты пишешь: '+word+' · текст не изменяется':'';
  }
  $('#content').addEventListener('click',e=>{if(e.target.id==='practice-code')updateTypingSuggestion(e.target)});
  $('#content').addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='course-search') {query=el.value;$('#course-list').innerHTML=courseCards();}
    if(el.id==='practice-code') {state.practiceDrafts[current.id]=el.value;save();updateTypingSuggestion(el);}
    if(el.dataset.note) {state.notes[el.dataset.note]=el.value;const ok=save();const status=el.nextElementSibling;if(status?.classList.contains('save-status')) status.textContent=ok?'Сохранено в этом браузере':'Не удалось сохранить';}
    if(el.id==='editor') {state.drafts[current.id]=el.value;$('#draft-status').textContent=save()?'Черновик сохранён':'Не удалось сохранить';}
    if(el.id==='pointer-range') {pointerValue=Number(el.value);$('#pointer-number').textContent=pointerValue;$('#memory-value').textContent=pointerValue;$('#pointer-code').innerHTML=pointerCode();}
  });
  $('#content').addEventListener('change',async e=>{
    if(e.target.id==='voice-enabled') { window.Mentors.setVoiceEnabled(e.target.checked); const s=$('#voice-settings-status'); if(s)s.textContent=e.target.checked?'Озвучка включена. Если голос недоступен, добавь русский голос в настройках устройства.':'Озвучка выключена.'; }
    if(e.target.id==='editor-lesson') location.hash='practice/'+e.target.value;
    if(e.target.id==='import-file') {
      const file=e.target.files[0];if(!file)return;
      try {
        if(file.size>8*1024*1024) throw Error('Файл слишком большой. Максимум 8 МБ.');
        const incoming=cleanState(JSON.parse(await file.text()));
        for(const k of ['quiz','practice','answers','notes','drafts']) Object.assign(state[k],incoming[k]);
        for (const l of lessons) {
          const p = incoming.pendingErrors[l.id];
          if (p) { const here = (state.pendingErrors[l.id] ||= {}); if (p.quiz) here.quiz = true; if (p.practice) here.practice = true; }
        }
        state.bookmarks=[...new Set([...state.bookmarks,...incoming.bookmarks])];
        campaign.merge(incoming.reverse);
        state.errors=[...state.errors,...incoming.errors].sort((a,b)=>a.at-b.at).slice(-200);save();render();toast('Прогресс импортирован');

      } catch(err) {toast(err.message==='Нужен файл прогресса Simulator версии 2.'?err.message:'Не удалось прочитать файл прогресса. Проверь формат JSON и размер.');}
    }
  });
  function cppTokens(source) {
    const pattern=/(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\d+(?:\.\d+)?|::|->|\+\+|--|>=|<=|==|!=|&&|\|\||<<|>>|\+=|-=|\*=|\/=|[^\s])/g;
    const result=[]; let match;
    while((match=pattern.exec(source))) if(match[1]) result.push({value:match[1],line:source.slice(0,match.index).split('\n').length});
    return result;
  }
  function compareProgram(text, lesson) {
    const actual=cppTokens(text), choices=[lesson.solution,...(lesson.aliases||[])].map(solution=>cppTokens(lesson.template.replace('/* TODO */',solution)));
    const exact=choices.some(expected=>actual.length===expected.length&&actual.every((token,i)=>token.value===expected[i].value));
    if(exact) return {ok:true};
    let expected=choices[0], prefix=-1;
    for(const choice of choices){let n=0;while(n<actual.length&&n<choice.length&&actual[n].value===choice[n].value)n++;if(n>prefix){prefix=n;expected=choice}}
    const got=actual[prefix], want=expected[prefix];
    if(!actual.length)return {ok:false,message:'Поле пустое. Начни вводить программу; пример можно открыть кнопкой.'};
    if(!got)return {ok:false,message:'Код обрывается раньше примера. Проверь конец программы и закрывающие скобки.'};
    if(!want)return {ok:false,message:'После ожидаемого конца программы есть лишний код. Проверь строку '+got.line+'.'};
    const friendly=want.value===';'?'точку с запятой «;»':want.value==='}'?'закрывающую фигурную скобку «}»':want.value==='{'?'открывающую фигурную скобку «{»':'элемент «'+want.value+'»';
    return {ok:false,message:'Первое отличие от примера — строка '+got.line+'. Проверь '+friendly+'.'};
  }
  for(const type of ['paste','drop']) $('#content').addEventListener(type,e=>{if(e.target.id==='practice-code'){e.preventDefault();const fb=$('#answer-feedback');fb.hidden=false;fb.className='feedback wrong';fb.textContent='Для тренировки введи код вручную. Пример можно открыть для просмотра.'}});
  $('#content').addEventListener('submit',e=>{
    if(e.target.id!=='answer-form')return;e.preventDefault();
    const oldCount=completed(), val=$('#practice-code').value, result=compareProgram(val,current);
    state.practiceDrafts[current.id]=val;
    if(result.ok) { state.practice[current.id]=true; clearPending(current,'practice'); }
    else if(val.trim()) recordError(current,'practice',result.message);
    save();const fb=$('#answer-feedback');fb.hidden=false;fb.className='feedback '+(result.ok?'correct':'wrong');
    fb.textContent=result.ok?'✓ Программа совпадает с учебным решением. '+(needsReview(current)?'Исправь оставшиеся ошибки в этом уроке.':state.quiz[current.id]?'Урок пройден.':'Теперь ответь на вопрос выше.'):result.message;
    const output=$('#practice-output');output.hidden=!result.ok;
    if(result.ok) output.textContent='Ожидаемый вывод примера:\n'+current.output;
    const nextButton=$('#practice-next');if(nextButton)nextButton.hidden=!done(current)||needsReview(current);
    updateLessonStatus();celebrateCompletion(current,oldCount);

  });
  $('#content').addEventListener('click',e=>{
    const el=e.target.closest('button');if(!el)return;
    if(el.dataset.cppWord && Object.hasOwn(cppGlossary,el.dataset.cppWord)) {
      const panel=$('#cpp-word-explanation');
      if(panel){
        $('#cpp-word-title').textContent=el.dataset.cppWord;
        const line=el.dataset.cppLine||'';
        $('#cpp-word-description').textContent=explainCppWord(el.dataset.cppWord,line,el.dataset.cppTail||line);
        const example=$('#cpp-word-example'), sample=line||cppWordExamples[el.dataset.cppWord];
        example.hidden=!sample;example.textContent=sample||'';
        panel.hidden=false;
        const target=el.getBoundingClientRect(), box=panel.getBoundingClientRect(), gap=10;
        const left=Math.max(12,Math.min(target.left,window.innerWidth-box.width-12));
        const below=target.bottom+gap;
        const top=below+box.height<=window.innerHeight-12 ? below : Math.max(12,target.top-box.height-gap);
        panel.style.left=left+'px';panel.style.top=top+'px';
      }
      return;
    }
    if(Object.hasOwn(el.dataset,'cppClose')) {const panel=$('#cpp-word-explanation');if(panel)panel.hidden=true;return;}

    if(el.dataset.filter) {filter=el.dataset.filter;render();}
    if(el.dataset.tab) {lessonTab=el.dataset.tab;render();}
    if(el.dataset.bookmark) {const id=el.dataset.bookmark;state.bookmarks=state.bookmarks.includes(id)?state.bookmarks.filter(x=>x!==id):[...state.bookmarks,id];save();el.classList.toggle('active',state.bookmarks.includes(id));el.setAttribute('aria-label',state.bookmarks.includes(id)?'Убрать закладку':'Добавить закладку');toast(state.bookmarks.includes(id)?'Урок в закладках':'Закладка убрана');}
    if(Object.hasOwn(el.dataset,'showOutput')) $('#example-output').hidden=false;
    if(Object.hasOwn(el.dataset,'exampleToggle')) {const pane=$('#practice-example');pane.hidden=!pane.hidden;el.setAttribute('aria-expanded',String(!pane.hidden));el.textContent=pane.hidden?'Посмотреть пример':'Скрыть пример';}
    if(Object.hasOwn(el.dataset,'hint')) $('#hint').hidden=!$('#hint').hidden;
    if(Object.hasOwn(el.dataset,'quiz')) {
      const oldCount=completed(), answer=Number(el.dataset.quiz), ok=answer===current.quiz.answer;
      if(ok) { state.quiz[current.id]=true; clearPending(current,'quiz'); }
      else recordError(current,'quiz','Ответ не совпал с верным. '+current.quiz.explanation);
      document.querySelectorAll('[data-quiz]').forEach(b=>b.classList.remove('correct','wrong'));
      el.classList.add(ok?'correct':'wrong');
      const fb=$('#quiz-feedback');fb.hidden=false;fb.className='feedback '+(ok?'correct':'wrong');
      fb.textContent=ok?'✓ Верно. '+current.quiz.explanation:'Попробуй ещё раз. '+current.quiz.explanation;
      save();updateLessonStatus();const nextButton=$('#practice-next');if(nextButton)nextButton.hidden=!done(current)||needsReview(current);celebrateCompletion(current,oldCount);

    }
    if(el.dataset.copy) copy(el.dataset.copy==='editor'?$('#editor').value:current.code);
    if(el.dataset.download) download(current.id+'.cpp',el.dataset.download==='editor'?$('#editor').value:current.code);
    if(Object.hasOwn(el.dataset,'resetDraft')) {
      const dialog=document.createElement('dialog');dialog.className='mentor-confirm';dialog.setAttribute('aria-label','Заменить черновик');
      dialog.innerHTML=say('steve','Заменить этот черновик исходным примером? Сначала скачай свою версию, если хочешь её сохранить.','concerned','Подтверждение')+'<div class="button-row"><button class="button ghost" data-cancel>Оставить черновик</button><button class="button primary" data-confirm>Вернуть пример</button></div>';
      document.body.appendChild(dialog);dialog.showModal();dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();dialog.querySelector('[data-confirm]').onclick=()=>{delete state.drafts[current.id];save();dialog.close();render();};dialog.addEventListener('close',()=>dialog.remove());
    }
    if(el.dataset.lab) {labTab=el.dataset.lab;render();}
    if(Object.hasOwn(el.dataset,'bit')) {bits^=1<<Number(el.dataset.bit);$('#lab-body').innerHTML=labBody();}
    if(el.dataset.endian) {endian=el.dataset.endian;$('#lab-body').innerHTML=labBody();}
    if(el.dataset.stack) {stackStep=el.dataset.stack==='reset'?0:Math.max(0,Math.min(4,stackStep+Number(el.dataset.stack)));$('#lab-body').innerHTML=labBody();}
    if(Object.hasOwn(el.dataset,'export')) download('simulator-progress.json',JSON.stringify(state,null,2),'application/json');
    if(Object.hasOwn(el.dataset,'import')) $('#import-file').click();
    if(Object.hasOwn(el.dataset,'newNote')) {const id=$('#new-note-lesson').value;state.notes[id]??='';save();render();document.querySelector(`[data-note="${id}"]`).focus();}
  });
  window.addEventListener('hashchange',navigate);
  navigate();
})();

