# System Monitor Next on Aeon

The personal branch is `master` on `origin`. The original project is
`upstream`. The personal extension ID is `system-monitor-next@eturkes.com`
so GNOME Extensions updates cannot replace it. The settings schema and path
are unchanged. Keep the upstream display name and use the version name
(currently `40-personal.4`, based on upstream `v3.40`) to identify the build.
Only the fork is installed. The upstream Git remote remains for updates.

Run `make install` from the checkout, then start a fresh GNOME Shell session
after updating. In Preferences → Monitors, add **NPU** if it is not listed.
The graph shows the percentage of each sampling interval that the Intel
Lunar Lake NPU was busy. It reads the kernel's cumulative microsecond counter
at `/sys/class/accel/accel0/device/npu_busy_time_us`. No inference runtime is
required. The first reading after startup, a read failure, or a counter reset
has no percentage.
