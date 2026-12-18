const app = document.querySelector('#app');
const storageKey = 'number-lab-v1';
let progress = { lessons: {}, final: null };
let studentGrade = localStorage.getItem('number-lab-grade') || '5';
let guideStep = 0;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) progress = JSON.parse(saved);
} catch {}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch {}
}

const buttonLink = (href, label, ghost = false) => `<a class="btn ${ghost ? 'ghost' : ''}" href="#${href}">${label}</a>`;
const lessonLink = (id, label, ghost = false) => buttonLink(`lesson-${id + 1}`, label, ghost);
const tiles = (rows, cols, color = '') => `<div class="tiles ${color}" style="--cols:${cols}" role="img" aria-label="${rows} صفوف، في كل صف ${cols} بلاطات">${'<i></i>'.repeat(rows * cols)}</div>`;
const mastered = () => lessons.filter((_, id) => (progress.lessons[id]?.score ?? 0) >= 4).length;

function home() {
  const next = lessons.findIndex((_, id) => (progress.lessons[id]?.score ?? 0) < 4);
  app.innerHTML = `
    <section class="hero"><div class="hero-copy">
      <span class="eyebrow">وحدة الرياضيات · الصف الخامس والسادس</span>
      <h1>مختبر الأعداد<br>البصري</h1>
      <label class="grade-picker">أنا طالبة في الصف <select id="grade-picker" aria-label="اختاري صفك"><option value="5" ${studentGrade==='5'?'selected':''}>الخامس</option><option value="6" ${studentGrade==='6'?'selected':''}>السادس</option></select></label>
      <dl class="hero-credits">
        <div><dt>تصميم</dt><dd>أ. سندس محمد أبولبن</dd></div>
        <div><dt>إشراف</dt><dd>أ.د. مجدي سعيد عقل</dd></div>
      </dl>
      <p>رتّب البلاطات، وابنِ شجرة العوامل، واتبع القفزات على خط الأعداد. اكتشف نظرية الأعداد عبر أربعة دروس تفاعلية.</p>
      <div class="actions">${next < 0 ? buttonLink('final', 'انتقل إلى الاختبار الختامي ←') : Object.keys(progress.lessons).length ? lessonLink(next, 'تابع التعلّم ←') : buttonLink('home/goal', 'تعرّف إلى هدف الموقع ↓')}${buttonLink('progress','عرض تقدّمي', true)}</div>
    </div><div class="art" aria-label="ترتيبان للبلاطات" role="group">
      <div class="sheet"><b>7</b>${tiles(1,7)}<bdi class="label">1 × 7</bdi></div>
      <div class="sheet alt"><b>6</b>${tiles(2,3)}<bdi class="label">2 × 3</bdi></div>
    </div></section>
    <section class="panel goal" id="goal" aria-labelledby="goal-title">
      <h2 id="goal-title" tabindex="-1">ما هدف الموقع؟</h2>
      <p>يساعد مختبر الأعداد البصري طلبة المرحلة الأساسية على فهم المفاهيم الرياضية المجرّدة برؤيتها وتجربتها. ففي وحدة نظرية الأعداد، تُظهر البلاطات معنى العوامل، ويوضّح خط القفزات كيف تلتقي المضاعفات.</p>
      <ul class="goal-list">
        <li><strong>تعلّم بالمشاركة</strong><p>شاهد شرحًا بصريًا قصيرًا، وجرّب النشاط، ثم اختبر فهمك. تحصل على تغذية راجعة فورية وتمرين موجّه عند الحاجة.</p></li>
        <li><strong>وحدة قابلة للتوسّع</strong><p>تبدأ الرحلة بوحدة نظرية الأعداد في أربعة دروس مترابطة، ويمكن إضافة وحدات لاحقًا مثل الهندسة والمساحات أو أولويات العمليات.</p></li>
        <li><strong>للطالب والمعلّم</strong><p>يستخدم الطالب الموقع للفهم والمراجعة حسب وتيرته، ويمكن للمعلّم توظيفه داخل الحصة أو كنشاط إثرائي في المنزل.</p></li>
      </ul>
      <div class="actions">${buttonLink('home/path','انتقل إلى مسار الدروس ←')}</div>
    </section>
    <section id="path" aria-labelledby="path-title"><div class="headline"><div><h2 id="path-title" tabindex="-1">مسار التعلّم</h2><p>أربعة دروس في نظرية الأعداد</p></div><strong>${mastered()} من 4 دروس متقنة</strong></div>
    <div class="grid">${lessons.map((item,id) => `<a class="card" href="#lesson-${id+1}"><span class="mark" aria-hidden="true">${item.icon}</span><h3>${item.title}</h3><p>${item.description}</p><span class="more">${(progress.lessons[id]?.score ?? 0) >= 4 ? 'تم الإتقان · راجع الدرس' : 'افتح الدرس'} ←</span></a>`).join('')}</div></section>
    <section class="final-banner"><div><h3>ساحة الألعاب والألغاز</h3><p class="subtle">ثمانية أنشطة جديدة في العوامل والمضاعفات والأعداد الأولية.</p></div>${buttonLink('games','افتح ساحة الألعاب ←')}</section>
    <section class="final-banner"><div><h3>الاختبار الختامي</h3><p class="subtle">10 أسئلة تحدّد الدروس التي تحتاج إلى مراجعة.</p></div>${buttonLink('final','افتح الاختبار ←',true)}</section>`;
  app.querySelector('.hero-credits').after(welcome);
  app.querySelector('#grade-picker').onchange = event => { studentGrade = event.target.value; localStorage.setItem('number-lab-grade', studentGrade); };
}

