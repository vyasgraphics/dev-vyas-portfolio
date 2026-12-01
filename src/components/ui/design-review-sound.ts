// Every sound in the game, synthesised on the spot so there are no files to
// load. The audio context is only created from a click, as browsers require.

export function createSound() {
    let audio: AudioContext | null = null;
    let master: GainNode;
    let noise: AudioBuffer;
    let muted = false;

    const ready = () => (audio && !muted ? audio : null);

    const tone = (
        from: number,
        to: number,
        length: number,
        volume: number,
        delay = 0,
        type: OscillatorType = "sine",
    ) => {
        const a = ready();
        if (!a) return;
        const at = a.currentTime + delay;
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(from, at);
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + length);
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(volume, at + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        osc.connect(gain).connect(master);
        osc.start(at);
        osc.stop(at + length + 0.02);
    };

    const burst = (type: BiquadFilterType, frequency: number, length: number, volume: number, delay = 0) => {
        const a = ready();
        if (!a) return;
        const at = a.currentTime + delay;
        const source = a.createBufferSource();
        source.buffer = noise;
        const filter = a.createBiquadFilter();
        filter.type = type;
        filter.frequency.value = frequency;
        const gain = a.createGain();
        gain.gain.setValueAtTime(volume, at);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        source.connect(filter).connect(gain).connect(master);
        source.start(at, Math.random() * 0.5, length + 0.02);
    };

    return {
        unlock() {
            if (!audio) {
                audio = new AudioContext();
                const limiter = audio.createDynamicsCompressor();
                limiter.connect(audio.destination);
                master = audio.createGain();
                master.gain.value = 0.7;
                master.connect(limiter);
                noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
                const data = noise.getChannelData(0);
                for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
            }
            void audio.resume();
        },
        setMuted(value: boolean) {
            muted = value;
        },
        shot() {
            tone(720, 120, 0.12, 0.22, 0, "triangle");
            burst("lowpass", 2600, 0.09, 0.2);
        },
        shatter(streak: number) {
            burst("highpass", 1800, 0.22, 0.34);
            for (let i = 0; i < 9; i++) {
                const f = 2300 + Math.random() * 4800;
                tone(f, f * 0.85, 0.07 + Math.random() * 0.22, 0.04, Math.random() * 0.22);
            }
            // a note that climbs with the streak
            tone(330 * 2 ** (Math.min(streak, 14) / 12), 330 * 2 ** (Math.min(streak, 14) / 12), 0.18, 0.12, 0.02, "triangle");
        },
        wrong() {
            tone(190, 90, 0.34, 0.24, 0, "sawtooth");
            tone(150, 70, 0.34, 0.16, 0.06, "square");
        },
        power() {
            [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 0.14, i * 0.07, "triangle"));
        },
        tick() {
            tone(1200, 1200, 0.06, 0.12, 0, "square");
        },
        over() {
            [784, 659, 523, 392].forEach((f, i) => tone(f, f, 0.3, 0.14, i * 0.11, "triangle"));
        },
        destroy() {
            void audio?.close();
            audio = null;
        },
    };
}

export type Sound = ReturnType<typeof createSound>;
