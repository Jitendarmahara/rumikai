import { Caption, createTikTokStyleCaptions } from "@remotion/captions";
import { getVideoMetadata } from "@remotion/media-utils";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  cancelRender,
  continueRender,
  delayRender,
  getStaticFiles,
  OffthreadVideo,
  Sequence,
  useVideoConfig,
  watchStaticFile,
  staticFile
} from "remotion";
import { z } from "zod";
import { loadFont } from "../load-font";
import { BrandOverlay } from "./BrandOverlay";
import { enhanceCaptionsWithEmojis } from "./enhance-captions";
import { formatPresets } from "./format-presets";
import { Intro } from "./Intro";
import { MemeOverlay, type MemeConfig } from "./MemeOverlay";
import { NoCaptionFile } from "./NoCaptionFile";
import { Outro } from "./Outro";
import SubtitlePage from "./SubtitlePage";
import { themes } from "./themes";
export const captionedVideoSchema = z.object({
  src: z.string(),
  themeId: z.enum(["neon", "retro", "minimal", "ocean", "sunset"]).default("neon"),
  formatId: z.enum(["tiktok", "youtube", "instagram"]).default("tiktok"),
  introTitle: z.string().optional().default(""),
  introSubtitle: z.string().optional().default(""),
  outroText: z.string().optional().default(""),
  introDuration: z.number().min(0).max(120).default(30),
  outroDuration: z.number().min(0).max(120).default(30),
  enableEmojis: z.boolean().default(true),
  logoPath: z.string().optional().default(""),
  logoPosition: z.enum(["top-left", "top-right", "bottom-left", "bottom-right"]).default("top-right"),
  switchCaptionsEveryMs: z.number().min(200).max(3000).default(1200),
});
export type CaptionedVideoProps = z.infer<typeof captionedVideoSchema>;
export const calculateCaptionedVideoMetadata: CalculateMetadataFunction<
  CaptionedVideoProps
> = async ({ props }) => {
  const fps = 30;
  const metadata = await getVideoMetadata(props.src);
  const format = formatPresets[props.formatId];
  const hasIntro = props.introTitle && props.introTitle.length > 0;
  const hasOutro = props.outroText && props.outroText.length > 0;
  const totalDurationFrames = Math.floor(metadata.durationInSeconds * fps)
    + (hasIntro ? props.introDuration : 0)
    + (hasOutro ? props.outroDuration : 0);
  return {
    fps,
    durationInFrames: totalDurationFrames,
    width: format.width,
    height: format.height,
  };
};
const getFileExists = (file: string) => {
  const files = getStaticFiles();
  const fileExists = files.find((f) => f.src === file);
  return Boolean(fileExists);
};
export const CaptionedVideo: React.FC<CaptionedVideoProps> = ({
  src,
  themeId,
  formatId,
  introTitle,
  introSubtitle,
  outroText,
  introDuration,
  outroDuration,
  enableEmojis,
  logoPath,
  logoPosition,
  switchCaptionsEveryMs,
}) => {
  const [subtitles, setSubtitles] = useState<Caption[]>([]);
  const [memes, setMemes] = useState<MemeConfig[]>([]);
  const [handle] = useState(() => delayRender());
  const { fps } = useVideoConfig();
  const theme = themes[themeId];
  const hasIntro = introTitle && introTitle.length > 0;
  const hasOutro = outroText && outroText.length > 0;
  const subtitlesFile = src
    .replace(/.mp4$/, ".json")
    .replace(/.mkv$/, ".json")
    .replace(/.mov$/, ".json")
    .replace(/.webm$/, ".json");
const memesConfigFile = staticFile("memes/config.json");
  const fetchSubtitles = useCallback(async () => {
    try {
      await loadFont();
      const res = await fetch(subtitlesFile);
      let data = (await res.json()) as Caption[];
      if (enableEmojis) {
        data = enhanceCaptionsWithEmojis(data);
      }
      setSubtitles(data);
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [continueRender, handle, subtitlesFile, enableEmojis]);
  const fetchMemes = useCallback(async () => {
    try {
      const res = await fetch(memesConfigFile);
      const data = (await res.json()) as MemeConfig[];
      setMemes(data);
    } catch {
      // No memes config - that's fine
    }
  }, []);
  useEffect(() => {
    fetchSubtitles();
    fetchMemes();
    const c = watchStaticFile(subtitlesFile, () => {
      fetchSubtitles();
    });
    return () => {
      c.cancel();
    };
  }, [fetchSubtitles, src, subtitlesFile, fetchMemes]);
  const { pages } = useMemo(() => {
    return createTikTokStyleCaptions({
      combineTokensWithinMilliseconds: switchCaptionsEveryMs,
      captions: subtitles ?? [],
    });
  }, [subtitles, switchCaptionsEveryMs]);
  const introFrameStart = 0;
  const videoFrameStart = hasIntro ? introDuration : 0;
  const outroFrameStart = videoFrameStart + Math.floor(
    (subtitles.length > 0
      ? (pages[pages.length - 1]?.startMs ?? 0) + switchCaptionsEveryMs
      : 0) / 1000 * fps,
  );
  return (
    <AbsoluteFill style={{ backgroundColor: theme.background }}>
      {hasIntro ? (
        <Sequence from={introFrameStart} durationInFrames={introDuration}>
          <Intro
            title={introTitle}
            subtitle={introSubtitle ?? ""}
            durationInFrames={introDuration}
          />
        </Sequence>
      ) : null}
      <Sequence from={videoFrameStart}>
        <AbsoluteFill>
          <OffthreadVideo
            style={{ objectFit: "cover" }}
            src={src}
          />
        </AbsoluteFill>
        {(memes ?? []).map((meme, index) => {
          const memeStartFrame = (meme.startMs / 1000) * fps;
          const memeEndFrame = (meme.endMs / 1000) * fps;
          const durationInFrames = memeEndFrame - memeStartFrame;
          if (durationInFrames <= 0) return null;
          return (
            <Sequence
              key={`meme-${index}`}
              from={memeStartFrame}
              durationInFrames={durationInFrames}
            >
              <MemeOverlay meme={meme} />
            </Sequence>
          );
        })}
        {pages.map((page, index) => {
          const nextPage = pages[index + 1] ?? null;
          const subtitleStartFrame = (page.startMs / 1000) * fps;
          const subtitleEndFrame = Math.min(
            nextPage ? (nextPage.startMs / 1000) * fps : Infinity,
            subtitleStartFrame + switchCaptionsEveryMs,
          );
          const durationInFrames = subtitleEndFrame - subtitleStartFrame;
          if (durationInFrames <= 0) return null;
          return (
            <Sequence
              key={index}
              from={subtitleStartFrame}
              durationInFrames={durationInFrames}
            >
              <SubtitlePage page={page} theme={theme} />
            </Sequence>
          );
        })}
        <BrandOverlay logoPath={logoPath || undefined} position={logoPosition} />
      </Sequence>
      {hasOutro ? (
        <Sequence from={outroFrameStart} durationInFrames={outroDuration}>
          <Outro text={outroText} durationInFrames={outroDuration} />
        </Sequence>
      ) : null}
      {getFileExists(subtitlesFile) ? null : <NoCaptionFile />}
    </AbsoluteFill>
  );
};