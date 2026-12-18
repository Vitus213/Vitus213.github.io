---
company: BoxLite
project: boxlite
role: Virtualization Engineering Intern
category: Internships
icon: boxlite.webp
dateStart: 2026-09-01
dateEnd: Present
---
I work on the Rust virtual machine monitor and sandbox APIs at [BoxLite](/projects/boxlite/).

- Built a shared virtio-fs device for dynamic directory exports and persisted mount configurations across restarts.
- Implemented [free-page reporting](https://github.com/boxlite-ai/boxlite/pull/2300). In a 64 MiB KVM test region, resident pages fell by **56%** while all live data remained intact.
- Unified execution IDs across the runtime, CLI, REST API, and SDKs so clients can [reconnect to running commands](https://github.com/boxlite-ai/boxlite/pull/2222) after a disconnect.
