# Amelia: cada parada cuenta algo

**Ruta:** `/song/amelia` · **Puerto:** 3015 · **Mejora** `LastFlight.tsx`, no lo reemplaza

## En una frase
El último vuelo se queda como está, pero ahora en cada una de las 32 paradas pasa algo, y además se puede volar con la canción.

## Qué cambia

**1. Un comentario en cada parada.** Hoy tienen texto 11 de las 32. Faltan 21:
Burbank, Nueva Orleans, San Juan, Caripito, Paramaribo, Fortaleza, Dakar, Gao, Fort-Lamy, El Fasher, Khartoum, Massawa, Assab, Calcutta, Akyab, Rangoon, Bangkok, Singapore, Soerabaia (dos veces) y Koepang.

Cada comentario es una o dos frases con **algo concreto que pasó ahí**: qué comió, quién la recibió, qué se rompió, qué vio desde arriba, qué escribió. Nada de datos generales de la ciudad. Que se sienta el cansancio que va sumando. Las 11 que ya están se revisan y se conservan si son buenas.

**2. Un detalle dibujado en unas doce paradas.** Una viñeta chica junto al texto, con el estilo de la casa: lo que ella menciona y no una postal del lugar. Donde ya hay foto (Natal y Darwin), queda la foto. Si aparece otra foto libre y buena de una parada, gana la foto.

**3. Volar con la canción.** Un segundo botón junto al de volar. El avión hace el viaje completo mientras ella canta, de los 11 s a los 314 s: unos diez segundos por parada, que alcanzan para leer cada una.
- Las siete veces que canta "false alarm" (38, 84, 130, 177, 222, 269 y 314 s) el avión toca tierra y se enciende la línea.
- Los seis primeros tramos terminan en una parada. El séptimo es el Pacífico: ahí el avión no llega. La canción sigue y el mapa se queda quieto.
- Durante la canción se apaga el ruido de motores.
- La línea que canta se lee arriba del mapa y el comentario de la parada, al costado.

**4. Dos viajes en el mismo mapa.** Al pasar por Tucson se marca, muy suave, la ruta de Joni en 1976. Un toque dice qué tenían en común.

## Qué se conserva
Las millas, el mapa, seguir el avión, la línea para arrastrar y los mensajes del Itasca. Los seis rastros que se tocan como cuerdas **ya están** en las referencias de esta página: no se repiten.

## Qué aprende
Cómo fue el viaje día por día, no solo cómo terminó. Y por qué Joni le habla a ella: dos mujeres que viajan solas y una alarma que se repite.

## Fuentes
La principal es *Last Flight* (1937), el libro armado con lo que ella mandaba desde cada parada. También los archivos de Purdue y del Smithsonian. **Contar con palabras propias;** como mucho una cita corta, señalada. Cada comentario lleva su fuente anotada en el código. Si de una parada no se sabe nada seguro, se dice algo cierto del tramo (distancia, clima, hora) y no se inventa.

## Cómo se construye
Los textos en `lib/last-flight.ts` y `lib/es/last-flight.ts`. En esta canción la sesión sí escribe en esos dos archivos y en `LastFlight.tsx`. Las siete llegadas se reparten sobre las 32 paradas de modo que caigan en ciudades con algo fuerte que contar. Los comentarios caben en el mismo espacio que hoy, sin que el mapa salte de lugar.

## A comprobar
Los 21 comentarios, uno por uno. Las fechas de salida, que hoy salen de Wikipedia. Las dos vueltas a Soerabaia.

## Listo cuando
No hay una sola parada muda, ningún comentario serviría igual para otra ciudad, y volar con la canción da ganas de quedarse los cinco minutos.
