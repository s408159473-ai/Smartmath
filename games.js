const games = [
  {title:'صيد الأعداد الأولية', kind:'لعبة', lesson:0, text:'اجمع كل الأعداد الأولية من بين البطاقات.', choices:[1,2,9,11,15,17,21,23], answer:[2,11,17,23], hint:'للعدد الأولي عاملان مختلفان فقط. افحص قابلية القسمة على 2 و3 و5.', reason:'عوامل 2 و11 و17 و23 تقتصر على 1 والعدد نفسه.'},
  {title:'لغز البلاطات المربّعة', kind:'لغز', lesson:0, text:'أنا عدد مركب بين 10 و20. يمكن ترتيب بلاطاتي في مربّع تام. من أنا؟', answer:16, hint:'جرّب مربّعًا من 3 صفوف، ثم 4 صفوف، ثم 5 صفوف.', reason:'16 يساوي 4 × 4، وهو بين 10 و20.'},
  {title:'مفاتيح شجرة العوامل', kind:'لعبة', tier:'تحدٍّ إثرائي', lesson:1, text:'اضغط على مفاتيح الأعداد الأولية بالترتيب الذي تختاره، حتى يصبح حاصل ضربها 60. يمكنك تكرار المفتاح.', choices:[2,3,5,7], product:60, hint:'ابدأ بـ 60 = 6 × 10، ثم فرّع 6 و10.', reason:'60 = 2 × 2 × 3 × 5.'},
  {title:'العامل المفقود', kind:'تحدٍّ', tier:'تحدٍّ إثرائي', lesson:1, text:'في التحليل الأولي للعدد 84، لدينا 2 × 2 × 3 × □. ما العدد المفقود؟', answer:7, hint:'احسب حاصل ضرب العوامل الثلاثة الظاهرة ثم اقسم 84 عليه.', reason:'حاصل ضرب العوامل الظاهرة 12، و84 ÷ 12 = 7.'},
  {title:'صانع مجموعات الهدايا', kind:'لعبة', lesson:2, text:'لديك 18 قلمًا و24 ممحاة. اختر كل الأعداد الممكنة للمجموعات المتطابقة دون فائض.', choices:[1,2,3,4,6,8,9,12], answer:[1,2,3,6], hint:'يجب أن يقسم عدد المجموعات كلا العددين 18 و24.', reason:'الأعداد 1 و2 و3 و6 تقسم 18 و24 معًا، وأكبرها 6.'},
  {title:'نجّار القطع المتساوية', kind:'لغز', lesson:2, text:'عندك لوحان طولهما 28 سم و42 سم. تريد تقطيعهما إلى قطع متساوية دون فائض. ما أكبر طول للقطعة بالسنتيمتر؟', answer:14, hint:'جرّب كتابة أزواج عوامل 28، ثم اختبر أيّها يقسم 42.', reason:'28 = 2 × 14 و42 = 3 × 14، و14 هو العامل المشترك الأكبر.'},
  {title:'لقاء القافزين', kind:'لعبة', lesson:3, text:'انطلق قافزان من الصفر. الأول يقفز 4 خطوات والثاني 6. على لوحة الأعداد التالية، اختر كل نقطة موجبة يمرّ بها الاثنان.', choices:[4,6,8,12,16,18,20,24,28,30,36], answer:[12,24,36], hint:'ابحث عن الأعداد الموجودة في جدولَي ضرب 4 و6.', reason:'النقاط المشتركة على اللوحة هي 12 و24 و36. أولها 12.'},
  {title:'تحدّي الأجراس الثلاثة', kind:'تحدٍّ', tier:'تحدٍّ إثرائي', lesson:3, text:'تدق أجراس البلدة معًا عند البداية. يدق الأول كل 4 دقائق والثاني كل 6 دقائق والثالث كل 9 دقائق. بعد كم دقيقة تدق الأجراس الثلاثة معًا لأول مرة؟', answer:36, hint:'ابدأ بالمضاعفات المشتركة لـ 4 و6، ثم ابحث عن أولها الذي يقبل القسمة على 9.', reason:'12 و24 لا يقبلان القسمة على 9. العدد 36 هو أول مضاعف مشترك موجب للأعداد الثلاثة.'}
];

