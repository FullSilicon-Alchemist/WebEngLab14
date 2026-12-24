let audioCtx = null;

function playNote(freq, startTime, duration, wave, volume) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

export function playTone(type, { soundEnabled, mode, multiplier = 1 }) {
  if (!soundEnabled || mode === 'paper') return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    if (type === 'complete') {
      const base = mode === 'play' ? 420 * (0.92 + multiplier * 0.12) : 390;
      playNote(base, now, 0.075, 'triangle', 0.11);
      playNote(base * 1.5, now + 0.055, 0.1, 'sine', 0.085);
    } else if (type === 'subtask') {
      playNote(580, now, 0.055, 'sine', 0.07);
    } else if (type === 'add') {
      playNote(290, now, 0.045, 'triangle', 0.06);
    } else if (type === 'levelup') {
      [440, 554.37, 659.25, 880].forEach((f, i) =>
        playNote(f, now + i * 0.075, 0.16, 'triangle', 0.11)
      );
    } else if (type === 'sticker') {
      [523.25, 659.25, 987.77].forEach((f, i) =>
        playNote(f, now + i * 0.07, 0.14, 'sine', 0.1)
      );
    }
  } catch {
    // Ignore autoplay constraints cleanly
  }
}
