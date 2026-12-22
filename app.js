const app = document.querySelector('#app');
const storageKey = 'number-lab-v1';
let progress = { lessons: {}, final: null, guidedCorrect: 0 };
let studentGrade = localStorage.getItem('number-lab-grade') || '5';
let studentName = localStorage.getItem('number-lab-student-name') || '';
let guideStep = 0;
const correctAnswerAudio = new Audio('audio/correct-answer.mp3');
correctAnswerAudio.preload = 'auto';
const incorrectAnswerAudio = new Audio('audio/incorrect-answer.mp3');
incorrectAnswerAudio.preload = 'auto';
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) progress = JSON.parse(saved);
} catch {}
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch {}
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function playIncorrectSound() {
  try {
    incorrectAnswerAudio.pause();
    incorrectAnswerAudio.currentTime = 0;
    incorrectAnswerAudio.play().catch(() => {});
  } catch {}
}

function celebrateCorrect(target, playSound = true) {
  const cheers = ['أحسنتِ!','رائع! إجابة ذكية!','ممتاز! واصلي التألق!','يا لها من إجابة رائعة!','أبدعتِ! خطوة أخرى نحو الإتقان!'];
  const cheer = cheers[Math.floor(Math.random()*cheers.length)];
  if (playSound) {
    try {
      correctAnswerAudio.pause();
      correctAnswerAudio.currentTime = 0;
      correctAnswerAudio.play().catch(() => {});
    } catch {}
  }
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return cheer;
  const host = target.closest('.panel') || target;
  host.classList.add('celebration-host');
  host.querySelectorAll(':scope > .balloon-burst').forEach(burst=>burst.remove());
  const burst = document.createElement('div');
  burst.className = 'balloon-burst';
  burst.setAttribute('aria-hidden','true');
  const colors = ['#e88976','#f0c956','#58a7a0','#a998c9','#75a77c','#e6a5c0'];
  const positions = [8,22,38,57,73,90];
  burst.innerHTML = colors.map((color,index)=>`<span class="balloon" style="--balloon:${color};--x:${positions[index]}%;--drift:${index%2?'-':'+'}${14+index*4}px;--delay:${index*65}ms"></span>`).join('');
  host.append(burst);
  setTimeout(()=>{burst.remove();if(!host.querySelector(':scope > .balloon-burst')) host.classList.remove('celebration-host');},2200);
  return cheer;
}

const buttonLink = (href, label, ghost = false) => `<a class="btn ${ghost ? 'ghost' : ''}" href="#${href}">${label}</a>`;
const lessonLink = (id, label, ghost = false) => buttonLink(`lesson-${id + 1}`, label, ghost);
const tiles = (rows, cols, color = '') => `<div class="tiles ${color}" style="--cols:${cols}" role="img" aria-label="${rows} صفوف، في كل صف ${cols} بلاطات">${'<i></i>'.repeat(rows * cols)}</div>`;
const mastered = () => lessons.filter((_, id) => (progress.lessons[id]?.firstScore ?? progress.lessons[id]?.score ?? 0) >= 4 && progress.lessons[id]?.activityCompleted).length;

