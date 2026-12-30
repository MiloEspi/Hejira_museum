# Estilo de ilustración

Muestra: `docs/lamina-ilustracion.png`. Código: `scripts/ilustracion/estilo.py` (herramientas) y `escenas.py` (escenas y portada). Las referencias dibujadas salen de `ref_a.py` a `ref_d.py`: `python scripts/ilustracion/ref_a.py public/illustrations/ref`.

**Se usa** en las ilustraciones y piezas interactivas. **No se usa** sobre fotos: lo real va en foto normal, sin efectos. El grabado de líneas (`docs/lamina-grabado.png`) queda para detalles chicos.

| Regla | Cómo |
|---|---|
| **Bordes** | Recortados a mano: apenas irregulares, sin contorno negro. |
| **Volumen** | Tres planos por objeto: base, sombra y un filo de luz del lado de la fuente. |
| **Sombras** | Grano que se deshace, como tiza o aerógrafo. Nunca un degradado liso. |
| **Líneas** | De pincel: nacen finas, engordan y terminan en punta. Nunca de grosor parejo. |
| **Luz** | Una sola fuente por escena, siempre a la vista o justo fuera del cuadro. |
| **Color** | Tonos apagados, con un poco de papel. El más oscuro nunca es negro puro. Un solo acento por escena. |
| **Profundidad** | Cuatro capas o más; cuanto más lejos, más pálidas. |
| **Detalle** | Algo que cuente la historia y se descubra después: el velo en el alambrado, el vaso en el banquito. |

| Escena | Tonos principales |
|---|---|
| Escenario, interior de noche | `#33293a` `#8c3436` `#e08d6a` `#6b4631` `#f2cd8b` |
| Granja, atardecer | `#ecd0a4` `#cfa25e` `#ab4a32` `#6e5a50` `#4f3118` |
| Desierto, tarde (Amelia) | `#5f8496` `#f3d3a2` `#9c5840` `#cd9360` `#6f6266` |
| Río, atardecer (A Strange Boy) | `#8fa3ad` `#e9cfae` `#8d8a56` `#ebe0ca` `#f0b72f` |
| Lago, invierno | `#98a5b2` `#c9ced2` `#e3e6e6` `#1f1b25` `#e2c793` |
| Trigal, atardecer (Coyote) | `#c7994b` `#6f5549` `#e6c99a` `#cfbda6` `#aba49d` |
| Pieza con lámpara (Furry) | `#aa754f` `#c09b78` `#795c5a` `#4f3238` `#ecddc1` |
| Lago nevado (Hejira) | `#d1d4d5` `#e5e6e4` `#bbc3c9` `#a4adb5` `#312c37` |
| Vidriera, noche (Sharon) | `#604953` `#3b3842` `#9a8168` `#d0a67a` `#f1e2c7` |
| Costa, mañana (Black Crow) | `#8f8f87` `#597a80` `#a7b4af` `#2c3037` `#d8d7c7` |
| Motel, noche (Blue Motel Room) | `#1c2847` `#283858` `#3d5b7c` `#597e9d` `#9fbfcb` |
| Ruta, noche (Refuge) | `#454c68` `#2e3252` `#6a6071` `#a1706a` `#bebdbd` |

**Fichas del mapa:** la imagen cuenta la canción, no solo el lugar. Si una foto no lo logra, va una ilustración. Las hace `scripts/ilustracion/canciones.py`.

**Terreno del mapa:** `node scripts/build-journey-map.mjs` calcula las formas y `scripts/ilustracion/mapa.py` las pinta. El color sale del paisaje, no de los estados, y sigue de largo en las fronteras. El color fuerte queda para las tres rutas. Es un fondo: unos cien dibujos, pálidos (`FADE`), uno o dos grupos por región; con 800 mareaba y tapaba las canciones. Dejan libres los marcadores y los nombres: si se mueve uno, hay que volver a pintar. Para probar rápido: `relief --draft`.

**No:** rectángulos y círculos sueltos, lomas en onda, trazos iguales, figuras simétricas.
