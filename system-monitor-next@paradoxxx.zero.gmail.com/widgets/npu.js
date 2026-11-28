import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import { ElementBase } from '../base.js';
import { parse_bytearray } from '../common.js';

const counter = Gio.File.new_for_path('/sys/class/accel/accel0/device/npu_busy_time_us');

export class Npu extends ElementBase {
    static metadata = {
        name: 'NPU',
        metrics: [{ key: 'busy', color: true }],
        tooltipUnit: '%',
    };

    constructor(extension, config) {
        super(extension, config);
        this.max = 100;
    }

    collectAsync(callback) {
        counter.load_contents_async(null, (source, result) => {
            let sample = null;
            try {
                const [, contents] = source.load_contents_finish(result);
                const raw = parse_bytearray(contents).trim();
                const busy = Number(raw);
                if (raw && Number.isSafeInteger(busy) && busy >= 0)
                    sample = { busy, time: GLib.get_monotonic_time() };
            } catch {
                // A missing counter breaks the sampling interval.
            }

            const previous = this._sample;
            this._sample = sample;
            if (!previous || !sample || sample.busy < previous.busy || sample.time <= previous.time) {
                callback({ metrics: { busy: 0 }, display: '—', tipVals: ['—'] });
                return;
            }

            const percent = 100 * (sample.busy - previous.busy) / (sample.time - previous.time);
            callback({ metrics: { busy: Math.min(100, Math.round(percent)) } });
        });
    }
}
