# Cómo agregar o cambiar un proyecto

Todo el contenido de tus proyectos está en un solo archivo: **`data/proyectos.json`**.
El diseño no se toca. Cambias el archivo desde la web de GitHub y en uno o dos minutos la página se actualiza sola.

## 1. Abrir el archivo

1. Entra a <https://github.com/innacroft/portafolio-lina> con tu cuenta.
2. Abre la carpeta `data` y luego `proyectos.json`.
3. Haz clic en el **lápiz** (✏️ "Edit this file"), arriba a la derecha.

## 2. Copiar un proyecto y cambiarlo

Cada proyecto es un bloque que empieza con `{` y termina con `}`. Así se ve uno:

```json
{
  "id": "botones",
  "destacado": false,
  "tipo": "audiovisual",
  "titulo": "Botones",
  "formato": { "es": "Cortometraje de ficción", "en": "Fiction short film" },
  "fechas": { "es": "Noviembre 2025", "en": "November 2025" },
  "rol": { "es": "Dirección", "en": "Director" },
  "descripcion": { "es": "Texto en español.", "en": "Text in English." },
  "logro": { "es": "", "en": "" },
  "youtube": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
  "imagen": "img/proyectos/botones.webp",
  "loop": "",
  "alt": { "es": "Qué se ve en la foto", "en": "What the photo shows" },
  "enlace": "",
  "galeria": []
},
```

Para agregar uno nuevo:

1. Copia un bloque completo, desde `{` hasta `},`.
2. Pégalo justo debajo, donde quieras que aparezca. **El orden del archivo es el orden en la página.**
3. Cambia los textos que van entre comillas.

### Qué es cada campo

| Campo | Qué poner |
|---|---|
| `id` | Nombre corto, sin espacios ni tildes, con guiones: `mi-corto`. No se puede repetir. Es el link: `proyecto.html?id=mi-corto`. |
| `destacado` | `true` solo en el proyecto que va primero y en grande. Los demás llevan `false`. |
| `tipo` | `"audiovisual"` para las obras, `"personal"` para lo que va en el Lado B y `"experiencia"` para trabajos (como DT4 Films), que salen en Sobre mí. |
| `titulo` | El nombre del proyecto. |
| `formato`, `fechas`, `rol` | En español (`es`) y en inglés (`en`). |
| `descripcion` | Uno o dos párrafos. Para separar párrafos escribe `\n\n` en medio. |
| `logro` | Una selección, un premio o una muestra. Si no hay, déjalo vacío: `""`. |
| `youtube` | El link completo del video, como lo copias de YouTube. Vacío si todavía no hay. Si son varios, ponlos en lista: `["link1", "link2"]`. |
| `imagen` | La ruta de la foto principal (ver paso 3). Mejor un fotograma de la obra en formato de cine (16:9). |
| `loop` | Opcional. Un video corto en silencio (3 a 5 s, `.webm`, menos de 1 MB) que se reproduce al pasar el mouse por la tarjeta. Vacío si no hay. |
| `alt` | Una frase que describa la foto, para personas que no pueden verla. |
| `enlace` | Un link externo opcional, como Instagram. Vacío si no hay. |
| `galeria` | Fotos extra para la página del proyecto (ver abajo). Si no hay, déjalo en `[]`. |

### Reglas que no se pueden romper

- Todo texto va entre comillas dobles `"así"`.
- Entre un bloque y el siguiente va una coma: `},`. **El último bloque de la lista no lleva coma.**
- Si quieres usar comillas dentro de un texto, escríbelas así: `\"`.

## 3. Subir una foto

1. Comprime la foto antes de subirla: entra a <https://squoosh.app>, súbela, elige el formato **WebP**, calidad 75 y un ancho de 1600 px. Que pese menos de 300 KB.
2. Ponle un nombre sin espacios ni tildes: `botones.webp`.
3. En GitHub entra a la carpeta `img/proyectos/` y usa **Add file → Upload files**.
4. En el proyecto escribe la ruta: `"imagen": "img/proyectos/botones.webp"`.

Para la galería del proyecto:

```json
"galeria": [
  { "imagen": "img/proyectos/botones-1.webp", "alt": { "es": "Descripción", "en": "Description" } },
  { "imagen": "img/proyectos/botones-2.webp", "alt": { "es": "Descripción", "en": "Description" } }
]
```

## 4. El reel y la sección de fotografía

- **Reel:** está al principio del archivo, en `"reel"`. Ahí va el link de YouTube del reel completo; la página muestra un botón para verlo allá con sonido.
- **Loop del reel:** `"reelLoop": "img/reel/reel-loop"` es el fragmento mudo que se repite en la página. Son tres archivos con ese nombre: `reel-loop.webm`, `reel-loop.mp4` y `reel-loop-poster.jpg`. Sin audio, de 10 a 15 segundos y de menos de 3 MB. Si borras `reelLoop`, la página vuelve a incrustar el video de YouTube (solo funciona si su música no tiene derechos de autor).

- **Fotografía:** al final del archivo está la lista `"fotos"`. Cada foto lleva `imagen`, `alt` y `pie` (el texto chiquito que va debajo). Si la foto es de un proyecto, agrega `"proyecto": "<id>"` (por ejemplo `"condenada"`): al verla en grande sale un botón a sus detalles.

## 5. Guardar

1. Baja hasta **Commit changes**.
2. Escribe qué cambiaste, por ejemplo: `Agrego el link de Botones`.
3. Haz clic en **Commit changes**.

En uno o dos minutos Vercel publica el cambio. Recarga la página para verlo.

## Si algo sale mal

- **La página muestra un aviso rojo:** casi siempre falta o sobra una coma, o falta una comilla. Abre el archivo y revisa el bloque que tocaste. También puedes pegar el archivo completo en <https://jsonlint.com>: te dice en qué línea está el error.
- **No se ve un video:** revisa que el link sea de YouTube y que el video sea público o "no listado".
- **No se ve una foto:** la ruta debe ser exacta, con mayúsculas y extensión incluidas (`.webp` no es lo mismo que `.WEBP`).
- **Para deshacer un cambio:** en GitHub, abre el archivo, entra a **History**, busca la versión anterior y copia su contenido.

Los textos que no son de proyectos (el "sobre mí", el contacto y los menús) están en `data/textos.json` y se editan igual.
