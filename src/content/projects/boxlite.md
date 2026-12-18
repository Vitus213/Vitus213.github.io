---
title: BoxLite
order: 1
description: Hot-plugged shared directories and reclaimed idle guest memory in a Rust microVM runtime for AI agents.
category: Systems & Infrastructure
role: Contributor
summary: A microVM runtime that isolates AI agents and their tools.
pull: 2300
date: 2026-11-04
updated: 2026-12-09
repoURL: https://github.com/boxlite-ai/boxlite
icon: boxlite.webp
tags: [Rust, KVM, virtio-fs]
---

BoxLite runs OCI images inside lightweight virtual machines. I worked on the Rust virtual machine monitor and the APIs that expose its devices to sandbox users.

## Mounting a directory after boot

A running agent may need a dataset that was unavailable when its sandbox started. I added [dynamic exports](https://github.com/boxlite-ai/boxlite/pull/2301) so a single virtio-fs device can serve multiple directories without using an interrupt line for every mount.

I connected [bx.mount()](https://github.com/boxlite-ai/boxlite/pull/3060) to the guest mount operation and stored the configuration in SQLite. The [same API](https://github.com/boxlite-ai/boxlite/pull/3295) now lists and removes volumes attached at startup or at runtime.

## Returning idle pages to the host

I implemented free-page reporting for virtio-balloon. The host can reclaim unused physical pages while the guest keeps its configured memory capacity.

In a [Linux guest test on KVM](https://github.com/boxlite-ai/boxlite/pull/2300), the number of resident pages in a 64 MiB test region fell from 16,384 to 7,168. All 4,096 live pages stayed resident. I verified that their contents survived and the guest could reuse the reclaimed pages.
