import type { PlaybackState } from "./playback.ts";

const JUMP_SEC = 0.35;
const CORRECTION = 0.2;
export const STALE_AFTER_MS = 5000;

export class PlaybackClock {
  private trackId = "";
  private base = 0;
  private baseAt = 0;
  private rate = 0;
  private heardAt = -Infinity;

  receive(state: PlaybackState, now: number) {
    const rate = state.playing ? state.rate : 0;
    const target = state.position + (rate * Math.max(0, now - state.sentAt)) / 1000;
    const current = this.position(now);
    const steady =
      state.trackId === this.trackId &&
      rate > 0 &&
      rate === this.rate &&
      !this.stale(now) &&
      Math.abs(target - current) < JUMP_SEC;
    this.base = steady ? current + (target - current) * CORRECTION : target;
    this.baseAt = now;
    this.rate = rate;
    this.trackId = state.trackId;
    this.heardAt = now;
  }

  stale(now: number) {
    return now - this.heardAt > STALE_AFTER_MS;
  }

  position(now: number) {
    const until = Math.min(now, this.heardAt + STALE_AFTER_MS);
    return this.base + (this.rate * Math.max(0, until - this.baseAt)) / 1000;
  }
}
