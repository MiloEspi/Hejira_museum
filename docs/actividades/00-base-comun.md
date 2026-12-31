# Actividades: base común

Vale para las ocho canciones. Cada sesión lee primero este archivo y después el de su canción.

**La idea:** la canción mueve el dibujo y el visitante puede tocarlo. "Coyote" es la referencia aprobada: `components/encounter/WrittenOnTour.tsx`.

## Cómo se comporta cada actividad

1. **Un botón de play grande.** Al tocarlo suena la canción desde el momento que se está mirando, y el dibujo la sigue.
2. **También funciona en silencio.** Se avanza arrastrando, tocando una parte o con las flechas del teclado. Si la canción está sonando, saltar a una parte lleva la canción a ese segundo.
3. **La línea que canta se lee siempre**, en inglés (`lang="en"`), en el mismo lugar, sin tapar el dibujo.
4. **Tocar algo cuenta algo.** Cada cosa que se toca abre un texto corto con un dato, y ofrece escuchar esa línea. Nada se abre solo para decorar.
5. **Una cosa por vez.** Una escena grande en pantalla. Nada de pilas de tarjetas ni scroll largo.
6. **Si el visitante se va a mirar otra parte, la pieza no lo arrastra de vuelta.** Vuelve a seguir la canción cuando toca play.

## Reglas del dueño del proyecto

- Nada de juegos de atrapar, esconder, buscar ni puntajes.
- Dibujos con el estilo de `docs/estilo-ilustracion.md`: muchos, descriptivos, con detalle y profundidad. Nunca figuras con formas básicas. Joni va de espaldas o sin rostro.
- Texto de 19 px o más. Frases simples, que entienda alguien que no habla inglés de nacimiento.
- Nunca un control encima del dibujo.
- La actividad tiene su entrada en la navegación de la página (`activitiesOf` en `components/song/SongRoute.tsx`).
- Lo que no se sabe, se dice que no se sabe. Lo imaginado se presenta como dibujo, no como dato.
- **Su Windows tiene las animaciones apagadas** (`prefers-reduced-motion`). El movimiento que el visitante pide con play o arrastrando es el contenido, así que se conserva, más suave. Lo que sobra es lo decorativo. Hay que probar las dos versiones.

## Datos técnicos

- `LYRIC_TIMINGS` en `lib/lyric-timings.ts`: cuándo empieza cada línea. `lyrics` en `lib/lyrics.ts`: la letra. En los planes, "línea 43" cuenta desde 0 en esa lista. Una línea que no aparece en la tabla de un plan (los estribillos, casi siempre) se canta sobre la escena que ya está.
- La canción se llama distinto según el archivo: `strange-boy` en `lib/radio.ts` es `a-strange-boy` en los tiempos; `sharon` es `song-for-sharon`; `furry` es `furry-sings-the-blues`; `blue-motel` es `blue-motel-room`; `refuge` es `refuge-of-the-roads`.
- `playSong(slug, desde, hasta)`, `seek`, `toggle` y `useRadio` están en `lib/radio.ts`. Hay un solo reproductor para todo el sitio. No crear otro.
- El reproductor da la posición cada 250 ms. Para mover algo con suavidad se usa el reloj de la base (abajo).
- Los textos van en inglés en el componente y en español en los archivos de `lib/es`. Español neutro, de **tú**; "estrofa", "disco". Ver `docs/glosario-es.md`.
- Next.js 16: leer `node_modules/next/dist/docs/` antes de usar una API que no se conozca.

## Las piezas comunes

Ya están hechas y "Coyote" las usa. Se importan, no se copian.

| Pieza | Para qué |
|---|---|
| `components/encounter/song/clock.ts` | `startsOf(slug)`: cuándo empieza cada línea. `useSungLine`: qué línea canta. `useSongClock(slug, alCuadro)`: el segundo exacto en cada cuadro, para mover dibujos. `useMoveSong(slug)`: lleva la canción a un segundo si está sonando; mientras se arrastra algo, llamarla solo al soltar. `useFollow`: la página baja con la canción. `isStill()`: si el visitante pidió menos movimiento. |
| `components/encounter/song/Listen.tsx` | El botón de escuchar un pedazo. |
| `components/encounter/song/SungLine.tsx` | La línea que canta, siempre a la vista. |
| `components/encounter/song/Strip.tsx` | La tira de dibujos que se enciende con la canción. |
| `components/encounter/song/Spot.tsx` | Una parte del dibujo que se toca. |
| `styles/song-piece.css` | El aspecto común. |
| `lib/es/ui/<cancion>.ts` | Los textos en español de cada actividad, con su nombre en la navegación. Una misma frase en inglés solo puede estar en uno de estos archivos. |

En estas piezas la canción se llama como en `lib/radio.ts`: `sharon`, `refuge`.