function home() {
  const next = lessons.findIndex((_, id) => (progress.lessons[id]?.score ?? 0) < 4);
  app.innerHTML = `
    <section class="hero"><div class="hero-copy">
      <span class="eyebrow">وحدة الرياضيات · الصف الخامس والسادس</span>
      <h1>مختبر الأعداد<br>البصري</h1>
      <label class="grade-picker">أنا طالبة في الصف <select id="grade-picker" aria-label="اختاري صفك"><option value="5" ${studentGrade==='5'?'selected':''}>الخامس</option><option value="6" ${studentGrade==='6'?'selected':''}>السادس</option></select></label>
      <label class="student-name-field">اسم الطالبة<input id="student-name" type="text" maxlength="60" autocomplete="name" placeholder="اكتبي اسمك قبل البدء" value="${escapeHTML(studentName)}" aria-describedby="student-name-status"></label>
      <p id="student-name-status" class="student-name-status" aria-live="polite">${studentName ? `أهلًا ${escapeHTML(studentName)}! سيظهر اسمك على شهادة الإنجاز.` : 'اكتبي اسمك قبل بدء رحلة التعلّم.'}</p>
      <dl class="hero-credits">
        <div><dt>تصميم</dt><dd>أ. سندس محمد أبولبن</dd></div>
        <div><dt>إشراف</dt><dd>أ.د. مجدي سعيد عقل</dd></div>
      </dl>
      <p>رتّب البلاطات، وابنِ شجرة العوامل، واتبع القفزات على خط الأعداد. اكتشف نظرية الأعداد عبر أربعة دروس تفاعلية.</p>
      <div class="actions">${next < 0 ? buttonLink('final', 'انتقل إلى الاختبار الختامي ←') : Object.keys(progress.lessons).length ? lessonLink(next, 'تابع التعلّم ←') : buttonLink('home/goal', 'تعرّف إلى هدف الموقع ↓')}${buttonLink('progress','عرض تقدّمي', true)}</div>
    </div><div class="art" aria-label="معلمة رياضيات وبطاقات تمثّل الأعداد" role="group">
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
      <figure class="student-story"><img src="images/study-partners.jpg" alt="طالب وطالبة يتعاونان في حل مسائل الرياضيات" loading="lazy"><figcaption><strong>التعلّم أجمل معًا</strong><span>ناقشي الفكرة، جرّبي الحل، واكتشفي نمط الأعداد مع زميلك.</span></figcaption></figure>
      <div class="actions">${buttonLink('home/path','انتقل إلى مسار الدروس ←')}</div>
    </section>
    <section id="path" aria-labelledby="path-title"><div class="headline"><div><h2 id="path-title" tabindex="-1">مسار التعلّم</h2><p>أربعة دروس في نظرية الأعداد</p></div><strong>${mastered()} من 4 دروس متقنة</strong></div>
    <div class="grid">${lessons.map((item,id) => `<a class="card" href="#lesson-${id+1}"><span class="mark" aria-hidden="true">${item.icon}</span><h3>${item.title}</h3><p>${item.description}</p><span class="more">${(progress.lessons[id]?.score ?? 0) >= 4 ? 'تم الإتقان · راجع الدرس' : 'افتح الدرس'} ←</span></a>`).join('')}</div></section>
    <section class="final-banner"><div><h3>اختبار تمهيدي اختياري</h3><p class="subtle">أربعة أسئلة تساعدك على اختيار نقطة البداية.</p></div>${buttonLink('placement','ابدأ الاختبار التمهيدي ←',true)}</section>
    <section class="final-banner"><div><h3>ساحة الألعاب والألغاز</h3><p class="subtle">ثمانية أنشطة جديدة في العوامل والمضاعفات والأعداد الأولية.</p></div>${buttonLink('games','افتح ساحة الألعاب ←')}</section>
    <section class="final-banner"><div><h3>الاختبار الختامي</h3><p class="subtle">10 أسئلة تحدّد الدروس التي تحتاج إلى مراجعة.</p></div>${buttonLink('final','افتح الاختبار ←',true)}</section>
    <section class="final-banner"><div><h3>للمعلمة</h3><p class="subtle">مخرجات التعلم، مسار الحصة، وأخطاء شائعة للملاحظة.</p></div>${buttonLink('teacher','افتح دليل المعلمة ←',true)}</section>`;
  app.querySelector('.hero-credits').after(welcome);
  app.querySelector('#grade-picker').onchange = event => { studentGrade = event.target.value; localStorage.setItem('number-lab-grade', studentGrade); };
  app.querySelector('#student-name').oninput = event => {
    studentName = event.target.value.trim();
    localStorage.setItem('number-lab-student-name', studentName);
    app.querySelector('#student-name-status').textContent = studentName ? `أهلًا ${studentName}! سيظهر اسمك على شهادة الإنجاز.` : 'اكتبي اسمك قبل بدء رحلة التعلّم.';
  };
}

