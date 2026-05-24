import { makeTransform, scale, translateY } from "@remotion/animation-utils";
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
export interface MemeConfig {
  readonly image: string;
  readonly startMs: number;
  readonly endMs: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
}
export const MemeOverlay: React.FC<{
  readonly meme: MemeConfig;
}> = ({ meme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });
  const opacity = interpolate(
    frame,
    [0, 10, meme.endMs - meme.startMs - 10, meme.endMs - meme.startMs],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: meme.x,
          top: meme.y,
          width: meme.width,
          opacity,
          transform: makeTransform([
            scale(interpolate(enter, [0, 1], [0.6, 1])),
            translateY(interpolate(enter, [0, 1], [30, 0])),
          ]),
          filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))",
          borderRadius: 12,
          overflow: "hidden",
          border: "3px solid rgba(255,255,255,0.3)",
        }}
      >
        <Img
          src={staticFile(meme.image)}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};