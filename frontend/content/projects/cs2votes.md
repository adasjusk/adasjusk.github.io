---
title: "CS2Votes"
shortTitle: "CS2Votes"
summary: "Automated end-of-match workshop map voting plugin for Counter-Strike 2 servers, written in C# for seamless rotation management."
category: "infrastructure"
categoryLabel: "Server Plugin / C#"
status: "Maintained"
year: "2026"
stack: ["C#", "CS2 Server", "Workshop API"]
featured: false
order: 5
ditherMode: "lines"
ditherAngle: -0.45
repoUrl: "https://github.com/adasjusk/CS2Votes"
highlights:
  - name: "CS2Votes Repository"
    lang: "C#"
    description: "Source code and configuration guide for automated CS2 workshop map voting."
    url: "https://github.com/adasjusk/CS2Votes"
---

## Purpose

**CS2Votes** solves a common operational gap on custom Counter-Strike 2 servers: letting players cleanly vote on the next Steam Workshop map at match completion without requiring manual RCON commands or brittle external scripts.

## Engineering Notes

- Written in **C#** with straightforward server configuration for workshop map pools.
- Triggers deterministically at match end, tallies player votes, and transitions cleanly into the winning workshop map.