function lesson(id, section) {
  const item = lessons[id];
  app.innerHTML = `<article class="lesson">
    <a class="eyebrow" href="#home">مسار التعلّم</a> <span class="subtle">/ الدرس ${id+1} من 4</span>
    <h1>${item.title}</h1>
    <section class="guide-card" aria-label="التوجيه الصوتي"><p>رحلتك للصف ${studentGrade} · ${item.description}</p><div class="actions"><button class="btn" id="guide-play" type="button">استمعي للتوجيه</button><button class="btn ghost" id="guide-next" type="button">الخطوة التالية</button><button class="btn ghost" id="guide-stop" type="button">إيقاف الصوت</button></div>${id === 0 ? '<audio class="guide-recording" id="guide-recording" controls preload="none" aria-label="التسجيل الصوتي لتوجيه الدرس الأول"><source src="audio/lesson-one-guidance.mp3" type="audio/mpeg">متصفحك لا يدعم تشغيل الصوت.</audio>' : ''}<p id="guide-text" class="feedback" aria-live="polite"></p></section>
    <div class="actions">${buttonLink(`lesson-${id+1}/activity`,'جرّب النشاط',true)}${buttonLink(`lesson-${id+1}/quiz`,'اذهب إلى الاختبار',true)}</div>
    <section class="panel outcomes"><h2>ستتعلم في هذا الدرس أن</h2><ul>${item.outcomes.map(outcome=>`<li>${outcome}</li>`).join('')}</ul></section>
    <section class="panel intro"><h2>لماذا نتعلّم؟</h2><p>${item.intro}</p></section>
    <figure class="student-story lesson-students"><img src="images/study-partners.jpg" alt="طالب وطالبة يتعاونان في تعلّم الرياضيات" loading="lazy"><figcaption><strong>اكتشفا الفكرة معًا</strong><span>ناقشا المثال، جرّبا النشاط، ثم اشرحا لبعضكما كيف وصلتما إلى الحل.</span></figcaption></figure>
    ${id === 0 ? `<section class="panel media-library" aria-labelledby="prime-media-title">
      <h2 id="prime-media-title">شاهدي واكتشفي</h2>
      <p>اختاري مقطعًا، راقبي الأمثلة، ثم جرّبي تصنيف الأعداد بنفسك.</p>
      <div class="video-gallery">
        <article class="media-card"><video controls preload="metadata" poster="media/prime-composite-challenge.jpg"><source src="media/prime-composite-challenge.mp4" type="video/mp4"></video><h3>تحدّي العدد الأولي والمركب</h3></article>
        <article class="media-card"><video controls preload="metadata" poster="media/prime-composite-infographic.jpg"><source src="media/prime-composite-infographic.mp4" type="video/mp4"></video><h3>شرح بصري للعوامل</h3></article>
        <article class="media-card"><video controls preload="metadata" poster="media/classroom-prime-composite.jpg"><source src="media/classroom-prime-composite.mp4" type="video/mp4"></video><h3>الدرس داخل الصف</h3></article>
        <article class="media-card"><video controls preload="metadata" poster="media/prime-number-puzzle-poster.jpg"><source src="media/prime-number-puzzle.mp4" type="video/mp4">متصفحك لا يدعم تشغيل الفيديو.</video><h3>لغز الأعداد الأولية الكبير</h3><p class="media-caption">تحدٍّ مرئي لاكتشاف خصائص الأعداد الأولية.</p></article>
      </div>
      <div class="audio-card"><div><h3>استمعي إلى شرح الدرس</h3><p>تسجيل صوتي مرفق مع درس الأعداد الأولية والمركبة.</p></div><audio controls preload="none"><source src="media/prime-composite-lesson.mp3" type="audio/mpeg">متصفحك لا يدعم تشغيل الصوت.</audio></div>
    </section>` : ''}
    ${id === 1 ? `<section class="panel media-library" aria-labelledby="factorization-media-title">
      <h2 id="factorization-media-title">شاهدي التحليل خطوة بخطوة</h2>
      <p>تابعي الشرح المرئي، ثم ابنِي شجرة عوامل بنفسك.</p>
      <div class="video-gallery"><article class="media-card"><video controls preload="metadata" poster="media/prime-factorization-poster.jpg"><source src="media/prime-factorization.mp4" type="video/mp4">متصفحك لا يدعم تشغيل الفيديو.</video><h3>التحليل إلى العوامل الأولية</h3><p class="media-caption">شرح مرئي لمفهوم التحليل إلى العوامل الأولية.</p></article></div>
    </section>` : ''}
    ${id === 3 ? `<section class="panel media-library" aria-labelledby="lcm-media-title">
      <h2 id="lcm-media-title">شاهدي المضاعفات في مواعيدنا</h2>
      <p>تابعي كيف يساعد المضاعف المشترك الأصغر في معرفة أول موعد تتزامن فيه الأحداث المتكررة.</p>
      <div class="video-gallery"><article class="media-card vertical"><video controls preload="metadata" poster="media/lcm-schedules-poster.jpg"><source src="media/lcm-schedules.mp4" type="video/mp4">متصفحك لا يدعم تشغيل الفيديو.</video><h3>كيف يضبط م.م.أ مواعيدنا؟</h3><p class="media-caption">مثال بصري على تزامن المواعيد المتكررة.</p></article></div>
    </section>` : ''}
    <section class="panel"><h2>شاهد وافهم</h2><ol>${item.steps.map(step=>`<li class="step">${step}</li>`).join('')}</ol>${workedExample(id)}</section>
    <aside class="panel tip"><h3>انتبه</h3><p>${item.tip}</p></aside>
    <section class="panel" id="activity"><h2>${item.activity}</h2><div id="activity-body"></div><label class="activity-complete"><input type="checkbox" id="activity-done"> جرّبت النشاط وأنهيته</label></section>
    <section class="panel" id="investigation"></section>
    <section class="panel" id="quiz"><h2>اختبار سريع</h2><div id="quiz-body"></div></section>
    <aside class="panel"><h2>بطاقة المراجعة</h2><p>${item.recap}</p></aside>
    <div class="actions">${id ? lessonLink(id-1,'الدرس السابق',true) : buttonLink('home','العودة للرئيسية',true)}${buttonLink(`lesson-${id+1}/activity`,item.activity,true)}${buttonLink(`lesson-${id+1}/investigation`,'نشاط تطبيقي',true)}${id<3 ? lessonLink(id+1,'الدرس التالي ←') : buttonLink('final','الاختبار الختامي ←')}</div>
  </article>`;
  setupGuide(item);
  document.querySelector('#activity-done').checked = Boolean(progress.lessons[id]?.activityCompleted);
  document.querySelector('#activity-done').onchange = event => { progress.lessons[id] = { ...(progress.lessons[id] ?? {}), activityCompleted: event.target.checked }; save(); quiz(id); };
  [sortActivity, treeActivity, commonActivity, jumpActivity][id](document.querySelector('#activity-body'));
  mountInvestigation(id, document.querySelector('#investigation'));
  quiz(id);
  if (section) document.getElementById(section)?.scrollIntoView();
}

