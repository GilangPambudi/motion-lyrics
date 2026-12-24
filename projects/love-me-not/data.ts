import { LyricProjectConfig } from "../../src/engine/types";

const LOVE_ME_NOT_BASE: Omit<
  LyricProjectConfig,
  "id" | "platform" | "width" | "height"
> = {
  slug: "love-me-not",
  title: "Love Me Not",
  artist: "Ravyn Lenae",
  iconStyle: "os27",
  bpm: 110,
  fps: 30,
  durationSec: 35.0,
  audioSrc: "projects/love-me-not/audio.ogg",
  audioFadeOutStartSec: 33.4,
  audioFadeOutEndSec: 35.0,
  watermark: undefined,
  portraitTheme: {
    sway: 0.35,
    wallpaper: ["#BE6456", "#B31B1E", "#541F20", "#140403"],
    wallpaperGradient: true,
    phoneWallpaperSrc: "assets/wallpapers/ios27/pink.png",
  },
  scenes: {
    notes: {
      startSec: 0.0,
      endSec: 4.6,
      transitionOutSec: 4.15,
      statusTime: "23:42",
      statusDate: "Fri Oct 23",
      batteryPercent: 64,
      words: [
        { text: "You", startSec: 0.3 },
        { text: "gotta", startSec: 0.6 },
        { text: "say", startSec: 0.9 },
        { text: "that", startSec: 1.3, lineBreakBefore: true },
        { text: "you're", startSec: 1.55 },
        { text: "sorry", startSec: 1.8 },
        { text: "at", startSec: 2.6, lineBreakBefore: true },
        { text: "the", startSec: 2.8 },
        { text: "end", startSec: 3.0 },
        { text: "of", startSec: 3.25 },
        { text: "the", startSec: 3.45 },
        { text: "night", startSec: 3.7 },
      ],
    },
    google: {
      startSec: 4.6,
      endSec: 8.8,
      transitionOutSec: 8.5,
      statusTime: "23:42",
      statusDate: "Fri Oct 23",
      batteryPercent: 64,
      domain: "google.com",
      queryText: "Wake up in the morning, everything's",
      typingStartSec: 4.6,
      typingEndSec: 7.3,
      notification: {
        sender: "???",
        message: "alright",
        timeLabel: "now",
        appearSec: 7.4,
      },
    },
    imessage: {
      startSec: 8.8,
      endSec: 13.2,
      transitionOutSec: 12.85,
      timestampLabel: "Today 23.42",
      inputPlaceholder: "iMessage",
      bubbles: [
        {
          text: "at the end",
          appearSec: 8.8,
          revealDurationSec: 0.45,
        },
        {
          text: "of the story",
          appearSec: 9.75,
          revealDurationSec: 0.45,
        },
        {
          text: "you're holdin' me tight",
          appearSec: 10.7,
          revealDurationSec: 0.75,
        },
      ],
    },
    musicPlayer: {
      startSec: 13.2,
      endSec: 16.0,
      transitionOutSec: 15.65,
      title: "Love Me Not",
      artist: "Ravyn Lenae",
      albumLabelTop: "RAVYN LENAE",
      albumLabelMain: "LOVE ME NOT",
      albumAccentColor: "#CC3424",
      albumCoverSrc: "projects/love-me-not/cover.jpg",
      pastLine: "At the end of the story, you're holdin' me tight",
      activeWords: [
        { text: "I", startSec: 13.2 },
        { text: "don't", startSec: 13.4 },
        { text: "need", startSec: 13.65 },
        { text: "to", startSec: 13.95 },
        { text: "worry,", startSec: 14.2 },
        { text: "am", startSec: 14.9, lineBreakBefore: true },
        { text: "I", startSec: 15.1 },
        { text: "out", startSec: 15.3 },
        { text: "of", startSec: 15.5 },
        { text: "my", startSec: 15.7 },
        { text: "mind?", startSec: 15.9 },
      ],
      upcomingLines: [
        "And, oh, it's hard to see you",
        "But I wish you were right here",
        "Oh, it's hard to leave you",
      ],
    },
    notebook: {
      startSec: 16.0,
      endSec: 20.6,
      transitionOutSec: 20.25,
      accentColor: "#BA161B",
      phrases: [
        {
          lines: ["AND, OH,"],
          startSec: 16.0,
          foldSec: 16.82,
          foldDirection: "back-top",
          words: [
            { text: "AND,", startSec: 16.0 },
            { text: "OH,", startSec: 16.35 },
          ],
        },
        {
          lines: ["IT'S HARD", "TO SEE YOU"],
          startSec: 16.9,
          foldSec: 18.22,
          foldDirection: "back-top",
          words: [
            { text: "IT'S", startSec: 16.9 },
            { text: "HARD", startSec: 17.2 },
            { text: "TO", startSec: 17.5, lineBreakBefore: true },
            { text: "SEE", startSec: 17.75 },
            { text: "YOU", startSec: 18.0 },
          ],
        },
        {
          lines: ["BUT I WISH YOU", "WERE RIGHT HERE"],
          startSec: 18.3,
          italic: true,
          words: [
            { text: "BUT", startSec: 18.3 },
            { text: "I", startSec: 18.45 },
            { text: "WISH", startSec: 18.6 },
            { text: "YOU", startSec: 19.0 },
            { text: "WERE", startSec: 19.25, lineBreakBefore: true },
            { text: "RIGHT", startSec: 19.5 },
            { text: "HERE", startSec: 19.9 },
          ],
        },
      ],
    },
    youtube: {
      startSec: 20.6,
      endSec: 28.8,
      transitionOutSec: 28.5,
      searchQuery: "Oh, it's hard to leave you when I get you everywhere",
      typingStartSec: 20.6,
      typingEndSec: 24.4,
      zoomOutStartSec: 24.7,
      zoomOutDurationSec: 0.85,
      videoTitle: "Ravyn Lenae - Love Me Not (Official Music Video)",
      channelName: "Ravyn Lenae",
      channelInitials: "RL",
      channelAvatarSrc: "projects/love-me-not/channel.jpg",
      viewsLabel: "120M views",
      subscribersLabel: "339K subscribers",
      likesLabel: "1.2M",
      notificationBadge: "17+",
      timestampDisplay: "2:14 / 3:38",
      subtitles: [
        {
          text: "All this time I'm thinking",
          startSec: 24.7,
          endSec: 26.6,
        },
        {
          text: "I'm strong enough to sink it",
          startSec: 26.7,
          endSec: 28.5,
        },
      ],
    },
    finale: {
      startSec: 28.8,
      endSec: 35.0,
      openerWords: [
        { text: "OH,", startSec: 28.8 },
        { text: "NO,", startSec: 29.15 },
      ],
      flipLineWords: [
        { text: "I", startSec: 29.6 },
        { text: "DON'T", startSec: 29.85 },
        { text: "NEED", startSec: 30.15, lineBreakBefore: true },
        { text: "YOU", startSec: 30.45 },
      ],
      flipStartSec: 30.65,
      flipDurationSec: 0.45,
      closingGroups: [
        {
          words: [
            { text: "BUT", startSec: 31.1 },
            { text: "I", startSec: 31.25 },
            { text: "MISS", startSec: 31.4 },
            { text: "YOU", startSec: 31.7 },
          ],
        },
        {
          words: [
            { text: "COME", startSec: 32.0 },
            { text: "HERE", startSec: 32.45 },
          ],
        },
      ],
      pulseBeatsSec: [33.9],
      visualFadeOutStartSec: 34.2,
      visualFadeOutEndSec: 34.85,
    },
  },
};

export const loveMeNotPortrait: LyricProjectConfig = {
  ...LOVE_ME_NOT_BASE,
  id: "LoveMeNotPortrait",
  platform: "ios",
  width: 1080,
  height: 1920,
};

export const loveMeNotLandscape: LyricProjectConfig = {
  ...LOVE_ME_NOT_BASE,
  id: "LoveMeNotLandscape",
  platform: "macos",
  width: 1920,
  height: 1080,
};

export const loveMeNotWindows: LyricProjectConfig = {
  ...LOVE_ME_NOT_BASE,
  id: "LoveMeNotWindows",
  platform: "windows",
  width: 1920,
  height: 1080,
};

export const loveMeNotOneUI: LyricProjectConfig = {
  ...LOVE_ME_NOT_BASE,
  id: "LoveMeNotOneUI",
  platform: "oneui",
  width: 1080,
  height: 1920,
};
