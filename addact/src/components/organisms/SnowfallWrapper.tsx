"use client";

import Snowfall from "react-snowfall";

export default function SnowfallWrapper({
  snowflakeCount = 220,
  zIndex = 9999,
}: {
  snowflakeCount?: number;
  zIndex?: number;
}) {
  return (
    <Snowfall
      snowflakeCount={snowflakeCount}
      speed={[0.8, 2.5]}
      wind={[-0.5, 1.5]}
      radius={[1.0, 3.0]}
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