function lesson(id, section) {
  const item = lessons[id];
  app.innerHTML = `<article class="lesson">
    <a class="eyebrow" href="#home">مسار التعلّم</a> <span class="subtle">/ الدرس ${id+1} من 4</span>
    <h1>${item.title}</h1>
    <section class="guide-card" aria-label="التوجيه الصوتي"><p>رحلتك للصف ${studentGrade} · ${item.description}</p><div class="actions"><button class="btn" id="guide-play" type="button">استمعي للتوجيه</button><button class="btn ghost" id="guide-next" type="button">الخطوة التالية</button><button class="btn ghost" id="guide-stop" type="button">إيقاف الصوت</button></div><p id="guide-text" class="feedback" aria-live="polite"></p></section>
    <div class="actions">${buttonLink(`lesson-${id+1}/activity`,'جرّب النشاط',true)}${buttonLink(`lesson-${id+1}/quiz`,'اذهب إلى الاختبار',true)}</div>
    <section class="panel intro"><h2>لماذا نتعلّم؟</h2><p>${item.intro}</p></section>
    ${id === 0 ? `<section class="panel media-library" aria-labelledby="prime-media-title">
      <h2 id="prime-media-title">شاهدي واكتشفي</h2>
      <p>اختاري مقطعًا، راقبي الأمثلة، ثم جرّبي تصنيف الأعداد بنفسك.</p>
      <div class="video-gallery">
        <article class="media-card"><video controls preload="metadata" poster="media/prime-composite-challenge.jpg"><source src="media/prime-composite-challenge.mp4" type="video/mp4"></video><h3>تحدّي العدد الأولي والمركب</h3></article>
        <article class="media-card"><video controls preload="metadata" poster="media/prime-composite-infographic.jpg"><source src="media/prime-composite-infographic.mp4" type="video/mp4"></video><h3>شرح بصري للعوامل</h3></article>
        <article class="media-card"><video controls preload="metadata" poster="media/classroom-prime-composite.jpg"><source src="media/classroom-prime-composite.mp4" type="video/mp4"></video><h3>الدرس داخل الصف</h3></article>
      </div>
      <div class="audio-card"><div><h3>استمعي إلى شرح الدرس</h3><p>تسجيل صوتي مرفق مع درس الأعداد الأولية والمركبة.</p></div><audio controls preload="none"><source src="media/prime-composite-lesson.mp3" type="audio/mpeg">متصفحك لا يدعم تشغيل الصوت.</audio></div>
    </section>` : ''}
    <section class="panel"><h2>شاهد وافهم</h2><ol>${item.steps.map(step=>`<li class="step">${step}</li>`).join('')}</ol>${workedExample(id)}</section>
    <aside class="panel tip"><h3>انتبه</h3><p>${item.tip}</p></aside>
    <section class="panel" id="activity"><h2>${item.activity}</h2><div id="activity-body"></div></section>
    <section class="panel" id="investigation"></section>
    <section class="panel" id="quiz"><h2>اختبار سريع</h2><div id="quiz-body"></div></section>
    <aside class="panel"><h2>بطاقة المراجعة</h2><p>${item.recap}</p></aside>
    <div class="actions">${id ? lessonLink(id-1,'الدرس السابق',true) : buttonLink('home','العودة للرئيسية',true)}${buttonLink(`lesson-${id+1}/activity`,item.activity,true)}${buttonLink(`lesson-${id+1}/investigation`,'نشاط تطبيقي',true)}${id<3 ? lessonLink(id+1,'الدرس التالي ←') : buttonLink('final','الاختبار الختامي ←')}</div>
  </article>`;
  setupGuide(item);
  [sortActivity, treeActivity, commonActivity, jumpActivity][id](document.querySelector('#activity-body'));
  mountInvestigation(id, document.querySelector('#investigation'));
  quiz(id);
  if (section) document.getElementById(section)?.scrollIntoView();
}

