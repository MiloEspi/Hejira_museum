# Prompt: rediseñar el juego del coyote y el arte de su página

Copiá todo lo que está debajo de la línea en una sesión nueva.

---

Rediseñá el juego del coyote y las ilustraciones de `/song/coyote` en HejiraMuseum, un museo web sobre *Hejira* (Joni Mitchell, 1976). La versión actual funciona, pero el dibujo es genérico: un zorrito de frente hecho con triángulos, lomas onduladas, luna redonda y trigo en manojos iguales. Descartá ese arte por completo; no lo retoques.

Trabajá por fases. **Al final de cada fase mostrame capturas y esperá mi visto bueno.**

## 0. Foto, ilustración o grabado

> **Cambio posterior, manda sobre el resto:** las ilustraciones y el juego usan el estilo de `docs/estilo-ilustracion.md`. El grabado de líneas queda solo para detalles.

- **Lo real va en foto normal, sin efectos.** Personas, lugares, objetos y animales de las historias, notas y referencias. No toques las fotos que ya están, y nunca uses un grabado como foto principal.
- **El grabado reemplaza solo a los dibujos en SVG hechos a mano:** el juego del coyote, las tarjetas de los conciertos y `ReferenceDrawings` / `SoloDrawings`.
- **También sirve para detalles:** separadores entre secciones, cierres, y figuras chicas al margen. Pocos por página, y sin tapar ni competir con una foto.
- Si un dibujo muestra un objeto común y hay una buena foto libre (una armónica, un desayuno), va la foto normal y no el grabado.

## 1. El estilo: grabado de líneas

**Referencia obligatoria:** `docs/lamina-grabado.png`. Miralo antes de empezar.

- Cada dibujo parte de una **foto real**, con licencia libre y crédito. No se inventan figuras con formas básicas.
- La foto se convierte en líneas paralelas que se ensanchan donde hay luz y se curvan con el volumen. Lo hace `scripts/grabado/engrave.py`; `sheet.py` tiene los parámetros de cada imagen de la lámina.
- Dos tintas por dibujo: oscuro `#2E190E` y claro `#E1D4C4`, sobre papel `#ede1c8` o noche `#120b07`.
- Un solo acento, ámbar `#f0a92e`, reservado para los ojos y los faros.
- Las figuras van recortadas, con silueta reconocible en negro pleno. Los lugares van en rectángulo completo.

**Composición:** la tapa del disco, `Media/Hejira good definition albumart.jpg`. Mucho vacío, horizonte bajo y la ruta de líneas blancas dentro de la figura.

**No uses:** formas geométricas planas, degradados de cielo, lomas en onda, luna decorativa, elementos clonados, tarjetas torcidas con cinta, ni botones naranjas de bloque.

## 2. El juego: "Headlights"

Es de noche, en la ruta a Baljennie. Vas de acompañante, como la que hace dedo en la canción. **El cursor o el dedo mueve los faros.** Todo es casi negro, salvo lo que ilumina el haz.

1. **Buscar.** Fuera de la luz solo se ven, a veces, dos puntos ámbar. Se apagan, y aparecen en otro lado.
2. **Encontrar.** Cuando la luz lo toca, el coyote se congela y te mira. Si la sostenés sobre él cerca de un segundo, aparece un verso.
3. **Escapar.** Si movés la luz de golpe, sale corriendo de perfil por el trigo. Si lo encontrás, igual se va: nunca es tuyo.
4. **Cuatro encuentros, cuatro conductas distintas:** acecha, corre, salta hacia arriba mientras el halcón baja, y se queda mirando. Siguen el orden de la estrofa de Baljennie.
5. **Final.** El coyote se para en la ruta, frente a los faros. Elegís "Stand and fight" o "Take off".
   - *Stand and fight:* nadie se mueve, y los faros se apagan de a poco.
   - *Take off:* corre, y dentro de su silueta se ve la ruta con las líneas blancas. La que se escapa es ella. Cierra con "I tried to run away myself".

El final con la ruta dentro de la silueta es la imagen que tiene que quedar: dedicale el mayor cuidado.

## 3. Componentes

