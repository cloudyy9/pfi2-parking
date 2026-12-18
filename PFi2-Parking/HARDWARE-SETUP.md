# ESP32 integration

The old web client read /lot with one occupied count and /gate_events. A single aggregate cannot establish the location of free spaces. Confirm the firmware paths before switching. If the actual records differ, adapt src/feed.ts and rules or use a trusted adapter. No firmware was changed.

Publish a current snapshot at /lots/A, /lots/B, /lots/C and /lots/D in the hostel-parking Realtime Database. Example for one lot, using a Firebase server timestamp:

    {"occupied":12,"capacity":40,"updatedAt":{".sv":"timestamp"}}

Set role sensor and lot A, B, C or D as custom claims on each device identity. A shared controller can instead use a trusted server to publish snapshots. Never embed service account credentials in firmware. The snapshot is public. Keep sensitive fields out. Refresh at least once a minute even when no cars pass. Only refresh if the sensors are healthy. Use milliseconds since Unix epoch. The client checks every 15 seconds and hides readings older than two minutes. Keep device and browser clocks synchronized.

Capacity defaults are A 40, B 140, C 120 and D 150. A positive integer capacity from the board takes precedence. Increment on entry and decrement on exit. Debounce duplicate crossings, preserve counts across resets and reconcile against manual counts. A missing record means unknown. Never initialise an occupied lot as empty.

For the optional activity log, append one record per crossing under /gate_events with a unique key and the matching device lot letter.

    {"gate":"A","type":"entry","timestamp":{".sv":"timestamp"}}

Use entry or exit. The monitor shows the most recent 25 events for staff and administrators. The public dashboard never derives occupancy by summing a truncated event log.
