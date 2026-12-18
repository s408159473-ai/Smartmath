const investigations = [
  {
    title:'مختبر المستطيلات', label:'عدد البلاطات', values:[8,11,12,13],
    instructions:'جرّب أعداداً مختلفة من الصفوف. اكتشف أيّها يرتّب البلاطات دون فائض، ثم فسّر كيف تعرف نوع العدد.',
    handsOn:'قصّ 12 مربعاً ورقياً ورتّبها في مستطيلات باستخدامها كلها. ارسم كل ترتيب، ثم كرّر التجربة بـ13 مربعاً.',
    question:'عند عدّ المستطيل المدوّر ترتيبًا واحدًا، كم ترتيبًا لكل عدد؟',
    answer:'للعدد 12 ثلاثة ترتيبات: 1 × 12 و2 × 6 و3 × 4. للعدد 13 ترتيب واحد: 1 × 13.'
  },
  {
    title:'قارِن بين شجرتين', label:'العدد المطلوب تحليله', values:[24,36,40,48],
    instructions:'اختر عددًا ثم بدّل طريقة بدء الشجرة. قارن ترتيب الفروع، ثم لاحظ عوامل الأطراف في الطريقتين.',
    handsOn:'ارسم شجرتين للعدد 36. ابدأ الأولى بـ4 × 9 والثانية بـ6 × 6. لوّن الأعداد الأولية في نهايات الفروع.',
    question:'ما حاصل ضرب العوامل الأولية في كل شجرة؟',
    answer:'في الشجرتين نحصل على 2 × 2 × 3 × 3 = 36، مهما اختلف ترتيب الفروع.'
  },
  {
    title:'جرّب توزيع الأدوات', label:'مجموعة الأدوات', values:[[12,18],[16,24],[15,20],[18,30]],
    instructions:'جرّب توزيع الأقلام والدفاتر على أعداد مختلفة من الطلبة. راقب ما يتبقّى وابحث عن أكبر عدد من الطلبة دون فائض.',
    handsOn:'استخدم 12 قطعة بلون و18 قطعة بلون آخر لتمثيل الأقلام والدفاتر. جرّب توزيع اللونين على مجموعات متطابقة.',
    question:'هل يمكن التوزيع على 4 طلبة؟ وما أكبر عدد ممكن؟',
    answer:'عند التوزيع على 4 يتبقّى دفتران. أكبر عدد ممكن هو 6، فيحصل كل طالب على قلمين و3 دفاتر.'
  },
  {
    title:'محاكاة انطلاق الحافلات', label:'الفاصل بالدقائق للحافلتين', values:[[3,5],[4,6],[5,7],[6,9]],
    instructions:'قدّم الساعة دقيقة في كل خطوة. لاحظ متى تنطلق كل حافلة، وابحث عن أول دقيقة تنطلقان فيها معاً بعد البداية.',
    handsOn:'ارسم خط أعداد من 0 إلى 24. لوّن مضاعفات 4 بالأزرق ومضاعفات 6 بالبرتقالي، وضع دائرة حول أول نقطة مشتركة بعد الصفر.',
    question:'إذا انطلقت الحافلتان معًا في الدقيقة 0، فمتى تنطلقان معاً للمرة الأولى بعد ذلك؟',
    answer:'في الدقيقة 12. تأتي بعد ثلاث فترات من 4 دقائق، وفترتين من 6 دقائق.'
  }
];

function factorsTree(n) {
  for (let f=2; f*f<=n; f++) {
    if (n%f===0) return [n,f,factorsTree(n/f)];
  }
  return n;
}

