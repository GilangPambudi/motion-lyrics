export type Zone = { first: number; last: number; lead: number };
export type Pace = [song: number, local: number][];

const HOLD = 0.15;

export const makePace = (enter: number, zones: Zone[]): Pace => {
  const pace: Pace = [[enter, 0]];
  zones.forEach((zone, i) => {
    let [song, local] = pace[pace.length - 1];
    if (i > 0) {
      const settled = Math.min(zones[i - 1].last + HOLD, zone.first - 0.05);
      if (settled > song) {
        local += settled - song;
        song = settled;
        pace.push([song, local]);
      }
    }
    const first = Math.max(zone.first, song + 0.01);
    pace.push([first, local + Math.max(zone.lead, first - song)]);
  });
  return pace;
};

export const localTime = (pace: Pace, song: number): number => {
  const after = pace.findIndex(([at]) => song < at);
  if (after === 0) return song - pace[0][0] + pace[0][1];
  const [fromSong, fromLocal] = pace[(after < 0 ? pace.length : after) - 1];
  if (after < 0) return fromLocal + song - fromSong;
  const [toSong, toLocal] = pace[after];
  return fromLocal + ((song - fromSong) / (toSong - fromSong)) * (toLocal - fromLocal);
};