function gameHub() {
  const completed = progress.games ?? {};
  app.innerHTML = `<section class="panel intro"><h1 class="games-title">ساحة الألعاب والألغاز</h1><p>اختر لعبة أو تحدّيًا من الدروس الأربعة. جرّب الحل، واستعن بالتلميح عند الحاجة.</p></section>
    <section aria-label="الألعاب والتحديات"><div class="headline"><h2>اختر نشاطك</h2><strong>${games.filter((_,i)=>completed[i]).length} من ${games.length} مكتملة</strong></div>
    <div class="grid">${games.map((game,i)=>`<a class="card" href="#games/${i+1}"><span class="eyebrow">${game.tier ?? game.kind}</span><h3>${game.title}</h3><p>${lessons[game.lesson].title}</p><span class="more">${completed[i] ? 'تم الحل · العب مجددًا' : 'ابدأ'} ←</span></a>`).join('')}</div></section>`;
}

function playGame(id) {
  const game = games[id];
  const isProduct = Boolean(game.product);
  const isSelection = Array.isArray(game.answer);
  const selected = [];
  app.innerHTML = `<article class="lesson"><a class="eyebrow" href="#games">ساحة الألعاب والألغاز</a><h1>${game.title}</h1>
    <section class="panel"><p>${game.text}</p>
      <form id="game-form">
        ${game.choices ? `<div class="chips" role="group" aria-label="بطاقات الأعداد">${game.choices.map(n=>`<button type="button" class="chip" data-value="${n}" ${isSelection ? 'aria-pressed="false"' : ''}>${n}</button>`).join('')}</div>` : '<label for="game-answer">اكتب العدد</label><input class="game-answer" id="game-answer" type="text" inputmode="numeric" autocomplete="off" required>'}
        ${isProduct ? '<p id="product" class="demo" aria-live="polite"></p>' : ''}
        <div class="actions"><button class="btn" type="submit">تحقّق من الحل</button>${isProduct ? '<button type="button" class="btn ghost" id="undo-factor">تراجع عن آخر مفتاح</button>' : ''}</div>
        <p class="feedback" role="status"></p>
      </form>
      <details class="game-hint"><summary>أظهر تلميحًا</summary><p>${game.hint}</p></details>
    </section>
    <div class="actions">${buttonLink('games','كل الألعاب',true)}${lessonLink(game.lesson,'راجع الدرس',true)}${buttonLink(`games/${(id+1)%games.length+1}`,'النشاط التالي ←',true)}</div>
  </article>`;
  const form = document.querySelector('#game-form');
  const feedback = form.querySelector('.feedback');
  const input = form.querySelector('input');
  const options = [...form.querySelectorAll('[data-value]')];
  const undo = form.querySelector('#undo-factor');
  const product = () => selected.reduce((value,n)=>value*n,1);
  function updateProduct() {
    const value = product();
    form.querySelector('#product').innerHTML = selected.length ? `حاصل الضرب الآن · <bdi>${selected.join(' × ')} = ${value}</bdi>` : 'اختر مفتاحًا للبدء.';
    undo.disabled = !selected.length;
    options.forEach(option=>{ option.disabled = value>=game.product; });
  }
  if (isProduct) {
    updateProduct();
    undo.onclick = ()=>{
      selected.pop();
      updateProduct();
      feedback.textContent = '';
      if (undo.disabled) options[0].focus();
    };
  }
  options.forEach(option=>option.onclick = ()=>{
    const n = Number(option.dataset.value);
    const index = selected.indexOf(n);
    if (isSelection && index>=0) selected.splice(index,1);
    else selected.push(n);
    if (isSelection) option.setAttribute('aria-pressed', selected.includes(n));
    if (isProduct) {
      updateProduct();
      if (option.disabled) form.querySelector('[type=submit]').focus();
    }
    feedback.textContent = '';
  });
  let misses = 0;
  form.onsubmit = event=>{
    event.preventDefault();
    const number = input?.value.trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)-(d<'۰'?0x660:0x6f0)));
    const correct = isProduct ? product()===game.product : isSelection ?
      selected.length===game.answer.length && game.answer.every(n=>selected.includes(n)) :
      /^\d+$/.test(number) && Number(number)===game.answer;
    feedback.classList.toggle('error', !correct);
    if (correct) {
      progress.games ??= {};
      progress.games[id] = true;
      save();
      feedback.textContent = game.reason + ' ' + celebrateCorrect(form);
    } else {
      playIncorrectSound();
      feedback.textContent = isProduct && product()>game.product ? 'تجاوزت 60. تراجع عن آخر مفتاح وحاول من جديد.' :
        'جرّب مرة أخرى. راجع التلميح واختبر إجابتك.';
      misses++;
      if (misses>=2) document.querySelector('.game-hint').open = true;
    }
  };
}
