// Usamos un Singleton para no saturar la memoria del navegador
let audioCtx: AudioContext | null = null;

export const initAudio = () => {
  if (typeof window !== "undefined") {
    if (!audioCtx) {
      audioCtx = new (
        window.AudioContext || (window as any).webkitAudioContext
      )();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }
};

// EFECTO 1: Campana Tibetana (Tingsha) suave para los botones
export const playClick = () => {
  initAudio();
  if (!audioCtx) return;

  // Usamos dos osciladores para crear un sonido metálico y rico
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(1200, audioCtx.currentTime); // Tono base profundo

  osc2.type = "sine";
  osc2.frequency.setValueAtTime(2400, audioCtx.currentTime); // Armónico para darle el "brillo" cristalino

  // Envolvente: Un golpe rápido pero suave, seguido de un eco largo y relajante
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8); // 0.8 segundos de eco

  osc1.connect(gainNode);
  osc2.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc1.start();
  osc2.start();
  osc1.stop(audioCtx.currentTime + 0.8);
  osc2.stop(audioCtx.currentTime + 0.8);
};

// EFECTO 2: Un "Plop" mágico de agua (burbuja) para cuando se planta la flor
export const playPlop = () => {
  initAudio();
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = "sine";
  // Caída rápida de frecuencia para sonar como una gota
  osc.frequency.setValueAtTime(600, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.1);

  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.3, audioCtx.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.2);
};
