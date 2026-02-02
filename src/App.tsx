import { useEffect, useState, useRef, use } from "react";

type Bullet = {
  x: number;
  y: number;
  width: number;
  height: number;
  id: number;
};

function SpaceShooter() {
  const [gameState, setGameState] = useState<"start" | "playing" | "gameOver">(
    "start",
  );
  const [score, setScore] = useState(0);
  const [enemies, setEnemies] = useState<
    { x: number; y: number; width: number; height: number; id: number }[]
  >([]);
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({});
  const [player, setPlayer] = useState({
    x: 872.5,
    y: 980,
    width: 50,
    height: 50,
  });

  const playerRef = useRef(player);
  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  const [bullets, setBullets] = useState<
    { x: number; y: number; width: number; height: number; id: number }[]
  >([]);
  const [lives, setLives] = useState(3);
  const playerSpeed = 5;
  const bulletSpeed = 8;
  const enemySpeed = 2;
  const gameWidth = 1795;
  const gameHeight = 1030;

  useEffect(() => {
    if (gameState !== "playing") return;
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys((prevKeys) => ({ ...prevKeys, [e.key]: true }));
      if (e.key === " ") {
        shootBullet();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys((prevKeys) => ({ ...prevKeys, [e.key]: false }));
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
    // eslint-disable-next-line
  }, [player, gameState]);

  // Function to create a new bullet
  const shootBullet = () => {
    const p = playerRef.current;
    const newBullet = {
      x: p.x + p.width / 2 - 5,
      y: p.y,
      width: 10,
      height: 20,
      id: Date.now() + Math.random(),
    };
    setBullets((prevBullets) => [...prevBullets, newBullet]);
  };

  const spawnEnemy = () => {
    if (gameState !== "playing") return;
    const newEnemy = {
      x: Math.random() * (gameWidth - 50),
      y: -50,
      width: 50,
      height: 50,
      id: Date.now() + Math.random(),
    };
    setEnemies((prevEnemies) => [...prevEnemies, newEnemy]);
  };

  // Start game function
  const startGame = () => {
    setGameState("playing");
    setScore(0);
    setLives(3);
    setEnemies([]);
    setBullets([]);
    setPlayer({ x: 872.5, y: 980, width: 50, height: 50 });
  };

  // Game loop to handle player movement and bullets
  useEffect(() => {
    if (gameState !== "playing") return;
    const gameLoop = setInterval(() => {
      setPlayer((prevPlayer) => {
        let newX = prevPlayer.x;
        if (keys["ArrowLeft"]) {
          newX = newX - playerSpeed;
        }
        if (keys["ArrowRight"]) {
          newX = newX + playerSpeed;
        }
        // Boundary checks
        newX = Math.max(0, Math.min(gameWidth - prevPlayer.width, newX));
        return { ...prevPlayer, x: newX };
      });

      //Move enemies DOWN the screen
      setEnemies((prevEnemies) =>
        prevEnemies
          .map((enemy) => ({ ...enemy, y: enemy.y + enemySpeed }))
          .filter((enemy) => {
            if (enemy.y > gameHeight) {
              setLives((prevLives) => prevLives - 1);
              return false;
            }
            return true;
          }),
      );

      // Bullet-enemy collision and score
      setBullets((prevBullets) => {
        const remainingBullets: Bullet[] = [];
        const hitEnemyIds = new Set<number>();
        let scoreToAdd = 0;
        prevBullets.forEach((bullet) => {
          let bulletHit = false;
          setEnemies((prevEnemies) => {
            // Mark hit enemies with a temporary property, then filter them out
            const updatedEnemies = prevEnemies.map((enemy) => {
              if (
                !hitEnemyIds.has(enemy.id) &&
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
              ) {
                bulletHit = true;
                hitEnemyIds.add(enemy.id);
                scoreToAdd += 10;
                // Mark as hit
                return { ...enemy, _hit: true };
              }
              return enemy;
            });
            // Remove hit enemies
            return updatedEnemies.filter((enemy) => !(enemy as any)._hit);
          });
          if (!bulletHit) {
            remainingBullets.push(bullet);
          }
        });
        if (scoreToAdd > 0) setScore((prev) => prev + scoreToAdd);
        return remainingBullets;
      });

      //check player-enemy collisions
      setEnemies((prevEnemies) => {
        const remaining: typeof prevEnemies = [];
        let playerHit = false;
        prevEnemies.forEach((enemy) => {
          if (
            !playerHit &&
            player.x < enemy.x + enemy.width &&
            player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height &&
            player.y + player.height > enemy.y
          ) {
            playerHit = true;
          } else {
            remaining.push(enemy);
          }
        });
        if (playerHit) {
          setLives((prevLives) => prevLives - 1);
        }
        return remaining;
      });

      // Move bullets UP the screen
      setBullets((prevBullets) =>
        prevBullets
          .map((bullet) => ({ ...bullet, y: bullet.y - bulletSpeed }))
          .filter((bullet) => bullet.y > 0),
      );
    }, 1000 / 60); // 60 FPS
    return () => {
      clearInterval(gameLoop);
    };
  }, [keys, player, gameState]);

  useEffect(() => {
    if (gameState !== "playing") return;
    const spawnInterval = setInterval(() => {
      spawnEnemy();
    }, 2000); // Spawn an enemy every 2 seconds
    return () => {
      clearInterval(spawnInterval);
    };
  }, [gameState]);
  // Game over logic
  useEffect(() => {
    if (lives <= 0 && gameState === "playing") {
      setGameState("gameOver");
    }
  }, [lives, gameState]);

  // UI for game states
  if (gameState === "start") {
    return (
      <div
        style={{
          width: gameWidth,
          height: gameHeight,
          backgroundColor: "black",
          color: "white",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          border: "2px solid white",
        }}
      >
        <h1>SpaceShooter</h1>
        <p>Press Start to play!</p>
        <button
          style={{ fontSize: "2rem", padding: "1rem 2rem" }}
          onClick={startGame}
        >
          Start
        </button>
      </div>
    );
  }
  if (gameState === "gameOver") {
    return (
      <div
        style={{
          width: gameWidth,
          height: gameHeight,
          backgroundColor: "black",
          color: "white",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          border: "2px solid white",
        }}
      >
        <h1>Game Over</h1>
        <p>Your Score: {score}</p>
        <button
          style={{ fontSize: "2rem", padding: "1rem 2rem" }}
          onClick={startGame}
        >
          Restart
        </button>
      </div>
    );
  }
  // Playing state UI
  return (
    <>
      <div>
        <div
          style={{
            color: "white",
            fontSize: "24px",
            position: "absolute",
            top: "10px",
            right: "10px",
          }}
        >
          Lives: {lives}
        </div>
        <div
          style={{
            color: "white",
            fontSize: "24px",
            position: "absolute",
            top: "10px",
            left: "10px",
          }}
        >
          Score: {score}
        </div>
      </div>
      <div
        style={{
          width: gameWidth + "px",
          height: gameHeight + "px",
          backgroundColor: "black",
          position: "relative",
          border: "2px solid white",
          overflow: "hidden",
        }}
      >
        {/* Player Ship */}
        <div
          style={{
            position: "absolute",
            left: player.x,
            top: player.y,
            width: player.width,
            height: player.height,
            backgroundColor: "cyan",
          }}
        />
        {/* Bullets */}
        {bullets.map((bullet) => (
          <div
            key={bullet.id}
            style={{
              position: "absolute",
              left: bullet.x,
              top: bullet.y,
              width: bullet.width,
              height: bullet.height,
              backgroundColor: "red",
            }}
          />
        ))}
        {/* Enemies */}
        {enemies.map((enemy) => (
          <div
            key={enemy.id}
            style={{
              position: "absolute",
              left: enemy.x,
              top: enemy.y,
              width: enemy.width + "px",
              height: enemy.height + "px",
              backgroundColor: "green",
            }}
          />
        ))}
        <h1
          style={{
            color: "white",
            position: "absolute",
            top: "10px",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          SpaceShooter
        </h1>
      </div>
      {/* Debug info (optional) */}
      {/* <div style={{ color: "white" }}>keys: {JSON.stringify(keys)}</div> */}
    </>
  );
}

export default SpaceShooter;
