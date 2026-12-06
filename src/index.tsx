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

const FPS = 24;
const INTRO_SECONDS = 4;

interface ChartPoint {
  label: string;
  value: number;
  display?: string;
  color?: string;
}

interface CompareSide {
  title?: string;
  metric?: string;
  detail?: string;
}

// 1. CINEMATIC DOCUMENTARY INTRO CARD
const IntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const totalFrames = INTRO_SECONDS * FPS;
  const lineW = interpolate(frame, [5, 35], [0, 520], { extrapolateRight: "clamp" });
  const titleOpacity = interpolate(frame, [10, 30], [0, 1], { extrapolateRight: "clamp" });
  const titleY = interpolate(frame, [10, 30], [28, 0], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [totalFrames - 12, totalFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#070b14",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 140px",
        opacity: fadeOut,
        backgroundImage:
          "radial-gradient(circle at 50% 45%, rgba(212,175,55,0.14), rgba(7,11,20,1) 70%)",
      }}
    >
      <div
        style={{
          color: "#d4af37",
          fontFamily: "Arial, sans-serif",
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 6,
          textTransform: "uppercase",
          marginBottom: 22,
          opacity: titleOpacity,
        }}
      >
        ECONOMIC &amp; CORPORATE CASE STUDY
      </div>
      <div
        style={{
          color: "#ffffff",
          fontFamily: "Georgia, serif",
          fontSize: 74,
          fontWeight: 700,
          textAlign: "center",
          lineHeight: 1.15,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        {manifest.title}
      </div>
      <div
        style={{
          width: lineW,
          height: 4,
          backgroundColor: "#d4af37",
          margin: "32px 0",
          borderRadius: 2,
        }}
      />
      <div
        style={{
          color: "#cbd5e1",
          fontFamily: "Arial, sans-serif",
          fontSize: 30,
          textAlign: "center",
          maxWidth: 1100,
          opacity: titleOpacity,
        }}
      >
        {manifest.subtitle}
      </div>
    </AbsoluteFill>
  );
};