function setupGuide(item) {
  const sequence = [item.intro, ...item.steps, item.review];
  guideStep = 0;
  const text = document.querySelector('#guide-text');
  function speak() {
    if (!('speechSynthesis' in window)) { text.textContent = 'يمكنك قراءة خطوات الدرس هنا. ميزة الصوت غير متاحة في هذا المتصفح.'; return; }
    speechSynthesis.cancel();
    text.textContent = sequence[guideStep];
    const utterance = new SpeechSynthesisUtterance(sequence[guideStep]);
    utterance.lang = 'ar'; utterance.rate = 0.88;
    speechSynthesis.speak(utterance);
  }
  document.querySelector('#guide-play').onclick = speak;
  document.querySelector('#guide-next').onclick = () => { guideStep = (guideStep + 1) % sequence.length; speak(); };
  document.querySelector('#guide-stop').onclick = () => speechSynthesis.cancel();
}

function treeMarkup(node) {
  if (typeof node === 'number') return `<li><span class="node">${node}</span></li>`;
  return `<li><span class="node">${node[0]}</span><ul>${node.slice(1).map(treeMarkup).join('')}</ul></li>`;
}

function workedExample(id) {
  const [image, description] = [
    ['primes', 'للعدد 7 ترتيب واحد للبلاطات: صف من 7. للعدد 6 ترتيبان: صف من 6 أو صفّان من 3.'],
    ['factor-tree', 'تتفرع شجرة 24 إلى 4 و6. يتفرع 4 إلى 2 و2، ويتفرع 6 إلى 2 و3. حاصل ضرب الأطراف يساوي 24.'],
    ['common-factors', 'العوامل المشتركة للعددين 12 و18 هي 1 و2 و3 و6. أكبرها 6.'],
    ['common-multiples', 'قفزات 3 تمر بالنقاط 0 و3 و6 و9 و12، وقفزات 4 تمر بالنقاط 0 و4 و8 و12. أول نقطة مشتركة بعد الصفر هي 12.']
  ][id];
  const file = `images/${image}.png`;
  return `<figure class="infographic">
    <img src="${file}" width="1520" height="1080" alt="${description}">
    <figcaption><a href="${file}" download>تنزيل الإنفوجرافيك (PNG)</a></figcaption>
  </figure>`;
}

