
const CONFIG = {
  title: 'كل عام وانتييييييي بخير',
  name: 'يسوسسسسس',
  message: [
    'والله اني احبك واعشقك واتمنى من كل قلبي انزل فيك ضرب في اقرب وقت ممكن, متى بس؟',
    '14 بوسة مقابل تعبي على ذا الموقع فاهمة؟؟؟',
    'يمكن تشوفيه بسيط وصغير بس تقريبا للحين وانا قاعد اكتب الاكواد دخلت في السطر 700 والله والله, لمن اقولك بروح ادرس, كنت اخلص دراسة واجي اشتغل عليه عشان الحق اخلصه وقاعد اكتب لك الحين السطر ذا وخلاص اخر يوم من الظهر للععشااااا مااااخلصتتتت, حاولي تحتفظي بذا الموقع لاني اقدر اعدل عليه وقت ما ابي, وبسسس والله اناااا ااححببحبك وكل عاممم وانتيي بخيررر ثانيييي'
  ]
};

const cakeStage    = document.getElementById('cakeStage');
const messageStage = document.getElementById('messageStage');
const greet        = document.getElementById('greet');
const msg          = document.getElementById('msg');
const gallery      = document.getElementById('gallery');
const backBtn      = document.getElementById('back');
const micBtn       = document.getElementById('micBtn');
const candles      = document.querySelectorAll('.candle');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

document.title = CONFIG.title;


let lit = candles.length;   
let celebrated = false;

function snuff(candle) {
  if (candle.classList.contains('out')) return;  

  candle.classList.add('out');
  lit--;
  document.documentElement.style.setProperty('--glow', lit / candles.length);

  if (lit === 0 && !celebrated) {
    celebrated = true;
    setTimeout(celebrate, 700);
  }
}

candles.forEach(candle => {
  candle.addEventListener('click', () => snuff(candle));
  candle.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      snuff(candle);
    }
  });
});


micBtn.addEventListener('click', async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 512;
    audioCtx.createMediaStreamSource(stream).connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    let lastBlow = 0;

    micBtn.textContent = 'انفخي الحين...';
    micBtn.disabled = true;

    function listen() {
      analyser.getByteFrequencyData(data);
      const volume = data.reduce((sum, v) => sum + v, 0) / data.length;

      if (volume > 45 && Date.now() - lastBlow > 350) {
        const next = [...candles].find(c => !c.classList.contains('out'));
        if (next) snuff(next);
        lastBlow = Date.now();
      }

      if (lit > 0) {
        requestAnimationFrame(listen);
      } else {
        stream.getTracks().forEach(track => track.stop());  
      }
    }
    listen();
  } catch (err) {
    micBtn.textContent = 'المايك مو متاح؟، اضغطي على الشموع';
    micBtn.disabled = true;
  }
});

const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
const colors = ['#ff9a9e', '#fad0c4', '#a18cd1', '#ffc86b', '#fff5f2'];
let pieces = [];
let running = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function burst(x, y, count = 90) {
  if (reduceMotion) return;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 9;
    pieces.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 6,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length],
      life: 0
    });
  }

  if (!running) {
    running = true;
    requestAnimationFrame(drawConfetti);
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces = pieces.filter(p => p.life < 260 && p.y < canvas.height + 30);

  for (const p of pieces) {
    p.vy += 0.25;     
    p.vx *= 0.99;     
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    p.life++;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.min(1, (260 - p.life) / 60);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  if (pieces.length) {
    requestAnimationFrame(drawConfetti);
  } else {
    running = false;
  }
}

async function typeLines(container, lines) {
  if (reduceMotion) {
    lines.forEach(line => {
      const p = document.createElement('p');
      p.textContent = line;
      container.appendChild(p);
    });
    return;
  }

  container.classList.add('typing');

  for (const line of lines) {
    const p = document.createElement('p');
    container.appendChild(p);

    for (const char of line) {
      p.textContent += char;
      await sleep(45);
    }
    await sleep(450);
  }

  container.classList.remove('typing');
}

async function celebrate() {
  const w = window.innerWidth;
  const h = window.innerHeight;

  burst(w * 0.25, h * 0.6);
  burst(w * 0.75, h * 0.6);
  setTimeout(() => burst(w * 0.5, h * 0.4, 120), 250);

  cakeStage.classList.add('leave');
  await sleep(700);
  cakeStage.classList.add('hidden');

  window.scrollTo(0, 0);
  greet.textContent = CONFIG.title + ' ' + CONFIG.name;
  messageStage.classList.remove('hidden');
  messageStage.classList.add('enter');

  await sleep(600);
  await typeLines(msg, CONFIG.message);

  gallery.classList.remove('hidden');
  gallery.classList.add('enter');
  burst(w * 0.5, h * 0.3, 70);

  await sleep(700);
  backBtn.classList.remove('hidden');
  backBtn.classList.add('enter');
}

document.querySelectorAll('.ph img').forEach(img => {
  img.addEventListener('error', () => img.parentElement.classList.add('empty'));
});