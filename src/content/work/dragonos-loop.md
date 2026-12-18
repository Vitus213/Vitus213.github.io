---
company: DragonOS
project: dragonos
role: Rust Kernel Contributor
category: Open Source
icon: dragonos.webp
dateStart: 2025-05-01
dateEnd: Present
---
I contribute to [DragonOS](/projects/dragonos/), a Rust operating system that runs Linux binaries.

- Implemented [loop block devices](https://github.com/DragonOS-Community/DragonOS/pull/1261) for mounting disk images. The driver tracks outstanding I/O so removal can drain requests safely.
- Integrated [cgroup v2](https://github.com/DragonOS-Community/DragonOS/pull/1826) with process creation, migration, and exit. Atomic quota reservations prevent concurrent forks from exceeding process limits.