function sortActivity(target) {
  const values = [1,2,4,9,11,15,17,21];
  const groups = ['أولي','مركب','حالة خاصة'];
  const placed = new Map();
  let selected;
  target.innerHTML = `<p>اسحب البلاطة إلى السلة، أو اختر رقمًا ثم اختر سلة.</p><div class="chips" id="numbers">${values.map(n=>`<button class="chip" data-number="${n}" draggable="true" aria-pressed="false">${n}</button>`).join('')}</div><div class="baskets">${groups.map((g,i)=>`<button class="basket" data-group="${i}"><strong>${g}</strong><br><span></span></button>`).join('')}</div><p class="feedback" role="status"></p><button class="btn ghost" type="button">إعادة النشاط</button>`;
  const numbers = [...target.querySelectorAll('[data-number]')];
  const baskets = [...target.querySelectorAll('[data-group]')];
  const feedback = target.querySelector('.feedback');
  function choose(n) {
    selected = n;
    numbers.forEach(b=>b.setAttribute('aria-pressed', +b.dataset.number === n));
  }
  function place(group) {
    if (!selected || placed.has(selected)) {
      feedback.textContent = 'اختر بلاطة أولاً.';
      return;
    }
    const correct = selected === 1 ? 2 : [2,11,17].includes(selected) ? 0 : 1;
    feedback.classList.toggle('error', correct !== group);
    if (correct !== group) {
      feedback.textContent = selected === 1 ? 'للعدد 1 عامل واحد فقط. ابحث عن سلة الحالة الخاصة.' : 'جرّب عدّ عوامل البلاطة. الأولي له عاملان والمركب له أكثر من عاملين.';
      return;
    }
    placed.set(selected, group);
    numbers.find(b=>+b.dataset.number === selected).disabled = true;
    baskets[group].querySelector('span').textContent = [...placed].filter(([,g])=>g===group).map(([n])=>n).join('، ');
    choose(undefined);
    feedback.textContent = placed.size === values.length ? 'أحسنت! صنّفت البلاطات كلها.' : `صحيح! صنّفت ${placed.size} من ${values.length}.`;
    if (placed.size !== values.length) numbers.find(b=>!b.disabled)?.focus();
  }
  numbers.forEach(b=>{
    b.onclick = ()=>choose(+b.dataset.number);
    b.ondragstart = event=>{ event.dataTransfer.setData('text/plain',b.dataset.number); choose(+b.dataset.number); };
  });
  baskets.forEach(b=>{
    b.onclick = ()=>place(+b.dataset.group);
    b.ondragover = event=>event.preventDefault();
    b.ondrop = event=>{ event.preventDefault(); place(+b.dataset.group); };
  });
  target.querySelector('.btn').onclick = ()=>{ sortActivity(target); target.querySelector('button').focus(); };
}

function treeActivity(target) {
  let split;
  let complete = false;
  function render(message = '') {
    const pending = split?.[1] ?? 18;
    const model = complete ? [18,split[0],[pending,...(pending===9?[3,3]:[2,3])]] : split ? [18,...split] : 18;
    const choices = !split ? [[2,9],[3,6],[1,18],[4,5]] : pending===9 ? [[3,3],[1,9],[2,4]] : [[2,3],[1,6],[3,3]];
    target.innerHTML = `<p>حلّل 18. اختر عاملين أكبر من 1 لكل فرع مركب.</p><ul class="tree">${treeMarkup(model)}</ul>
      ${complete ? '' : `<p>فرّع العدد <strong>${pending}</strong></p><div class="chips">${choices.map(([a,b],i)=>`<button class="chip" data-pair="${i}"><bdi>${a} × ${b}</bdi></button>`).join('')}</div>`}
      <p class="feedback" role="status">${message}</p><button class="btn ghost">إعادة النشاط</button>`;
    target.querySelectorAll('[data-pair]').forEach(option=>option.onclick = ()=>{
      const [a,b] = choices[option.dataset.pair];
      if (a*b !== pending || a===1) {
        const feedback = target.querySelector('.feedback');
        feedback.classList.add('error');
        feedback.textContent = 'اختر عاملين أكبر من 1 حاصل ضربهما يساوي عدد الفرع.';
        return;
      }
      if (split) complete = true;
      else split = [a,b];
      render(complete ? 'أحسنت! أطراف الشجرة أولية، و18 = 2 × 3 × 3.' : `صحيح. العدد ${split[1]} مركب، فأكمل تفريعه.`);
      target.querySelector('button').focus();
    });
    target.querySelector('.btn').onclick = ()=>{ split = undefined; complete = false; render(); target.querySelector('button').focus(); };
  }
  render();
}

