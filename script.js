const TOTAL = 600, PENALTY = 30;
const $ = s => document.querySelector(s);
const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
const digits = t => t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).trim();

document.body.dataset.page === 'game' ? initGame() : initEnd();

function initGame() {
  const start = Date.now();
  let step = 1, hints = 0, seq = [];
  const found = new Set();
  const order = ['gold', 'red', 'green', 'blue'];
  const hintTexts = {
    1: 'الأرقام بترتيب: الساعة، الكتاب، اللوحة.',
    2: 'اقرأ الحروف من الآخر للأول.',
    3: 'بتشوفه على الأرض لما تقف في الشمس.',
    4: 'الفرق بين كل رقمين بيزيد ٢ كل مرة: ٤، ٦، ٨.',
    5: 'الشمس ذهبي، الخطر أحمر، العشب أخضر، البحر أزرق.'
  };
  const elapsed = () => Math.floor((Date.now() - start) / 1000) + hints * PENALTY;
  const say = (t, good) => { const m = $('#msg'); m.textContent = t; m.className = 'msg' + (good ? ' good' : ''); };
  const wrong = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };

  function finish(ok) {
    const secs = Math.min(elapsed(), TOTAL);
    sessionStorage.setItem('result', JSON.stringify({ ok, secs, hints }));
    if (ok) {
      try {
        const best = +localStorage.getItem('best') || Infinity;
        if (secs < best) localStorage.setItem('best', secs);
      } catch (e) {}
    }
    location.href = 'end.html';
  }

  function tick() {
    const left = TOTAL - elapsed();
    $('#timer').textContent = fmt(Math.max(left, 0));
    $('#timer').classList.toggle('low', left <= 60);
    if (left <= 0) finish(false);
  }
  setInterval(tick, 500); tick();

  function next() {
    $('#p' + step).hidden = true;
    step++;
    $('#p' + step).hidden = false;
    $('#stepLabel').textContent = 'اللغز ' + ['', '١', '٢', '٣', '٤', '٥'][step] + ' من ٥';
    say('');
  }

  document.querySelectorAll('.obj').forEach(b => b.addEventListener('click', () => {
    if (found.has(b.dataset.n)) return;
    found.add(b.dataset.n);
    b.classList.add('seen');
    const li = document.createElement('li');
    li.textContent = b.dataset.note;
    $('#notes').appendChild(li);
  }));

  $('#codeBtn').addEventListener('click', () => {
    if (digits($('#code').value) === '372') { say('الدرج اتفتح!', true); setTimeout(next, 700); }
    else { say('الكود غلط.'); wrong($('#code')); }
  });

  $('#wordBtn').addEventListener('click', () => {
    const w = $('#word').value.trim().replace(/^ال/, '');
    if (w === 'مفتاح') { say('لقيت المفتاح!', true); setTimeout(next, 700); }
    else { say('مش دي الكلمة. جرّب تقراها بالمقلوب.'); wrong($('#word')); }
  });

  $('#riddleBtn').addEventListener('click', () => {
    const a = $('#riddle').value.trim().replace(/^ال/, '');
    if (a === 'ظل') { say('صح! الظل بيمشي معاك.', true); setTimeout(next, 700); }
    else { say('لأ، فكّر في اللي بيتبعك في الشمس.'); wrong($('#riddle')); }
  });

  $('#numBtn').addEventListener('click', () => {
    if (digits($('#num').value) === '30') { say('الخزنة اتفتحت!', true); setTimeout(next, 700); }
    else { say('الرقم غلط. دوّر على النمط.'); wrong($('#num')); }
  });

  document.querySelectorAll('.lamp').forEach(l => l.addEventListener('click', () => {
    const c = l.dataset.c;
    if (c !== order[seq.length]) {
      seq = [];
      document.querySelectorAll('.lamp').forEach(x => x.classList.remove('on'));
      say('الترتيب غلط، ابدأ من الأول.');
      wrong($('.lamps'));
      return;
    }
    seq.push(c); l.classList.add('on'); say('');
    if (seq.length === order.length) { say('النور اشتغل!', true); setTimeout(() => finish(true), 900); }
  }));

  $('#hintBtn').addEventListener('click', () => {
    hints++; tick();
    say('تلميح: ' + hintTexts[step], true);
  });
}

function initEnd() {
  let r = null, best = null;
  try { r = JSON.parse(sessionStorage.getItem('result')); best = +localStorage.getItem('best') || null; } catch (e) {}
  if (!r) { $('#title').textContent = 'لسه ما لعبتش'; $('#sub').textContent = 'ادخل الغرفة الأول.'; $('#again').textContent = 'ابدأ اللعبة'; return; }
  $('#title').textContent = r.ok ? 'خرجت من الغرفة!' : 'الوقت خلص';
  $('#sub').textContent = r.ok ? 'النور رجع للفنار والسفن عدّت بسلام.' : 'الفنار فضل مطفي. جرّب تاني.';
  $('#time').textContent = fmt(r.secs);
  $('#hints').textContent = r.hints;
  $('#best').textContent = best ? fmt(best) : '--:--';
  $('#stats').hidden = false;
}
