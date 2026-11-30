import { useCityStore } from '@/store/useCityStore';

let audioContext: AudioContext | null = null;
let hasReportedAudioFailure = false;

export function playUiClick() {
  if (!useCityStore.getState().soundEnabled) return;
  if (typeof window === 'undefined' || !window.AudioContext) return;

  try {
    audioContext ??= new window.AudioContext();
    const context = audioContext;

    if (context.state === 'suspended') {
      void context.resume().catch((error: unknown) => {
        if (!hasReportedAudioFailure) {
          console.warn('UI sound playback is unavailable.', error);
          hasReportedAudioFailure = true;
        }
      });
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(720, now);
    oscillator.frequency.exponentialRampToValueAtTime(480, now + 0.045);
    gain.gain.setValueAtTime(0.018, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(now);
    oscillator.stop(now + 0.05);
  } catch (error) {
    if (!hasReportedAudioFailure) {
      console.warn('UI sound playback is unavailable.', error);
      hasReportedAudioFailure = true;
    }
  }
}
