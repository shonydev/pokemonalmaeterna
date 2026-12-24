# Pokémon Alma Eterna — GBA

Proyecto de RPG original para Game Boy Advance, desarrollado en C++ con [Butano](https://github.com/GValiente/butano).

## Estado

**Etapa 0 — base nativa y compilación automatizada.** Este repositorio ya no contiene la PWA anterior. La primera meta es generar una ROM `.gba` reproducible desde GitHub Actions y después incorporar el mapa de prueba, el protagonista y el compañero.

## Requisitos locales

- devkitARM (devkitPro)
- GNU Make
- Git

## Compilar

Cloná este repositorio y Butano en el mismo directorio de trabajo:

```sh
git clone https://github.com/shonydev/pokemonalmaeterna.git
git clone https://github.com/GValiente/butano.git
cd pokemonalmaeterna
make LIBBUTANO=../butano/butano
```

El resultado es `pokemonalmaeterna.gba`.

## Compilación en GitHub

Cada push a `main` y cada ejecución manual dispara el workflow **Build GBA ROM**. La ROM se publica como artefacto descargable de la ejecución de Actions.

## Controles previstos

La primera demo incorporará movimiento con la cruceta. A/B y START se asignarán a interacciones y menú en etapas posteriores.

## Licencias y propiedad intelectual

Los recursos gráficos, música, personajes y nombres definitivos deberán ser originales o contar con licencia compatible. Este proyecto no incluye ROMs ni assets extraídos de juegos comerciales.
