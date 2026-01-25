import React from "react";
import { useState } from "react";

function SpaceShooter() {
  const [player, setPlayer] = useState({
    x: 375,
    y: 520,
    width: 50,
    height: 50,
  });
  return (
    <div
      style={{
        width: "1795px",
        height: "1030px",
        backgroundColor: "black",
        position: "relative",
        border: "2px solid white",
      }}
    >
      <h1
        style={{
          color: "white",
          position: "center",
          top: "10px",
          left: "10px",
        }}
      >
        SpaceShooter
      </h1>
    </div>
  );
}

export default SpaceShooter;
