import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TheBoldFont } from "../load-font";

export const Intro: React.FC<{
  readonly title: string;
  readonly subtitle: string;
  readonly durationInFrames: number;
}> = ({ title, subtitle, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const subtitleEnter = spring({
    frame: frame - 10,
    fps,
    config: { damping: 12, stiffness: 100 },
  });

  const opacity = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "black",
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: TheBoldFont,
          fontSize: 80,
          color: "white",
          textAlign: "center",
          transform: `scale(${titleEnter})`,
          marginBottom: 20,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily: "Arial, sans-serif",
          fontSize: 36,
          color: "#888",
          textAlign: "center",
          transform: `scale(${subtitleEnter})`,
        }}
      >
        {subtitle}
      </div>
    </AbsoluteFill>
  );
};