function setupGuide(item) {
  const sequence = [item.intro, ...item.steps, item.review];
  guideStep = 0;
  const text = document.querySelector('#guide-text');
  const recording = document.querySelector('#guide-recording');
  function speak() {
    if (recording && guideStep === 0) {
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      text.textContent = sequence[guideStep];
      recording.currentTime = 0;
      recording.play().catch(() => { text.textContent = 'تعذّر تشغيل التسجيل. يمكنك استخدام مشغّل الصوت الظاهر هنا.'; });
      return;
    }
    if (!('speechSynthesis' in window)) { text.textContent = 'يمكنك قراءة خطوات الدرس هنا. ميزة الصوت غير متاحة في هذا المتصفح.'; return; }
    speechSynthesis.cancel();
    text.textContent = sequence[guideStep];
    const utterance = new SpeechSynthesisUtterance(sequence[guideStep]);
    utterance.lang = 'ar'; utterance.rate = 0.88;
    speechSynthesis.speak(utterance);
  }
  document.querySelector('#guide-play').onclick = speak;
  document.querySelector('#guide-next').onclick = () => { recording?.pause(); guideStep = (guideStep + 1) % sequence.length; speak(); };
  document.querySelector('#guide-stop').onclick = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); recording?.pause(); };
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
      playIncorrectSound();
      feedback.textContent = selected === 1 ? 'للعدد 1 عامل واحد فقط. ابحث عن سلة الحالة الخاصة.' : 'جرّب عدّ عوامل البلاطة. الأولي له عاملان والمركب له أكثر من عاملين.';
      return;
    }
    placed.set(selected, group);
    numbers.find(b=>+b.dataset.number === selected).disabled = true;
    baskets[group].querySelector('span').textContent = [...placed].filter(([,g])=>g===group).map(([n])=>n).join('، ');
    choose(undefined);
    feedback.textContent = (placed.size === values.length ? 'صنّفتِ البلاطات كلها. ' : `صحيح! صنّفتِ ${placed.size} من ${values.length}. `) + celebrateCorrect(target);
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
  function render(message = '', correctAnswer = false) {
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
        playIncorrectSound();
        feedback.classList.add('error');
        feedback.textContent = 'اختر عاملين أكبر من 1 حاصل ضربهما يساوي عدد الفرع.';
        return;
      }
      if (split) complete = true;
      else split = [a,b];
      render(complete ? 'أطراف الشجرة أولية، و18 = 2 × 3 × 3.' : `صحيح. العدد ${split[1]} مركب، فأكمل تفريعه.`,true);
      if(correctAnswer) target.querySelector('.feedback').textContent += ' ' + celebrateCorrect(target);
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
      playIncorrectSound();
      feedback.textContent = `العدد ${n} لا يظهر في القائمتين معاً.`;
      return;
    }
    selected.add(n);
    b.setAttribute('aria-pressed','true');
    intersection.innerHTML = common.filter(v=>selected.has(v)).map(v=>`<button class="chip" data-common="${v}" aria-label="اختر ${v} عاملاً مشتركاً أكبر">${v}</button>`).join('');
    feedback.textContent = (selected.size===3 ? 'صحيح! الآن اختر أكبر بطاقة في منطقة التقاطع.' : 'صحيح! تابع البحث عن بقية العوامل المشتركة.') + ' ' + celebrateCorrect(target);
    intersection.querySelectorAll('button').forEach(card=>card.onclick = ()=>{
      const correct = selected.size===3 && +card.dataset.common===4;
      feedback.classList.toggle('error',!correct);
      feedback.textContent = correct ? 'أحسنت! ع.م.أ للعددين 8 و12 يساوي 4.' : selected.size<3 ? 'اجمع كل العوامل المشتركة أولاً.' : 'اختر العدد الأكبر في منطقة التقاطع.';
      if(correct) feedback.textContent += ' ' + celebrateCorrect(target);
      else playIncorrectSound();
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
      target.querySelector('.feedback').textContent = `قفزات 2 وصلت إلى ${two}، وقفزات 5 إلى ${five}.` + (two>=10 && five>=10 ? ' أوقف القفزات، واكتب أول نقطة مشتركة في المربع للتحقق.' : '');
  }
  buttons[0].onclick = ()=>{ two+=2; draw(); };
  buttons[1].onclick = ()=>{ five+=5; draw(); };
  target.querySelector('#restart-jumps').onclick = ()=>{ two = five = 0; draw(); };
  draw();
}

