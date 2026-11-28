import GLib from 'gi://GLib';

import { ElementBase } from '../base.js';
import { parse_bytearray } from '../common.js';

function readCounter(file) {
    return new Promise(resolve => {
        file.load_contents_async(null, (source, result) => {
            try {
                const [, contents] = source.load_contents_finish(result);
                const raw = parse_bytearray(contents).trim();
                const value = Number(raw);
                if (raw && Number.isSafeInteger(value) && value >= 0) {
                    resolve({ value, time: GLib.get_monotonic_time() });
                    return;
                }
            } catch {
                // A missing counter breaks only its own sampling interval.
            }
            resolve(null);
        });
    });
}

export class Residency extends ElementBase {
    constructor(extension, config) {
        super(extension, config);
        this.max = 100;
        this._previous = [];
    }

    collectAsync(callback) {
        Promise.all(this.constructor.counters.map(readCounter)).then(samples => {
            const previous = this._previous;
            this._previous = samples;
            const percentages = samples.map((sample, i) => {
                const last = previous[i];
                if (!last || !sample || sample.value < last.value || sample.time <= last.time)
                    return null;
                const percent = this.activePercent(sample.value - last.value, sample.time - last.time);
                return Math.max(0, Math.min(100, Math.round(percent)));
            });
            callback(this.resultFor(percentages));
        });
    }

    resultFor(percentages) {
        const available = percentages.filter(percent => percent !== null);
        const peak = available.length ? Math.max(...available) : null;
        return {
            metrics: { [this.color_name[0]]: peak ?? 0 },
            display: String(peak ?? '—'),
            tipVals: [peak ?? '—'],
        };
    }
}
