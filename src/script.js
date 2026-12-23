const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

let time = 0;

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

file.onchange = () => {
  if (!file.files.length) return;
  audio.src = URL.createObjectURL(file.files[0]);
};

let audioCtx;
let analyzer;
let data;

audio.onplay = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();

    const source = audioCtx.createMediaElementSource(audio);
    analyzer = audioCtx.createAnalyser();

    source.connect(analyzer);
    analyzer.connect(audioCtx.destination);

    analyzer.fftSize = 512;
    analyzer.smoothingTimeConstant = 0.6;
    data = new Uint8Array(analyzer.frequencyBinCount);
    console.log(data);
  }

  audioCtx.resume();
  draw();
};

function draw() {
  time += 0.5;
  analyzer.getByteFrequencyData(data);
  ctx.fillStyle = `hsl(${time*2 % 360}, 40%, 40%)`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = Math.min(centerX, centerY) * 0.4;
  const bars = Math.floor(data.length * 0.7);
  const barWidth = (2 * Math.PI * radius) / bars;

  ctx.save();
  ctx.translate(centerX, centerY);

  for (let i = 0; i < bars; i++) {
    const height = data[i];

    ctx.save();
    ctx.rotate((i / bars) * Math.PI * 2);

    ctx.fillStyle = `hsl(${(i / bars) * 360 + time}, 80%, 60%)`;
    ctx.fillRect(-barWidth / 2, -radius - height, barWidth - 1, height + 2);

    ctx.restore();
  }

  ctx.restore();
  requestAnimationFrame(draw);
}
