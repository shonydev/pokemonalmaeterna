import { useEffect, useRef, useState } from "react";
import { TILE, MAP_W, MAP_H, world, buildings, trees, flowers, signs, npc } from "./world";

type Direction = "down" | "up" | "left" | "right";
type Player = { x: number; y: number; dir: Direction; step: number; moving: boolean };
const W = 240, H = 160;

function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player>({ x: 21.5 * TILE, y: 23 * TILE, dir: "down", step: 0, moving: false });
  const keys = useRef(new Set<string>());
  const [dialog, setDialog] = useState<string | null>(null);
  const [dialogIndex, setDialogIndex] = useState(0);
  const [nearNpc, setNearNpc] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    let frame = 0, raf = 0, alive = true;

    const solid = (px: number, py: number) => {
      const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
      if (tx < 1 || ty < 1 || tx >= MAP_W - 1 || ty >= MAP_H - 1) return true;
      if (world[ty][tx] === 2) return true;
      if (trees.some(([x, y]) => tx >= x && tx <= x + 1 && ty >= y && ty <= y + 1)) return true;
      if (buildings.some(b => tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h)) return true;
      return tx === npc.x && ty === npc.y;
    };

    const drawTile = (x: number, y: number, code: number, sx: number, sy: number) => {
      if (code === 1) {
        ctx.fillStyle = "#d9bd83"; ctx.fillRect(sx, sy, TILE, TILE);
        ctx.fillStyle = "#e8d29b"; ctx.fillRect(sx, sy, TILE, 2);
        ctx.fillStyle = "#c9a66e";
        ctx.fillRect(sx + ((x * 7 + y * 3) % 11) + 2, sy + ((x * 5 + y * 9) % 12) + 4, 2, 1);
        ctx.fillRect(sx + ((x * 3 + y * 5) % 10) + 3, sy + 12, 1, 1);
        return;
      }
      if (code === 2) {
        ctx.fillStyle = "#4e9fc0"; ctx.fillRect(sx, sy, TILE, TILE);
        ctx.fillStyle = "#80c8d4";
        const wave = (frame >> 3) % 3;
        ctx.fillRect(sx + ((x * 5 + y * 3 + wave * 3) % 11) + 2, sy + 4, 4, 1);
        ctx.fillRect(sx + ((x * 7 + y * 2 + wave * 2) % 10) + 3, sy + 11, 3, 1);
        ctx.fillStyle = "#347fa7"; ctx.fillRect(sx, sy + 15, TILE, 1);
        return;
      }
      const grass = code === 4 ? "#39794e" : code === 3 ? "#76b75b" : "#70b357";
      ctx.fillStyle = grass; ctx.fillRect(sx, sy, TILE, TILE);
      ctx.fillStyle = code === 4 ? "#2d6845" : "#5da34e";
      ctx.fillRect(sx + ((x * 7 + y * 3) % 12) + 2, sy + ((x * 5 + y * 11) % 11) + 2, 1, 3);
      ctx.fillRect(sx + ((x * 3 + y * 7) % 10) + 3, sy + ((x * 11 + y * 2) % 12) + 2, 2, 1);
      if (code === 3) {
        ctx.fillStyle = "#f4df83"; ctx.fillRect(sx + 5, sy + 6, 2, 2);
        ctx.fillStyle = "#e58c9a"; ctx.fillRect(sx + 10, sy + 11, 2, 2);
        ctx.fillStyle = "#fff0b0"; ctx.fillRect(sx + 6, sy + 5, 1, 1);
      }
    };

    const drawTree = (tx: number, ty: number, camX: number, camY: number) => {
      const sx = Math.floor(tx * TILE - camX), sy = Math.floor(ty * TILE - camY);
      ctx.fillStyle = "#275d40"; ctx.fillRect(sx + 5, sy + 10, 22, 22);
      ctx.fillStyle = "#704b35"; ctx.fillRect(sx + 13, sy + 22, 7, 12);
      ctx.fillStyle = "#286a46"; ctx.fillRect(sx + 3, sy + 9, 26, 17);
      ctx.fillStyle = "#398b50"; ctx.fillRect(sx + 6, sy + 4, 20, 19);
      ctx.fillStyle = "#4ba45b"; ctx.fillRect(sx + 10, sy + 2, 12, 15);
      ctx.fillStyle = "#66b968"; ctx.fillRect(sx + 8, sy + 7, 5, 4);
      ctx.fillStyle = "#1f593d"; ctx.fillRect(sx + 3, sy + 23, 26, 3);
      ctx.fillStyle = "#8acb70"; ctx.fillRect(sx + 16, sy + 5, 3, 2);
    };

    const drawBuilding = (b: typeof buildings[number], camX: number, camY: number) => {
      const x = Math.floor(b.x * TILE - camX), y = Math.floor(b.y * TILE - camY), w = b.w * TILE, h = b.h * TILE;
      ctx.fillStyle = "#594537"; ctx.fillRect(x - 2, y + 10, w + 4, h - 7);
      ctx.fillStyle = "#f0d9a8"; ctx.fillRect(x + 3, y + 25, w - 6, h - 28);
      ctx.fillStyle = b.wall; ctx.fillRect(x + 5, y + 27, w - 10, h - 32);
      ctx.fillStyle = "#6d4539"; ctx.fillRect(x, y + 5, w, 25);
      ctx.fillStyle = b.roof; ctx.fillRect(x + 2, y + 4, w - 4, 21);
      ctx.fillStyle = "#d77a59"; ctx.fillRect(x + 5, y + 8, w - 10, 3);
      ctx.fillStyle = "#f0a078"; ctx.fillRect(x + 8, y + 12, w - 16, 2);
      ctx.fillStyle = "#503b34"; ctx.fillRect(x + w / 2 - 7, y + h - 23, 14, 20);
      ctx.fillStyle = "#c6a16c"; ctx.fillRect(x + w / 2 + 3, y + h - 14, 2, 2);
      ctx.fillStyle = "#76b8c8"; ctx.fillRect(x + 11, y + 34, 13, 11); ctx.fillRect(x + w - 24, y + 34, 13, 11);
      ctx.fillStyle = "#e7f0d0"; ctx.fillRect(x + 13, y + 36, 9, 7); ctx.fillRect(x + w - 22, y + 36, 9, 7);
      ctx.fillStyle = "#5b4939"; ctx.fillRect(x + 16, y + h - 4, w - 32, 3);
    };

    const drawPerson = (x: number, y: number, dir: Direction, step: number, isPlayer: boolean) => {
      const walk = step % 2;
      ctx.fillStyle = "rgba(38,55,42,.25)"; ctx.fillRect(x - 6, y + 6, 13, 4);
      // Shoes and legs
      ctx.fillStyle = "#35445d";
      if (walk) { ctx.fillRect(x - 4, y + 1, 3, 6); ctx.fillRect(x + 1, y - 1, 3, 6); }
      else { ctx.fillRect(x - 4, y - 1, 3, 6); ctx.fillRect(x + 1, y + 1, 3, 6); }
      ctx.fillStyle = "#46352e"; ctx.fillRect(x - 5, y + 4 + walk, 4, 2); ctx.fillRect(x + 1, y + 4 - walk, 4, 2);
      // Jacket, shirt and arms
      ctx.fillStyle = isPlayer ? "#d34c45" : "#b66b48"; ctx.fillRect(x - 6, y - 9, 12, 11);
      ctx.fillStyle = isPlayer ? "#f0eee0" : "#e8c68c"; ctx.fillRect(x - 3, y - 8, 6, 7);
      ctx.fillStyle = isPlayer ? "#bd4541" : "#9a563d"; ctx.fillRect(x - 7, y - 7, 2, 7); ctx.fillRect(x + 5, y - 7, 2, 7);
      // Face and hair
      ctx.fillStyle = "#efbd91"; ctx.fillRect(x - 4, y - 17, 8, 9);
      ctx.fillStyle = isPlayer ? "#493b37" : "#5a4033"; ctx.fillRect(x - 5, y - 19, 10, 4);
      ctx.fillRect(x - 5, y - 16, 2, 4); ctx.fillRect(x + 3, y - 16, 2, 4);
      if (dir === "down") {
        ctx.fillStyle = "#44342f"; ctx.fillRect(x - 2, y - 13, 1, 1); ctx.fillRect(x + 2, y - 13, 1, 1);
      } else if (dir === "left") {
        ctx.fillStyle = "#44342f"; ctx.fillRect(x - 4, y - 13, 1, 2);
      } else if (dir === "right") {
        ctx.fillStyle = "#44342f"; ctx.fillRect(x + 3, y - 13, 1, 2);
      }
      if (isPlayer) {
        ctx.fillStyle = "#f2d34e"; ctx.fillRect(x - 5, y - 20, 10, 2);
        ctx.fillStyle = "#e9a64d"; ctx.fillRect(x - 2, y - 21, 5, 2);
      }
    };

    const render = () => {
      if (!alive) return;
      frame++;
      const p = player.current, speed = 1.35;
      let dx = 0, dy = 0;
      if (keys.current.has("ArrowUp") || keys.current.has("w")) { dy = -1; p.dir = "up"; }
      else if (keys.current.has("ArrowDown") || keys.current.has("s")) { dy = 1; p.dir = "down"; }
      else if (keys.current.has("ArrowLeft") || keys.current.has("a")) { dx = -1; p.dir = "left"; }
      else if (keys.current.has("ArrowRight") || keys.current.has("d")) { dx = 1; p.dir = "right"; }
      p.moving = !!(dx || dy);
      if (p.moving && !dialog) {
        const nx = p.x + dx * speed, ny = p.y + dy * speed;
        if (!solid(nx, ny + 2) && !solid(nx - 4, ny + 2) && !solid(nx + 4, ny + 2) && !solid(nx, ny - 7)) { p.x = nx; p.y = ny; }
        else if (dx && !solid(p.x + dx * speed, p.y + 2)) p.x += dx * speed;
        else if (dy && !solid(p.x, p.y + dy * speed + 2)) p.y += dy * speed;
        if (frame % 9 === 0) p.step++;
      }
      const camX = Math.max(0, Math.min(MAP_W * TILE - W, p.x - W / 2));
      const camY = Math.max(0, Math.min(MAP_H * TILE - H, p.y - H / 2));
      ctx.clearRect(0, 0, W, H);
      const startX = Math.floor(camX / TILE), startY = Math.floor(camY / TILE);
      for (let y = startY; y < Math.min(MAP_H, startY + 12); y++) {
        for (let x = startX; x < Math.min(MAP_W, startX + 16); x++) {
          drawTile(x, y, world[y][x], Math.floor(x * TILE - camX), Math.floor(y * TILE - camY));
        }
      }
      for (const [tx, ty] of flowers) {
        const x = Math.floor(tx * TILE - camX), y = Math.floor(ty * TILE - camY);
        ctx.fillStyle = "#f3d46b"; ctx.fillRect(x + 5, y + 5, 3, 3);
        ctx.fillStyle = "#e58b9a"; ctx.fillRect(x + 10, y + 9, 3, 3);
        ctx.fillStyle = "#fff0b0"; ctx.fillRect(x + 6, y + 4, 1, 1);
      }
      buildings.forEach(b => drawBuilding(b, camX, camY));
      trees.forEach(([tx, ty]) => drawTree(tx, ty, camX, camY));
      for (const s of signs) {
        const x = Math.floor(s.x * TILE - camX), y = Math.floor(s.y * TILE - camY);
        ctx.fillStyle = "#704a32"; ctx.fillRect(x + 7, y + 7, 3, 9);
        ctx.fillStyle = "#ead39a"; ctx.fillRect(x, y, 17, 10);
        ctx.fillStyle = "#806044"; ctx.fillRect(x + 2, y + 2, 13, 6);
        ctx.fillStyle = "#fff0c4"; ctx.font = "4px monospace"; ctx.textAlign = "center";
        ctx.fillText(s.text === "PUEBLO AURORA" ? "PUEBLO" : "RUTA", x + 8, y + 6);
      }
      drawPerson(npc.x * TILE + 8 - camX, npc.y * TILE + 8 - camY, "down", 0, false);
      drawPerson(p.x - camX, p.y - camY, p.dir, p.step, true);
      const close = Math.hypot(p.x - (npc.x * TILE + 8), p.y - (npc.y * TILE + 8)) < 30;
      setNearNpc(v => v === close ? v : close);
      raf = requestAnimationFrame(render);
    };
    render();
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [dialog]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
      keys.current.add(e.key);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  const hold = (dir: Direction, pressed: boolean) => {
    const map: Record<Direction, string> = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };
    if (pressed) keys.current.add(map[dir]); else keys.current.delete(map[dir]);
  };
  const interact = () => {
    if (dialog) {
      if (dialogIndex < npc.lines.length - 1) { setDialogIndex(v => v + 1); setDialog(npc.lines[dialogIndex + 1]); }
      else { setDialog(null); setDialogIndex(0); }
    } else if (nearNpc) { setDialogIndex(0); setDialog(npc.lines[0]); }
  };
  const control = (dir: Direction) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); hold(dir, true); },
    onPointerUp: () => hold(dir, false),
    onPointerCancel: () => hold(dir, false),
    onLostPointerCapture: () => hold(dir, false)
  });

  return (
    <main className="device-shell">
      <div className="game-bezel">
        <div className="screen-status"><span className="status-dot" /> <span>POKÉMON · ALMA ETERNA</span><span className="status-right">● ● ●</span></div>
        <div className="screen-frame">
          <canvas ref={canvasRef} width={W} height={H} aria-label="Mundo pixel art de Pokémon Alma Eterna" />
          {dialog && <div className="dialog" onClick={interact}>
            <div className="dialog-name">{npc.name}</div><p>{dialog}</p><div className="dialog-next">A · CONTINUAR ▼</div>
          </div>}
        </div>
        <div className="screen-caption"><span>{nearNpc ? "¡HAY ALGUIEN CERCA!" : "PUEBLO AURORA"}</span><span>GBA · 240 × 160</span></div>
      </div>

      <section className="controller" aria-label="Controles táctiles">
        <div className="controller-top"><span className="delta-mark">δ</span><span className="controller-name">GAME BOY ADVANCE</span><span className="power-led" /></div>
        <div className="control-layout">
          <div className="dpad-wrap">
            <div className="dpad" aria-label="Cruceta">
              <button className="pad-up" aria-label="Arriba" {...control("up")}>▲</button>
              <button className="pad-left" aria-label="Izquierda" {...control("left")}>◀</button>
              <button className="pad-right" aria-label="Derecha" {...control("right")}>▶</button>
              <button className="pad-down" aria-label="Abajo" {...control("down")}>▼</button>
              <span className="pad-center" />
            </div>
          </div>
          <div className="face-buttons" aria-label="Botones de acción">
            <button className="face-x" aria-label="X">X</button>
            <button className="face-y" aria-label="Y">Y</button>
            <button className="face-a" aria-label="A" onClick={interact}>A</button>
            <button className="face-b" aria-label="B" onClick={interact}>B</button>
          </div>
        </div>
        <div className="system-buttons">
          <button className="system-pill" aria-label="Select" onClick={() => {}}>SELECT</button>
          <button className="system-pill" aria-label="Start" onClick={interact}>START</button>
        </div>
        <div className="controller-bottom"><span>DELTA SKIN · PURPLE EDITION</span><span>◉</span></div>
      </section>
    </main>
  );
}
export default Game;
