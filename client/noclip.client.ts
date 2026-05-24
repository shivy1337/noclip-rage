import { NoclipEvents } from "../shared/events";

export interface NoclipClientConfig {

  toggleKey?: number;

  speeds?: ReadonlyArray<number>;

  selfGhostAlpha?: number;
}


const CTRL_MOVE_UP = 32;     // W
const CTRL_MOVE_DOWN = 33;   // S
const CTRL_MOVE_LEFT = 34;   // A
const CTRL_MOVE_RIGHT = 35;  // D
const CTRL_SPRINT = 21;      // Shift
const CTRL_JUMP = 22;        // Space
const CTRL_DUCK = 36;        // Ctrl

let active = false;
let renderAttached = false;
let speedLevel = 0;
let shiftWasPressed = false;

let toggleKey = 0x71;
let speeds: ReadonlyArray<number> = [10, 25, 60, 130];
let selfGhostAlpha = 140;

function onNoclipRender(): void {
  const handle = mp.players.local.handle as number;

  mp.game.entity.setAlpha(handle, selfGhostAlpha, false);

  const controls = mp.game.controls;
  controls.disableControlAction(0, CTRL_MOVE_UP, true);
  controls.disableControlAction(0, CTRL_MOVE_DOWN, true);
  controls.disableControlAction(0, CTRL_MOVE_LEFT, true);
  controls.disableControlAction(0, CTRL_MOVE_RIGHT, true);
  controls.disableControlAction(0, CTRL_JUMP, true);
  controls.disableControlAction(0, CTRL_DUCK, true);
  controls.disableControlAction(0, CTRL_SPRINT, true);

  const w = controls.isDisabledControlPressed(0, CTRL_MOVE_UP);
  const s = controls.isDisabledControlPressed(0, CTRL_MOVE_DOWN);
  const a = controls.isDisabledControlPressed(0, CTRL_MOVE_LEFT);
  const d = controls.isDisabledControlPressed(0, CTRL_MOVE_RIGHT);
  const shift = controls.isDisabledControlPressed(0, CTRL_SPRINT);
  const up = controls.isDisabledControlPressed(0, CTRL_JUMP);
  const down = controls.isDisabledControlPressed(0, CTRL_DUCK);

  if (shift && !shiftWasPressed) {
    speedLevel = (speedLevel + 1) % speeds.length;
  }
  shiftWasPressed = shift;

  const hasInput = w || s || a || d || up || down;
  if (!hasInput) {
    mp.game.entity.setVelocity(handle, 0, 0, 0);
    return;
  }

  const rot = mp.game.cam.getGameplayCamRot(2);
  const yaw = (rot.z * Math.PI) / 180;
  const pitch = (rot.x * Math.PI) / 180;

  const cosP = Math.cos(pitch);
  const fx = -Math.sin(yaw) * cosP;
  const fy = Math.cos(yaw) * cosP;
  const fz = Math.sin(pitch);

  const rx = Math.cos(yaw);
  const ry = Math.sin(yaw);

  const speed = speeds[speedLevel]!;

  let dx = 0;
  let dy = 0;
  let dz = 0;
  if (w) { dx += fx; dy += fy; dz += fz; }
  if (s) { dx -= fx; dy -= fy; dz -= fz; }
  if (d) { dx += rx; dy += ry; }
  if (a) { dx -= rx; dy -= ry; }
  if (up) dz += 1;
  if (down) dz -= 1;


  mp.game.entity.setVelocity(handle, dx * speed, dy * speed, dz * speed);
}

function enable(): void {
  if (active) return;
  active = true;
  speedLevel = 0;
  shiftWasPressed = false;
  const handle = mp.players.local.handle as number;

  mp.game.entity.setCollision(handle, false, true);
  mp.game.entity.setInvincible(handle, true);

  if (!renderAttached) {
    mp.events.add("render", onNoclipRender);
    renderAttached = true;
  }
}

function disable(): void {
  if (!active) return;
  active = false;
  const handle = mp.players.local.handle as number;

  mp.game.entity.setCollision(handle, true, true);
  mp.game.entity.setInvincible(handle, false);
  mp.game.entity.resetAlpha(handle);

  if (renderAttached) {
    mp.events.remove("render", onNoclipRender);
    renderAttached = false;
  }
}

function onToggleKey(): void {
  mp.events.callRemote(NoclipEvents.Toggle);
}

export function registerNoclipClient(config: NoclipClientConfig = {}): void {
  if (config.toggleKey !== undefined) toggleKey = config.toggleKey;
  if (config.speeds !== undefined) speeds = config.speeds;
  if (config.selfGhostAlpha !== undefined) selfGhostAlpha = config.selfGhostAlpha;

  mp.keys.bind(toggleKey, false, onToggleKey);
  mp.events.add(NoclipEvents.State, (state: number) => {
    if (state === 1) enable();
    else disable();
  });
}