function commonActivity(target) {
  const common = [1,2,4];
  const selected = new Set();
  target.innerHTML = `<p>عوامل 8 · 1، 2، 4، 8</p><p>عوامل 12 · 1، 2، 3، 4، 6، 12</p><p>اضغط على العوامل الموجودة في القائمتين.</p>
    <div class="chips">${[1,2,3,4,6,8,12].map(n=>`<button class="chip" data-factor="${n}" aria-pressed="false">${n}</button>`).join('')}</div>
    <div class="demo"><strong>منطقة التقاطع</strong><div class="chips" id="intersection"></div></div><p class="feedback" role="status"></p><button class="btn ghost">إعادة النشاط</button>`;
  const feedback = target.querySelector('.feedback');
  const intersection = target.querySelector('#intersection');
  target.querySelectorAll('[data-factor]').forEach(b=>b.onclick = ()=>{
    const n = +b.dataset.factor;
    feedback.classList.toggle('error', !common.includes(n));
    if (!common.includes(n)) {
      feedback.textContent = `العدد ${n} لا يظهر في القائمتين معاً.`;
      return;
    }
    selected.add(n);
    b.setAttribute('aria-pressed','true');
    intersection.innerHTML = common.filter(v=>selected.has(v)).map(v=>`<button class="chip" data-common="${v}" aria-label="اختر ${v} عاملاً مشتركاً أكبر">${v}</button>`).join('');
    feedback.textContent = selected.size===3 ? 'الآن اختر أكبر بطاقة في منطقة التقاطع.' : 'صحيح! تابع البحث عن بقية العوامل المشتركة.';
    intersection.querySelectorAll('button').forEach(card=>card.onclick = ()=>{
      const correct = selected.size===3 && +card.dataset.common===4;
      feedback.classList.toggle('error',!correct);
      feedback.textContent = correct ? 'أحسنت! ع.م.أ للعددين 8 و12 يساوي 4.' : selected.size<3 ? 'اجمع كل العوامل المشتركة أولاً.' : 'اختر العدد الأكبر في منطقة التقاطع.';
    });
  });
  target.querySelector('.btn').onclick = ()=>{ commonActivity(target); target.querySelector('button').focus(); };
}

function jumpActivity(target) {
  let two = 0;
  let five = 0;
  target.innerHTML = `<p>حرّك القافزين من الصفر حتى تجد أول نقطة مشتركة موجبة.</p>
    <div class="track" aria-label="خط الأعداد من صفر إلى 30"></div>
    <div class="actions"><button class="btn ghost" data-jump="2">قفزة بمقدار 2</button><button class="btn ghost" data-jump="5">قفزة بمقدار 5</button><button class="btn ghost" id="restart-jumps">إعادة القفزات</button></div>
    <p class="feedback" role="status"></p>`;
  const track = target.querySelector('.track');
  const buttons = target.querySelectorAll('[data-jump]');
  function draw() {
    track.innerHTML = Array.from({length:31},(_,n)=>{
      const blue = n>0 && n<=two && n%2===0;
      const orange = n>0 && n<=five && n%5===0;
      const cls = blue && orange ? n===10 ? 'first' : 'both' : blue ? 'blue' : orange ? 'orange' : '';
      const detail = blue && orange ? '، مضاعف مشترك' : blue ? '، قفزة 2' : orange ? '، قفزة 5' : '';
      return `<span class="${cls}" aria-label="${n}${detail}">${n}</span>`;
    }).join('');
    buttons[0].disabled = two===30;
    buttons[1].disabled = five===30;
    target.querySelector('.feedback').textContent = `قفزات 2 وصلت إلى ${two}، وقفزات 5 إلى ${five}.` + (two>=10 && five>=10 ? ' أول نقطة مشتركة هي 10، إذن م.م.أ = 10.' : '');
  }
  buttons[0].onclick = ()=>{ two+=2; draw(); };
  buttons[1].onclick = ()=>{ five+=5; draw(); };
  target.querySelector('#restart-jumps').onclick = ()=>{ two = five = 0; draw(); };
  draw();
}

const practice = [
  ['هل 9 أولي أم مركب؟',['أولي','مركب'],1,'لـ 9 ثلاثة عوامل هي 1 و3 و9.'],
  ['أكمل الشجرة: إذا بدأت بـ 2 × 6 لتحليل 12، كيف تفرّع 6؟',['1 × 6','2 × 3'],1,'العددان 2 و3 أوليان وحاصل ضربهما 6.'],
  ['من بين 1 و2 و4، ما أكبر عامل مشترك للعددين 8 و12؟',['2','4'],1,'العدد 4 يقسم 8 و12، وهو أكبر من 1 و2.'],
  ['ما أول عدد موجب في القائمتين: 2، 4، 6، 8؛ و3، 6، 9؟',['3','6'],1,'تصل قفزات 2 وقفزات 3 لأول مرة إلى النقطة 6.']
];

