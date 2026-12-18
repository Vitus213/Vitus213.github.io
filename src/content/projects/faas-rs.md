---
title: "faas-rs"
description: Added tenant authentication and function access checks to a Rust serverless platform.
category: Systems & Infrastructure
role: Contributor
summary: A multi-tenant platform for running serverless functions.
pull: 109
icon: faas-rs.webp
tags: [Rust, Actix Web, PostgreSQL]
date: "Apr 25 2025"
repoURL: "https://github.com/faas-rs/faasd-in-rust"
---

I implemented registration, login, and access checks for a multi-tenant function service.

- Stored salted password hashes with Argon2id and issued signed JWTs after login.
- Checked bearer tokens in Actix Web middleware before protected function requests reached their handlers.
- Used asynchronous Diesel queries and a bb8 connection pool for PostgreSQL.
- Mapped authentication failures to HTTP responses and covered core flows with unit and integration tests.
