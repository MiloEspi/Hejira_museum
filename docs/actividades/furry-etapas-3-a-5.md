# “Furry Sings the Blues”: etapas 3 a 5

Sigue a [furry-etapa-1-y-2.md](furry-etapa-1-y-2.md). La actividad va ahora desde la primera estrofa hasta el final de la canción.

## Lo que se ve

La canción nombra a Furry cuatro veces, y cada vez aparece la misma puerta verde, con el número 3, en otra pared. Entre una y otra está la calle.

1. **La calle** y **La pieza de Furry**: igual que en la muestra.
2. **Las casas de empeño**.
3. **Trago y tabaco**: la botella y los cigarrillos sobre la colcha. En “one song he played” la pieza se oscurece alrededor de él.
4. **Los dos Daisy**: el New Daisy con luces, el viejo enfrente, la grúa, el estacionamiento y el cartel del centro comercial.
5. **“No me caes bien”**: el dedo de Furry, y después las dos visitas que se ríen.
6. **Los fantasmas**: la tienda con la música de Handy. Después cae la noche, se encienden las vidrieras y la gente sale de las paredes. La línea “Vacía / Llena”, junto a la letra, deja hacerlo con la mano. Desde la lista se abren las dos fotos reales, sin filtros; un toque las cierra.
7. **La limusina**: Furry visto desde afuera por la puerta abierta, las casitas de madera y la limusina, con las casitas reflejadas.
8. **Dos versiones**: la pieza desde la silla de ella, con Furry tocando la armónica, y, hacia 4:45, desde la cama de él, por sus anteojos, con las visitas borrosas. Cada vista tiene su texto. La página no dice quién tiene razón.

Debajo están la noche de Boston (19 de febrero de 1976) y las fuentes.

## Decisiones

- `GhostStreet.tsx` se borró con sus estilos y textos. Sus dos fotos están en la parte de los fantasmas.
- La segunda mitad de los dibujos se pide después de que la primera ya se ve.
- Sin 3D, cada parte muestra una imagen fija (`still-*.webp`, sacadas de la misma escena). No hay línea de fantasmas en ese caso.
- Con menos de 1360 px de ancho los nueve nombres no entran en una línea: se pasa de a una parte con ← y →.
- Con las animaciones apagadas el recorrido es el mismo, pero la mirada gira más despacio y no hay balanceo al caminar.

## Lo que la página dice que no se sabe

- Cuál fue la canción que la conmovió.
- Quién más estaba en la pieza. Las dos visitas son inventadas, y el texto lo dice.
- Qué películas daban en el New Daisy.
- Cómo era la calle de Furry, y si la limusina existió fuera de la canción.

## Fuentes nuevas

- “I don’t like you”: lo confirma su representante, Elliot Roberts, en Rolling Stone (24 de febrero de 1977). La risa solo está en la canción.
- La botella y los cigarrillos a cambio de canciones: Ottawa Citizen, 2006.
- Partituras de Handy: “The Memphis Blues” (1912), “St. Louis Blues” (1914), “Beale Street Blues” (1917).

## Después de verla el usuario: que se mueva

- **Furry** está armado con piezas (`him.ts`): respira, toca, desliza el tubito, canta, murmura, señala y baja el brazo. Sigue desganado: mira hacia abajo, suspira y cabecea apenas. Toca un poco irregular, a 106 pulsos por minuto.
- **La armónica:** en el disco es Neil Young. El usuario pidió que la tocara Furry, y la toca al final, de 4:31 a 4:43. La página dice que es idea nuestra, y que las biografías no coinciden: Encyclopedia.com (Gerald E. Brennan) dice que la aprendió y la tocó en la calle; AllMusic (Bruce Eder), que nunca le salió bien. Nadie ha comprobado de oído si en esos segundos suena la armónica.
- **La gente** (`crowd.ts`) tiene poses dibujadas: caminan, bailan, tocan y conversan. Se forman con granos del color del ladrillo. Los que caminan salen de una pared y entran en la de enfrente. Aparecen a su propio ritmo, aunque la línea se mueva de golpe.
- **De mirar a tocar:** un solo botón, “Parar y mirar” / “Seguir con la canción” / “Volver a la canción”. Si se toca un objeto o la línea de la gente, ella se queda ahí y la canción sigue sonando. Si se arrastra el dibujo mientras va con la canción, la canción va con él.
- Con las animaciones apagadas en el sistema, nadie se mueve hasta que la persona empieza.
- **Un dibujo que cambia de medidas o de poses necesita un nombre nuevo.** El navegador guarda cada dibujo un día. Con el mismo nombre, el usuario vio los dibujos viejos cortados como los nuevos: cabezas sueltas en la calle. Por eso la gente se llama ahora `night-*.webp`.
- Lo que aún no se ve se dibuja una vez al cargar (`warm` en `world.ts`), para que el paseo no se trabe cuando cae la noche. Los tirones se miden en la versión compilada: la de desarrollo se detiene unos 70 ms en cada línea de la letra.

## Cómo se hacen los dibujos

`python scripts/ilustracion/furry.py public/illustrations/furry` y `python scripts/ilustracion/furry_b.py public/illustrations/furry [nombres] [--draft]`. Furry y la gente: `furry_c.py`, igual. Las `still-*.webp` son capturas de la escena a 1440 × 900.
