---
title: "Minecraft Plugin Suite"
shortTitle: "MC Plugins"
summary: "High-efficiency Java plugins built for Bukkit-based servers and multiple loader types, covering dynamic MOTDs, entity cleanup, player recovery, and voice integration."
category: "minecraft"
categoryLabel: "Minecraft / Java"
status: "Maintained"
year: "2024-2026"
stack: ["Java", "Bukkit / Spigot", "Paper / Purpur", "Multi-Loader", "Gradle / Maven"]
featured: true
order: 3
ditherMode: "lines"
ditherAngle: 0.55
repoUrl: "https://github.com/adasjusk"
liveUrl: "https://oranges.lt/minecraft"
wikiUrl: "https://wiki.oranges.lt/minecraft"
serverAddress: "mc.oranges.lt"
highlights:
  - name: "RMotd"
    lang: "Java"
    description: "Flexible Message of the Day customization with clean formatting for server status lists."
    url: "https://github.com/adasjusk/RMotd"
  - name: "ClearDrops"
    lang: "Java"
    description: "Radius-targeted ground item cleanup with configurable item exclusion lists to protect TPS."
    url: "https://github.com/adasjusk/ClearDrops"
  - name: "Stuck"
    lang: "Java"
    description: "Safe-coordinate `/stuck` teleportation workflow to rescue players from terrain locks."
    url: "https://github.com/adasjusk/Stuck"
  - name: "KillC"
    lang: "Java"
    description: "Lightweight `/kill` command utility with minimal overhead and clean permission checks."
    url: "https://github.com/adasjusk/KillC"
  - name: "pv-reminder"
    lang: "Java"
    description: "Detects missing Plasmo Voice clients on join and prompts players with setup guidance."
    url: "https://github.com/adasjusk/pv-reminder"
---

## Performance-First Java Engineering

High-player-count survival and anarchy worlds are sensitive to tick-rate spikes. Every plugin in this Java collection is written with tight allocation budgets, minimal main-thread work, and broad compatibility across **Bukkit-based** servers (Spigot, Paper, Purpur) and other Minecraft loader types.

## Modules & Capabilities

- **Tick stability (`ClearDrops`):** Sweeps dropped ground entities inside defined radii while respecting operator-configured exclusion lists so valuable items are preserved while entity lag is eliminated.
- **Player utility (`Stuck`, `KillC`):** Resolves edge-case world traps using safe block-scanning logic without requiring administrator intervention.
- **Server presentation & onboarding (`RMotd`, `pv-reminder`):** Enhances server list presence and guides newly connected players into proximity voice integration seamlessly.