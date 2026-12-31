# Refuge of the Roads: alejarse sin cortes

**Ruta:** `/song/refuge` · **Puerto:** 3011 · **Reemplaza a** `Perspective.tsx`

## En una frase
Una sola toma: sales de la puerta de una estación de servicio en la costa del Golfo y subes sin ningún corte hasta la Luna, donde la Tierra gira como una bolita de vidrio.

## Qué se ve
Todo está construido y pintado por nosotros. **Ninguna foto, ningún fundido entre imágenes.** Una cámara, un solo mundo, que se aleja.

| Canción | Línea | Dónde está la cámara |
|---|---|---|
| 288 s | 43 | La pared de la estación: el calendario, el mes de junio y la Tierra impresa en la hoja. |
| 294 s | 45 | Sale por la puerta. Los surtidores, el Mercedes blanco lleno de valijas, la ruta. |
| 297 s | 46 | Sube. El techo se achica, aparecen el pueblo, el muelle y los barcos con las redes. |
| 303 s | 47 | La costa del Golfo entera y las luces de una ciudad. Cuando canta que no se veía ninguna ciudad, las luces se apagan de lejos que están. |
| 306 s | 48 | Las nubes pasan **por al lado**, no por delante como una cortina. Se curva el horizonte. |
| 310 s | 49 | Ya no se distinguen el bosque ni la ruta. |
| 313 s | 50 | Ella tampoco. El punto que marcaba el auto desaparece. |
| 321 s | 51 | La Tierra entera. Es una bolita: brillo de vidrio, vetas de nubes, azul y ocre. Gira despacio. |
| 326 s | 52 | Entra el borde gris de la Luna, abajo. La cámara queda ahí. |
| 329 s | 53 | Queda la Tierra girando hasta que la canción se apaga. |

Los segundos son guía: lo que manda es que el movimiento sea parejo. La velocidad se siente constante porque cada segundo la altura se multiplica por lo mismo.

## Qué se toca
- **Play:** la canción entera o solo esta última estrofa. La cámara la sigue.
- **Arrastrar la altura:** subir y bajar a mano, también en silencio. Sigue siendo una sola toma, hacia arriba y hacia abajo.
- **Girar la Tierra** con el dedo cuando se ve entera.
- **Volver al auto:** baja todo el camino de regreso hasta la ruta, como hace ella.
- **Lo que ya no se ve:** una lista corta que se va tachando al subir (la ciudad, el bosque, la ruta, ella). Tocar una baja la cámara hasta donde todavía se ve y dice a qué altura desaparece.

## Qué aprende
Que la última estrofa es un cambio de tamaño: nombra una por una las cosas que dejan de verse, y ella misma es la última de esa lista. Y que la foto del calendario era algo nuevo: unos años antes nadie había visto la Tierra entera.

## El lugar
La canción **no dice** dónde estaba esa estación. La ponemos en la costa del Golfo porque la segunda estrofa pasa ahí, y se dice en pantalla con una línea: "No sabemos cuál fue. La dibujamos en el Golfo, donde ella había estado cocinando para unos desconocidos". Zona: la costa entre la bahía de Mobile y Nueva Orleans, que está en su recorrido (`lib/map-stops.ts`). El auto mira al oeste, como en la última línea.

## Cómo se construye
- **three.js**, solo en esta página y cargado cuando la pieza se acerca a la pantalla. Es la única dependencia nueva.
- **Técnica de niveles encajados:** estación (100 m) → pueblo (2 km) → costa (50 km) → Golfo (1.500 km) → globo. Cada nivel se pinta con la misma geografía y la misma luz que el siguiente, y se funde **por los bordes** mientras la cámara se aleja. Si en cualquier cuadro se nota el cambio de un nivel al otro, no está terminado.
- La escala del mundo se reajusta al subir, para que no tiemble la imagen a miles de kilómetros.
- **Las texturas las pintamos nosotros** con el estilo de la casa, a partir de los contornos reales que ya están en `public/maps/countries-50m.json` y `us-states-10m.json`: tierra, mar, relieve y nubes en vetas de mármol. Las nubes son otra capa que gira un poco más rápido.
- La Tierra se ve desde donde corresponde: el Golfo queda al centro al salir, y solo después empieza a girar.
- La Luna, con cráteres pintados y la misma dirección de luz.
- Pantallas de hasta 2× de densidad, menos detalle en el celular, y se detiene cuando no está a la vista. Meta: 60 cuadros por segundo en una computadora común y 30 en un celular.
- Si el navegador no puede con 3D: la misma subida en cinco láminas dibujadas.

## Además
Las estrofas anteriores ya tienen su lugar en la página. No se tocan en esta tanda.

## A comprobar
Desde qué altura dejan de verse una ruta, un bosque y una ciudad de día. A qué distancia se tomó la foto del 7 de diciembre de 1972 (hoy el sitio dice 29.000 km). El calendario de junio: la canción no dice qué foto era.

## Listo cuando
Se puede ir y volver de la puerta a la Luna veinte veces, rápido y lento, sin ver un salto; y alguien que no conoce la canción entiende qué va desapareciendo.