En una pestaña oculta el navegador frena todo a un cuadro por segundo: para medir si algo se mueve parejo, la pestaña tiene que estar a la vista.

## Archivos de cada sesión

Cada sesión escribe **solo** en lo suyo: `components/encounter/<cancion>/`, `styles/<cancion>.css`, `lib/es/ui/<cancion>.ts`, `scripts/ilustracion/<cancion>.py` y `public/illustrations/<cancion>/`. Fuera de eso, solo su línea en `SongRoute.tsx` y sus créditos. Si necesita cambiar una pieza común, se lo pide a la sesión líder.

## Etapas de cada sesión

1. **Comprobar.** Buscar y confirmar los datos marcados "a comprobar", con su fuente. Lo que no se confirme no entra. Buscar también grabaciones en vivo que se puedan insertar; si no hay una buena, se dice y se sigue.
2. **Primera muestra.** Dos o tres dibujos terminados y un minuto de la pieza funcionando con la canción. **Mostrarlo con capturas y esperar el visto bueno.**
3. **Terminar.** El resto de los dibujos y los textos en los dos idiomas.
4. **Probar.** `npx tsc --noEmit`, `npx eslint`, `npm run build`. En el navegador: 1440, 1024, 768 y 375 px, con y sin animaciones, teclado, en `/song/…` y `/es/song/…`, la canción de punta a punta, y sin errores en la consola.
5. **Entregar.** Avisar a la sesión líder: qué quedó, qué no se pudo comprobar y capturas. Commits solo en su rama. No unir ni subir nada.

El sitio se abre en el puerto indicado en cada plan, para no pisar el 3000. En una copia nueva del proyecto hay que correr `npm ci` y crear su `.claude/launch.json` con ese puerto (`npm run dev -- -p 3011`, por ejemplo).

## Lo que enseñó la primera tanda

Refuge, Blue Motel Room y Sharon ya están unidas. Se pueden mirar como ejemplo, además de "Coyote".

- **Entra todo a la vez.** En 1440 × 900, con la barra del reproductor puesta, se ven juntos el dibujo, la línea que canta y los controles. Es lo primero que hubo que corregir en Refuge. En el celular, nada importante queda debajo del botón flotante de la navegación.
- **Los encuadres cambian.** Que no todas las escenas sean ella de espaldas en el centro: planos desde arriba, una mano, lo que ve ella, un objeto grande, una escena sin nadie.
- **Los detalles cuentan.** Lo que más gustó fueron las ideas dentro del dibujo: el río debajo de la alfombra, la reina de corazones que llora, la sombra de la serpiente.
- **Un fondo repetido se nota.** Un pueblo, una calle o una multitud necesitan formas distintas, no la misma casa copiada.
- **Ejemplos para copiar la técnica:** mover una cámara con la canción sin saltos, `components/encounter/refuge/StepBack.tsx` y `path.ts`; encender y acercar partes de una escena, `components/encounter/blue-motel/`; un mapa que abre partes, `components/encounter/sharon/`.
- **Si hay una grabación en vivo oficial y se puede insertar:** se agrega a `NIGHTS` y `VIDEOS` en `lib/radio.ts`, como `FORT_WORTH`, más sus créditos en los dos idiomas. Es el único cambio permitido en ese archivo. Sin tiempos confirmados, el dibujo no la sigue y la página lo dice.
- **La computadora tiene poca memoria.** Un solo servidor por sesión, `npm run build` una vez al final, y apagar el servidor propio cuando la actividad esté unida.

## Orden

Cada sesión trabaja en su copia del proyecto y en su rama. No van más de tres trabajando a la vez, por la memoria de la computadora.

| Tanda | Canciones |
|---|---|
| Base | Hecha |
| 1 | Refuge of the Roads · Blue Motel Room · Song for Sharon. Unidas |
| 2 | Hejira · Amelia · A Strange Boy |
| 3 | Furry Sings the Blues · Black Crow. Empiezan cuando se libera lugar |

## Encargo para abrir cada sesión

> Construye la actividad de **{canción}** en HejiraMuseum, un museo web sobre *Hejira* (Joni Mitchell, 1976). Lee completos `docs/actividades/00-base-comun.md` y `docs/actividades/{archivo}` y sigue los dos: mandan sobre cualquier idea propia. Mira también cómo funciona "Coyote" en `/song/coyote`, que es la referencia aprobada. Empieza por la etapa 1 (comprobar) y la etapa 2 (primera muestra). **Ahí te detienes**, muestras las capturas en este chat y esperas el visto bueno del usuario antes de seguir. Habla en español simple. Trabaja solo en los archivos que te tocan, en tu rama, sin unir ni subir nada. Si algo del plan no se puede hacer o un dato resulta falso, dilo antes de cambiarlo.
