import type { PlaybackState } from "./playback.ts";

const JUMP_SEC = 0.12;
const CORRECTION = 0.35;

export class PlaybackClock {
  private key = "";
  private playing = false;
  private pausedAt = 0;
  private origin = 0;

  receive(state: PlaybackState) {
    const target = state.measuredAt / 1000 - state.positionSec;
    const steady =
      this.playing &&
      state.playing &&
      state.key === this.key &&
      Math.abs(target - this.origin) < JUMP_SEC;
    this.origin = steady ? this.origin + (target - this.origin) * CORRECTION : target;
    this.pausedAt = state.positionSec;
    this.playing = state.playing;
    this.key = state.key;
  }

  position(now: number) {
    return this.playing ? now / 1000 - this.origin : this.pausedAt;
  }
}
