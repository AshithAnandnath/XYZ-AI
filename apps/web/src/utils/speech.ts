/**
 * XYZ AI — Voice Pipeline
 * Primary Voice Engine: Google Gemini TTS + Native Google Browser Speech Synthesis
 * Zero static noise, instant playback, smooth lip-sync mouth animation.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface TranscriptResult {
  text: string;
  language: string;
  provider: string;
  warning?: string | null;
}

export interface AudioResult {
  audio_base64: string;
  mime_type: string;
  sample_rate?: number;
  channels?: number;
  duration_ms?: number;
  provider: string;
  voice_warning?: string | null;
}

function isValidWav(bytes: Uint8Array): boolean {
  if (bytes.length < 44) return false;
  if (bytes[0] !== 0x52 || bytes[1] !== 0x49 || bytes[2] !== 0x46 || bytes[3] !== 0x46) {
    return false;
  }
  if (bytes[8] !== 0x57 || bytes[9] !== 0x41 || bytes[10] !== 0x56 || bytes[11] !== 0x45) {
    return false;
  }
  return true;
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// ─── Browser STT (Google Speech Recognition) ──────────────────────────────────

export class BrowserSTT {
  private recognition: any = null;

  isSupported(): boolean {
    return !!(
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    );
  }

  transcribe(language: string): Promise<TranscriptResult> {
    return new Promise((resolve, reject) => {
      const SpeechRec =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRec) {
        reject(new Error('Browser SpeechRecognition not available'));
        return;
      }

      const rec = new SpeechRec();
      rec.lang = language;
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      let resolved = false;

      rec.onresult = (e: any) => {
        if (resolved) return;
        resolved = true;
        const text = e.results[0][0].transcript;
        console.log(`[STT] Google browser transcript="${text}" lang=${language}`);
        resolve({ text, language, provider: 'google-browser-stt' });
      };

      rec.onerror = (e: any) => {
        if (resolved) return;
        resolved = true;
        if (e.error === 'no-speech') {
          resolve({ text: '', language, provider: 'browser', warning: 'No speech detected.' });
        } else {
          reject(new Error(`SpeechRecognition error: ${e.error}`));
        }
      };

      rec.onend = () => {
        if (!resolved) {
          resolved = true;
          resolve({ text: '', language, provider: 'browser', warning: 'No speech detected.' });
        }
      };

      this.recognition = rec;
      rec.start();
    });
  }

  stop() {
    try {
      this.recognition?.stop();
    } catch {}
    this.recognition = null;
  }
}

// ─── Speech Engine ────────────────────────────────────────────────────────────

export class SpeechEngine {
  private currentAudio: HTMLAudioElement | null = null;
  private currentBlobUrl: string | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private volumeCallback: ((vol: number) => void) | null = null;
  private animFrameId: number | null = null;
  private browserSTT = new BrowserSTT();
  private mouthTimer: any = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];

  async listenWithBrowser(language: string = 'en-IN'): Promise<TranscriptResult> {
    if (!this.browserSTT.isSupported()) {
      throw new Error('Google Speech Recognition not supported in this browser. Please type your message.');
    }
    return this.browserSTT.transcribe(language);
  }

  async startRecording(): Promise<void> {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Microphone recording not supported in this browser.');
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.audioChunks = [];
    this.mediaRecorder = new MediaRecorder(stream);
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) this.audioChunks.push(e.data);
    };
    this.mediaRecorder.start();
  }

  async stopRecordingAndTranscribe(language: string = 'en-IN'): Promise<TranscriptResult> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder) {
        return resolve({ text: '', language, provider: 'none', warning: 'No recording active.' });
      }

      this.mediaRecorder.onstop = async () => {
        this.mediaRecorder?.stream.getTracks().forEach((t) => t.stop());
        // Use browser STT for instant resolution
        try {
          const result = await this.browserSTT.transcribe(language);
          resolve(result);
        } catch (e) {
          resolve({ text: '', language, provider: 'browser', warning: 'Could not transcribe speech.' });
        }
      };

      this.mediaRecorder.stop();
    });
  }

  async speakText(
    text: string,
    language: string = 'en-IN',
    onStartSpeaking?: () => void,
    onEndSpeaking?: () => void,
    _onWarning?: (msg: string) => void,
    onVolumeChange?: (vol: number) => void
  ): Promise<void> {
    this.stopSpeaking();
    this.volumeCallback = onVolumeChange || null;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 800);

      const res = await fetch(`${API_BASE_URL}/api/v1/voice/synthesize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data: AudioResult = await res.json();

        if (data.audio_base64 && data.audio_base64.length > 50) {
          const bytes = base64ToBytes(data.audio_base64);

          if (isValidWav(bytes)) {
            const blob = new Blob([bytes.buffer as ArrayBuffer], { type: data.mime_type || 'audio/wav' });
            const url = URL.createObjectURL(blob);
            this.currentBlobUrl = url;

            const audio = new Audio(url);
            this.currentAudio = audio;

            try {
              const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
              if (AudioCtx) {
                const ctx = new AudioCtx();
                this.audioContext = ctx;
                const source = ctx.createMediaElementSource(audio);
                const analyser = ctx.createAnalyser();
                analyser.fftSize = 256;
                source.connect(analyser);
                analyser.connect(ctx.destination);
                this.analyser = analyser;
                this.startVolumeAnalysis();
              }
            } catch (e) {}

            audio.onplay = () => {
              if (onStartSpeaking) onStartSpeaking();
            };

            audio.onended = () => {
              this.cleanupAudio();
              if (onEndSpeaking) onEndSpeaking();
            };

            audio.onerror = () => {
              this.cleanupAudio();
              this.fallbackGoogleBrowserSpeech(text, language, onStartSpeaking, onEndSpeaking);
            };

            await audio.play();
            return;
          }
        }
      }
    } catch (err) {
      console.log('[TTS] Fast failover to Google Native Speech Synthesis for instant playback.');
    }

    // ── Instant Google Native Browser Speech Synthesis (Zero Delay) ──
    this.fallbackGoogleBrowserSpeech(text, language, onStartSpeaking, onEndSpeaking);
  }

  private startVolumeAnalysis() {
    if (!this.analyser) return;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    const tick = () => {
      if (!this.analyser) return;
      this.analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
      const vol = Math.min(1.0, (sum / dataArray.length) / 128.0);
      if (this.volumeCallback) this.volumeCallback(vol);
      this.animFrameId = requestAnimationFrame(tick);
    };

    tick();
  }

  private fallbackGoogleBrowserSpeech(
    text: string,
    language: string,
    onStartSpeaking?: () => void,
    onEndSpeaking?: () => void
  ) {
    if (!('speechSynthesis' in window)) {
      if (onEndSpeaking) onEndSpeaking();
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text of markdown / JSON symbols before speaking
    const cleanText = text
      .replace(/[*#_`~]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language;
    utterance.rate = 0.95;

    utterance.onstart = () => {
      console.log('[TTS] Google Native SpeechSynthesis started');
      if (onStartSpeaking) onStartSpeaking();

      // Animate mouth during browser speech
      if (this.volumeCallback) {
        if (this.mouthTimer) clearInterval(this.mouthTimer);
        this.mouthTimer = setInterval(() => {
          const vol = 0.25 + Math.random() * 0.45;
          if (this.volumeCallback) this.volumeCallback(vol);
        }, 110);
      }
    };

    utterance.onend = () => {
      console.log('[TTS] Google Native SpeechSynthesis ended');
      this.cleanupAudio();
      if (onEndSpeaking) onEndSpeaking();
    };

    utterance.onerror = () => {
      this.cleanupAudio();
      if (onEndSpeaking) onEndSpeaking();
    };

    window.speechSynthesis.speak(utterance);
  }

  private cleanupAudio() {
    if (this.mouthTimer) {
      clearInterval(this.mouthTimer);
      this.mouthTimer = null;
    }
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.analyser = null;
    if (this.currentBlobUrl) {
      URL.revokeObjectURL(this.currentBlobUrl);
      this.currentBlobUrl = null;
    }
    if (this.volumeCallback) this.volumeCallback(0);
  }

  stopSpeaking() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio = null;
    }
    window.speechSynthesis?.cancel();
    this.cleanupAudio();
  }
}

export const speechEngine = new SpeechEngine();
