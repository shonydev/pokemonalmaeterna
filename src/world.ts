export const TILE = 16;
export const MAP_W = 44;
export const MAP_H = 34;

// Tile codes: 0 grass, 1 path, 2 water, 3 flower grass, 4 dark grass.
export const world: number[][] = Array.from({ length: MAP_H }, (_, y) =>
  Array.from({ length: MAP_W }, (_, x) => {
    if (x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1) return 4;
    if ((x >= 19 && x <= 23 && y >= 1 && y <= 7) || (x >= 20 && x <= 24 && y >= 2 && y <= 6)) return 2;
    if ((x + y * 3) % 37 === 0) return 3;
    return 0;
  })
);

// Hand-laid paths and clearings.
for (let y = 13; y <= 32; y++) for (let x = 20; x <= 23; x++) world[y][x] = 1;
for (let x = 7; x <= 36; x++) for (let y = 19; y <= 21; y++) world[y][x] = 1;
for (let y = 8; y <= 20; y++) for (let x = 10; x <= 12; x++) world[y][x] = 1;
for (let y = 9; y <= 20; y++) for (let x = 31; x <= 33; x++) world[y][x] = 1;
for (let x = 18; x <= 25; x++) for (let y = 27; y <= 29; y++) world[y][x] = 1;

export type Building = { x:number; y:number; w:number; h:number; roof:string; wall:string; label:string };
export const buildings: Building[] = [
  { x: 5, y: 8, w: 7, h: 6, roof: "#b94e43", wall: "#e9c58c", label: "CASA" },
  { x: 30, y: 8, w: 7, h: 6, roof: "#5279a8", wall: "#e9c58c", label: "CENTRO" },
  { x: 6, y: 24, w: 8, h: 6, roof: "#9b6846", wall: "#e8d19b", label: "CASA" },
  { x: 30, y: 24, w: 8, h: 6, roof: "#9a5b9d", wall: "#e8d19b", label: "CASA" }
];

export const trees = [
  [3,5],[15,5],[16,6],[26,5],[39,5],[40,6],[3,17],[4,17],[15,16],[16,16],
  [27,16],[28,16],[39,17],[40,17],[3,31],[4,31],[16,32],[27,32],[39,31],[40,31],
  [14,23],[15,24],[26,23],[27,24]
] as const;

export const flowers = [[8,16],[9,16],[35,16],[36,16],[17,26],[28,26],[18,10],[25,10]] as const;
export const signs = [{x:18,y:18,text:"PUEBLO AURORA"},{x:22,y:31,text:"RUTA 01 →"}];
export const npc = { x: 26, y: 20, name: "VECINA", lines: ["¡Hola, viajero!","Bienvenido a Pueblo Aurora.","Hay muchas aventuras esperándote."] };