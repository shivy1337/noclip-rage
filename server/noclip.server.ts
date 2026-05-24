import { NoclipEvents } from "../shared/events";

export interface NoclipServerConfig {

  isAllowed: (player: PlayerMp) => boolean;

  onToggle?: (player: PlayerMp, enabled: boolean) => void;
}

const noclipByPlayerId = new Set<number>();

function onPlayerQuit(player: PlayerMp): void {
  noclipByPlayerId.delete(player.id);
}

export function registerNoclipServer(config: NoclipServerConfig): void {
  mp.events.add(NoclipEvents.Toggle, (player: PlayerMp) => {
    if (!config.isAllowed(player)) return;

    const enabled = !noclipByPlayerId.has(player.id);
    if (enabled) noclipByPlayerId.add(player.id);
    else noclipByPlayerId.delete(player.id);


    player.alpha = enabled ? 0 : 255;
    player.call(NoclipEvents.State, [enabled ? 1 : 0]);
    config.onToggle?.(player, enabled);
  });

  mp.events.add("playerQuit", onPlayerQuit);
}

export function isInNoclip(player: PlayerMp): boolean {
  return noclipByPlayerId.has(player.id);
}
