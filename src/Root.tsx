import "./index.css";
import { Composition, staticFile } from "remotion";
import {
  CaptionedVideo,
  calculateCaptionedVideoMetadata,
  captionedVideoSchema,
} from "./CaptionedVideo";
import {
  CombinedVideo,
  calculateCombinedMetadata,
  combinedVideoSchema,
} from "./CombinedVideo";
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TikTok-Reels"
        component={CaptionedVideo}
        calculateMetadata={calculateCaptionedVideoMetadata}
        schema={captionedVideoSchema}
        width={1080}
        height={1920}
        defaultProps={{
          src: staticFile("hackthonvideo.mp4"),
          themeId: "neon",
          formatId: "tiktok",
          introTitle: "",
          introSubtitle: "",
          outroText: "",
          introDuration: 30,
          outroDuration: 30,
          enableEmojis: true,
          logoPath: "",
          logoPosition: "top-right",
          switchCaptionsEveryMs: 1200,
        }}
      />
      <Composition
        id="Combined-Video"
        component={CombinedVideo}
        calculateMetadata={calculateCombinedMetadata}
        schema={combinedVideoSchema}
        width={1080}
        height={1920}
        defaultProps={{
          videos: [
  { src: staticFile("one.mp4") },
  { src: staticFile("one1.mp4") },
  { src: staticFile("one2.mp4") },
  { src: staticFile("one4.mp4") },
  { src: staticFile("one5.mp4") },
  { src: staticFile("one6.mp4") },
],
          themeId: "neon",
          formatId: "tiktok",
          switchCaptionsEveryMs: 1200,
          enableMemes: true,
        }}
      />
    </>
  );
};