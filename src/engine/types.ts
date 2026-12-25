export type Orientation = "portrait" | "landscape";

export type PlatformStyle = "ios" | "macos" | "windows" | "oneui";

export type IconStyle = "os27" | "neutral";

export type LiquidGlassConfig = {
  blur: number;
  tint: string;
  refraction: number;
  rimLight: number;
  saturation: number;
  luma: number;
  chroma: number;
};

export type TimedWord = {
  text: string;
  startSec: number;
  endSec?: number;
  lineBreakBefore?: boolean;
};

export type SceneWindow = {
  startSec: number;
  endSec: number;
  transitionOutSec?: number;
};

export type NotesSceneConfig = SceneWindow & {
  statusTime: string;
  statusDate: string;
  batteryPercent: number;
  words: TimedWord[];
};

export type GoogleNotificationConfig = {
  sender: string;
  message: string;
  timeLabel: string;
  appearSec: number;
  wordStartsSec?: number[];
};

export type GoogleSearchSceneConfig = SceneWindow & {
  statusTime: string;
  statusDate: string;
  batteryPercent: number;
  domain: string;
  queryText: string;
  typingStartSec: number;
  typingEndSec: number;
  wordStartsSec?: number[];
  notification: GoogleNotificationConfig;
};

export type ChatBubbleItem = {
  text: string;
  appearSec: number;
  revealDurationSec?: number;
  wordStartsSec?: number[];
};

export type IMessageSceneConfig = SceneWindow & {
  timestampLabel: string;
  inputPlaceholder: string;
  bubbles: ChatBubbleItem[];
};

export type MusicPlayerSceneConfig = SceneWindow & {
  title: string;
  artist: string;
  albumLabelTop?: string;
  albumLabelMain: string;
  albumAccentColor?: string;
  albumCoverSrc?: string;
  pastLine: string;
  activeWords: TimedWord[];
  upcomingLines: string[];
};

export type NotebookPhrase = {
  lines: string[];
  startSec: number;
  foldSec?: number;
  foldDirection?: "back-top" | "down-bottom";
  italic?: boolean;
  words?: TimedWord[];
};

export type NotebookPaperSceneConfig = SceneWindow & {
  phrases: NotebookPhrase[];
  accentColor?: string;
};

export type YouTubeSubtitleLine = {
  text: string;
  startSec: number;
  endSec: number;
  wordStartsSec?: number[];
};

export type YouTubeSceneConfig = SceneWindow & {
  searchQuery: string;
  typingStartSec: number;
  typingEndSec: number;
  wordStartsSec?: number[];
  zoomOutStartSec: number;
  zoomOutDurationSec?: number;
  videoTitle: string;
  channelInitials?: string;
  channelName?: string;
  channelHandle?: string;
  channelAvatarSrc?: string;
  viewsLabel?: string;
  subscribersLabel?: string;
  likesLabel?: string;
  publishedLabel?: string;
  commentsLabel?: string;
  comment?: string;
  notificationBadge?: string;
  timestampDisplay?: string;
  videoPath?: string;
  subtitles: YouTubeSubtitleLine[];
};

export type KineticWordGroup = {
  words: TimedWord[];
};

export type KineticFinaleSceneConfig = SceneWindow & {
  openerWords?: TimedWord[];
  flipLineWords: TimedWord[];
  flipStartSec: number;
  flipDurationSec?: number;
  closingGroups: KineticWordGroup[];
  pulseBeatsSec?: number[];
  closingPulse?: { startSec: number; intervalSec: number };
  closingPans?: { startSec: number; durationSec: number; word: number }[];
  visualFadeOutStartSec: number;
  visualFadeOutEndSec: number;
};

export type PortraitTheme = {
  sway: number;
  musicBackdrop: string;
  finaleBackdrop: string;
  mutedLyric: string;
  artistText: string;
  finaleText: string;
  wallpaper: [base: string, upper: string, middle: string, lower: string];
  wallpaperGradient: boolean;
  phoneWallpaperSrc?: string;
  video: string;
  avatar: string;
};

export type LyricProjectConfig = {
  portraitTheme?: Partial<PortraitTheme>;
  id: string;
  slug: string;
  title: string;
  artist: string;
  platform: PlatformStyle;
  iconStyle?: IconStyle;
  glass?: Partial<LiquidGlassConfig>;
  bpm: number;
  fps: number;
  width: number;
  height: number;
  durationSec: number;
  audioSrc: string;
  audioFadeOutStartSec?: number;
  audioFadeOutEndSec?: number;
  watermark?: string;
  scenes: {
    notes: NotesSceneConfig;
    google: GoogleSearchSceneConfig;
    imessage: IMessageSceneConfig;
    musicPlayer: MusicPlayerSceneConfig;
    notebook: NotebookPaperSceneConfig;
    youtube: YouTubeSceneConfig;
    finale: KineticFinaleSceneConfig;
  };
};

export type LyricCompositionProps = {
  project: LyricProjectConfig;
};
