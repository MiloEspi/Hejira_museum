# Glosario y reglas del español

Para que las nueve canciones, el mapa y el epílogo suenen como un solo sitio. Se completa a medida que se traduce.

## Voz

- Español latinoamericano neutro. Al visitante se le habla de **tú**: "haz clic", "escucha", "si nunca te detienes".
- Frases cortas, escenas concretas. Si una frase inglesa larga no entra bien, se parte en dos.
- Las comillas son “ ”, como en el inglés del sitio. No se usan « ».
- Solo el inglés manda en los datos. Lo dudoso sigue dudoso ("ha dicho que", "no sabemos si").

## Palabras

| Inglés | Español | Por qué |
|---|---|---|
| car | auto | Se entiende en toda América |
| driving | iba en auto, volvía en auto | Evita elegir entre manejar y conducir |
| pilot (she) | la piloto | |
| drummer / drums | baterista / batería | No "baterista de tambores" |
| bass | bajo | |
| vibes, vibraphone | vibráfono | |
| rhythm / lead guitar | guitarra rítmica / solista | |
| key (musical) | tonalidad | |
| verse | estrofa | "Verso" es una sola línea |
| track | canción | "Pista" se confunde con la de aterrizaje |
| lyrics | letra | |
| album, record | disco | |
| cover (album) | portada | |
| tour | gira | |
| vapor trail | estela (de vapor) | |
| false alarm | falsa alarma | |
| desert road, highway | carretera | "Camino" para la idea general de estar en ruta |
| stop (flight) | escala | |
| Threads | Hilos entre canciones | "Hilos" solo no se entiende |
| attributed, source unconfirmed | frase atribuida, sin fuente confirmada | Es el aviso de las citas sin fuente |
| Coast Guard | Guardia Costera | |

## Nombres y títulos

- Quedan en original: canciones, discos, personas, bandas y marcas de aviones.
- La primera vez que un título aparece en el texto de una página, lleva su sentido entre paréntesis: “Refuge of the Roads” (el refugio de los caminos).
- Los lugares llevan su nombre en español solo si tienen uno de uso corriente: Nueva Orleans, Singapur, Jartum. Las siglas de estados se escriben enteras: "Boulder, Colorado".

| Título | Sentido |
|---|---|
| Coyote | igual en español |
| Furry Sings the Blues | Furry canta blues |
| A Strange Boy | un muchacho extraño |
| Hejira | hégira: un viaje para dejar algo atrás |
| Song for Sharon | canción para Sharon |
| Black Crow | cuervo negro |
| Blue Motel Room | habitación azul de motel; "blue" también es "triste" |
| Refuge of the Roads | el refugio de los caminos |
| Cactus Tree | árbol de cactus |
| Song to a Seagull | canción para una gaviota |

## Medidas

En kilómetros y metros, redondeados: 200 miles → 320 kilómetros; 1,000 feet → unos 300 metros. Los miles llevan un espacio fino: 47 000. El dinero queda en dólares.

## Notas de las letras

1. La letra no se traduce ni se cambia. Queda en inglés.
2. La nota dice primero qué dicen las palabras, y después qué significan.
3. `{palabras en español|words of the lyric}`: la derecha es idéntica a la letra. Si no lo es, el build se detiene.
4. Una palabra inglesa sin equivalente se deja en inglés, entre comillas, y se explica: “wanderlust”, “drone”.

## Citas

- La cita de portada dice "traducción nuestra" y conserva el aviso de que no tiene fuente confirmada.
- Al final de cada historia de una persona, `translationNote` avisa que las frases entre comillas son traducciones.

## Cómo agregar una página

1. Canción: `lib/es/songs/<slug>.ts`. Persona: `lib/es/encounters/<slug>.ts`. Las dos se anotan en `lib/es/index.ts`.
2. Epígrafes, palabras clave, instrumentos: `lib/es/texts.ts`. Botones y títulos: `lib/es/ui.ts`.
3. Músicos, mapa, epílogo y créditos: `lib/es/musicians.ts`, `map.ts`, `epilogue.ts` y `credits.ts`.
4. Las canciones y los músicos nuevos aparecen solos. Otra página se suma a `SPANISH_PAGES`, en `lib/i18n.ts`, cuando esté entera: recién ahí aparece el selector EN / ES y los enlaces en español llevan a ella.
5. La imagen para compartir: `node scripts/compartir/build.mjs http://localhost:3000 es`.

Si falta un texto, `npm run build` se detiene y dice cuál.
