---
title: Voiceless
description: Built push-to-talk dictation for Wayland with cloud and local speech recognition.
category: AI & Developer Tools
role: Creator
summary: A dictation shortcut for Linux desktops.
date: 2026-06-30
repoURL: https://github.com/Vitus213/voiceless
icon: voiceless.webp
tags: [Rust, Wayland, PipeWire]
---

I wanted one shortcut for dictation across editors, terminals, and browsers. Voiceless records audio through PipeWire and transcribes it while I speak. When I release the shortcut, it inserts the final text into the focused window using wtype or the clipboard.

The default backend uses DashScope. A local Sherpa-ONNX streaming Paraformer model keeps audio on the machine.

To check audio capture and text input on NixOS, run the following command.

~~~sh
nix run github:Vitus213/voiceless -- doctor
~~~
