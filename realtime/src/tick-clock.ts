export class TickClock {
  private second: number | null = null;
  private anchor = 0;
  private anchoredAt = 0;
  private lastTickAt = -Infinity;

  update(second: number, now: number) {
    if (second === this.second) return;
    const step = this.second === null ? null : second - this.second;
    this.second = second;
    this.anchor = second;
    this.anchoredAt = now;
    this.lastTickAt = step === 1 ? now : -Infinity;
  }

  ticking(now: number) {
    return now - this.lastTickAt < 1600;
  }

  position(now: number, playing: boolean) {
    if (!playing) return this.anchor;
    return this.anchor + Math.min(0.999, (now - this.anchoredAt) / 1000);
  }
}
