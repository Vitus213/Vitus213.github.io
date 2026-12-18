---
title: SpecPatrol
description: Built an issue triage and repair workflow with isolated execution, regression tests, and human review.
category: AI & Developer Tools
role: Creator
summary: A tool that turns GitHub issues into testable specifications.
date: 2026-08-01
repoURL: https://github.com/Vitus213/specpatrol
icon: check
tags: [GitHub, Docker, OpenHands]
---

SpecPatrol starts by reproducing a GitHub issue and turning the expected behavior into a testable specification. Each repair runs in a separate Docker sandbox.

Patrol Core coordinates approvals, implementation, tests, independent review, and CI checks. OpenHands is one execution backend, so the review criteria can stay the same when the executor changes.

Human approval is the default for merging. The full OpenHands workflow still needs validation in production.
