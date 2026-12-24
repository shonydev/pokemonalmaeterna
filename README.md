# Pokémon Alma Eterna — GBA

RPG independiente para Game Boy Advance, escrito en C++ con Butano.

## Demo 0.1 — primera escena

- Escena de 240 × 160 píxeles en modo bitmap de GBA.
- Mapa original con hierba, camino, árboles y una casa.
- Entrenador y criatura acompañante dibujados por código como placeholders originales.
- Movimiento del entrenador con la cruceta; el compañero sigue su posición anterior.
- Sin ROMs ni recursos extraídos de juegos comerciales.

## Compilar localmente

Requisitos: devkitARM/devkitPro, GNU Make y Git.

Cloná Butano al lado del repositorio:

```sh
git clone https://github.com/shonydev/pokemonalmaeterna.git
git clone https://github.com/GValiente/butano.git
cd pokemonalmaeterna
make LIBBUTANO=../butano/butano
```

Se genera `pokemonalmaeterna.gba`.

## Compilación automática

Cada push a `main` y cada ejecución manual ejecuta **Build GBA ROM**. Al terminar, descargá el artefacto `pokemonalmaeterna-gba` desde la ejecución de GitHub Actions.

## Controles

- Cruceta: mover al entrenador.
- El compañero intenta mantener la posición anterior del entrenador.

## Próximos hitos

1. Reemplazar los placeholders por sprites pixel-art en archivos de recursos.
2. Añadir colisiones y transiciones de mapas.
3. Implementar animaciones de caminar y seguimiento real del compañero.
4. Incorporar diálogo, menú y sistema de guardado.