function mountInvestigation(id, target) {
  const item = investigations[id];
  const levelValues = studentGrade === '5' ? item.values.slice(0, 2) : item.values;
  target.innerHTML = `<h2>${item.title}</h2><p>${item.instructions}</p>
    <div class="actions"><label>${item.label} <select class="activity-select">${levelValues.map((value,index)=>`<option value="${index}">${Array.isArray(value) ? value.join(' و') : value}</option>`).join('')}</select></label></div>
    <div class="experiment demo"></div>
    <aside class="activity-hands"><h3>نشاط عملي في الصف أو المنزل</h3><p>${item.handsOn}</p><p><strong>${item.question}</strong></p>
    <details><summary>قارن إجابتك</summary><p>${item.answer}</p></details></aside>`;
  const select = target.querySelector('select');
  const experiment = target.querySelector('.experiment');
  function start() {
    const value = levelValues[select.value];
    if (id===0) {
      experiment.innerHTML = `<label>عدد الصفوف <select class="activity-select">${Array.from({length:value},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><div class="chips experiment-tiles"></div><p class="feedback" role="status"></p>`;
      const rows = experiment.querySelector('select');
      function arrange() {
        const r = Number(rows.value);
        const cols = Math.floor(value/r);
        const remainder = value%r;
        experiment.querySelector('.experiment-tiles').innerHTML = tiles(r,cols) + (remainder ? tiles(1,remainder,'terracotta') : '');
        experiment.querySelector('.feedback').textContent = remainder ? `يتبقّى ${remainder} من البلاطات. جرّب عدداً آخر من الصفوف.` : `وجدت ترتيبًا متكاملًا: ${r} صفوف، في كل صف ${cols} بلاطات.`;
      }
      rows.onchange = arrange;
      arrange();
    } else if (id===1) {
      const pairs = Array.from({length:Math.floor(Math.sqrt(value))-1},(_,i)=>i+2).filter(f=>value%f===0);
      experiment.innerHTML = `<label>بدء الشجرة <select class="activity-select">${pairs.map(f=>`<option value="${f}">${f} × ${value/f}</option>`).join('')}</select></label><ul class="tree"></ul><p class="feedback" role="status"></p>`;
      const first = experiment.querySelector('select');
      function branch() {
        const f = Number(first.value);
        const left = factorsTree(f);
        const right = factorsTree(value/f);
        experiment.querySelector('.tree').innerHTML = treeMarkup([value,left,right]);
        function leaves(node) {
          return Array.isArray(node) ? node.slice(1).flatMap(leaves) : [node];
        }
        const sorted = [...leaves(left),...leaves(right)].sort((a,b)=>a-b);
        experiment.querySelector('.feedback').textContent = 'العوامل الأولية مرتّبة: ' + sorted.join(' × ');
      }
      first.onchange = branch;
      branch();
    } else if (id===2) {
      experiment.innerHTML = `<label>عدد الطلبة <select class="activity-select">${Array.from({length:value[0]},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label><div class="chips experiment-tiles"></div><p class="feedback" role="status"></p>`;
      const count = experiment.querySelector('select');
      function distribute() {
        const n = Number(count.value);
        const [pens, books] = value;
        experiment.querySelector('.experiment-tiles').innerHTML = Array.from({length:n},(_,i)=>`<span class="chip">الطالب ${i+1} · ${Math.floor(pens/n)} قلم، ${Math.floor(books/n)} دفتر</span>`).join('');
        experiment.querySelector('.feedback').textContent = pens%n || books%n ? `المتبقّي: ${pens%n} من الأقلام و${books%n} من الدفاتر.` : 'توزيع متساوٍ دون فائض. هل يمكنك التوزيع على عدد أكبر؟';
      }
      count.onchange = distribute;
      distribute();
    } else {
      let minute = 0;
      let firstMeeting = 0;
      experiment.innerHTML = '<p class="feedback" role="status"></p><div class="actions"><button class="btn" type="button">قدّم دقيقة</button><button class="btn ghost" type="button">أعد الساعة للصفر</button></div>';
      function show() {
        const [a,b] = value;
        const departures = [minute%a===0,minute%b===0];
        if (minute>0 && departures.every(Boolean) && !firstMeeting) firstMeeting = minute;
        const message = departures.every(Boolean) ? 'تنطلق الحافلتان معًا.' : departures[0] ? 'تنطلق الحافلة الأولى.' : departures[1] ? 'تنطلق الحافلة الثانية.' : 'لا تنطلق أي حافلة.';
        experiment.querySelector('.feedback').textContent = `الدقيقة ${minute}. ${message}` + (firstMeeting ? ` أول انطلاق مشترك بعد البداية في الدقيقة ${firstMeeting}.` : '');
      }
      const [advance,reset] = experiment.querySelectorAll('button');
      advance.onclick = ()=>{ minute++; show(); };
      reset.onclick = ()=>{ minute = firstMeeting = 0; show(); };
      show();
    }
  }
  select.onchange = start;
  start();
}
