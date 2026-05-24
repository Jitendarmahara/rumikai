import { createTikTokStyleCaptions } from "@remotion/captions";
import { getVideoMetadata } from "@remotion/media-utils";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  cancelRender,
  continueRender,
  delayRender,
  OffthreadVideo,
  Sequence,
  staticFile,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { loadFont } from "../load-font";
import { MemeOverlay, type MemeConfig } from "../CaptionedVideo/MemeOverlay";
import SubtitlePage from "../CaptionedVideo/SubtitlePage";
import { themes } from "../CaptionedVideo/themes";
import { formatPresets } from "../CaptionedVideo/format-presets";
const videoSchema = z.object({
  src: z.string(),
});
export const combinedVideoSchema = z.object({
  videos: z.array(videoSchema).min(1).max(10),
  themeId: z.enum(["neon", "retro", "minimal", "ocean", "sunset"]).default("neon"),
  formatId: z.enum(["tiktok", "youtube", "instagram"]).default("tiktok"),
  switchCaptionsEveryMs: z.number().min(200).max(3000).default(1200),
  enableMemes: z.boolean().default(true),
});
export type CombinedVideoProps = z.infer<typeof combinedVideoSchema>;
export const calculateCombinedMetadata: CalculateMetadataFunction<
  CombinedVideoProps
> = async ({ props }) => {
  const fps = 30;
  let totalDurationMs = 0;
  for (const video of props.videos) {
    const metadata = await getVideoMetadata(video.src);
    totalDurationMs += metadata.durationInSeconds * 1000;
  }
  const format = formatPresets[props.formatId];
  return {
    fps,
    durationInFrames: Math.ceil(totalDurationMs / 1000 * fps),
    width: format.width,
    height: format.height,
  };
};
export const CombinedVideo: React.FC<CombinedVideoProps> = ({
  videos,
  themeId,
  formatId,
  switchCaptionsEveryMs,
  enableMemes,
}) => {
  const [config, setConfig] = useState<{
    captions: any[];
    memes: MemeConfig[];
  } | null>(null);
  const [videoOffsets, setVideoOffsets] = useState<number[]>([]);
  const [totalMs, setTotalMs] = useState(0);
  const [handle] = useState(() => delayRender());
  const { fps } = useVideoConfig();
  const theme = themes[themeId];
  const fetchConfig = useCallback(async () => {
    try {
      await loadFont();
      const durations: number[] = [];
      for (const video of videos) {
        const metadata = await getVideoMetadata(video.src);
        durations.push(metadata.durationInSeconds * 1000);
      }
      const offsets = durations.map((_, i) =>
        durations.slice(0, i).reduce((sum, d) => sum + d, 0),
      );
      setVideoOffsets(offsets);
      setTotalMs(durations.reduce((sum, d) => sum + d, 0));
      const res = await fetch(staticFile("combined/config.json"));
      const data = await res.json();
      setConfig(data);
      continueRender(handle);
    } catch (e) {
      cancelRender(e);
    }
  }, [handle, videos]);
  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);
  const { pages } = useMemo(() => {
    if (!config) return { pages: [] };
    return createTikTokStyleCaptions({
      combineTokensWithinMilliseconds: switchCaptionsEveryMs,
      captions: config.captions ?? [],
    });
  }, [config, switchCaptionsEveryMs]);
  if (videoOffsets.length === 0) return null;
  return (
    <AbsoluteFill style={{ backgroundColor: theme.background }}>
      {videos.map((video, index) => {
        const startFrame = videoOffsets[index] / 1000 * fps;
        const nextOffset = videoOffsets[index + 1] ?? totalMs;
        const durationFrames = (nextOffset - videoOffsets[index]) / 1000 * fps;
        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={durationFrames}
          >
            <AbsoluteFill>
              <OffthreadVideo
                style={{ objectFit: "cover", width: "100%", height: "100%" }}
                src={video.src}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}
      {enableMemes && (config?.memes ?? []).map((meme, index) => {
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
    </AbsoluteFill>
  );
};