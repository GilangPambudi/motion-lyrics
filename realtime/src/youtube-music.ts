import { largestArtwork, startReporting } from "./playback.ts";
import type { PlaybackState } from "./playback.ts";

type YouTubePlayer = HTMLElement & {
  getVideoData?: () => { video_id?: string; title?: string; author?: string };
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
};

const PLAYING = 1;

const read = (): PlaybackState | null => {
  const player = document.getElementById("movie_player") as YouTubePlayer | null;
  const data = player?.getVideoData?.();
  if (!player || !data?.video_id || !data.title) return null;

  const video = player.querySelector("video");
  const playerTime = player.getCurrentTime?.() ?? 0;
  const videoTime = video?.currentTime ?? playerTime;
  const metadata = navigator.mediaSession.metadata;
  const current = metadata?.title === data.title ? metadata : null;

  return {
    source: "youtube-music",
    trackId: data.video_id,
    title: data.title,
    artist: current?.artist || (data.author ?? "").replace(/ - Topic$/, ""),
    album: current?.album ?? "",
    cover: largestArtwork(current) || `https://i.ytimg.com/vi/${data.video_id}/hqdefault.jpg`,
    duration: player.getDuration?.() ?? 0,
    position: Math.abs(videoTime - playerTime) < 0.5 ? videoTime : playerTime,
    playing: player.getPlayerState?.() === PLAYING,
    rate: video?.playbackRate ?? 1,
    ad: player.classList.contains("ad-showing"),
    sentAt: Date.now(),
  };
};

startReporting(read);
