---
title: TaiL
description: Tracked active window time on niri and built a native Wayland dashboard backed by ActivityWatch.
category: Personal & Learning
role: Creator
summary: A local dashboard for understanding time spent in desktop apps.
date: 2025-01-16
updated: 2026-12-16
repoURL: https://github.com/Vitus213/TaiL
icon: tail.svg
tags: [Rust, Wayland, ActivityWatch]
---

A window can stay focused long after someone leaves the keyboard. TaiL records focus changes and idle periods separately so the dashboard can distinguish those cases.

I originally built TaiL for Hyprland. The current version subscribes to niri window events, receives Wayland idle notifications, and stores the results in ActivityWatch. The native dashboard draws the timeline in Rust with tiny-skia.
