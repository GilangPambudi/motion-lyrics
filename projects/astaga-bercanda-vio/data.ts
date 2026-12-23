import { LyricProjectConfig } from "../../src/engine/types";

const TODAY = new Date()
  .toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  })
  .replace(",", "");

export const astagaBercandaVioPortrait: LyricProjectConfig = {
  id: "AstagaBercandaVioPortrait",
  slug: "astaga-bercanda-vio",
  title: "Astaga Bercanda (Thailand Edit)",
  artist: "Akbar Chalay & Mingse",
  platform: "ios",
  iconStyle: "os27",
  bpm: 135,
  fps: 30,
  width: 1080,
  height: 1920,
  durationSec: 38,
  audioSrc: "projects/astaga-bercanda-vio/audio.ogg",
  audioFadeOutStartSec: 36.6,
  audioFadeOutEndSec: 38,
  portraitTheme: {
    sway: 0.75,
    musicBackdrop:
      "linear-gradient(135deg, #160512 0%, #3A0E2E 52%, #6E1F58 100%)",
    finaleBackdrop:
      "linear-gradient(135deg, #0D030B 0%, #2B0B23 58%, #581847 100%)",
    mutedLyric: "#B884A8",
    artistText: "rgba(246, 206, 232, 0.72)",
    finaleText: "#FBE8F4",
    wallpaper: ["#F0A8D8", "#D448A2", "#742260", "#1C0818"],
    wallpaperGradient: true,
    phoneWallpaperSrc: "assets/wallpapers/ios27/pink.png",
    video:
      "linear-gradient(180deg, #2A1136 0%, #6E2768 46%, #C84DA0 80%, #EEA6D8 100%)",
    avatar: "#B21E76",
  },
  scenes: {
    notes: {
      startSec: 0,
      endSec: 3.75,
      transitionOutSec: 3.25,
      statusTime: "23:42",
      statusDate: TODAY,
      batteryPercent: 64,
      words: [
        { text: "Semua-mua", startSec: 0.35 },
        { text: "yang", startSec: 1.65, lineBreakBefore: true },
        { text: "aku", startSec: 2.08 },
        { text: "mau", startSec: 2.5, lineBreakBefore: true },
      ],
    },
    google: {
      startSec: 3.75,
      endSec: 7.05,
      statusTime: "23:42",
      statusDate: TODAY,
      batteryPercent: 64,
      domain: "google.com",
      queryText: "Ada padamu,",
      typingStartSec: 3.78,
      typingEndSec: 5.35,
      notification: {
        sender: "???",
        message: "kok bisa gitu?",
        timeLabel: "now",
        appearSec: 5.55,
      },
    },
    imessage: {
      startSec: 7.05,
      endSec: 10.75,
      timestampLabel: "Today 23.42",
      inputPlaceholder: "iMessage",
      bubbles: [
        {
          text: "A-aduh,",
          appearSec: 7.05,
          wordStartsSec: [7.05],
        },
        {
          text: "pusing kepala,",
          appearSec: 7.85,
          wordStartsSec: [7.86, 8.12],
        },
        {
          text: "ci-cinta",
          appearSec: 9.08,
          wordStartsSec: [9.08],
        },
        {
          text: "segitiga",
          appearSec: 9.6,
          wordStartsSec: [9.6],
        },
      ],
    },
    musicPlayer: {
      startSec: 10.75,
      endSec: 15.15,
      title: "Astaga Bercanda (Thailand Edit)",
      artist: "Akbar Chalay & Mingse",
      albumLabelMain: "ASTAGA BERCANDA",
      albumAccentColor: "#D448A2",
      albumCoverSrc: "projects/astaga-bercanda-vio/cover.jpg",
      pastLine: "A-aduh, pusing kepala, ci-cinta segitiga",
      activeWords: [
        { text: "Ku", startSec: 10.75 },
        { text: "mau-mau", startSec: 11.15 },
        { text: "aja", startSec: 12.0 },
        { text: "jadi", startSec: 12.42, lineBreakBefore: true },
        { text: "yang", startSec: 13.02 },
        { text: "kedua", startSec: 13.3 },
      ],
      upcomingLines: [
        "Eh, astaga, bercanda",
        "Aku tunggu aja jadi yang pertama",
        "Astaga, bercanda",
      ],
    },
    notebook: {
      startSec: 15.15,
      endSec: 22.25,
      transitionOutSec: 21.85,
      accentColor: "#B21E76",
      phrases: [
        {
          lines: ["EH, ASTAGA,"],
          startSec: 15.2,
          words: [
            { text: "EH,", startSec: 15.2 },
            { text: "ASTAGA,", startSec: 15.75 },
          ],
        },
        {
          lines: ["BERCANDA"],
          startSec: 16.75,
          words: [{ text: "BERCANDA", startSec: 16.75 }],
        },
        {
          lines: ["AKU TUNGGU AJA", "JADI YANG PERTAMA"],
          startSec: 18.35,
          words: [
            { text: "AKU", startSec: 18.35 },
            { text: "TUNGGU", startSec: 18.65 },
            { text: "AJA", startSec: 19.25 },
            { text: "JADI", startSec: 19.9, lineBreakBefore: true },
            { text: "YANG", startSec: 20.5 },
            { text: "PERTAMA", startSec: 20.78 },
          ],
        },
      ],
    },
    youtube: {
      startSec: 22.25,
      endSec: 27.2,
      searchQuery: "Astaga, bercanda",
      typingStartSec: 22.35,
      typingEndSec: 24.45,
      zoomOutStartSec: 24.75,
      videoTitle:
        "Akbar Chalay & Mingse “Astaga Bercanda” (Thailand Edit) prod.0landrys!",
      channelName: "0landrys",
      channelInitials: "0L",
      channelAvatarSrc: "projects/astaga-bercanda-vio/channel.jpg",
      viewsLabel: "18M views",
      subscribersLabel: "205K subscribers",
      likesLabel: "56K",
      comment: "Thailand edit-nya bikin geleng-geleng terus.",
      timestampDisplay: "1:18 / 2:38",
      subtitles: [
        { text: "Kalau kau serius,", startSec: 24.75, endSec: 27.05 },
      ],
    },
    finale: {
      startSec: 27.2,
      endSec: 38,
      openerWords: [
        { text: "COBA", startSec: 27.2 },
        { text: "SEKARANG", startSec: 27.56 },
      ],
      flipLineWords: [{ text: "PUTUS,", startSec: 28.04 }],
      flipStartSec: 28.8,
      closingGroups: [
        {
          words: [{ text: "EH!", startSec: 29.1 }],
        },
      ],
      visualFadeOutStartSec: 37.1,
      visualFadeOutEndSec: 37.85,
    },
  },
};
