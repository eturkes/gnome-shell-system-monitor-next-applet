import Gio from 'gi://Gio';
import { Residency } from './residency.js';

export class Npu extends Residency {
    static counters = [Gio.File.new_for_path('/sys/class/accel/accel0/device/npu_busy_time_us')];
    static metadata = {
        name: 'NPU',
        metrics: [{ key: 'busy', color: true }],
        tooltipUnit: '%',
    };

    activePercent(busyUs, elapsedUs) {
        return 100 * busyUs / elapsedUs;
    }
}