function quiz(id) {
  const target = document.querySelector('#quiz-body');
  const item = lessons[id];
  let index = 0;
  let score = 0;
  function render() {
    if (index===item.questions.length) {
      progress.lessons[id] = { score };
      save();
      const next = id<3 ? lessonLink(id+1,'انتقل إلى الدرس التالي ←') : buttonLink('final','انتقل إلى الاختبار الختامي ←');
      target.innerHTML = `<h3 tabindex="-1">نتيجتك · ${score} من 5</h3><p>${score>=4 ? 'أتقنت المهارة. واصل رحلتك.' : item.review}</p><div class="actions">${score>=4 ? next : buttonLink(`lesson-${id+1}/activity`,'راجع النشاط')}<button class="btn ghost" id="retry-quiz">أعد الاختبار</button></div>`;
      target.querySelector('#retry-quiz').onclick = ()=>{ quiz(id); target.querySelector('h3').focus(); };
      return;
    }
    target.innerHTML = `<p class="subtle">السؤال ${index+1} من 5</p><div id="quiz-question"></div>`;
    ask(target.querySelector('#quiz-question'),item.questions[index],correct=>{
      if (correct) score++;
      index++;
      render();
      target.querySelector('h3').focus();
    },id);
  }
  render();
}

function ask(target, question, done, lessonId) {
  const [prompt, choices, correct, reason] = question;
  target.innerHTML = `<h3 tabindex="-1">${prompt}</h3><div class="options">${choices.map((choice,index)=>`<button class="choice" data-choice="${index}">${choice}</button>`).join('')}</div><p class="feedback" role="status"></p><div class="actions"></div>`;
  const options = [...target.querySelectorAll('.choice')];
  const feedback = target.querySelector('.feedback');
  const actions = target.querySelector('.actions');
  options.forEach(option=>option.onclick = ()=>{
    const right = +option.dataset.choice===correct;
    options.forEach(b=>b.disabled=true);
    options[correct].classList.add('correct');
    if (!right) option.classList.add('wrong');
    feedback.classList.toggle('error',!right);
    feedback.textContent = (right ? 'صحيح! ' : 'راجع الفكرة. ') + reason;
    const next = document.createElement('button');
    next.className = 'btn';
    next.textContent = right ? 'متابعة ←' : lessonId === undefined ? 'متابعة ←' : 'جرّب سؤالاً موجّهًا ←';
    actions.append(next);
    next.onclick = ()=>{
      if (!right && lessonId !== undefined) {
        ask(target,practice[lessonId],()=>done(false));
        target.querySelector('h3').focus();
      } else done(right);
    };
    next.focus();
  });
}

function finalExam() {
  app.innerHTML = `<article class="lesson"><a class="eyebrow" href="#home">مسار التعلّم</a><h1>الاختبار الختامي</h1>
    <p>أجب عن الأسئلة العشرة، ثم أرسل إجاباتك لتعرف نتيجتك والدروس التي تحتاج إلى مراجعة.</p>
    <form class="panel">${finalQuestions.map(([prompt,choices],id)=>`<fieldset><legend>${id+1}. ${prompt}</legend>${choices.map((option,index)=>`<label><input type="radio" name="q${id}" value="${index}" required>${option}</label>`).join('')}</fieldset>`).join('')}
    <button class="btn" type="submit">أرسل الإجابات</button></form><div id="result"></div></article>`;
  const form = app.querySelector('form');
  form.onsubmit = event=>{
    event.preventDefault();
    const entries = new FormData(form);
    const incorrect = finalQuestions.flatMap((q,i)=>Number(entries.get(`q${i}`))===q[2] ? [] : [i]);
    const score = finalQuestions.length - incorrect.length;
    progress.final = { score, incorrect };
    save();
    form.hidden = true;
    const result = document.querySelector('#result');
    result.innerHTML = resultMarkup(progress.final) + `<div class="actions"><button class="btn ghost" id="retry-final">أعد الاختبار</button>${buttonLink('progress','عرض تقدّمي',true)}</div>`;
    result.querySelector('#retry-final').onclick = ()=>{ finalExam(); app.querySelector('input').focus(); };
    result.querySelector('h2').focus();
  };
}

