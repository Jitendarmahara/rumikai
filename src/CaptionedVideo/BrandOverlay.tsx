import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

export const BrandOverlay: React.FC<{
  readonly logoPath?: string;
  readonly position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}> = ({ logoPath, position }) => {
  if (!logoPath) return null;

  const posStyle: React.CSSProperties = {
    position: "absolute",
    width: 80,
    height: 80,
    objectFit: "contain",
    opacity: 0.7,
  };

  switch (position) {
    case "top-left":
      posStyle.top = 30;
      posStyle.left = 30;
      break;
    case "top-right":
      posStyle.top = 30;
      posStyle.right = 30;
      break;
    case "bottom-left":
      posStyle.bottom = 80;
      posStyle.left = 30;
      break;
    case "bottom-right":
      posStyle.bottom = 80;
      posStyle.right = 30;
      break;
  }

  return (
    <AbsoluteFill>
      <Img src={staticFile(logoPath)} style={posStyle} />
    </AbsoluteFill>
  );
};
