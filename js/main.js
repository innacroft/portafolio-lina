/*
 * Portafolio de Lina Rodríguez.
 * Carga data/textos.json y data/proyectos.json y pinta la página en el idioma elegido.
 * No hace falta tocar este archivo para agregar proyectos: ver COMO-AGREGAR-UN-PROYECTO.md.
 */
(function () {
  'use strict';

  var RUTAS = { textos: 'data/textos.json', proyectos: 'data/proyectos.json' };
  var IDIOMAS = ['es', 'en'];
  var estado = { idioma: 'es', textos: null, datos: null };

  // ---------- utilidades ----------

  function $(selector, raiz) { return (raiz || document).querySelector(selector); }
  function $$(selector, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(selector)); }

  function obtener(obj, ruta) {
    return ruta.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }

  // Texto de la interfaz en el idioma actual; si no está, busca en "comun".
  function t(clave) {
    var v = obtener(estado.textos[estado.idioma], clave);
    if (v === undefined) v = obtener(estado.textos.comun, clave);
    if (v === undefined) {
      console.warn('[portafolio] Falta el texto "' + clave + '" en ' + estado.idioma);
      return '';
    }
    return v;
  }

  // Campo de un proyecto: acepta "texto" o { "es": "...", "en": "..." }.
  function loc(campo) {
    if (campo == null) return '';
    if (typeof campo === 'string' || Array.isArray(campo)) return campo;
    var v = campo[estado.idioma];
    return v == null || v === '' ? (campo.es || '') : v;
  }

  // Crea un elemento sin usar innerHTML (los textos nunca se interpretan como HTML).
  function el(tag, attrs) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false || v === '') return;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      [].concat(arguments[i]).forEach(function (h) {
        if (h != null && h !== '') n.append(h);
      });
    }
    return n;
  }

  // Párrafos: un texto con líneas en blanco o una lista de textos.
  function parrafos(valor) {
    var lista = Array.isArray(valor) ? valor : String(valor || '').split(/\n\s*\n/);
    return lista.filter(Boolean).map(function (p) { return el('p', { text: p }); });
  }

  function numero(i) { return '/' + String(i + 1).padStart(2, '0'); }

  function urlProyecto(p) { return 'proyecto.html?id=' + encodeURIComponent(p.id); }

  // Acepta un ID de YouTube o cualquier link (watch, youtu.be, shorts, embed, live).
  function idYoutube(valor) {
    var v = String(valor || '').trim();
    if (!v) return '';
    if (/^[\w-]{11}$/.test(v)) return v;
    var m = v.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
    if (!m) console.warn('[portafolio] No reconocí este link de YouTube:', v);
    return m ? m[1] : '';
  }

  // Mientras la foto sea un placeholder, la tarjeta usa la miniatura del primer video de YouTube.
  function portada(p) {
    var id = idYoutube([].concat(p.youtube || [])[0]);
    return id && /placeholders\//.test(p.imagen || '') ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : p.imagen;
  }

  // enBucle: reproduce solo, sin sonido y en bucle, con controles para activar el audio (salvo con movimiento reducido)
