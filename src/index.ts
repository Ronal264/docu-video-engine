import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import manifest from "../public/manifest.json";

const FPS = 30;

const DocumentaryScene: React.FC<{
  scene: (typeof manifest.scenes)[0];
  index: number;
}> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const totalFrames = Math.ceil(scene.durationSec * FPS);

  // Smooth alternating Ken Burns zoom/pan
  const scale =
    index % 2 === 0
      ? interpolate(frame, [0, totalFrames], [1.0, 1.12])
      : interpolate(frame, [0, totalFrames], [1.12, 1.0]);

  const fadeIn = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a", opacity: fadeIn }}>
      <Audio src={staticFile(scene.audio)} />
      <Img
        src={staticFile(scene.image)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: "contrast(1.08) brightness(0.85)",
        }}
      />
      {/* Cinematic Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle, rgba(0,0,0,0.1) 45%, rgba(0,0,0,0.85) 100%)",
        }}
      />
      {/* Documentary Chapter Header */}
      {scene.heading && (
        <div
          style={{
            position: "absolute",
            top: 60,
            left: 80,
            borderLeft: "5px solid #e50914",
            paddingLeft: 20,
            color: "#ffffff",
            fontFamily: "Georgia, serif",
            fontSize: 34,
            letterSpacing: 2,
            textTransform: "uppercase",
            textShadow: "0 4px 12px rgba(0,0,0,0.9)",
          }}
        >
          {scene.heading}
        </div>
      )}
      {/* Clean Subtitle Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 70,
          left: "10%",
          right: "10%",
          textAlign: "center",
          backgroundColor: "rgba(0, 0, 0, 0.65)",
          padding: "18px 28px",
          borderRadius: 8,
          color: "#f4f4f4",
          fontFamily: "Arial, sans-serif",
          fontSize: 32,
          lineHeight: 1.4,
          boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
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
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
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
