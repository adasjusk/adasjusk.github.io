---
title: "Self-Hosted Server Infrastructure"
shortTitle: "Server Ops"
summary: "Linux-hosted multiplayer infrastructure powering mc.oranges.lt and scp.oranges.lt:7778, backed by live status monitoring, wikis, and automated deployments."
category: "infrastructure"
categoryLabel: "Infrastructure"
status: "Production"
year: "2023-2026"
stack: ["Linux", "Bukkit / Purpur", "SCP:SL", "Networking", "Status Monitoring", "Documentation"]
featured: true
order: 4
ditherMode: "rain"
ditherAngle: 0.0
liveUrl: "https://oranges.lt/status.html"
wikiUrl: "https://wiki.oranges.lt/minecraft"
serverAddress: "mc.oranges.lt"
highlights:
  - name: "Orange MC (mc.oranges.lt)"
    lang: "Minecraft Java"
    description: "Long-running anarchy Minecraft world with zero resets and custom Java server tooling."
    url: "https://oranges.lt/minecraft"
  - name: "Orange SCP:SL (scp.oranges.lt:7778)"
    lang: "LabApi"
    description: "Community SCP: Secret Laboratory servers powered by custom C# LabApi plugins."
    url: "https://wiki.oranges.lt/scp"
  - name: "Service Status Portal"
    lang: "Monitoring"
    description: "Real-time availability dashboard tracking every Orange server and web service."
    url: "https://oranges.lt/status.html"
---

## Infrastructure Philosophy

Hosting persistent multiplayer worlds and public web services requires treating community servers like production systems: isolated services, predictable restarts, automated backups, and transparent uptime reporting.

## Active Environments

- **Orange MC (`mc.oranges.lt`):** A persistent Java anarchy server with no map wipes, tuned JVM garbage collection, and first-party Bukkit-based and multi-loader plugins (`RMotd`, `Stuck`, `ClearDrops`, `KillC`, `pv-reminder`).
- **Orange SCP:SL (`scp.oranges.lt:7778`):** Dedicated instances orchestrated with custom LabApi C# plugins (`Announcer`, `ItemManager`, `LateSpawn`, `AutoTFF`, `FunnyPils`, `IOPRestart`) to keep rounds balanced and resilient.
- **Observability & Docs:** Public uptime monitoring at `oranges.lt/status` paired with dedicated technical wikis for both Minecraft and SCP:SL communities.