function pantalla(youtube, titulo, textoPendiente, etiqueta, enBucle) {
  var id = idYoutube(youtube);
  if (!id) {
    return el('div', { class: 'pantalla pantalla--pendiente' },
      etiqueta ? el('span', { class: 'pantalla__etiqueta', text: etiqueta }) : null,
      el('p', { class: 'subtitulo', text: textoPendiente }));
  }

  var params = new URLSearchParams({ rel: '0' });
  if (enBucle && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    params.set('autoplay', '1');
    params.set('mute', '1');
    params.set('loop', '1');
    params.set('playsinline', '1');
    params.set('playlist', id);
  }

  return el('div', { class: 'pantalla' },
    el('iframe', {
      src: 'https://www.youtube.com/embed/' + encodeURIComponent(id) + '?' + params.toString(),
      title: titulo,
      loading: 'lazy',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
      referrerpolicy: 'strict-origin-when-cross-origin',
      allowfullscreen: true
    }));
}


  function imagen(src, alt, clase) {
    return el('img', { src: src, alt: alt || '', loading: 'lazy', decoding: 'async', class: clase });
  }

  // Carrusel: flechas a los lados y puntos debajo, sobre una lista que se desliza.
  // Se puede llamar otra vez al cambiar de idioma: reusa la caja y rehace los puntos.
  function carrusel(lista) {
    var caja = lista.parentNode;
    if (!caja.classList.contains('carrusel')) {
      caja = el('div', { class: 'carrusel' });
      lista.replaceWith(caja);
      caja.append(lista,
        el('button', { type: 'button', class: 'carrusel__flecha carrusel__flecha--antes', 'data-dir': '-1' }, '←'),
        el('button', { type: 'button', class: 'carrusel__flecha carrusel__flecha--despues', 'data-dir': '1' }, '→'),
        el('div', { class: 'carrusel__puntos' }));
      lista.classList.add('carrusel__pista');
      caja.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.dir) lista.scrollBy({ left: Number(b.dataset.dir) * paso(lista) });
        else if (b.dataset.i) lista.scrollTo({ left: lista.children[b.dataset.i].offsetLeft - lista.children[0].offsetLeft });
      });
      lista.addEventListener('scroll', function () { actualizarCarrusel(caja, lista); }, { passive: true });
      window.addEventListener('resize', function () { actualizarCarrusel(caja, lista); });
    }
    $('.carrusel__flecha--antes', caja).setAttribute('aria-label', t('carrusel.anterior'));
    $('.carrusel__flecha--despues', caja).setAttribute('aria-label', t('carrusel.siguiente'));
    var puntos = $('.carrusel__puntos', caja);
    puntos.replaceChildren.apply(puntos, Array.prototype.map.call(lista.children, function (_, i) {
      return el('button', { type: 'button', class: 'carrusel__punto', 'data-i': String(i),
        'aria-label': t('carrusel.ir').replace('{n}', i + 1) });
    }));
    actualizarCarrusel(caja, lista);
  }

  // Distancia entre una tarjeta y la siguiente (ancho + espacio)
  function paso(lista) {
    var h = lista.children;
    return h.length > 1 ? h[1].offsetLeft - h[0].offsetLeft : lista.clientWidth;
  }

  function actualizarCarrusel(caja, lista) {
    var max = lista.scrollWidth - lista.clientWidth;
    var x = lista.scrollLeft;
    var n = lista.children.length;
    var actual = x >= max - 2 ? n - 1 : Math.round(x / paso(lista));
    caja.classList.toggle('carrusel--quieto', max <= 2);
    $('.carrusel__flecha--antes', caja).disabled = x <= 2;
    $('.carrusel__flecha--despues', caja).disabled = x >= max - 2;
    $$('.carrusel__punto', caja).forEach(function (p, i) {
      if (i === actual) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
    });
  }

  // Fotografía: tira de película como la galería de cada proyecto, con el pie debajo de cada foto
  function tiraFotos(fotos) {
    var tira = $('[data-fotos]');
    if (!fotos.length) { tira.closest('section').hidden = true; return; }
    tira.replaceChildren.apply(tira, fotos.map(function (f, i) { return cuadro(fotos, i); }));
    carrusel(tira);
  }

  // Foto de una tira: al hacer clic se ve en grande y se puede pasar a las demás de la misma tira
  function cuadro(lista, i) {
    var f = lista[i];
    var boton = el('button', { type: 'button', class: 'tira__ampliar', 'aria-label': t('fotografia.ampliar') + ': ' + (loc(f.alt) || loc(f.pie)) },
      imagen(f.imagen, loc(f.alt)));
    boton.onclick = function () { ampliar(lista, i); };
    return el('li', { class: 'tira__cuadro' },
      el('figure', {}, boton, loc(f.pie) ? el('figcaption', { text: loc(f.pie) }) : null));
  }

  function ampliar(lista, inicio) {
    var lupa = $('.lupa') || document.body.appendChild(el('dialog', { class: 'lupa' }));
    var actual = inicio;
    var foto = el('img', { decoding: 'async' });
    var pie = el('figcaption');
    var flecha = function (dir, clase, texto, etiqueta) {
      var b = el('button', { type: 'button', class: 'carrusel__flecha ' + clase, 'aria-label': t(etiqueta) }, texto);
      b.onclick = function () { mostrar(actual + dir); };
      return b;
    };
    var cerrar = el('button', { type: 'button', class: 'lupa__cerrar', 'aria-label': t('fotografia.cerrar') }, '×');
    cerrar.onclick = function () { lupa.close(); };

    function mostrar(i) {
      actual = (i + lista.length) % lista.length;
      var f = lista[actual];
      var proyecto = f.proyecto && (estado.datos.proyectos || []).filter(function (x) { return x.id === f.proyecto; })[0];
      foto.src = f.imagen;
      foto.alt = loc(f.alt);
      pie.replaceChildren(
        el('span', {}, loc(f.pie) || '', el('span', { class: 'lupa__cuenta', 'aria-live': 'polite', text: (actual + 1) + ' / ' + lista.length })),
        proyecto ? el('a', { class: 'boton', href: urlProyecto(proyecto), text: t('fotografia.verProyecto') + ' →' }) : '');
    }

    lupa.onclick = function (e) { if (e.target === lupa) lupa.close(); }; // clic fuera de la foto
    lupa.onkeydown = function (e) {
      if (e.key === 'ArrowLeft') mostrar(actual - 1);
      if (e.key === 'ArrowRight') mostrar(actual + 1);
    };
    // Deslizar con el dedo
    var x0 = null;
    lupa.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
    lupa.ontouchend = function (e) {
      var dx = e.changedTouches[0].clientX - x0;
      if (x0 !== null && Math.abs(dx) > 40) mostrar(actual + (dx < 0 ? 1 : -1));
      x0 = null;
    };

    var varias = lista.length > 1;
    lupa.replaceChildren(cerrar,
      el('figure', {}, foto, pie),
      varias ? flecha(-1, 'carrusel__flecha--antes', '←', 'carrusel.anterior') : '',
      varias ? flecha(1, 'carrusel__flecha--despues', '→', 'carrusel.siguiente') : '');
    mostrar(inicio);
    lupa.showModal();
  }

  // Tipo de obra según el formato, para el color de la cinta.
  // shortcut: depende de que el formato en español diga "documental", "serie" o "ficción"; si se vuelve confuso, agregar un campo "categoria" al JSON.
  function tipoObra(p) {
    var f = String((p.formato && p.formato.es) || p.formato || '').toLowerCase();
    return /serie/.test(f) ? 'serie' : /ficci/.test(f) ? 'ficcion' : 'documental';
  }

  // Video corto en silencio que se reproduce al pasar el mouse (no con movimiento reducido)
  function loopCorto(src) {
    if (!src || matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
    var v = el('video', { class: 'tarjeta__loop', src: src, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' });
    v.muted = true;
    return v;
  }

  // Lado B: el loop mudo se reproduce solo (con movimiento reducido queda la foto) y lleva a Instagram
  function ladoBMedia(p) {
    var media = imagen(portada(p), loc(p.alt));
    if (p.loop && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      media = el('video', { src: p.loop, poster: portada(p), autoplay: true, loop: true, playsinline: true, 'aria-label': loc(p.alt) });
      media.muted = true; // el atributo solo no basta para que Safari permita el autoplay
    }
    return p.enlace ? el('a', { href: p.enlace, target: '_blank', rel: 'noopener', 'aria-label': t('ladob.enlace') }, media) : media;
  }

  // Reel: loop mudo servido desde el repo (la música del reel completo está bloqueada para incrustar)
  // y un botón al reel completo en YouTube. Con movimiento reducido no arranca solo.
  function reelEnBucle(base, youtube) {
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var video = el('video', {
      class: 'pantalla__video', poster: base + '-poster.jpg', muted: true, loop: true, playsinline: true,
      autoplay: !quieto, controls: quieto, preload: quieto ? 'none' : 'auto', 'aria-label': t('reel.loopEtiqueta')
    },
      el('source', { src: base + '.webm', type: 'video/webm' }),
      el('source', { src: base + '.mp4', type: 'video/mp4' }));
    video.muted = true; // el atributo solo no basta para que Safari permita el autoplay
    var id = idYoutube(youtube);
    var url = id && 'https://www.youtube.com/watch?v=' + id;
    // Con movimiento reducido el video lleva controles, así que el enlace va aparte en un botón
    if (!url) return [el('div', { class: 'pantalla' }, video)];
    if (quieto) return [el('div', { class: 'pantalla' }, video),
      el('a', { class: 'boton', href: url, target: '_blank', rel: 'noopener', text: t('reel.completo') })];
    // Toda la pantalla es el enlace; el cursor se vuelve una claqueta
    return [el('a', { class: 'pantalla pantalla--enlace', href: url, target: '_blank', rel: 'noopener', 'aria-label': t('reel.completo') }, video)];
  }

  function mostrarAviso(mensaje) {
    var aviso = $('[data-aviso]');
    if (!aviso) return;
    aviso.textContent = mensaje;
    aviso.hidden = false;
  }

  // ---------- textos fijos ----------

  function aplicarTextos() {
    document.documentElement.lang = estado.idioma;
    $$('[data-i18n]').forEach(function (n) { n.textContent = t(n.dataset.i18n); });
    $$('[data-i18n-aria-label]').forEach(function (n) { n.setAttribute('aria-label', t(n.dataset.i18nAriaLabel)); });
    $$('[data-i18n-alt]').forEach(function (n) { n.alt = t(n.dataset.i18nAlt); });
    $$('[data-lista]').forEach(function (n) {
      var items = t(n.dataset.lista);
      var tag = /^(UL|OL)$/.test(n.tagName) ? 'li' : 'p';
      n.replaceChildren.apply(n, (Array.isArray(items) ? items : []).map(function (x) { return el(tag, { text: x }); }));
    });
    $$('[data-anio]').forEach(function (n) { n.textContent = '© ' + new Date().getFullYear(); });
    $$('[data-pie-contacto]').forEach(function (n) {
      var correo = t('contacto.correo');
      n.replaceChildren(el('a', { href: 'mailto:' + correo, text: correo }), ' · ',
        el('a', { href: t('contacto.instagramUrl'), target: '_blank', rel: 'noopener', text: '@' + t('contacto.instagram') }));
    });
  }

  // ---------- páginas de sección ----------
  // Cada página trae solo sus contenedores (data-reel, data-tarjetas, ...); se pinta lo que exista.

  function pintarSecciones() {
    var proyectos = estado.datos.proyectos || [];
    var audiovisuales = proyectos.filter(function (p) { return p.tipo !== 'personal' && p.tipo !== 'experiencia'; });
    // El destacado va primero
    var orden = audiovisuales.filter(function (p) { return p.destacado; })
      .concat(audiovisuales.filter(function (p) { return !p.destacado; }));

    // Reel en bucle
    var reel = $('[data-reel]');
    if (reel) {
      var contenido = estado.datos.reelLoop
        ? reelEnBucle(estado.datos.reelLoop, estado.datos.reel)
        : [pantalla(estado.datos.reel, t('reel.titulo'), t('reel.pendiente'), t('reel.etiqueta'), true)];
      reel.replaceChildren.apply(reel, contenido.filter(Boolean));
    }

    // Proyectos
    var tarjetas = $('[data-tarjetas]');
    if (tarjetas) {
      tarjetas.replaceChildren.apply(tarjetas, orden.map(function (p) {
        var enlace = el('a', { href: urlProyecto(p) },
          el('figure', { class: 'tarjeta__imagen' },
            imagen(portada(p), loc(p.alt)),
            loopCorto(p.loop),
            loc(p.logro) ? el('span', { class: 'sello', text: loc(p.logro) }) : null),
          el('span', { class: 'tarjeta__cinta', text: loc(p.formato) }),
          el('h2', { class: 'tarjeta__titulo', text: p.titulo }),
          el('p', { class: 'tarjeta__rol', text: loc(p.rol) }),
          el('p', { class: 'meta', text: loc(p.fechas) }));
        var video = $('video', enlace);
        if (video) {
          ['mouseenter', 'focus'].forEach(function (ev) { enlace.addEventListener(ev, function () { video.play().catch(function () {}); }); });
          ['mouseleave', 'blur'].forEach(function (ev) { enlace.addEventListener(ev, function () { video.pause(); video.currentTime = 0; }); });
        }
        return el('li', { class: 'tarjeta tarjeta--' + tipoObra(p) + (p.destacado ? ' tarjeta--destacada' : '') }, enlace);
      }));
    }

    // Fotografía
    if ($('[data-fotos]')) tiraFotos(estado.datos.fotos || []);

    // Sobre mí: herramientas
    var dl = $('[data-herramientas]');
    if (dl) {
      var herramientas = t('sobre.herramientas');
      dl.replaceChildren();
      (Array.isArray(herramientas) ? herramientas : []).forEach(function (h) {
        dl.append(el('dt', { text: h.grupo }), el('dd', { text: h.items }));
      });
    }

    // Sobre mí: experiencia (trabajos como DT4 Films)
    var experiencia = $('[data-experiencia]');
    if (experiencia) {
      experiencia.replaceChildren();
      proyectos.filter(function (p) { return p.tipo === 'experiencia'; }).forEach(function (p) {
        experiencia.append(
          el('dt', {}, p.enlace ? el('a', { href: p.enlace, target: '_blank', rel: 'noopener', text: p.titulo }) : p.titulo),
          el('dd', { text: loc(p.rol) + ' · ' + loc(p.fechas) }));
      });
    }

    // Lado B
    var ladoB = $('[data-lado-b]');
    var personal = proyectos.filter(function (p) { return p.tipo === 'personal'; })[0];
    if (ladoB && personal) {
      ladoB.replaceChildren(el('div', { class: 'lado-b__cuerpo' },
        el('figure', { class: 'lado-b__imagen rasgado' }, ladoBMedia(personal)),
        el('div', { class: 'lado-b__texto' },
          el('p', { class: 'etiqueta', text: t('ladob.etiqueta') + ' · ' + loc(personal.fechas) }),
          el('h2', { text: personal.titulo }),
          parrafos(loc(personal.descripcion)),
          personal.enlace ? el('a', { class: 'boton boton--claro', href: personal.enlace, target: '_blank', rel: 'noopener', text: t('ladob.enlace') }) : null)));
    }

    // Contacto
    var correo = t('contacto.correo');
    var datos = $('[data-contacto]');
    if (datos) {
      datos.replaceChildren(
        el('div', {}, el('dt', { class: 'oculto', text: t('contacto.correoEtiqueta') }),
          el('dd', {}, el('a', { href: 'mailto:' + correo },
            el('img', { src: 'img/deco/correo.svg', alt: '', width: '24', height: '24' }), correo))),
        el('div', {}, el('dt', { class: 'oculto', text: t('contacto.instagramEtiqueta') }),
          el('dd', {}, el('a', { href: t('contacto.instagramUrl'), target: '_blank', rel: 'noopener' },
            el('img', { src: 'img/deco/instagram.svg', alt: '', width: '24', height: '24' }), '@' + t('contacto.instagram')))));
    }

    document.title = t('meta.titulo');
  }

  // ---------- página de proyecto ----------

  function pintarProyecto() {
    var ficha = $('[data-ficha]');
    var proyectos = estado.datos.proyectos || [];
    var id = new URLSearchParams(location.search).get('id');
    var indice = -1;
    proyectos.forEach(function (p, i) { if (p.id === id) indice = i; });
    var volver = el('a', { class: 'volver', href: 'index.html#proyectos', text: '← ' + t('proyectos.volver') });

    if (indice < 0) {
      document.title = t('meta.titulo');
      ficha.replaceChildren(volver, el('h1', { class: 'ficha__titulo', text: t('proyectos.noEncontrado') }));
      return;
    }

    var p = proyectos[indice];
    var siguiente = proyectos[(indice + 1) % proyectos.length];
    var galeria = (p.galeria || []).filter(function (g) { return g && g.imagen; });
    // "youtube" puede ser un link o una lista de links
    var videos = [].concat(p.youtube || []).filter(Boolean);
    document.title = t('meta.tituloProyecto').replace('{proyecto}', p.titulo);

    ficha.replaceChildren(
      volver,
      el('header', { class: 'ficha__cabecera' },
        el('p', { class: 'folio', text: numero(indice) }),
        el('h1', { class: 'ficha__titulo', text: p.titulo }),
        loc(p.logro) ? el('p', { class: 'sello', text: loc(p.logro) }) : null),
      videos.length
        ? el('div', {}, videos.map(function (v) { return pantalla(v, p.titulo, t('proyectos.videoPendiente')); }))
        : el('figure', { class: 'ficha__imagen pelicula' }, imagen(p.imagen, loc(p.alt))),
      el('div', { class: 'ficha__cuerpo' },
        el('dl', { class: 'ficha__datos' },
          el('div', {}, el('dt', { text: t('proyectos.rol') }), el('dd', { text: loc(p.rol) })),
          el('div', {}, el('dt', { text: t('proyectos.formato') }), el('dd', { text: loc(p.formato) })),
          el('div', {}, el('dt', { text: t('proyectos.fecha') }), el('dd', { text: loc(p.fechas) }))),
        el('div', { class: 'ficha__texto' },
          parrafos(loc(p.descripcion)),
          p.enlace ? el('a', { class: 'boton', href: p.enlace, target: '_blank', rel: 'noopener', text: t('proyectos.enlace') }) : null)),
      galeria.length
        ? el('section', { class: 'ficha__galeria', 'aria-label': t('proyectos.galeria') },
            el('ul', { class: 'tira', tabindex: '0', 'aria-label': t('proyectos.galeria') },
              galeria.map(function (g, i) {
                return cuadro(galeria, i);
              })))
        : '', // replaceChildren pinta null como texto
      siguiente && siguiente !== p
        ? el('a', { class: 'siguiente', href: urlProyecto(siguiente) },
            el('span', { class: 'etiqueta', text: t('proyectos.siguiente') }),
            el('span', { class: 'siguiente__titulo', text: siguiente.titulo + ' →' }))
        : '');
    var galeriaTira = $('.ficha__galeria .tira');
    if (galeriaTira) carrusel(galeriaTira);
  }

  // ---------- idioma ----------

  function idiomaInicial() {
    var param = new URLSearchParams(location.search).get('lang');
    if (IDIOMAS.indexOf(param) >= 0) return param;
    try {
      var guardado = localStorage.getItem('idioma');
      if (IDIOMAS.indexOf(guardado) >= 0) return guardado;
    } catch (e) { /* modo privado: no pasa nada */ }
    return 'es';
  }

  function cambiarIdioma() {
    estado.idioma = estado.idioma === 'es' ? 'en' : 'es';
    try { localStorage.setItem('idioma', estado.idioma); } catch (e) { /* ignorar */ }
    var url = new URL(location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    pintar();
  }

  // ---------- arranque ----------

  function revisarDatos(datos) {
    var vistos = {};
    (datos.proyectos || []).forEach(function (p, i) {
      if (!p.id || !p.titulo) console.warn('[portafolio] Al proyecto #' + (i + 1) + ' le falta "id" o "titulo".');
      if (vistos[p.id]) console.warn('[portafolio] El id "' + p.id + '" está repetido.');
      vistos[p.id] = true;
    });
  }

  function pintar() {
    aplicarTextos();
    if (document.body.dataset.pagina === 'proyecto') pintarProyecto();
    else pintarSecciones();
  }

  function cargar(ruta) {
    return fetch(ruta, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(ruta + ' respondió ' + r.status);
      return r.json().catch(function (e) {
        throw new Error(ruta + ' tiene un error de formato (revisa comas y comillas): ' + e.message);
      });
    });
  }

  // Menú de celular: el botón abre una pantalla negra con las secciones como papelitos
  function prepararMenu() {
    var boton = $('[data-accion="menu"]');
    if (!boton) return;
    function abrir(si) {
      boton.setAttribute('aria-expanded', String(si));
      document.body.classList.toggle('menu-abierto', si);
    }
    boton.addEventListener('click', function () { abrir(boton.getAttribute('aria-expanded') !== 'true'); });
    $$('.menu a').forEach(function (a) { a.addEventListener('click', function () { abrir(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-abierto')) { abrir(false); boton.focus(); }
    });
  }

  function iniciar() {
    estado.idioma = idiomaInicial();
    $$('[data-accion="idioma"]').forEach(function (b) { b.addEventListener('click', cambiarIdioma); });
    prepararMenu();

    Promise.all([cargar(RUTAS.textos), cargar(RUTAS.proyectos)])
      .then(function (res) {
        estado.textos = res[0];
        estado.datos = res[1];
        revisarDatos(estado.datos);
        pintar();
        document.body.classList.add('listo');
      })
      .catch(function (error) {
        console.error('[portafolio]', error);
        mostrarAviso('No se pudo cargar el contenido. · The content could not load. (' + error.message + ')');
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
