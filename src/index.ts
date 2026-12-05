import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  registerRoot,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import manifest from "../public/manifest.json";

const FPS = 30;

const DocumentaryScene: React.FC<{
  scene: (typeof manifest.scenes)[0];
  index: number;
}> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil(scene.durationSec * FPS);

  const scale =
    index % 2 === 0
      ? interpolate(frame, [0, totalFrames], [1.0, 1.1])
      : interpolate(frame, [0, totalFrames], [1.1, 1.0]);

  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const cardPop = spring({ frame: frame - 8, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#090d16", opacity: fadeIn }}>
      <Audio src={staticFile(scene.audio)} />
      <Img
        src={staticFile(scene.image)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "contrast(1.12) brightness(0.72) saturate(0.85)",
        }}
      />
      {/* Editorial Dark Gradient Overlay */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(9,13,22,0.75) 0%, rgba(9,13,22,0.25) 45%, rgba(9,13,22,0.92) 100%)",
        }}
      />

      {/* Top Left: Era Badge & Chapter Heading */}
      <div style={{ position: "absolute", top: 60, left: 80 }}>
        {scene.era && (
          <div
            style={{
              display: "inline-block",
              backgroundColor: "#d4af37",
              color: "#090d16",
              fontFamily: "Arial, sans-serif",
              fontWeight: 800,
              fontSize: 20,
              padding: "6px 14px",
              letterSpacing: 2,
              marginBottom: 12,
              borderRadius: 3,
            }}
          >
            {scene.era}
          </div>
        )}
        {scene.heading && (
          <div
            style={{
              borderLeft: "5px solid #d4af37",
              paddingLeft: 20,
              color: "#ffffff",
              fontFamily: "Georgia, serif",
              fontSize: 36,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: "uppercase",
              textShadow: "0 4px 16px rgba(0,0,0,0.95)",
            }}
          >
            {scene.heading}
          </div>
        )}
      </div>

      {/* Top Right: Animated Financial Metric Callout Card */}
      {scene.stat_value && (
        <div
          style={{
            position: "absolute",
            top: 60,
            right: 80,
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            border: "2px solid #d4af37",
            borderRadius: 8,
            padding: "20px 30px",
            textAlign: "right",
            transform: `scale(${Math.max(0, cardPop)})`,
            boxShadow: "0 12px 32px rgba(0,0,0,0.75)",
          }}
        >
          <div
            style={{
              color: "#d4af37",
              fontFamily: "Arial, sans-serif",
              fontWeight: 900,
              fontSize: 46,
              letterSpacing: 1,
            }}
          >
            {scene.stat_value}
          </div>
          {scene.stat_label && (
            <div
              style={{
                color: "#cbd5e1",
                fontFamily: "Arial, sans-serif",
                fontSize: 18,
                textTransform: "uppercase",
                letterSpacing: 1.5,
                marginTop: 4,
              }}
            >
              {scene.stat_label}
            </div>
          )}
        </div>
      )}

      {/* Bottom Subtitle Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 65,
          left: "9%",
          right: "9%",
          textAlign: "center",
          backgroundColor: "rgba(9, 13, 22, 0.82)",
          borderTop: "2px solid rgba(212, 175, 55, 0.45)",
          padding: "20px 32px",
          borderRadius: 6,
          color: "#f8fafc",
          fontFamily: "Arial, sans-serif",
          fontSize: 31,
          lineHeight: 1.42,
          boxShadow: "0 8px 28px rgba(0,0,0,0.75)",
        }}
      >
        {scene.caption}
      </div>
    </AbsoluteFill>
  );
};

const DocumentaryVideo: React.FC = () => {
  let currentStart = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090d16" }}>
      {manifest.scenes.map((scene, idx) => {
        const durationInFrames = Math.ceil(scene.durationSec * FPS);
        const startFrame = currentStart;
        currentStart += durationInFrames;

        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <DocumentaryScene scene={scene} index={idx} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const RemotionRoot: React.FC = () => {
  const totalFrames = manifest.scenes.reduce(
    (acc, s) => acc + Math.ceil(s.durationSec * FPS),
    0
  );

  return (
    <Composition
      id="Documentary"
      component={DocumentaryVideo}
      durationInFrames={Math.max(totalFrames, 30)}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};

registerRoot(RemotionRoot);
