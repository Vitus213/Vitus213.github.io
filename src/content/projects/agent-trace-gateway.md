---
title: Agent Trace Gateway
description: Reconstructed multi-turn agent sessions from streaming model responses and tool calls.
category: AI & Developer Tools
role: Creator
summary: A proxy that traces agent sessions across model providers.
date: 2026-08-21
repoURL: https://github.com/Vitus213/agent-trace-gateway
icon: trace
tags: [Rust, Pingora, OTLP]
---

I moved trace collection out of the application gateway into a separate Pingora proxy. It forwards requests while a separate processing path reconstructs Anthropic Messages, OpenAI Responses, and Chat Completions streams.

The gateway groups requests by session ID when available. For clients without an explicit ID, it compares message prefixes within the same credential scope. It exports the resulting traces to Langfuse over OTLP so developers can follow a tool call through to the next model response.
