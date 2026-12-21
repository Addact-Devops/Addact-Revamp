"use client";

import Snowfall from "react-snowfall";

export default function SnowfallWrapper({
  snowflakeCount = 220,
  zIndex = 9999,
  maxRadius = 3.0,
}: {
  snowflakeCount?: number;
  zIndex?: number;
  maxRadius?: number;
}) {
  return (
    <Snowfall
      snowflakeCount={snowflakeCount}
      speed={[0.8, 2.5]}
      wind={[-0.5, 1.5]}
      radius={[Math.max(0.5, maxRadius * 0.35), maxRadius]}
      style={{
        position: "fixed",
        width: "100vw",
        height: "100vh",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex,
      }}
    />
  );
}
