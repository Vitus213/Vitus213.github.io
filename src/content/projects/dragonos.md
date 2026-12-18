---
title: DragonOS
order: 2
description: Implemented Linux-compatible loop devices and cgroup v2 process limits in a Rust kernel.
category: Systems & Infrastructure
role: Contributor
summary: A Rust operating system that runs Linux binaries.
pull: 1826
date: 2025-08-19
updated: 2026-05-12
repoURL: https://github.com/DragonOS-Community/DragonOS
icon: dragonos.webp
tags: [Rust, Linux, cgroup v2]
---

I worked on two kernel features that containers rely on when mounting disk images and creating processes.

## Mounting disk images

I implemented [loop devices](https://github.com/DragonOS-Community/DragonOS/pull/1261) with separate interfaces for device management and data I/O. During removal, the driver blocks new requests and waits for outstanding operations to finish. It can roll back if removal fails.

## Enforcing process limits

Two concurrent forks could otherwise claim the last available process slot. In the [cgroup v2 controller](https://github.com/DragonOS-Community/DragonOS/pull/1826), I put the quota check and reservation under one lock. A failed fork releases the reservation, and a successful one keeps it until the process exits.

[Read my notes on cgroup v2 (Chinese)](/blog/cgroup/)
