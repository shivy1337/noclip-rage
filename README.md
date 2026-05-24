# noclip-rage

A plug-and-play admin **noclip** for [RAGE MP](https://rage.mp/) servers, written in TypeScript.

![preview](preview.png)

The local player ped renders semi-transparent for the admin, fully invisible to everyone else, and keeps its idle animations while flying.

## Features

- **Server-validated** — server runs your `isAllowed` callback every toggle, so no spoofed client can unlock noclip.
- **F2** to toggle on / off (configurable).
- **WASD** for camera-relative movement, **Space** up, **Ctrl** down.
- **Tap Shift** to cycle 4 speed levels (default `10 / 25 / 60 / 130` m/s).
- **Idle anim preserved** — velocity-driven movement, no per-frame teleport, no T-pose.
- **Ghost mode** — `player.alpha = 0` (others see nothing) + local alpha override (you see your own ped as a semi-transparent ghost).
- **Zero dependencies** — only the RAGE MP runtime.

## Layout

```
noclip/
├─ client/noclip.client.ts   ← bind key, drive ped via velocity
├─ server/noclip.server.ts   ← validate permission, broadcast state
└─ shared/events.ts          ← shared event names
```

## Install

```bash
git clone https://github.com/shivy1337/noclip-rage
```

Drop the `noclip/` folder into your TypeScript source tree (e.g. `src/skillz/noclip/`) and import from there. The module has no `package.json` and no transitive deps — your existing RAGE MP build (`tsc` / `esbuild` / `webpack`) will pick it up.

## Server usage

```ts
import { registerNoclipServer } from "./skillz/noclip/server/noclip.server";

registerNoclipServer({
  isAllowed: (player) => {
    // Plug in your own admin check.
    const user = getCachedUser(player);
    return user !== null && user.adminLevel >= 1;
  },
  onToggle: (player, enabled) => {
    // Optional. Use for notifications, logging, etc.
    console.log(`[noclip] ${player.name} → ${enabled ? "ON" : "OFF"}`);
  },
});
```

Query state from elsewhere in your server code:

```ts
import { isInNoclip } from "./skillz/noclip/server/noclip.server";

if (isInNoclip(player)) { /* … */ }
```

## Client usage

```ts
import { registerNoclipClient } from "./skillz/noclip/client/noclip.client";

registerNoclipClient(); // defaults: F2, [10, 25, 60, 130] m/s, ghost alpha 140
```

All config fields are optional:

```ts
registerNoclipClient({
  toggleKey: 0x72,             // F3 instead of F2
  speeds: [5, 15, 40, 100],    // m/s, cycled by tapping Shift
  selfGhostAlpha: 100,         // 0 = fully invisible to self, 255 = opaque
});
```

## Controls

| Key       | Action                                          |
|-----------|-------------------------------------------------|
| **F2**    | Toggle noclip                                   |
| **WASD**  | Move (camera-relative)                          |
| **Space** | Move up                                         |
| **Ctrl**  | Move down                                       |
| **Shift** | Tap to cycle speed: `1 → 2 → 3 → 4 → 1`         |

## Notes

- Both modules import `../shared/events`. Keep the folder structure intact, or adjust the import paths if you flatten it.
- Server sets `player.alpha = 0` on enable and back to `255` on disable. If other code in your project also writes `player.alpha`, coordinate accordingly.
- The `playerQuit` cleanup is registered inside `registerNoclipServer`. RAGE MP supports multiple handlers per event, so registering your own `playerQuit` elsewhere is fine.

## License

MIT — see [LICENSE](LICENSE).