function resultMarkup(result) {
  const review = [...new Set(result.incorrect.flatMap(i=>finalQuestions[i][4]))].sort();
  return `<section class="panel"><h2 tabindex="-1">نتيجتك · ${result.score} من 10</h2>
    <p>${review.length ? 'أحسنت إكمال الاختبار. جرّب الأنشطة في الدروس المقترحة ثم أعد المحاولة.' : 'أحسنت! أجبت عن جميع الأسئلة إجابة صحيحة.'}</p>
    ${review.length ? `<h3 style="margin-top:15px">دروس للمراجعة</h3><ul>${review.map(id=>`<li><a class="eyebrow" href="#lesson-${id+1}/activity">${lessons[id].title} ←</a><p>${lessons[id].review}</p></li>`).join('')}</ul>
    <details><summary>راجع الأسئلة التي أخطأت فيها</summary><ol>${result.incorrect.map(i=>`<li value="${i+1}"><strong>${finalQuestions[i][0]}</strong><p>${finalQuestions[i][3]}</p></li>`).join('')}</ol></details>` : ''}</section>`;
}

function dashboard() {
  app.innerHTML = `<article class="lesson"><h1>تقدّمي</h1><section class="panel"><h2>إتقان الدروس</h2><p>حقق 4 إجابات صحيحة من 5 لإتقان الدرس. تُعرض نتيجة آخر محاولة لكل اختبار.</p><progress value="${mastered()}" max="4" aria-label="عدد الدروس المتقنة"></progress><p>${mastered()} من 4 دروس متقنة</p>
  <ul>${lessons.map((item,id)=>`<li class="step"><a class="eyebrow" href="#lesson-${id+1}">${item.title} ←</a><p>${progress.lessons[id] ? `${progress.lessons[id].score} من 5` : 'لم تُكمل الاختبار السريع بعد'}</p></li>`).join('')}</ul></section>
  ${progress.final ? resultMarkup(progress.final) : `<section class="panel"><h2>الاختبار الختامي</h2>${buttonLink('final','افتح الاختبار ←')}</section>`}</article>`;
}

const welcome = document.querySelector('#welcome');
const welcomeAudio = welcome.querySelector('audio');
const welcomePlay = welcome.querySelector('a');
const welcomeStatus = welcome.querySelector('[role="status"]');

function updateWelcomeLabel() {
  welcomePlay.textContent = welcomeAudio.paused ? '▶ تشغيل الترحيب' : 'إيقاف الترحيب مؤقتًا';
}
['play','pause','ended'].forEach(event=>welcomeAudio.addEventListener(event, updateWelcomeLabel));
welcomePlay.addEventListener('click', async event=>{
  event.preventDefault();
  welcomeStatus.textContent = '';
  if (!welcomeAudio.paused) {
    welcomeAudio.pause();
    return;
  }
  try {
    await welcomeAudio.play();
  } catch (error) {
    if (error.name!=='AbortError') welcomeStatus.textContent = 'تعذّر تشغيل الترحيب. حاولي مرة أخرى.';
  }
});

function route() {
  const [page,section] = (location.hash.slice(1) || 'home').split('/');
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  welcome.hidden = page !== 'home' && page !== 'welcome';
  if (welcome.hidden) welcomeAudio.pause();
  const match = /^lesson-([1-4])$/.exec(page);
  document.querySelectorAll('nav a').forEach(a=>{
    if (a.hash=== (['games','progress'].includes(page) ? '#' + page : '#home')) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0,0);
  if (match) lesson(Number(match[1])-1,section);
  else if (page==='final') finalExam();
  else if (page==='games') {
    if (/^[1-8]$/.test(section)) playGame(Number(section)-1);
    else gameHub();
  }
  else if (page==='progress') dashboard();
  else {
    home();
    if (page === 'welcome') welcome.scrollIntoView({ block: 'center' });
    if (section === 'goal' || section === 'path') {
      document.getElementById(`${section}-title`).focus({ preventScroll: true });
      document.getElementById(section).scrollIntoView();
    }
  }
}
addEventListener('hashchange',route);
route();
