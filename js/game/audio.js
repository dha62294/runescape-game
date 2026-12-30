/*
 * Embervale game sound effects.
 * Browser global: EmberGameAudio.
 * Generates dog barks and Louie's zipper noise with the Web Audio API.
 */
window.EmberGameAudio = (() => {
  'use strict';
  let audioCtx = null;

  function zipperSound() {
    const dur = 0.36,
      rate = audioCtx.sampleRate,
      buf = audioCtx.createBuffer(1, Math.floor(rate * dur), rate),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        p = t / dur,
        teeth = Math.sin(2 * Math.PI * (95 + p * 70) * t) > 0 ? 1 : 0.15;
      data[i] = (Math.random() * 2 - 1) * teeth * Math.sin(Math.PI * p);
    }
    const src = audioCtx.createBufferSource(),
      filter = audioCtx.createBiquadFilter(),
      gain = audioCtx.createGain();
    src.buffer = buf;
    filter.type = 'bandpass';
    filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(1400, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3400, audioCtx.currentTime + dur);
    gain.gain.value = 0.16;
    src.connect(filter).connect(gain).connect(audioCtx.destination);
    src.start();
  }

  function barkSound(coat, dogId) {
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      if (dogId === 'louie') {
        zipperSound();
        return;
      }
      const base = coat === 'white' ? 320 : coat === 'lightBlack' ? 245 : 195;
      for (let i = 0; i < 2; i++) {
        const t = audioCtx.currentTime + i * 0.18,
          osc = audioCtx.createOscillator(),
          gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(base * 1.25, t);
        osc.frequency.exponentialRampToValueAtTime(base * 0.62, t + 0.13);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.16);
      }
    } catch {}
  }

  return { zipperSound, barkSound };
})();
