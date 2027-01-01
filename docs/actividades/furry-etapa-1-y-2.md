# Furry Sings the Blues: lo comprobado y la primera muestra

Etapas 1 y 2 de `07-furry.md`. La muestra espera el visto bueno del dueño del proyecto.

## Lo que cambió al comprobar

| En el plan o en la canción | Lo que encontramos | Qué se hizo |
|---|---|---|
| "Egles the Tailor" | El sastre se llamaba **Eggleston**. El *Memphis Press-Scimitar* del 10 de diciembre de 1976 dice que ella acortó el nombre por el ritmo. El cartel se lee en la foto de la calle vacía que ya está en la página | El cartel del dibujo dice Eggleston, y el texto lo cuenta |
| La puerta de Furry sobre Beale | **No vivía en Beale.** El diario lo ubica al norte de Poplar, cerca de Dunlap, y Bill Slater, que lo visitó entre 1973 y 1977, en el 811 de Mosby Street | La puerta queda como recurso del dibujo, y se dice |
| El orden de la calle | En la calle real, hacia el oeste desde la calle Cuarta: el sastre y Sweetie’s, los dos Daisy, el parque de Handy y las casas de empeño | El dibujo sigue el orden de la canción, y se dice |
| Ginny | Ninguna fuente la identifica | Va de espaldas, y se dice que no sabemos quién era |
| Los dientes | Solo los nombra la canción | Se dice. El vaso es un invento nuestro |
| El gorro de Furry | Viene del plan. Ninguna fuente de la visita lo menciona | Se dibujó. No se afirma en ningún texto |

## Los datos y sus fuentes

- **La queja de Furry** (etapa 3): Mark Seal, *Rolling Stone*, 24 de febrero de 1977, jonimitchell.com, biblioteca, id 107. La trató bien y le contó de los viejos tiempos porque ella dijo que era para sí misma. La calle es de todos, pero su nombre era suyo. El representante de ella, Elliot Roberts, contestó que la canción nunca dice el apellido.
- **La visita:** Doug Fischer, *Ottawa Citizen*, 8 de octubre de 2006, id 1459: la botella, los cigarrillos y la pierna en el rincón. Dice "fines de 1975"; el sitio usa el 5 de febrero de 1976, como Wikipedia.
- **Los negocios:** Robert Wilson, *Memphis Press-Scimitar*, 10 de diciembre de 1976, id 5253. Dice que el Shine Boy, las casas de empeño, los dos Daisy y Handy seguían como ella los vio. Quién era el Shine Boy no se sabe.
- **Sweetie’s Snack Bar:** existió, en la vereda norte, entre Hernando y la Cuarta. La foto de la Biblioteca Pública de Memphis no se pudo abrir (error 403): se conoce por el resumen del buscador y por un artículo posterior.
- **La demolición:** desde 1969. La *Tennessee Encyclopedia* cuenta 474 edificios; *StoryBoard Memphis*, que de 625 quedaron 65 en 1979. Se dan las dos cifras.
- **La estatua de Handy:** inaugurada en 1960. Él publicó los blues, no los inventó.
- **Las casas de empeño:** entre 8 y 10 en tres cuadras en 1968 (*StoryBoard Memphis*, que cita al *Commercial Appeal*).
- **La guitarra empeñada, el cajón como mesa, la bandera y las tres postales:** Stanley Booth, "Furry’s Blues", *Playboy*, 1970. Describe una casa anterior a la de la visita.
- **La pierna:** 1916, cerca de Du Quoin, Illinois. Alguna fuente dice 1917. Furry nació en 1893, o quizás en 1899.

## Lo que se descartó

- Los años de apertura de los dos Daisy: las fuentes no coinciden.
- historic-memphis.com, hmdb.org y el catálogo del Smithsonian no se pudieron leer.

## Grabación en vivo

Hay una oficial: "Furry Sings the Blues (Live at Music Hall, Boston, MA, 2/19/1976)", YouTube `PW2kb_QGO7o`, canal "Joni Mitchell - Topic", de *Archives, Vol. 4* (2024). Es de dos semanas después de la visita. YouTube responde que se puede insertar; falta probarla en la página. Entra en la etapa 3, en `NIGHTS` y `VIDEOS`, sin tiempos por línea.

## La muestra

- Del segundo 17 al 116: calle, pieza y casas de empeño, en una sola toma en 3D. `path.ts` dice dónde está ella en cada segundo; `world.ts` arma la calle; `things.ts` tiene lo que se toca.
- 42 dibujos en `public/illustrations/furry/`, hechos con `scripts/ilustracion/furry.py`.
- Con pocas animaciones pedidas, la cabeza gira más despacio y no hay balanceo al caminar.
- Un salto de más de 7 segundos se funde a oscuro, en vez de correr por la calle.

## Falta

- Etapa 3: la segunda y la tercera visita a la pieza, los dos Daisy, los fantasmas (absorben `GhostStreet.tsx`), el cierre con las dos versiones, la noche en vivo y los créditos.
- Un reemplazo para navegadores sin 3D. Hoy solo aparece un aviso.
- Probar en 1024 y 768 px, y en un teléfono de verdad.
- Fuera de estos archivos: `lib/map-stops.ts` dice que Furry vivía cerca de Beale Street. Convendría revisarlo.
