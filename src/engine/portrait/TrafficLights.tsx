import React from "react";

export const TrafficLights: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ display: "flex", gap: size * 0.62 }}>
    {["#FF5F57", "#FEBC2E", "#28C840"].map((color) => (
      <div
        key={color}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    ))}
  </div>
);