| Archivo | Qué hacer |
|---|---|
| `components/encounter/CoyoteHunt.tsx` | Reemplazar por `coyote/HeadlightsGame.tsx`: une las piezas y muestra los textos. |
| `components/encounter/coyote/useCoyote.ts` | Nuevo. Estados y tiempos: `hidden → caught → fleeing → choice → fight / gone`. Sin nada de dibujo. |
| `components/encounter/coyote/CoyotePoses.tsx` | Nuevo. Una pose por conducta: `stalk`, `run`, `pounce`, `stare`, `stand`. Misma escala y misma línea de suelo. |
| `components/encounter/coyote/NightRoad.tsx` | Nuevo. El campo de noche, grabado a partir de una foto. |
| `components/encounter/coyote/Headlights.tsx` | Nuevo. Máscara del haz, que sigue al puntero con un poco de retraso. |
| `components/encounter/coyote/Hawk.tsx` | Nuevo. El halcón, del mismo estilo; aparece solo en el tercer encuentro. |
| `components/encounter/WrittenOnTour.tsx` | Conservar textos, fechas y botón. Rehacer sus cuatro dibujos (`Ranch`, `Fire`, `Wheat`, `Breakfast`) como una serie. |
| `components/song/ReferenceDrawings.tsx` | Reemplazar los que usa Coyote: `farmhouse`, `white-lines` y `relay-towers` como grabados; `breakfast` como foto normal. Primero, proponerme una foto libre para cada uno. |
| `styles/encounter.css` | Borrar los estilos `hunt__` que queden sin uso y rediseñar los botones `tour__next`. |
| `app/song/[slug]/page.tsx` | Actualizar el import. |

Los versos salen de `lib/lyrics.ts`; no los copies en los componentes. No toques `CoyoteSVG`, que también se usa en el mapa.

## 4. Fases

1. **Poses que faltan.** Ya están `stare`, `pounce` y el final con la ruta adentro. Faltan `stalk`, `run`, `stand` y el halcón: proponeme fotos libres de Wikimedia Commons, con licencia y autor, y esperá mi OK antes de bajarlas.
2. **Escena quieta.** `NightRoad` con el coyote dentro de los faros, en escritorio y celular.
3. **Juego.** `useCoyote`, luz, escapes, versos y los dos finales.
4. **Tarjetas de los conciertos.** Los cuatro dibujos nuevos y los botones.
5. **Propuesta para el resto del sitio, sin implementarla.** Qué dibujos de las otras canciones pasan a grabado, cuáles a foto normal, y dónde irían los detalles.

**Sobre los archivos:** los SVG de prueba pesan entre 230 KB y 1,9 MB. Bajá los puntos por línea y exportá a WebP los fondos; que toda la escena del juego quede por debajo de 500 KB. No los pegues dentro de los componentes: van en `public/grabados/`.

**Sobre las licencias:** mostrá el crédito de cada foto y aclará que está modificada. Los grabados de fotos CC BY-SA se publican con esa misma licencia.

## 5. Condiciones

- Textos de la página en inglés simple, de 19 px o más.
- En celular la escena es más alta que ancha y se juega arrastrando el dedo, sin trabar el scroll de la página.
- Con teclado: las flechas mueven la luz y Enter la sostiene.
- Con `prefers-reduced-motion`: poses quietas y cambios por fundido.
- Mové la luz con `ref` y `requestAnimationFrame`, sin un render de React por cada movimiento.
- Sin dependencias nuevas. Next 16: consultá `node_modules/next/dist/docs/` si dudás.
- TypeScript, ESLint y build sin errores. Probá los cuatro encuentros, el escape y **los dos** finales en el navegador.
- No hagas commit hasta que te lo pida.

**Está bien si** todas las poses parecen el mismo animal, si cada una se reconoce en negro pleno, y si una captura suelta parece una lámina ilustrada y no una interfaz.

## 6. Detalles grabados para las otras canciones

**Lámina:** `docs/lamina-referencias.png`, hecha con `scripts/grabado/refs.py`. Son detalles y separadores, no reemplazos de las fotos. Una tinta por canción.

| Canción | Imagen | Tinta |
|---|---|---|
| Amelia | Las seis estelas cortan el cielo | `#1c2a38` |
| Furry Sings the Blues | Beale Street vacía adentro de la guitarra | `#2b1a12` |
| A Strange Boy | La muñeca del sótano, muy cerca | `#33202e` |
| Hejira | Las velas, todo negro salvo la llama | `#0d0b0a` |
| Song for Sharon | La mandolina con la pradera adentro | `#3a2d14` |
| Black Crow | El cuervo con la costa adentro | `#0f1216` |
| Blue Motel Room | Savannah, con las líneas cayendo como lluvia | `#163a5c` |
| Refuge of the Roads | La Tierra sobre la estación de servicio | `#0b0c12` |

## 7. Fotos candidatas para el coyote (Wikimedia Commons, sin bajar)

| Uso | Archivo | Licencia |
|---|---|---|
| Plantado, de frente | `A coyote stands on a snow-covered road near West Yellowstone (49518377761).jpg` | Dominio público, NPS / Jacob W. Frank |
| Acecha y escapa | `A coyote trots along the Madison RIver in search for food (46559898384).jpg` | Dominio público, NPS / Jacob W. Frank |
| Entre el pasto alto | `4P5C5265 (42481805551).jpg` | CC BY-SA 2.0, Murray Foubister |
| Sentado en la ruta | `A coyote sits in the middle of the park road (47231083732).jpg` | Dominio público, NPS / Jacob W. Frank |
