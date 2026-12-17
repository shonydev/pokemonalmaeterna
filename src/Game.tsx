import { useEffect, useRef, useState } from "react";
import { TILE, MAP_W, MAP_H, world, buildings, trees, flowers, signs, npc } from "./world";

type Direction = "down" | "up" | "left" | "right";
type Player = { x:number; y:number; dir:Direction; step:number; moving:boolean };
const W = 320, H = 240;

function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player>({ x: 21.5*TILE, y: 23*TILE, dir:"down", step:0, moving:false });
  const keys = useRef(new Set<string>());
  const [dialog, setDialog] = useState<string | null>(null);
  const [dialogIndex, setDialogIndex] = useState(0);
  const [nearNpc, setNearNpc] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.imageSmoothingEnabled = false;
    let frame = 0, raf = 0, alive = true;

    const solid = (px:number, py:number) => {
      const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
      if (tx < 1 || ty < 1 || tx >= MAP_W-1 || ty >= MAP_H-1) return true;
      if (world[ty][tx] === 2) return true;
      if (trees.some(([x,y]) => tx >= x && tx <= x+1 && ty >= y && ty <= y+1)) return true;
      if (buildings.some(b => tx >= b.x && tx < b.x+b.w && ty >= b.y && ty < b.y+b.h)) return true;
      if (tx === npc.x && ty === npc.y) return true;
      return false;
    };

    const drawTile = (x:number,y:number,code:number,sx:number,sy:number) => {
      const colors = ["#75b85b","#d8bd82","#4c9fc0","#75b85b","#39784e"];
      ctx.fillStyle = colors[code]; ctx.fillRect(sx,sy,TILE,TILE);
      if (code === 0 || code === 3) {
        ctx.fillStyle = "#65a94e";
        ctx.fillRect(sx+((x*7+y*3)%12)+2, sy+((x*5+y*11)%11)+2, 1, 2);
        if (code === 3) { ctx.fillStyle = "#f3e5a0"; ctx.fillRect(sx+5,sy+6,2,2); ctx.fillStyle="#e88d91"; ctx.fillRect(sx+10,sy+11,2,2); }
      }
      if (code === 1) {
        ctx.fillStyle = "#c9a66d"; ctx.fillRect(sx,sy,TILE,2);
        ctx.fillStyle = "#e5cc98"; ctx.fillRect(sx+3,sy+7,2,1); ctx.fillRect(sx+11,sy+12,2,1);
      }
      if (code === 2) {
        ctx.fillStyle = "#80c9d8"; ctx.fillRect(sx+3,sy+4,6,1); ctx.fillRect(sx+10,sy+11,4,1);
        ctx.fillStyle = "#3987ae"; ctx.fillRect(sx,sy+15,TILE,1);
      }
    };

    const drawTree = (x:number,y:number,sx:number,sy:number) => {
      ctx.fillStyle="#755039"; ctx.fillRect(sx+12,sy+17,8,12);
      ctx.fillStyle="#286b48"; ctx.fillRect(sx+3,sy+7,24,16);
      ctx.fillStyle="#368b51"; ctx.fillRect(sx+6,sy+2,18,20);
      ctx.fillStyle="#49a65c"; ctx.fillRect(sx+9,sy+4,8,6);
      ctx.fillStyle="#1d593d"; ctx.fillRect(sx+3,sy+20,24,3);
      ctx.fillStyle="#75bd66"; ctx.fillRect(sx+7,sy+9,3,2);
    };

    const drawBuilding = (b:typeof buildings[number], camX:number,camY:number) => {
      const x=b.x*TILE-camX, y=b.y*TILE-camY, w=b.w*TILE, h=b.h*TILE;
      ctx.fillStyle="#5a4639"; ctx.fillRect(x-3,y+8,w+6,h-4);
      ctx.fillStyle=b.wall; ctx.fillRect(x+3,y+22,w-6,h-25);
      ctx.fillStyle="#f5dfad"; ctx.fillRect(x+6,y+25,w-12,h-30);
      ctx.fillStyle=b.roof; ctx.fillRect(x,y+4,w,25);
      ctx.fillStyle="#713d3a"; ctx.fillRect(x+5,y,w-10,5);
      ctx.fillStyle="#e68a65"; ctx.fillRect(x+8,y+8,w-16,3);
      ctx.fillStyle="#5a3d35"; ctx.fillRect(x+w/2-6,y+h-22,12,19);
      ctx.fillStyle="#d8b878"; ctx.fillRect(x+w/2+3,y+h-14,2,2);
      ctx.fillStyle="#8bc4d5"; ctx.fillRect(x+12,y+34,12,10); ctx.fillRect(x+w-24,y+34,12,10);
      ctx.fillStyle="#fff1c8"; ctx.fillRect(x+13,y+35,10,8); ctx.fillRect(x+w-23,y+35,10,8);
      ctx.fillStyle="#453c38"; ctx.font="bold 6px monospace"; ctx.textAlign="center"; ctx.fillText(b.label,x+w/2,y+h+8);
    };

    const drawPerson = (x:number,y:number,dir:Direction,step:number,isPlayer:boolean) => {
      const bob = step % 2 ? 1 : 0;
      ctx.fillStyle="rgba(36,48,39,.24)"; ctx.fillRect(x-6,y+7,13,4);
      // legs and shoes
      ctx.fillStyle=isPlayer?"#344d79":"#59463b";
      ctx.fillRect(x-4,y+1+bob,3,6); ctx.fillRect(x+1,y+1-bob,3,6);
      ctx.fillStyle="#47352f"; ctx.fillRect(x-5,y+5+bob,4,2); ctx.fillRect(x+1,y+5-bob,4,2);
      // body
      ctx.fillStyle=isPlayer?"#d34c45":"#b96d46"; ctx.fillRect(x-5,y-8,10,11);
      ctx.fillStyle=isPlayer?"#f1f0df":"#e8c68c"; ctx.fillRect(x-4,y-7,8,5);
      // head
      ctx.fillStyle="#f1bd91"; ctx.fillRect(x-4,y-16,8,8);
      ctx.fillStyle=isPlayer?"#493b37":"#5a4033"; ctx.fillRect(x-5,y-17,10,4);
      ctx.fillRect(x-5,y-14,2,4); ctx.fillRect(x+3,y-14,2,4);
      if (dir==="down") { ctx.fillStyle="#3c332f"; ctx.fillRect(x-2,y-12,1,1); ctx.fillRect(x+2,y-12,1,1); }
      if (dir==="left") { ctx.fillStyle="#3c332f"; ctx.fillRect(x-4,y-12,1,2); }
      if (dir==="right") { ctx.fillStyle="#3c332f"; ctx.fillRect(x+3,y-12,1,2); }
      if (isPlayer) { ctx.fillStyle="#f1d34e"; ctx.fillRect(x-3,y-18,6,2); }
    };

    const render = () => {
      if (!alive) return;
      frame++;
      const p=player.current, speed=1.65;
      let dx=0,dy=0;
      if (keys.current.has("ArrowUp") || keys.current.has("w")) { dy=-1;p.dir="up"; }
      else if (keys.current.has("ArrowDown") || keys.current.has("s")) { dy=1;p.dir="down"; }
      else if (keys.current.has("ArrowLeft") || keys.current.has("a")) { dx=-1;p.dir="left"; }
      else if (keys.current.has("ArrowRight") || keys.current.has("d")) { dx=1;p.dir="right"; }
      p.moving=!!(dx||dy);
      if (p.moving && !dialog) {
        const nx=p.x+dx*speed, ny=p.y+dy*speed;
        if (!solid(nx,ny+2) && !solid(nx-4,ny+2) && !solid(nx+4,ny+2) && !solid(nx,ny-7)) { p.x=nx;p.y=ny; }
        else if (dx && !solid(p.x+dx*speed,p.y+2)) p.x+=dx*speed;
        else if (dy && !solid(p.x,p.y+dy*speed+2)) p.y+=dy*speed;
        if (frame%9===0) p.step++;
      }
      const camX=Math.max(0,Math.min(MAP_W*TILE-W,p.x-W/2));
      const camY=Math.max(0,Math.min(MAP_H*TILE-H,p.y-H/2));
      ctx.clearRect(0,0,W,H);
      const startX=Math.floor(camX/TILE),startY=Math.floor(camY/TILE);
      for(let y=startY;y<Math.min(MAP_H,startY+17);y++) for(let x=startX;x<Math.min(MAP_W,startX+22);x++) drawTile(x,y,world[y][x],Math.floor(x*TILE-camX),Math.floor(y*TILE-camY));
      for(const [tx,ty] of flowers) {
        const x=tx*TILE-camX,y=ty*TILE-camY;
        ctx.fillStyle="#f2d66b";ctx.fillRect(x+5,y+5,3,3);ctx.fillStyle="#e68c9a";ctx.fillRect(x+10,y+9,3,3);
      }
      // Pond bank and highlights
      ctx.fillStyle="#d7c18a";ctx.fillRect(18*TILE-camX,1*TILE-camY,8*TILE,7*TILE);
      for(let y=1;y<=7;y++) for(let x=19;x<=24;x++) drawTile(x,y,2,Math.floor(x*TILE-camX),Math.floor(y*TILE-camY));
      buildings.forEach(b=>drawBuilding(b,camX,camY));
      trees.forEach(([tx,ty])=>drawTree(tx*TILE-camX,ty*TILE-camY,tx*TILE-camX,ty*TILE-camY));
      for(const s of signs) {
        const x=s.x*TILE-camX,y=s.y*TILE-camY;
        ctx.fillStyle="#765039";ctx.fillRect(x+7,y+7,3,9);
        ctx.fillStyle="#e8d29a";ctx.fillRect(x,y,17,10);ctx.fillStyle="#7b5638";ctx.fillRect(x+2,y+2,13,6);
        ctx.fillStyle="#fff0c4";ctx.font="4px monospace";ctx.textAlign="center";ctx.fillText(s.text==="PUEBLO AURORA"?"PUEBLO":"RUTA",x+8,y+6);
      }
      const nx=npc.x*TILE-camX+8, ny=npc.y*TILE-camY+8;
      drawPerson(nx,ny,"down",0,false);
      drawPerson(p.x-camX,p.y-camY,p.dir,p.step,true);
      const close=Math.hypot(p.x-(npc.x*TILE+8),p.y-(npc.y*TILE+8))<30;
      setNearNpc(v=>v===close?v:close);
      // subtle screen frame
      ctx.strokeStyle="rgba(28,51,42,.5)";ctx.lineWidth=2;ctx.strokeRect(1,1,W-2,H-2);
      raf=requestAnimationFrame(render);
    };
    render();
    return ()=>{alive=false;cancelAnimationFrame(raf);};
  }, [dialog]);

  useEffect(() => {
    const down=(e:KeyboardEvent)=>{ if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault(); keys.current.add(e.key); };
    const up=(e:KeyboardEvent)=>keys.current.delete(e.key);
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);
    return ()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);};
  }, []);

  const hold=(dir:Direction,pressed:boolean)=>{
    const map:Record<Direction,string>={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"};
    if(pressed) keys.current.add(map[dir]); else keys.current.delete(map[dir]);
  };
  const interact=()=>{
    if(dialog){ if(dialogIndex<npc.lines.length-1){setDialogIndex(v=>v+1);setDialog(npc.lines[dialogIndex+1]);}else{setDialog(null);setDialogIndex(0);} }
    else if(nearNpc){setDialogIndex(0);setDialog(npc.lines[0]);}
  };

  return <main className="shell">
    <header className="topbar"><div className="brand-mark">✦</div><div><div className="eyebrow">UNA NUEVA AVENTURA</div><h1>Pokémon <span>Alma Eterna</span></h1></div><button className="sound" onClick={()=>setMuted(v=>!v)} aria-label="Sonido">{muted?"♪":"♫"}</button></header>
    <section className="game-wrap">
      <div className="location"><span className="pin">●</span><span>PUEBLO AURORA</span><span className="weather">☀  Día</span></div>
      <div className="screen"><canvas ref={canvasRef} width={W} height={H} aria-label="Mapa jugable de Pueblo Aurora"/></div>
      <div className="hint">{nearNpc?"¡Hay alguien cerca! Usá A para hablar.":"Explorá el pueblo con la cruceta."}</div>
    </section>
    <section className="controls">
      <div className="dpad" aria-label="Controles de movimiento">
        <button className="up" onPointerDown={()=>hold("up",true)} onPointerUp={()=>hold("up",false)} onPointerLeave={()=>hold("up",false)} onPointerCancel={()=>hold("up",false)}>▲</button>
        <button className="left" onPointerDown={()=>hold("left",true)} onPointerUp={()=>hold("left",false)} onPointerLeave={()=>hold("left",false)} onPointerCancel={()=>hold("left",false)}>◀</button>
        <button className="right" onPointerDown={()=>hold("right",true)} onPointerUp={()=>hold("right",false)} onPointerLeave={()=>hold("right",false)} onPointerCancel={()=>hold("right",false)}>▶</button>
        <button className="down" onPointerDown={()=>hold("down",true)} onPointerUp={()=>hold("down",false)} onPointerLeave={()=>hold("down",false)} onPointerCancel={()=>hold("down",false)}>▼</button>
        <div className="center-dot"/>
      </div>
      <div className="action-area"><div className="action-caption">ACCIÓN</div><button className="a-button" onClick={interact}>A</button><div className="action-note">HABLAR</div></div>
    </section>
    <footer><span>ALMA ETERNA</span><span>PROTOTIPO 0.1 · GBA STYLE</span></footer>
    {dialog&&<div className="dialog" role="button" onClick={interact}><div className="dialog-name">{npc.name}</div><p>{dialog}</p><div className="dialog-next">A · CONTINUAR ▼</div></div>}
  </main>;
}
export default Game;