const practice = [
  [
    ['هل 9 أولي أم مركب؟',['أولي','مركب','حالة خاصة','زوجي'],1,'للعدد 9 العوامل 1 و3 و9.'],
    ['أي عدد أولي؟',['21','25','29','33'],2,'لا يقبل 29 القسمة إلا على 1 و29.'],
    ['كم عاملًا للعدد 15؟',['عاملان','3 عوامل','4 عوامل','عامل واحد'],2,'عوامل 15 هي 1 و3 و5 و15.']
  ],
  [
    ['حلّل 18 إلى عوامل أولية.',['2 × 9','2 × 3 × 3','3 × 6','1 × 18'],1,'واصل تحليل 9 إلى 3 × 3.'],
    ['أي عامل يحتاج إلى تحليل في 2 × 15؟',['2','15','كلاهما','لا واحد منهما'],1,'15 عدد مركب، ويساوي 3 × 5.'],
    ['ما التحليل الأولي للعدد 28؟',['4 × 7','2 × 2 × 7','2 × 14','1 × 28'],1,'حلّل 4 إلى 2 × 2.']
  ],
  [
    ['ما ع.م.أ للعددين 9 و15؟',['2','3','5','45'],1,'العامل 3 يقسم العددين، وهو الأكبر المشترك.'],
    ['ما ع.م.أ للعددين 16 و20؟',['2','4','8','80'],1,'أكبر عامل مشترك بينهما هو 4.'],
    ['ما أكبر عدد من السلال لتوزيع 12 برتقالة و18 ليمونة بالتساوي؟',['2','3','6','12'],2,'6 أكبر عدد يقسم 12 و18 دون باقٍ.']
  ],
  [
    ['ما م.م.أ للعددين 3 و7؟',['10','14','21','28'],2,'أول مضاعف مشترك موجب هو 21.'],
    ['ما م.م.أ للعددين 4 و10؟',['14','20','30','40'],1,'20 أصغر عدد يقبل القسمة على 4 و10.'],
    ['حافلة تنطلق كل 6 دقائق وأخرى كل 8 دقائق. متى تلتقيان عند المحطة؟',['14 دقيقة','18 دقيقة','24 دقيقة','48 دقيقة'],2,'أصغر مضاعف مشترك موجب لـ6 و8 هو 24.']
  ]
];
function shuffle(items) {
  const result = [...items];
  for (let i=result.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
function prepareQuestion(question) {
  const [prompt, choices, correct, reason] = question;
  const options=shuffle(choices.map((text,index)=>({text,correct:index===correct})));
  return [prompt, options.map(option=>option.text), options.findIndex(option=>option.correct), reason];
}
function quiz(id) {
  const target = document.querySelector('#quiz-body');
  const item = lessons[id];
  const record = progress.lessons[id] ?? {};
  if (!record.activityCompleted) {
    target.innerHTML = '<p>جرّب نشاط الدرس أولًا، ثم ضع علامة إكماله لفتح الاختبار.</p><div class="actions"><a class="btn" href="#lesson-' + (id+1) + '/activity">اذهب إلى النشاط</a></div>';
    return;
  }
  const previous = record.lastQuestions ?? [];
  const freshPool = item.questions.filter(question=>!previous.includes(question[0]));
  const selected = shuffle(freshPool.length>=5 ? freshPool : item.questions).slice(0,5).map(prepareQuestion);
  const used = selected.map(question=>question[0]);
  let index=0;
  let firstScore=0;
  function render() {
    if (index===selected.length) {
      const previousAttempts=record.attempts ?? [];
      progress.lessons[id] = { ...record, score:firstScore, firstScore, attempts:[...previousAttempts,firstScore], lastQuestions:used, activityCompleted:true };
      save();
      const passed=firstScore>=4;
      const next=id<3?lessonLink(id+1,'انتقل إلى الدرس التالي ←'):buttonLink('final','انتقل إلى الاختبار الختامي ←');
      target.innerHTML='<h3 tabindex="-1">نتيجتك في المحاولة الأولى · '+firstScore+' من 5</h3><p>'+(passed?'أتقنت المهارة. أحسنت!':'أكملت الاختبار. راجع النشاط ثم حاول بأسئلة جديدة.')+'</p><div class="actions">'+(passed?next:buttonLink('lesson-'+(id+1)+'/activity','راجع النشاط'))+'<button class="btn ghost" id="retry-quiz">محاولة جديدة بأسئلة مختلفة</button></div>';
      target.querySelector('#retry-quiz').onclick=()=>quiz(id);
      return;
    }
    target.innerHTML='<p class="subtle">السؤال '+(index+1)+' من 5</p><div id="quiz-question"></div>';
    ask(target.querySelector('#quiz-question'),selected[index],(firstTry, guidedCorrect)=>{
      if(firstTry) firstScore++;
      index++;
      render();
      target.querySelector('h3')?.focus();
    },id);
  }
  render();
}
function ask(target, question, done, lessonId) {
  const [prompt,choices,correct,reason]=question;
  let attempts=0;
  function renderQuestion() {
    target.innerHTML='<h3 tabindex="-1">'+prompt+'</h3><div class="options">'+choices.map((choice,index)=>'<button class="choice" data-choice="'+index+'">'+choice+'</button>').join('')+'</div><p class="feedback" role="status"></p><div class="actions"></div>';
    const options=[...target.querySelectorAll('.choice')];
    const feedback=target.querySelector('.feedback');
    const actions=target.querySelector('.actions');
    options.forEach(option=>option.onclick=()=>{
      const right=Number(option.dataset.choice)===correct;
      attempts++;
      options.forEach(button=>button.disabled=true);
      feedback.classList.toggle('error',!right);
      if(right) {
        const cheer=celebrateCorrect(target);
        if(attempts===1) feedback.textContent='إجابة صحيحة! '+reason+' '+cheer;
        else feedback.textContent='وصلت إلى الإجابة بعد التلميح. '+reason+' '+cheer;
        const next=document.createElement('button');
        next.className='btn'; next.textContent='متابعة ←'; actions.append(next);
        next.onclick=()=>done(attempts===1,false);
      } else if(attempts===1) {
        playIncorrectSound();
        const hints=['فكّر في عدد العوامل، وتذكّر أن للعدد 1 حالة خاصة.','واصل تفريع العامل المركب حتى تصبح جميع النهايات أعدادًا أولية.','العامل يقسم العدد دون باقٍ؛ ابحث عن الأكبر المشترك.','اكتب المضاعفات المشتركة الموجبة وابحث عن أولها.'];
        feedback.textContent='تلميح: '+(hints[lessonId] ?? 'اقرأ المطلوب مرة أخرى، واستبعد الخيارات التي لا توافق المفهوم.')+' حاول مرة ثانية.';
        options.forEach(button=>button.disabled=false);
      } else {
        playIncorrectSound();
        options[correct].classList.add('correct');
        feedback.textContent='الإجابة الصحيحة: '+choices[correct]+'. '+reason;
        const next=document.createElement('button');
        next.className='btn'; next.textContent=lessonId===undefined?'متابعة ←':'انتقل إلى سؤال موجّه ←'; actions.append(next);
        next.onclick=()=>{
          if(lessonId!==undefined) startPractice(target,lessonId,()=>done(false,true));
          else done(false,false);
        };
      }
    });
  }
  renderQuestion();
}
function startPractice(target,lessonId,complete) {
  const questions=practice[lessonId];
  const index=(progress.lessons[lessonId]?.guidedIndex??0)%questions.length;
  const question=prepareQuestion(questions[index]);
  ask(target,question,(correct)=>{
    progress.lessons[lessonId]??={};
    progress.lessons[lessonId].guidedIndex=index+1;
    if(correct) progress.guidedCorrect=(progress.guidedCorrect??0)+1;
    save();
    complete();
  });
}

function placementTest() {
  const questions=lessons.map((lesson,id)=>({id,question:lesson.questions[0]}));
  app.innerHTML='<article class="lesson"><h1>اختبار تمهيدي</h1><p>أجيبي عن سؤال واحد في كل مهارة لتختاري الدرس المناسب.</p><form class="panel">'+questions.map(({question},i)=>'<fieldset><legend>'+(i+1)+'. '+question[0]+'</legend>'+question[1].map((choice,j)=>'<label><input type="radio" name="p'+i+'" value="'+j+'" required>'+choice+'</label>').join('')+'</fieldset>').join('')+'<div class="actions"><button class="btn" type="submit">اعرضي اقتراح المراجعة</button><a class="btn ghost" href="#home/path">تخطّي الاختبار</a></div></form><div id="placement-result"></div></article>';
  const form=app.querySelector('form');
  form.onsubmit=event=>{
    event.preventDefault();
    const data=new FormData(form);
    const missed=questions.filter(({id,question},i)=>Number(data.get('p'+i))!==question[2]).map(entry=>entry.id);
    const suggested=missed.length?missed:[0,1,2,3];
    const output=app.querySelector('#placement-result');
    output.innerHTML='<section class="panel"><h2>مسار البداية المقترح</h2><p>'+(missed.length?'ابدئي بمراجعة المهارات التي تحتاج إلى تدريب:':'إجاباتك صحيحة. يمكنك بدء الرحلة من الدرس الأول أو مراجعة المهارات الأربع:')+'</p><ul>'+suggested.map(id=>'<li>'+lessonLink(id,lessons[id].title+' ←')+'</li>').join('')+'</ul></section>';
    decorateStudentSections();
    const correctCount=questions.length-missed.length;
    if(correctCount) output.querySelector('.panel').querySelector('p').textContent+=' '+celebrateCorrect(output.querySelector('.panel'), !missed.length);
    if(missed.length) playIncorrectSound();
    form.hidden=true;
  };
}

function finalExam() {
  const shuffledQuestions = shuffle(finalQuestions.map((question, original) => ({question, original})));
  app.innerHTML = `<article class="lesson"><a class="eyebrow" href="#home">مسار التعلّم</a><h1>الاختبار الختامي</h1>
    <p>أجيبي عن الأسئلة العشرة، ثم أرسلي إجاباتك لتعرفي نتيجتك والدروس التي تحتاجين إلى مراجعة.</p>
    <form class="panel">${shuffledQuestions.map(({question,original},id)=>{const [prompt,choices]=question; return `<fieldset><legend>${id+1}. ${prompt}</legend>${shuffle(choices.map((option,index)=>({option,index}))).map(({option,index})=>`<label><input type="radio" name="q${original}" value="${index}" required>${option}</label>`).join('')}</fieldset>`}).join('')}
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
    result.innerHTML = resultMarkup(progress.final) + `<div class="actions certificate-actions"><button class="btn ghost" id="retry-final">أعد الاختبار</button>${buttonLink('certificate','شاهدي شهادة الإنجاز ←')}${buttonLink('progress','عرض تقدّمي',true)}</div>`;
    decorateStudentSections();
    if(score) result.querySelector('.panel p').textContent+=' '+celebrateCorrect(result.querySelector('.panel'), !incorrect.length);
    if(incorrect.length) playIncorrectSound();
    result.querySelector('#retry-final').onclick = ()=>{ finalExam(); app.querySelector('input').focus(); };
    result.querySelector('h2').focus();
  };
}

function certificate() {
  if (!progress.final) {
    app.innerHTML = `<article class="lesson"><h1>شهادة الإنجاز</h1><section class="panel"><p>أكملي الاختبار الختامي أولًا لإصدار شهادتك.</p><div class="actions">${buttonLink('final','ابدئي الاختبار الختامي ←')}</div></section></article>`;
    return;
  }
  const score = progress.final.score;
  const level = score >= 9 ? 'متألقة في نظرية الأعداد' : score >= 7 ? 'متمكّنة' : score >= 5 ? 'متقدمة في التعلّم' : 'مثابرة في بداية الطريق';
  const date = new Intl.DateTimeFormat('ar', { year:'numeric', month:'long', day:'numeric' }).format(new Date());
  app.innerHTML = `<article class="lesson certificate-page"><section class="certificate panel" aria-labelledby="certificate-title">
    <div class="certificate-copy"><p class="certificate-brand">مختبر الأعداد البصري · شهادة إنجاز</p><h1 id="certificate-title">شهادة إنجاز</h1><p>تُمنح للطالبة</p><strong class="certificate-name">${escapeHTML(studentName)}</strong><p>لإكمالها وحدة نظرية الأعداد وإظهارها فهمًا للأعداد الأولية والعوامل والمضاعفات.</p><div class="certificate-level"><span>المستوى المحقّق</span><strong>${level}</strong></div><p class="certificate-score">النتيجة: <b>${score} من 10</b></p><p class="certificate-date">التاريخ: ${date}</p></div>
    <figure class="certificate-teacher"><img src="images/math-teacher.jpg" alt="معلمة الرياضيات واقفة أمام السبورة"><figcaption>معلمة الرياضيات</figcaption></figure>
    <div class="actions certificate-actions"><button id="print-certificate" class="btn" type="button">اطبعي الشهادة</button>${buttonLink('progress','عرض التقدّم',true)}${buttonLink('home','العودة للرئيسية',true)}</div>
  </section></article>`;
  app.querySelector('#print-certificate').onclick = () => window.print();
}

function resultMarkup(result) {
  const review = [...new Set(result.incorrect.flatMap(i=>finalQuestions[i][4]))].sort();
  return `<section class="panel"><h2 tabindex="-1">نتيجتك · ${result.score} من 10</h2>
    <p>${result.score < 5 ? 'نتيجتك أقل من 5 إجابات صحيحة. لا تقلقي؛ راجعي الدروس المقترحة وجرّبي من جديد.' : review.length ? 'أحسنتِ! راجعي الدروس المقترحة لتثبيت ما تعلّمتِه.' : 'أحسنتِ! أجبتِ عن جميع الأسئلة إجابة صحيحة.'}</p>
    ${review.length ? `<h3 style="margin-top:15px">دروس للمراجعة</h3><ul>${review.map(id=>`<li><a class="eyebrow" href="#lesson-${id+1}/activity">${lessons[id].title} ←</a><p>${lessons[id].review}</p></li>`).join('')}</ul>
    <details><summary>راجع الأسئلة التي أخطأت فيها</summary><ol>${result.incorrect.map(i=>`<li value="${i+1}"><strong>${finalQuestions[i][0]}</strong><p>${finalQuestions[i][3]}</p></li>`).join('')}</ol></details>` : ''}</section>`;
}

function dashboard() {
  app.innerHTML = `<article class="lesson"><h1>تقدّمي</h1><section class="panel"><h2>إتقان الدروس</h2><p>حقق 4 إجابات صحيحة من 5 لإتقان الدرس. تُحتسب المهارة من المحاولة الأولى بأسئلة متبدّلة، بعد إكمال نشاط الدرس.</p><progress value="${mastered()}" max="4" aria-label="عدد الدروس المتقنة"></progress><p>${mastered()} من 4 دروس متقنة</p>
  <ul>${lessons.map((item,id)=>`<li class="step"><a class="eyebrow" href="#lesson-${id+1}">${item.title} ←</a><p>${progress.lessons[id] ? `${progress.lessons[id].score} من 5` : 'لم تُكمل الاختبار السريع بعد'}</p></li>`).join('')}</ul><p>الإجابات الصحيحة في الأسئلة الموجّهة: ${progress.guidedCorrect ?? 0}</p></section>
  ${progress.final ? resultMarkup(progress.final) + `<div class="actions">${buttonLink('certificate','شاهدي شهادة الإنجاز ←')}</div>` : `<section class="panel"><h2>الاختبار الختامي</h2>${buttonLink('final','افتح الاختبار ←')}</section>`}</article>`;
}

function teacherGuide() {
  app.innerHTML = `<article class="lesson"><a class="eyebrow" href="#home">مسار التعلّم</a><h1>دليل المعلمة</h1>
    <section class="panel"><h2>مخرجات الوحدة</h2><ul>${lessons.map(item=>`<li class="step">${item.outcomes[0]}</li>`).join('')}</ul></section>
    <section class="panel"><h2>مسار مقترح للحصة</h2><ol><li class="step">ابدئي بسؤال الاستكشاف والصورة التعليمية، واتركي للطالبات وقتًا لتوقّع الإجابة.</li><li class="step">نفّذن النشاط الرقمي أو العملي في أزواج، واطلبي تفسير ما تغيّر عند تحريك العناصر.</li><li class="step">افتحي الاختبار بعد إكمال النشاط. تلميح المحاولة الأولى يتيح إعادة التفكير قبل كشف الإجابة.</li><li class="step">استخدمي تقرير التقدم والأسئلة الموجّهة لتحديد مهارة المراجعة أو الانتقال لتحدي إثرائي.</li></ol></section>
    <section class="panel"><h2>التمايز بين الصفين</h2><p>اختاري الصف من القائمة الرئيسية. للصف الخامس يعرض النشاط العملي خيارين أساسيين، وللصف السادس تظهر قيم إضافية للتوسّع والتحدي.</p></section>
    <section class="panel"><h2>أخطاء شائعة للملاحظة</h2><ul><li>تصنيف العدد 1 على أنه أولي.</li><li>التوقف عند عامل مركب في شجرة العوامل.</li><li>اختيار أكبر عامل بدلًا من أكبر عامل مشترك، أو الخلط بين العامل والمضاعف.</li><li>اعتبار الصفر أول مضاعف مشترك موجب.</li></ul></section>
    <div class="actions">${buttonLink('home/path','افتح مسار الدروس ←')}</div></article>`;
}

function decorateStudentSections() {
  app.querySelectorAll('.panel').forEach(panel => {
    if (panel.classList.contains('certificate')) return;
    if (panel.querySelector(':scope > .student-section-image')) return;
    const image = document.createElement('img');
    image.className = 'student-section-image';
    image.src = 'images/study-partners.jpg';
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.loading = 'lazy';
    panel.append(image);
  });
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
    if (error.name!=='AbortError') welcomeStatus.textContent = 'تعذّر تشغيل الترحيب. حاول مرة أخرى.';
  }
});

function route() {
  const [page,section] = (location.hash.slice(1) || 'home').split('/');
  if (!['home','welcome'].includes(page) && !studentName.trim()) {
    location.hash = '#home';
    return;
  }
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
  else if (page==='certificate') certificate();
  else if (page==='final') finalExam();
  else if (page==='placement') placementTest();
  else if (page==='games') {
    if (/^[1-8]$/.test(section)) playGame(Number(section)-1);
    else gameHub();
  }
  else if (page==='progress') dashboard();
  else if (page==='teacher') teacherGuide();
  else {
    home();
    if (page === 'welcome') welcome.scrollIntoView({ block: 'center' });
    if (section === 'goal' || section === 'path') {
      document.getElementById(`${section}-title`).focus({ preventScroll: true });
      document.getElementById(section).scrollIntoView();
    }
  }
  if (!['home','welcome'].includes(page)) decorateStudentSections();
}
addEventListener('hashchange',route);
route();
if ('serviceWorker' in navigator) addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}));
