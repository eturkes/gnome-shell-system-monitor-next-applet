# System Monitor Next on Aeon

The personal branch is `master` on `origin`. The original project is
`upstream`. The personal extension ID is `system-monitor-next@eturkes.com`
so GNOME Extensions updates cannot replace it. The settings schema and path
are unchanged. Keep the upstream display name and use the version name
(currently `40-personal.6`, based on upstream `v3.40`) to identify the build.
Only the fork is installed. The upstream Git remote remains for updates.

Run `make install` from the checkout, then start a fresh GNOME Shell session
after updating. In Preferences → Monitors, add **NPU** if it is not listed.
The graph shows the percentage of each sampling interval that the Intel
Lunar Lake NPU was busy. It reads the kernel's cumulative microsecond counter
at `/sys/class/accel/accel0/device/npu_busy_time_us`. No inference runtime is
required. The first reading after startup, a read failure, or a counter reset
has no percentage.

The GPU monitor for device 0 shows the busier of the Intel Xe graphics/compute
and media domains. The popup shows both percentages. Each measures time outside
that domain's idle state, using the change in its `idle_residency_ms` counter
under `/sys/class/drm/card0/device/tile0/{gt0,gt1}/gtidle/`. The domains can
run at the same time, so their percentages are not added. These readings do
not measure shader occupancy, dedicated video memory, or usage by a specific
application. Software video decoding runs on the CPU rather than the media
engine.