// 2. ANIMATED FINANCIAL BAR CHART
const BarChartWidget: React.FC<{ title: string; data: ChartPoint[] }> = ({
  title,
  data,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(...data.map((d) => Math.abs(d.value)), 1);

  return (
    <div
      style={{
        width: 1180,
        backgroundColor: "rgba(10, 15, 28, 0.90)",
        border: "1px solid rgba(212, 175, 55, 0.45)",
        borderRadius: 14,
        padding: "32px 48px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
      }}
    >
      {title && (
        <div
          style={{
            color: "#d4af37",
            fontFamily: "Arial, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          {title}
        </div>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-around",
          height: 280,
          borderBottom: "2px solid rgba(148, 163, 184, 0.35)",
          paddingBottom: 12,
          gap: 32,
        }}
      >
        {data.map((item, i) => {
          const grow = spring({
            frame: frame - (8 + i * 6),
            fps,
            config: { damping: 16, stiffness: 90 },
          });
          const barHeight = Math.max(12, (Math.abs(item.value) / maxVal) * 220 * grow);
          const barColor = item.color || (i === data.length - 1 ? "#ef4444" : "#d4af37");

          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flex: 1,
              }}
            >
              <div
                style={{
                  color: "#ffffff",
                  fontFamily: "Arial, sans-serif",
                  fontWeight: 800,
                  fontSize: 26,
                  marginBottom: 10,
                  opacity: grow,
                }}
              >
                {item.display || item.value}
              </div>
              <div
                style={{
                  width: "62%",
                  maxWidth: 130,
                  height: barHeight,
                  background: `linear-gradient(180deg, ${barColor} 0%, rgba(15,23,42,0.9) 100%)`,
                  borderTop: `4px solid ${barColor}`,
                  borderRadius: "6px 6px 0 0",
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-around",
          marginTop: 14,
          gap: 32,
        }}
      >
        {data.map((item, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              textAlign: "center",
              color: "#cbd5e1",
              fontFamily: "Arial, sans-serif",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

// 3. ANIMATED SVG STOCK / ECONOMIC LINE CHART
const LineChartWidget: React.FC<{ title: string; data: ChartPoint[] }> = ({
  title,
  data,
}) => {
  const frame = useCurrentFrame();
  if (!data || data.length < 2) return null;

  const width = 1060;
  const height = 240;
  const maxVal = Math.max(...data.map((d) => d.value));
  const minVal = Math.min(...data.map((d) => d.value));
  const span = Math.max(maxVal - minVal, 1);

  const points = data.map((d, idx) => {
    const x = 60 + (idx / (data.length - 1)) * (width - 120);
    const y = height - 40 - ((d.value - minVal) / span) * (height - 85);
    return { x, y, ...d };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const drawProgress = interpolate(frame, [6, 48], [0, 1], { extrapolateRight: "clamp" });
  const isCrash = data[data.length - 1].value < data[0].value;
  const strokeColor = isCrash ? "#ef4444" : "#22c55e";

  return (
    <div
      style={{
        width: 1180,
        backgroundColor: "rgba(10, 15, 28, 0.90)",
        border: "1px solid rgba(212, 175, 55, 0.45)",
        borderRadius: 14,
        padding: "28px 44px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
      }}
    >
      {title && (
        <div
          style={{
            color: "#d4af37",
            fontFamily: "Arial, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 16,
          }}
        >
          {title}
        </div>
      )}
      <svg width={width} height={height + 35}>
        {[0.25, 0.5, 0.75].map((g, i) => (
          <line
            key={i}
            x1={40}
            y1={height * g}
            x2={width - 40}
            y2={height * g}
            stroke="rgba(148,163,184,0.18)"
            strokeDasharray="6 6"
          />
        ))}
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - drawProgress}
        />
        {points.map((p, i) => {
          const threshold = i / (points.length - 1);
          const visible = drawProgress >= threshold - 0.05;
          return (
            <g key={i} opacity={visible ? 1 : 0}>
              <circle cx={p.x} cy={p.y} r={8} fill="#090d16" stroke="#d4af37" strokeWidth={4} />
              <text
                x={p.x}
                y={p.y - 16}
                fill="#ffffff"
                fontSize={20}
                fontWeight="bold"
                fontFamily="Arial, sans-serif"
                textAnchor="middle"
              >
                {p.display || p.value}
              </text>
              <text
                x={p.x}
                y={height + 24}
                fill="#cbd5e1"
                fontSize={18}
                fontFamily="Arial, sans-serif"
                textAnchor="middle"
              >
                {p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// 4. SIDE-BY-SIDE COMPARISON / VS CARDS
const ComparisonWidget: React.FC<{
  title: string;
  left: CompareSide;
  right: CompareSide;
}> = ({ title, left, right }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftSlide = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  const rightSlide = spring({ frame: frame - 14, fps, config: { damping: 15 } });

  return (
    <div style={{ width: 1220 }}>
      {title && (
        <div
          style={{
            textAlign: "center",
            color: "#d4af37",
            fontFamily: "Arial, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2.5,
            textTransform: "uppercase",
            marginBottom: 20,
          }}
        >
          {title}
        </div>
      )}
      <div style={{ display: "flex", alignItems: "stretch", gap: 36 }}>
        <div
          style={{
            flex: 1,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            borderTop: "6px solid #38bdf8",
            borderRadius: 12,
            padding: "32px 36px",
            transform: `translateX(${(1 - leftSlide) * -60}px)`,
            opacity: leftSlide,
            boxShadow: "0 18px 45px rgba(0,0,0,0.75)",
          }}
        >
          <div style={{ color: "#38bdf8", fontSize: 20, fontWeight: 800, letterSpacing: 1.5 }}>
            {left?.title || "BEFORE"}
          </div>
          <div style={{ color: "#ffffff", fontSize: 54, fontWeight: 900, margin: "12px 0" }}>
            {left?.metric}
          </div>
          <div style={{ color: "#cbd5e1", fontSize: 23, lineHeight: 1.4 }}>{left?.detail}</div>
        </div>

        <div
          style={{
            alignSelf: "center",
            backgroundColor: "#d4af37",
            color: "#090d16",
            fontWeight: 900,
            fontSize: 24,
            padding: "14px 18px",
            borderRadius: "50%",
          }}
        >
          VS
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: "rgba(15, 23, 42, 0.92)",
            borderTop: "6px solid #ef4444",
            borderRadius: 12,
            padding: "32px 36px",
            transform: `translateX(${(1 - rightSlide) * 60}px)`,
            opacity: rightSlide,
            boxShadow: "0 18px 45px rgba(0,0,0,0.75)",
          }}
        >
          <div style={{ color: "#ef4444", fontSize: 20, fontWeight: 800, letterSpacing: 1.5 }}>
            {right?.title || "AFTER"}
          </div>
          <div style={{ color: "#ffffff", fontSize: 54, fontWeight: 900, margin: "12px 0" }}>
            {right?.metric}
          </div>
          <div style={{ color: "#cbd5e1", fontSize: 23, lineHeight: 1.4 }}>{right?.detail}</div>
        </div>
      </div>
    </div>
  );
};

// 5. HORIZONTAL EVENT TIMELINE
const TimelineWidget: React.FC<{ title: string; data: ChartPoint[] }> = ({
  title,
  data,
}) => {
  const frame = useCurrentFrame();
  if (!data || data.length === 0) return null;

  return (
    <div
      style={{
        width: 1260,
        backgroundColor: "rgba(10, 15, 28, 0.90)",
        border: "1px solid rgba(212, 175, 55, 0.45)",
        borderRadius: 14,
        padding: "34px 44px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.8)",
      }}
    >
      {title && (
        <div
          style={{
            color: "#d4af37",
            fontFamily: "Arial, sans-serif",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginBottom: 30,
          }}
        >
          {title}
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 24 }}>
        {data.map((step, i) => {
          const op = interpolate(frame, [6 + i * 10, 18 + i * 10], [0, 1], {
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                borderLeft: "4px solid #d4af37",
                paddingLeft: 18,
                opacity: op,
              }}
            >
              <div style={{ color: "#d4af37", fontWeight: 800, fontSize: 22 }}>
                {step.label}
              </div>
              <div
                style={{
                  color: "#ffffff",
                  fontSize: 23,
                  fontWeight: 600,
                  marginTop: 8,
                  lineHeight: 1.35,
                }}
              >
                {step.display || step.value}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 6. WORD-BY-WORD HIGHLIGHTED BROADCAST SUBTITLES
const KineticSubtitles: React.FC<{ text: string; progress: number }> = ({
  text,
  progress,
}) => {
  const words = text.trim().split(/\s+/);
  const chunkSize = 13;
  const totalChunks = Math.max(1, Math.ceil(words.length / chunkSize));
  const clamped = Math.max(0, Math.min(0.999, progress));
  const chunkIndex = Math.floor(clamped * totalChunks);
  const chunkStart = chunkIndex * chunkSize;
  const chunkWords = words.slice(chunkStart, chunkStart + chunkSize);

  const chunkProgress = (clamped * totalChunks) % 1;
  const activeWordInChunk = Math.floor(chunkProgress * chunkWords.length);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 52,
        left: "10%",
        right: "10%",
        textAlign: "center",
        backgroundColor: "rgba(7, 11, 20, 0.88)",
        borderTop: "2px solid rgba(212, 175, 55, 0.6)",
        padding: "16px 32px",
        borderRadius: 8,
        fontFamily: "Arial, sans-serif",
        fontSize: 31,
        fontWeight: 600,
        lineHeight: 1.4,
        boxShadow: "0 10px 30px rgba(0,0,0,0.85)",
      }}
    >
      {chunkWords.map((word, idx) => (
        <span
          key={idx}
          style={{
            color: idx <= activeWordInChunk ? "#facc15" : "#f1f5f9",
            transition: "color 0.1s",
            marginRight: 9,
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
};

const DocumentaryScene: React.FC<{
  scene: (typeof manifest.scenes)[0];
  index: number;
  totalScenes: number;
}> = ({ scene, index, totalScenes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalFrames = Math.ceil(scene.durationSec * FPS);
  const progress = frame / Math.max(1, totalFrames);

  // Minimum scale 1.08 crops out bottom-right image generator watermarks cleanly
  const scale =
    index % 2 === 0
      ? interpolate(frame, [0, totalFrames], [1.08, 1.18])
      : interpolate(frame, [0, totalFrames], [1.18, 1.08]);

  const panX = index % 2 === 0
    ? interpolate(frame, [0, totalFrames], [-18, 18])
    : interpolate(frame, [0, totalFrames], [18, -18]);

  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const cardPop = spring({ frame: frame - 5, fps, config: { damping: 14 } });

  const overallProgress = ((index + progress) / Math.max(1, totalScenes)) * 100;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070b14", opacity: fadeIn }}>
      <Audio src={staticFile(scene.audio)} />
      <Img
        src={staticFile(scene.image)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translateX(${panX}px)`,
          filter: "contrast(1.10) brightness(0.88) saturate(0.95)",
        }}
      />
      {/* Balanced Cinematic Vignette (keeps center clear & readable) */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(7,11,20,0.32) 0%, rgba(7,11,20,0.82) 100%)",
        }}
      />

      {/* Top Documentary Timeline Progress Bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: 6,
          backgroundColor: "rgba(255,255,255,0.12)",
        }}
      >
        <div
          style={{
            width: `${overallProgress}%`,
            height: "100%",
            backgroundColor: "#d4af37",
          }}
        />
      </div>

      {/* Top Left: Era Badge & Chapter Heading */}
      <div style={{ position: "absolute", top: 48, left: 72, maxWidth: "58%" }}>
        {scene.era && (
          <div
            style={{
              display: "inline-block",
              backgroundColor: "#d4af37",
              color: "#070b14",
              fontFamily: "Arial, sans-serif",
              fontWeight: 900,
              fontSize: 18,
              padding: "5px 14px",
              letterSpacing: 2,
              marginBottom: 10,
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
              paddingLeft: 18,
              color: "#ffffff",
              fontFamily: "Georgia, serif",
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: 1.2,
              textTransform: "uppercase",
              textShadow: "0 4px 16px rgba(0,0,0,0.95)",
            }}
          >
            {scene.heading}
          </div>
        )}
      </div>

      {/* Top Right: Animated Financial Metric Badge */}
      {scene.stat_value && (
        <div
          style={{
            position: "absolute",
            top: 48,
            right: 72,
            backgroundColor: "rgba(10, 15, 28, 0.90)",
            border: "2px solid #d4af37",
            borderRadius: 8,
            padding: "16px 26px",
            textAlign: "right",
            transform: `scale(${Math.max(0, cardPop)})`,
            boxShadow: "0 12px 32px rgba(0,0,0,0.8)",
          }}
        >
          <div
            style={{
              color: "#d4af37",
              fontFamily: "Arial, sans-serif",
              fontWeight: 900,
              fontSize: 42,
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
                fontSize: 16,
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

      {/* CENTER STAGE: PURPOSE-BUILT MOTION GRAPHICS */}
      <div
        style={{
          position: "absolute",
          top: 195,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {scene.visual_type === "bar_chart" && (
          <BarChartWidget
            title={scene.chart_title}
            data={scene.chart_data as ChartPoint[]}
          />
        )}
        {scene.visual_type === "line_chart" && (
          <LineChartWidget
            title={scene.chart_title}
            data={scene.chart_data as ChartPoint[]}
          />
        )}
        {scene.visual_type === "comparison" && (
          <ComparisonWidget
            title={scene.chart_title}
            left={scene.compare_left as CompareSide}
            right={scene.compare_right as CompareSide}
          />
        )}
        {scene.visual_type === "timeline" && (
          <TimelineWidget
            title={scene.chart_title}
            data={scene.chart_data as ChartPoint[]}
          />
        )}
        {scene.visual_type === "headline" && scene.key_quote && (
          <div
            style={{
              maxWidth: 1080,
              backgroundColor: "rgba(10, 15, 28, 0.86)",
              borderLeft: "6px solid #d4af37",
              padding: "30px 44px",
              borderRadius: 10,
              color: "#f8fafc",
              fontFamily: "Georgia, serif",
              fontSize: 34,
              fontStyle: "italic",
              lineHeight: 1.45,
              transform: `scale(${Math.max(0, cardPop)})`,
              boxShadow: "0 18px 45px rgba(0,0,0,0.8)",
            }}
          >
            “{scene.key_quote}”
          </div>
        )}
      </div>

      <KineticSubtitles text={scene.caption} progress={progress} />
    </AbsoluteFill>
  );
};

const DocumentaryVideo: React.FC = () => {
  const introFrames = INTRO_SECONDS * FPS;
  let currentStart = introFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070b14" }}>
      <Sequence from={0} durationInFrames={introFrames}>
        <IntroCard />
      </Sequence>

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
            <DocumentaryScene
              scene={scene}
              index={idx}
              totalScenes={manifest.scenes.length}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const RemotionRoot: React.FC = () => {
  const sceneFrames = manifest.scenes.reduce(
    (acc, s) => acc + Math.ceil(s.durationSec * FPS),
    0
  );
  const totalFrames = INTRO_SECONDS * FPS + sceneFrames;

  return (
    <Composition
      id="Documentary"
      component={DocumentaryVideo}
      durationInFrames={Math.max(totalFrames, 24)}
      fps={FPS}
      width={1920}
      height={1080}
    />
  );
};

registerRoot(RemotionRoot);
