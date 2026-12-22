export class AudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.bgmEnabled = false;
        this.bgmTimer = null;
        this.bgmStep = 0;
        // Cheerful retro 8-bit theme park melody (frequencies in Hz, 0 = rest)
        this.melody = [
            523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
            523.25, 587.33, 659.25, 783.99, 659.25, 0, 587.33, 0,
            523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33,
            659.25, 587.33, 523.25, 587.33, 523.25, 0, 0, 0,
        ];
        this.bass = [
            261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
            174.61, 0, 196.0, 0, 261.63, 0, 196.0, 0,
            261.63, 0, 196.0, 0, 220.0, 0, 174.61, 0,
            196.0, 0, 196.0, 0, 261.63, 0, 196.0, 0,
        ];
    }
    ensureContext(allowWhenSfxMuted = false) {
        if (this.muted && !allowWhenSfxMuted)
            return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext ||
                window.webkitAudioContext;
            if (!AudioCtx)
                return null;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
        return this.ctx;
    }
    playTone(freq, duration, type = 'square', volume = 0.08, delay = 0, slideTo, allowWhenSfxMuted = false) {
        const ctx = this.ensureContext(allowWhenSfxMuted);
        if (!ctx)
            return;
        const start = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
        }
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(volume, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
    }
    toggleBgm() {
        this.bgmEnabled = !this.bgmEnabled;
        if (this.bgmEnabled) {
            this.ensureContext(true);
            this.startBgmLoop();
        }
        else {
            this.stopBgmLoop();
        }
        return this.bgmEnabled;
    }
    startBgmLoop() {
        if (this.bgmTimer !== null)
            return;
        this.bgmTimer = window.setInterval(() => {
            if (!this.bgmEnabled)
                return;
            const m = this.melody[this.bgmStep % this.melody.length];
            const b = this.bass[this.bgmStep % this.bass.length];
            if (m > 0)
                this.playTone(m, 0.16, 'triangle', 0.032, 0, undefined, true);
            if (b > 0)
                this.playTone(b, 0.2, 'square', 0.014, 0, undefined, true);
            this.bgmStep++;
        }, 210);
    }
    stopBgmLoop() {
        if (this.bgmTimer !== null) {
            clearInterval(this.bgmTimer);
            this.bgmTimer = null;
        }
    }
    playClick() {
        this.playTone(540, 0.05, 'square', 0.05, 0, 660);
    }
    playPlace() {
        this.playTone(320, 0.07, 'square', 0.07, 0, 480);
        this.playTone(480, 0.08, 'triangle', 0.08, 0.05, 640);
    }
    playCoin() {
        this.playTone(988, 0.07, 'square', 0.055, 0);
        this.playTone(1319, 0.14, 'square', 0.055, 0.06);
    }
    playDelete() {
        this.playTone(260, 0.09, 'sawtooth', 0.06, 0, 120);
    }
    playError() {
        this.playTone(170, 0.12, 'sawtooth', 0.07, 0, 130);
    }
    playUpkeep() {
        this.playTone(440, 0.09, 'triangle', 0.07, 0);
        this.playTone(349, 0.14, 'triangle', 0.07, 0.09);
    }
    playFireworks() {
        this.playTone(523, 0.09, 'square', 0.06, 0);
        this.playTone(659, 0.09, 'square', 0.06, 0.08);
        this.playTone(784, 0.09, 'square', 0.06, 0.16);
        this.playTone(1046, 0.22, 'triangle', 0.08, 0.24);
        this.playTone(1319, 0.18, 'sine', 0.06, 0.34, 880);
    }
    playRideDispatch() {
        // Classic station dispatch bell + launch chime!
        this.playTone(880, 0.08, 'triangle', 0.07, 0);
        this.playTone(1174.66, 0.14, 'triangle', 0.08, 0.09);
    }
    playThrillCheer() {
        // Exciting high-speed whoosh + joyful coaster scream/cheer!
        this.playTone(587, 0.09, 'sine', 0.07, 0, 987);
        this.playTone(880, 0.16, 'triangle', 0.08, 0.06, 1318);
    }
    playSplash() {
        // Crisp bubbly water cannon / flume splash!
        this.playTone(420, 0.08, 'sawtooth', 0.05, 0, 180);
        this.playTone(640, 0.11, 'triangle', 0.06, 0.04, 240);
    }
    playTurboBoost() {
        // Arcade turbo boost arpeggio!
        this.playTone(392, 0.06, 'square', 0.06, 0, 523);
        this.playTone(523, 0.06, 'square', 0.06, 0.05, 784);
        this.playTone(784, 0.14, 'sawtooth', 0.07, 0.1, 1175);
    }
    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }
}
