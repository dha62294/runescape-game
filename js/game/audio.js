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

  function screechSound() {
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t0 = audioCtx.currentTime;
      for (let i = 0; i < 3; i++) {
        const t = t0 + i * 0.15,
          dur = i === 2 ? 0.2 : 0.1,
          f0 = 2500 + i * 300;
        const osc = audioCtx.createOscillator(),
          osc2 = audioCtx.createOscillator(),
          lfo = audioCtx.createOscillator(),
          lfoGain = audioCtx.createGain(),
          filter = audioCtx.createBiquadFilter(),
          gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f0 * 1.25, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + dur);
        lfo.frequency.value = 58;
        lfoGain.gain.value = 420;
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(f0 * 1.5, t);
        osc2.frequency.exponentialRampToValueAtTime(f0 * 0.88, t + dur);
        filter.type = 'bandpass';
        filter.frequency.value = f0;
        filter.Q.value = 0.8;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.09, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc2.start(t);
        lfo.start(t);
        osc.stop(t + dur + 0.02);
        osc2.stop(t + dur + 0.02);
        lfo.stop(t + dur + 0.02);
      }
    } catch {}
  }

  return { zipperSound, barkSound, screechSound };
})();
