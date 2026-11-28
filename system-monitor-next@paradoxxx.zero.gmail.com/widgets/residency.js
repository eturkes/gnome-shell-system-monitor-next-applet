import GLib from 'gi://GLib';

import { ElementBase } from '../base.js';
import { parse_bytearray } from '../common.js';

// Sample a cumulative hardware counter against monotonic elapsed time.
export class Residency extends ElementBase {
    constructor(extension, config) {
        super(extension, config);
        this.max = 100;
    }

    collectAsync(callback) {
        this.constructor.counter.load_contents_async(null, (source, result) => {
            let sample = null;
            try {
                const [, contents] = source.load_contents_finish(result);
                const raw = parse_bytearray(contents).trim();
                const value = Number(raw);
                if (raw && Number.isSafeInteger(value) && value >= 0)
                    sample = { value, time: GLib.get_monotonic_time() };
            } catch {
                // A missing counter breaks the sampling interval.
            }

            const previous = this._sample;
            this._sample = sample;
            if (!previous || !sample || sample.value < previous.value || sample.time <= previous.time) {
                callback({ metrics: { [this.color_name[0]]: 0 }, display: '—', tipVals: ['—'] });
                return;
            }

            const percent = this.activePercent(sample.value - previous.value, sample.time - previous.time);
            callback({ metrics: { [this.color_name[0]]: Math.max(0, Math.min(100, Math.round(percent))) } });
        });
    }
}
