export const SITE = {
  name: 'adasjusk',
  fullName: 'Adas',
  role: 'Backend Developer, Server & Embedded Device Engineer',
  description: 'Portfolio of Adas (adasjusk): backend developer, server engineer, embedded device engineer, privacy-focused tool maker, and developer of SCP:SL LabApi & Bukkit-based / multi-loader Minecraft plugins.',
  bio: 'I am Adas (adasjusk), a backend developer, server engineer, and embedded device engineer from Lithuania. I run CachyOS Linux, build privacy-focused software at OrangStudio, manage Linux servers, write C# and Java plugins for SCP:SL and Minecraft (Bukkit-based and multi-loader), and work with Rust and embedded hardware.',
  url: 'https://adasjusk.is-a.dev',
  email: 'adasjusk@oranges.lt',
  location: 'Lithuania',
  company: {
    name: 'OrangStudio',
    domain: 'oranges.lt',
    url: 'https://oranges.lt',
    github: 'https://github.com/OrangLT',
    studioGithub: 'https://github.com/Orang-Studio'
  },
  socials: [
    { name: 'GitHub', handle: 'github.com/adasjusk', url: 'https://github.com/adasjusk', icon: 'ph:github-logo' },
    { name: 'OrangStudio', handle: 'oranges.lt', url: 'https://oranges.lt', icon: 'ph:globe-hemisphere-west' },
    { name: 'Discord', handle: 'discord.gg/cpkfnRuRv7', url: 'https://discord.gg/cpkfnRuRv7', icon: 'ph:discord-logo' },
    { name: 'YouTube', handle: '@adasjusk', url: 'https://www.youtube.com/@adasjusk?sub_confirmation=1', icon: 'ph:youtube-logo' }
  ],
  scpPlugins: [
    { name: 'Announcer', desc: 'Facility role scanner with automated C.A.S.S.I.E. announcements.', url: 'https://github.com/adasjusk/Announcer' },
    { name: 'ItemManager', desc: 'Configurable item control and rules for SCP:SL servers.', url: 'https://github.com/adasjusk/ItemManager' },
    { name: 'LateSpawn', desc: 'Fair spawn-window handling for late-joining players (LabApi).', url: 'https://github.com/adasjusk/LateSpawn' },
    { name: 'AutoTFF', desc: 'Automatically toggles friendly fire on round end and start.', url: 'https://github.com/adasjusk/AutoTFF' },
    { name: 'FunnyPils', desc: 'Redesigned SCP-500 effect system inspired by Chaos Theory.', url: 'https://github.com/adasjusk/FunnyPils' },
    { name: 'IOPRestart', desc: 'InternalOpenPluginRestart utility for clean server restarts.', url: 'https://github.com/adasjusk/IOPRestart' }
  ],
  mcPlugins: [
    { name: 'RMotd', desc: 'Customizable Message of the Day formatting for server lists.', url: 'https://github.com/adasjusk/RMotd' },
    { name: 'ClearDrops', desc: 'Radius-based ground item cleanup with configurable exclusions.', url: 'https://github.com/adasjusk/ClearDrops' },
    { name: 'Stuck', desc: 'Safe-coordinate /stuck teleportation for trapped players.', url: 'https://github.com/adasjusk/Stuck' },
    { name: 'KillC', desc: 'Lightweight /kill server utility plugin with clean permissions.', url: 'https://github.com/adasjusk/KillC' },
    { name: 'pv-reminder', desc: 'Reminds joining players to install Plasmo Voice when missing.', url: 'https://github.com/adasjusk/pv-reminder' }
  ],
  servers: [
    {
      id: 'orange-mc',
      name: 'Orange MC',
      platform: 'Minecraft / Bukkit & Purpur Java',
      address: 'mc.oranges.lt',
      summary: 'Persistent Java anarchy server with zero resets and first-party Bukkit-based and multi-loader plugins.',
      url: 'https://oranges.lt/minecraft',
      wikiUrl: 'https://wiki.oranges.lt/minecraft',
      statusUrl: 'https://oranges.lt/status.html',
      plugins: ['RMotd', 'Stuck', 'ClearDrops', 'KillC', 'pv-reminder']
    },
    {
      id: 'orange-scp',
      name: 'Orange SCP:SL',
      platform: 'SCP: Secret Laboratory / LabApi',
      address: 'scp.oranges.lt:7778',
      summary: 'Dedicated SCP:SL instances running custom C# LabApi plugins for round automation and management.',
      wikiUrl: 'https://wiki.oranges.lt/scp',
      statusUrl: 'https://oranges.lt/status.html',
      plugins: ['Announcer', 'ItemManager', 'LateSpawn', 'AutoTFF', 'FunnyPils', 'IOPRestart']
    }
  ],
  stack: [
    { group: 'Languages', items: ['C#', 'Java', 'Rust', 'Python'] },
    { group: 'Plugins & Modding', items: ['SCP:SL LabApi', 'Bukkit / Spigot / Paper / Purpur', 'Multi-Loader Minecraft APIs', 'CS2 Server Plugins'] },
    { group: 'Backend & Embedded', items: ['Embedded Device Engineering', 'Linux Server Administration', 'Multiplayer Infrastructure', 'Networking & Monitoring', 'Web Backends & APIs'] },
    { group: 'Environment', items: ['CachyOS Linux', 'Git & GitHub Actions', 'Open Source / FOSS', 'Zero-Telemetry Systems'] }
  ]
};