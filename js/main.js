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

  function pantalla(youtube, titulo, textoPendiente, etiqueta) {
    var id = idYoutube(youtube);
    if (!id) {
      return el('div', { class: 'pantalla pantalla--pendiente' },
        etiqueta ? el('span', { class: 'pantalla__etiqueta', text: etiqueta }) : null,
        el('p', { class: 'subtitulo', text: textoPendiente }));
    }
    return el('div', { class: 'pantalla' },
      el('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0',
        title: titulo,
        loading: 'lazy',
        allow: 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
        referrerpolicy: 'strict-origin-when-cross-origin',
        allowfullscreen: true
      }));
  }

  function imagen(src, alt, clase) {
    return el('img', { src: src, alt: alt || '', loading: 'lazy', decoding: 'async', class: clase });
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
  }

  // ---------- inicio ----------

  function pintarInicio() {
    var proyectos = estado.datos.proyectos || [];
    var audiovisuales = proyectos.filter(function (p) { return p.tipo !== 'personal'; });
    var destacado = audiovisuales.filter(function (p) { return p.destacado; })[0] || audiovisuales[0];
    var resto = audiovisuales.filter(function (p) { return p !== destacado; });

    // Reel
    var reel = $('[data-reel]');
    reel.replaceChildren(pantalla(estado.datos.reel, t('reel.titulo'), t('reel.pendiente'), t('reel.etiqueta')));

    // Destacado
    var cajaDestacado = $('[data-destacado]');
    if (destacado) {
      cajaDestacado.replaceChildren(
        el('a', { class: 'destacado__imagen pelicula', href: urlProyecto(destacado), tabindex: '-1', 'aria-hidden': 'true' },
          imagen(destacado.imagen, '')),
        el('div', { class: 'destacado__texto' },
          el('p', { class: 'etiqueta', text: t('proyectos.destacado') }),
          el('h3', { class: 'destacado__titulo' }, el('a', { href: urlProyecto(destacado), text: destacado.titulo })),
          el('p', { class: 'meta', text: loc(destacado.formato) + ' · ' + loc(destacado.fechas) }),
          el('p', { class: 'rol', text: loc(destacado.rol) }),
          loc(destacado.logro) ? el('p', { class: 'logro', text: loc(destacado.logro) }) : null,
          el('a', { class: 'boton', href: urlProyecto(destacado), text: t('proyectos.ver') })));
    } else {
      cajaDestacado.hidden = true;
    }

    // Tarjetas
    $('[data-tarjetas]').replaceChildren.apply($('[data-tarjetas]'), resto.map(function (p, i) {
      return el('li', { class: 'tarjeta tarjeta--' + ['morada', 'roja', 'amarilla'][i % 3] },
        el('a', { href: urlProyecto(p) },
          el('figure', { class: 'tarjeta__imagen rasgado' },
            imagen(p.imagen, loc(p.alt)),
            el('span', { class: 'tarjeta__mancha', 'aria-hidden': 'true' })),
          el('span', { class: 'tarjeta__folio', 'aria-hidden': 'true', text: numero(i + 1) }),
          el('h3', { class: 'tarjeta__titulo', text: p.titulo }),
          el('p', { class: 'tarjeta__rol', text: loc(p.rol) }),
          el('p', { class: 'meta', text: loc(p.formato) + ' · ' + loc(p.fechas) })));
    }));

    // Fotografía
    var fotos = estado.datos.fotos || [];
    $('[data-fotos]').replaceChildren.apply($('[data-fotos]'), fotos.map(function (f) {
      return el('li', { class: 'tira__cuadro' },
        el('figure', {},
          imagen(f.imagen, loc(f.alt)),
          loc(f.pie) ? el('figcaption', { text: loc(f.pie) }) : null));
    }));

    // Herramientas
    var herramientas = t('sobre.herramientas');
    var dl = $('[data-herramientas]');
    dl.replaceChildren();
    (Array.isArray(herramientas) ? herramientas : []).forEach(function (h) {
      dl.append(el('dt', { text: h.grupo }), el('dd', { text: h.items }));
    });

    // Lado B
    var personal = proyectos.filter(function (p) { return p.tipo === 'personal'; })[0];
    var ladoB = $('[data-lado-b]');
    if (personal) {
      ladoB.replaceChildren(el('div', { class: 'lado-b__cuerpo' },
        el('figure', { class: 'lado-b__imagen rasgado' }, imagen(personal.imagen, loc(personal.alt))),
        el('div', { class: 'lado-b__texto' },
          el('p', { class: 'etiqueta', text: t('ladob.etiqueta') + ' · ' + loc(personal.fechas) }),
          el('h3', { text: personal.titulo }),
          parrafos(loc(personal.descripcion)),
          personal.enlace ? el('a', { class: 'boton boton--claro', href: personal.enlace, target: '_blank', rel: 'noopener', text: t('ladob.enlace') }) : null)));
    } else {
      $('#lado-b').hidden = true;
    }

    // Contacto
    var correo = t('contacto.correo');
    $('[data-contacto]').replaceChildren(
      el('div', {}, el('dt', { text: t('contacto.correoEtiqueta') }),
        el('dd', {}, el('a', { class: 'contacto__correo', href: 'mailto:' + correo, text: correo }))),
      el('div', {}, el('dt', { text: t('contacto.instagramEtiqueta') }),
        el('dd', {}, el('a', { href: t('contacto.instagramUrl'), target: '_blank', rel: 'noopener', text: '@' + t('contacto.instagram') }))));

    document.title = t('meta.titulo');
  }

  // ---------- página de proyecto ----------

  function pintarProyecto() {
    var ficha = $('[data-ficha]');
    var proyectos = estado.datos.proyectos || [];
    var id = new URLSearchParams(location.search).get('id');
    var indice = -1;
    proyectos.forEach(function (p, i) { if (p.id === id) indice = i; });
    var volver = el('a', { class: 'volver', href: './#proyectos', text: '← ' + t('proyectos.volver') });

    if (indice < 0) {
      document.title = t('meta.titulo');
      ficha.replaceChildren(volver, el('h1', { class: 'ficha__titulo', text: t('proyectos.noEncontrado') }));
      return;
    }

    var p = proyectos[indice];
    var siguiente = proyectos[(indice + 1) % proyectos.length];
    var galeria = (p.galeria || []).filter(function (g) { return g && g.imagen; });
    document.title = t('meta.tituloProyecto').replace('{proyecto}', p.titulo);

    ficha.replaceChildren(
      volver,
      el('header', { class: 'ficha__cabecera' },
        el('p', { class: 'folio', text: numero(indice) }),
        el('h1', { class: 'ficha__titulo', text: p.titulo }),
        loc(p.logro) ? el('p', { class: 'logro', text: loc(p.logro) }) : null),
      p.youtube
        ? pantalla(p.youtube, p.titulo, t('proyectos.videoPendiente'))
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
              galeria.map(function (g) {
                return el('li', { class: 'tira__cuadro' }, el('figure', {}, imagen(g.imagen, loc(g.alt))));
              })))
        : null,
      siguiente && siguiente !== p
        ? el('a', { class: 'siguiente', href: urlProyecto(siguiente) },
            el('span', { class: 'etiqueta', text: t('proyectos.siguiente') }),
            el('span', { class: 'siguiente__titulo', text: siguiente.titulo + ' →' }))
        : null);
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
    else pintarInicio();
  }

  function cargar(ruta) {
    return fetch(ruta, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(ruta + ' respondió ' + r.status);
      return r.json().catch(function (e) {
        throw new Error(ruta + ' tiene un error de formato (revisa comas y comillas): ' + e.message);
      });
    });
  }

  function iniciar() {
    estado.idioma = idiomaInicial();
    $$('[data-accion="idioma"]').forEach(function (b) { b.addEventListener('click', cambiarIdioma); });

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
