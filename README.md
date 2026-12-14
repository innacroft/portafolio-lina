# Portafolio de Lina Rodríguez

Portafolio de Lina Vanessa Rodríguez Ovalle, creadora audiovisual. Es un sitio estático bilingüe (español/inglés) hecho con HTML, CSS y JS planos: no necesita build ni dependencias.

- **Agregar o cambiar proyectos:** [COMO-AGREGAR-UN-PROYECTO.md](COMO-AGREGAR-UN-PROYECTO.md)

## Estructura

```
index.html                Inicio: reel y fotogramas de los proyectos
proyectos.html            Todos los proyectos en cuadrícula
proyecto.html             Página de cada proyecto: proyecto.html?id=<id>
fotografia.html           Visor de fotos con miniaturas
lado-b.html               Vanelly Row, el proyecto personal
sobre-mi.html             Presentación, áreas, herramientas e idiomas
contacto.html             Correo e Instagram
data/proyectos.json       Proyectos, reel y fotos (es/en). Es lo que Lina edita.
data/textos.json          Textos de la interfaz y "sobre mí" (es/en)
css/styles.css            Diseño
js/main.js                Carga los JSON, pinta la página y cambia el idioma
img/placeholders/         Imágenes temporales que dicen "FOTO PENDIENTE"
img/proyectos/            Fotos reales (WebP, < 300 KB)
img/og-cover.jpg          Vista previa para WhatsApp y LinkedIn (1200×630)
```

- El idioma se elige con el botón ES/EN y queda guardado en el navegador.
- También se puede forzar con `?lang=en` en el link.
- Los textos de las etiquetas Open Graph están en el `<head>` de cada HTML, porque WhatsApp y LinkedIn no ejecutan JS.
- La cabecera (menú) y el pie están copiados en cada HTML: si cambias el menú, cámbialo en todos.

## Probar en local

```sh
python -m http.server 8000
# o: npx serve .
```

Abre <http://localhost:8000>. Revisa en ancho de celular y de escritorio, en los dos idiomas, y comprueba que la consola no muestre errores. Si abres el archivo directamente (`file://`), los JSON no cargan.

## Publicar en Vercel (plan Hobby)

1. En <https://vercel.com/new> importa el repo `innacroft/portafolio-lina`.
2. Framework preset: **Other**. Sin build command y con output directory `.`.
3. Deploy. Cada commit a `main` se publica solo.
4. Si la URL final no es `https://portafolio-lina.vercel.app/`, actualiza `og:url` y `og:image` en todos los HTML.

## Pendientes

- Links de YouTube de cada proyecto y del reel.
- Fotos reales: stills, editoriales, viaje, autorretrato y fotos en set.
- Sinopsis de Volvernos Raíz, Condenada, Botones y Cacería (en el JSON están marcadas como `[Sinopsis pendiente]`).
- Que Lina revise los textos en primera persona.
- Confirmar si el celular va público. Por ahora no está en el sitio.
- Conectar el repo a Vercel y confirmar la URL de las etiquetas OG.
