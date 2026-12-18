---
title: gpucage
order: 3
description: Built a Rust daemon that lends idle GPU memory to other jobs and reclaims it on demand.
category: Systems & Infrastructure
role: Creator
summary: A GPU memory manager for CUDA jobs sharing a single device.
date: 2026-11-30
repoURL: https://github.com/Vitus213/gpucage
icon: gpu
tags: [Rust, CUDA, Linux]
---

I built a Rust daemon and a user-space library to manage GPU memory without changing the installed CUDA libraries or kernel driver.

## Guaranteed and borrowed memory

With a 4 GiB budget, two jobs can each reserve 2 GiB. If the training job is idle, an inference job can borrow an extra 1 GiB. The daemon requests that memory back when the training job needs its share.

## Reclaiming memory

A returned lease does not guarantee that the driver has freed physical memory. The runtime checks for actual eviction before retrying a failed allocation. It also tracks process exits through pidfd to recover outstanding leases.

The library relies on cooperating processes. It provides resource management, not a security boundary for untrusted code.
