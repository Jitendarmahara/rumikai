import { TikTokPage } from "@remotion/captions";
import React from "react";
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Page } from "./Page";
import type { Theme } from "./themes";

const SubtitlePage: React.FC<{
  readonly page: TikTokPage;
  readonly theme: Theme;
}> = ({ page, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: {
      damping: 200,
    },
    durationInFrames: 5,
  });

  return (
    <AbsoluteFill>
      <Page enterProgress={enter} page={page} theme={theme} />
    </AbsoluteFill>
  );
};

export default SubtitlePage;
