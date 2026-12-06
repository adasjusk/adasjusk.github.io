---
title: "SCP:SL LabApi Plugin Suite"
shortTitle: "SCP:SL Plugins"
summary: "Modular C# server-side plugins engineered on LabApi for automated facility announcements, item rules, late-spawn fairness, and round automation."
category: "scp"
categoryLabel: "SCP:SL / C#"
status: "Production"
year: "2025-2026"
stack: ["C#", ".NET", "LabApi", "SCP:SL Server", "Event Systems"]
featured: true
order: 2
ditherMode: "lines"
ditherAngle: -0.75
repoUrl: "https://github.com/adasjusk"
wikiUrl: "https://wiki.oranges.lt/scp"
serverAddress: "scp.oranges.lt:7778"
highlights:
  - name: "Announcer"
    lang: "C#"
    description: "Scans active facility roles and triggers structured C.A.S.S.I.E. audio announcements."
    url: "https://github.com/adasjusk/Announcer"
  - name: "ItemManager"
    lang: "C#"
    description: "Granular server-side item configuration, filtering, and inventory rules for SCP:SL."
    url: "https://github.com/adasjusk/ItemManager"
  - name: "LateSpawn"
    lang: "C#"
    description: "Fair grace-window spawning for players joining shortly after round initialization."
    url: "https://github.com/adasjusk/LateSpawn"
  - name: "AutoTFF"
    lang: "C#"
    description: "Automatically toggles friendly fire on round end and resets it cleanly on round start."
    url: "https://github.com/adasjusk/AutoTFF"
  - name: "FunnyPils"
    lang: "C#"
    description: "Extensible SCP-500 effect system inspired by Chaos Theory custom item mechanics."
    url: "https://github.com/adasjusk/FunnyPils"
  - name: "IOPRestart"
    lang: "C#"
    description: "InternalOpenPluginRestart utility ensuring deterministic server restarts under load."
    url: "https://github.com/adasjusk/IOPRestart"
---

## Architecture & Focus

Running stable multiplayer instances requires predictable event hooks, clean lifecycle management, and zero memory leaks across hundreds of consecutive rounds. This C# suite targets **SCP: Secret Laboratory's LabApi**, keeping each capability isolated into a focused, single-purpose plugin.

## Key Engineering Highlights

- **Event-driven round lifecycle:** `AutoTFF` and `LateSpawn` hook directly into round-state transitions so administrative behaviors execute deterministically without manual staff intervention.
- **Automated C.A.S.S.I.E. telemetry:** `Announcer` inspects live entity state across facility zones and synthesizes timed intercom announcements.
- **Operational resilience:** `IOPRestart` handles forced clean restarts when server processes need automated recovery, while `ItemManager` gives server operators fine-grained control over item distribution and balance.
- **Open documentation:** Configuration schemas and deployment guides are maintained alongside the live servers on the Orange SCP Wiki.