import { LyricProjectConfig } from "../../src/engine/types";

const TODAY = new Date()
  .toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
  .replace(",", "");

export const astagaBercandaPortrait: LyricProjectConfig = {
  id: "AstagaBercandaPortrait",
  slug: "astaga-bercanda",
  title: "Astaga Bercanda",
  artist: "Akbar Chalay & Mingse",
  platform: "ios",
  iconStyle: "os27",
  bpm: 135,
  fps: 30,
  width: 1080,
  height: 1920,
  durationSec: 38,
  audioSrc: "projects/astaga-bercanda/audio.ogg",
  audioFadeOutStartSec: 36.6,
  audioFadeOutEndSec: 38,
  portraitTheme: {
    sway: 1,
    musicBackdrop: "linear-gradient(135deg, #160A1C 0%, #3D1740 52%, #7F3368 100%)",
    finaleBackdrop: "linear-gradient(135deg, #12081A 0%, #33133A 58%, #7F3368 100%)",
    mutedLyric: "#C07BB0",
    artistText: "rgba(248, 208, 236, 0.7)",
    finaleText: "#FFE3F5",
    wallpaper: ["#F0B6DE", "#CF6DB6", "#7F3368", "#2A1030"],
    wallpaperGradient: true,
    phoneWallpaperSrc: "assets/wallpapers/ios27/pink.png",
    video:
      "linear-gradient(180deg, #3D1B5C 0%, #7E3F94 45%, #C764AC 78%, #E196D3 100%)",
    avatar: "#3D1740",
  },
  scenes: {
    notes: {
      startSec: 0,
      endSec: 6.9,
      transitionOutSec: 6.6,
      statusTime: "23:42",
      statusDate: TODAY,
      batteryPercent: 64,
      words: [
        { text: "Semua-mua", startSec: 0.2 },
        { text: "yang", startSec: 1.22, lineBreakBefore: true },
        { text: "aku", startSec: 2.02 },
        { text: "mau", startSec: 2.6 },
        { text: "Ada", startSec: 3.76, lineBreakBefore: true },
        { text: "padamu,", startSec: 4.12 },
        { text: "kok", startSec: 5.52, lineBreakBefore: true },
        { text: "bisa", startSec: 5.68 },
        { text: "gitu?", startSec: 6.12, lineBreakBefore: true },
      ],
    },
    google: {
      startSec: 6.9,
      endSec: 10.85,
      statusTime: "23:42",
      statusDate: TODAY,
      batteryPercent: 64,
      domain: "google.com",
      queryText: "A-aduh, pusing kepala, ci-cinta",
      typingStartSec: 6.95,
      typingEndSec: 9.4,
      notification: {
        sender: "???",
        message: "segitiga",
        timeLabel: "now",
        appearSec: 9.52,
      },
    },
    imessage: {
      startSec: 10.85,
      endSec: 14.82,
      timestampLabel: "Today 23.42",
      inputPlaceholder: "iMessage",
      bubbles: [
        {
          text: "Ku mau-mau",
          appearSec: 10.85,
          wordStartsSec: [10.87, 11.1],
        },
        { text: "aja jadi", appearSec: 11.88, wordStartsSec: [11.92, 12.36] },
        {
          text: "yang kedua",
          appearSec: 12.98,
          wordStartsSec: [13.02, 13.29],
        },
      ],
    },
    musicPlayer: {
      startSec: 14.82,
      endSec: 18.3,
      title: "Astaga Bercanda",
      artist: "Akbar Chalay & Mingse",
      albumLabelMain: "ASTAGA BERCANDA",
      albumAccentColor: "#7F3368",
      albumCoverSrc: "projects/astaga-bercanda/cover.jpg",
      pastLine: "jadi yang kedua",
      activeWords: [
        { text: "Eh,", startSec: 14.85 },
        { text: "astaga,", startSec: 15.28 },
        { text: "bercanda", startSec: 16.64, lineBreakBefore: true },
      ],
      upcomingLines: [
        "Aku tunggu aja",
        "jadi yang pertama",
        "Astaga, bercanda",
      ],
    },
    notebook: {
      startSec: 18.3,
      endSec: 21.7,
      transitionOutSec: 21.35,
      accentColor: "#A8327F",
      phrases: [
        {
          lines: ["AKU TUNGGU"],
          startSec: 18.37,
          words: [
            { text: "AKU", startSec: 18.37 },
            { text: "TUNGGU", startSec: 18.66 },
          ],
        },
        {
          lines: ["AJA JADI"],
          startSec: 19.28,
          words: [
            { text: "AJA", startSec: 19.28 },
            { text: "JADI", startSec: 19.9 },
          ],
        },
        {
          lines: ["YANG PERTAMA"],
          startSec: 20.5,
          words: [
            { text: "YANG", startSec: 20.5 },
            { text: "PERTAMA", startSec: 20.8 },
          ],
        },
      ],
    },
    youtube: {
      startSec: 21.7,
      endSec: 25.42,
      searchQuery: "astaga bercanda",
      typingStartSec: 21.55,
      typingEndSec: 22.1,
      zoomOutStartSec: 22.2,
      videoTitle:
        "Akbar Chalay & Mingse “Astaga Bercanda” (Thailand Edit) prod.0landrys!",
      channelName: "0landrys",
      channelInitials: "0L",
      channelAvatarSrc: "projects/astaga-bercanda/channel.jpg",
      viewsLabel: "18 jt x ditonton",
      comment: "Katanya bercanda, kok kepikiran terus.",
      timestampDisplay: "0:52 / 2:39",
      subtitles: [{ text: "Astaga, bercanda", startSec: 22.42, endSec: 25.2 }],
    },
    finale: {
      startSec: 25.42,
      endSec: 38,
      openerWords: [
        { text: "KALAU", startSec: 25.46 },
        { text: "KAU", startSec: 25.78 },
      ],
      flipLineWords: [{ text: "SERIUS,", startSec: 26.08 }],
      flipStartSec: 26.95,
      closingGroups: [
        {
          words: [
            { text: "COBA", startSec: 27.24 },
            { text: "SEKARANG", startSec: 27.56 },
            { text: "PUTUS,", startSec: 28.04 },
            { text: "EH!", startSec: 29.08 },
          ],
        },
      ],
      closingPulse: { startSec: 29.93, intervalSec: 60 / 135 },
      closingPans: [
        { startSec: 30.4, durationSec: 2.6, word: 0 },
        { startSec: 33.2, durationSec: 3, word: 2 },
      ],
      visualFadeOutStartSec: 37,
      visualFadeOutEndSec: 37.85,
    },
  },
};
