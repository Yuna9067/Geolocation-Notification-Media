import './css/style.css';
import { Timeline } from './js/timeline';
import { Recorder } from './js/recorder';
import { getCoords } from './js/geo';
import { showMessage } from './js/modal';

const $ = (id) => document.getElementById(id);
const timeline = new Timeline($('timeline'));
const recorder = new Recorder();
let kind = null;
let timerId = null;
let busy = false;

function setRecordingUI(on) {
  $('idle').hidden = on;
  $('recording').hidden = !on;
  $('text').disabled = on;
  if (!on) {
    clearInterval(timerId);
    $('timer').textContent = '00:00';
    $('preview').hidden = true;
    $('preview-video').srcObject = null;
  }
}

function startTimer() {
  clearInterval(timerId);
  const started = Date.now();
  timerId = setInterval(() => {
    const s = Math.floor((Date.now() - started) / 1000);
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    $('timer').textContent = `${mm}:${ss}`;
  }, 250);
}

$('text').addEventListener('keydown', async (e) => {
  if (e.key !== 'Enter' || busy) return;
  const input = e.target;
  const text = input.value.trim();
  if (!text) return;
  busy = true;
  try {
    const coords = await getCoords();
    if (!coords) return;
    timeline.add({ type: 'text', content: text, coords });
    input.value = '';
  } finally {
    busy = false;
  }
});

async function startRecording(type) {
  if (!Recorder.isSupported()) {
    await showMessage('Ваш браузер не поддерживает запись медиа. Попробуйте другой браузер (Chrome, Firefox, Edge).');
    return;
  }
  try {
    const stream = await recorder.start(type);
    kind = type;
    setRecordingUI(true);
    startTimer();
    if (type === 'video') {
      $('preview-video').srcObject = stream;
      $('preview').hidden = false;
    }
  } catch {
    await showMessage('Нет доступа к микрофону/камере. Разрешите доступ в настройках браузера или используйте другой браузер.');
  }
}

$('btn-audio').onclick = () => startRecording('audio');
$('btn-video').onclick = () => startRecording('video');

$('btn-cancel').onclick = () => {
  recorder.cancel();
  kind = null;
  setRecordingUI(false);
};

$('btn-ok').onclick = async () => {
  if (!recorder.isRecording()) return;
  const type = kind;
  $('btn-ok').disabled = true;
  const url = await recorder.stop();
  kind = null;
  setRecordingUI(false);
  $('btn-ok').disabled = false;
  if (!url) return;
  const coords = await getCoords();
  if (!coords) {
    URL.revokeObjectURL(url);
    return;
  }
  timeline.add({ type, content: url, coords });
};