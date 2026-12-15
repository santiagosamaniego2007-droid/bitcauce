# Bruma Café — Bitcauce Build 001
Proyecto conceptual de portafolio. Adaptación de Barista Cafe (Tooplate 2137). No es un encargo real ni una cafetería operativa.

## Abrir
Descomprime el ZIP, abre la carpeta bruma-cafe en VS Code y ejecuta index.html con Live Server. No requiere instalación de paquetes ni conexión a internet para funcionar.

## Archivos
- index.html: página principal y carta de muestra.
- reservation.html: formulario de simulación de reserva, no envía ni conserva datos.
- css/bruma.css: identidad visual y adaptación responsive.
- js/bruma.js gestiona la navegación móvil y la simulación de reserva.
- css/bruma-motion.css y js/bruma-motion.js contienen las máscaras, cortes, parallax e indicador de sección.
- css/bruma-gallery.css y js/bruma-gallery.js implementan la galería de Experiencia.
- css/bruma-menu.css y js/bruma-menu.js implementan los filtros y el maridaje interactivo.
- js/bruma-catalog.js lee los productos de la carta. js/bruma-product-preview.js gestiona el visor de fotos.
- css/bruma-order.css, js/bruma-order.js y js/bruma-order-store.js implementan el panel, el carrito y la comanda.
- images/carta/ contiene las diez imágenes ilustrativas de productos en WebP.
- vendor/gsap/ contiene GSAP y ScrollTrigger 3.15.1.
- css/tooplate-barista.css y Bootstrap: base de la plantilla original.
- images/: fotografías reutilizadas de la plantilla, convertidas a WebP; favicon nuevo.

## Cambios de la primera versión
Textos en español, paleta espresso/crema/canela/oliva, logotipo tipográfico provisional, carta en USD, horarios de ejemplo, eliminación de testimonios y enlaces de contacto ajenos, formulario local demostrativo. Se retiró jQuery y el video automático; se conserva Bootstrap. Las imágenes son ilustrativas, no fotografías de un negocio real.

Pendiente: revisión artística con Santiago, auditoría Lighthouse y publicación. Para uso comercial real, verificar derechos de cada fotografía y sustituir información ficticia por datos autorizados.

## Revisión editorial

- **Portada.** La retícula y la fotografía conservan su composición en escritorio. En móvil, el titular y las acciones preceden a la foto. La máscara escalona las tres líneas y da un compás más largo a «su tiempo.». La foto prioritaria y los enlaces se muestran desde el principio.
- **Nosotros.** El titular abre el reportaje. En escritorio, la fotografía vertical y la introducción ocupan zonas desplazadas de una retícula de doce columnas. En móvil, el texto antecede a la figura. El encuadre baja hacia la jarra y la taza.
- **Carta.** Los filetes, la tipografía y los precios tabulares dan estructura a las dos listas. La columna de acompañamientos es más ancha para los nombres largos. En pantallas estrechas hay filtros táctiles y, sin JavaScript, saltos de ancla a ambas categorías.
- **Experiencia.** El filete de la portada reaparece al entrar en el capítulo. La galería horizontal empieza en la foto de la mesa y continúa con dos imágenes locales de la barra y el servicio. Se recorre con gesto nativo, botones o las flechas al enfocar la galería.
- **Reserva.** La página comparte la cabecera de la portada. El horario de ayuda usa las mismas reglas de la validación. La comanda enfocable muestra fecha, hora y personas, con la marca «Simulación». Editar los datos retira la confirmación anterior.

Se adaptaron los ejemplos propios de retícula asimétrica, revelados y estados de interacción de la biblioteca global Bitcauce. El ritmo de salida, el corte entre escenas y la respuesta de la comanda se estudiaron en el Motion Atlas. [Ritmo y curvas](https://motionwritten.com/atlas/easing/) · [Transiciones](https://motionwritten.com/atlas/transitions/) · [Microinteracciones](https://motionwritten.com/atlas/ui/)

## Movimiento e interacción

- Los rótulos anticipan los titulares de Nosotros, Carta y Experiencia. Los cortes en los bordes de Carta y Experiencia responden al desplazamiento desde lados opuestos. Los titulares siguen en el HTML y los enlaces directos respetan su posición de lectura. [Stagger de Codrops](https://tympanus.net/codrops/2020/06/17/making-stagger-reveal-animations-for-text/) · [Revelado de Osmo](https://codepen.io/osmosupply/pen/pvvKezw) · [Galería de scroll de Awwwards](https://www.awwwards.com/websites/scrolling/)
- ScrollTrigger vincula el parallax de la foto de Nosotros y la primera foto de Experiencia al desplazamiento desde 992 px, con recorrido corto y dentro de sus marcos. La sincronización con scroll se desactiva al elegir movimiento reducido. [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/)
- Los filetes de navegación marcan la sección activa. «Otro maridaje» recorre cinco sugerencias, adaptadas al filtro activo, y resalta sus productos en las filas visibles. La galería mantiene el foco al cambiar la foto y anuncia su posición. [Subrayado de Osmo](https://codepen.io/osmosupply/pen/qEEKRrx) · [Movimiento de carrusel en MotionWritten](https://motionwritten.com/atlas/ui/#carousel-snap)

GSAP y ScrollTrigger provienen del [paquete oficial 3.15.1](https://registry.npmjs.org/gsap/-/gsap-3.15.1.tgz). Los dos archivos conservan las cabeceras originales y se sirven desde el proyecto. [Licencia estándar de GSAP](https://gsap.com/community/standard-license/)

## Carta y pedidos de muestra

La lista impresa de `index.html` contiene los nombres, las descripciones y los precios. Para añadir un producto, duplica una fila, asigna un `data-menu-product` único y asigna una categoría con `data-menu-category` (`coffee`, `sweet` o `savory`) y conserva el formato del precio, por ejemplo `$2,50`. Guarda la imagen aprobada en `images/carta/<id>.webp`. Cappuccino y latte declaran `data-menu-options="milk"`, que habilita leche entera y bebida de avena con un recargo de muestra de $0,50. Las opciones y sus recargos se mantienen en `js/bruma-catalog.js`.

Desde 992 px, el visor reserva un marco cuadrado al lado de los dos grupos. El puntero o el foco selecciona una foto. Se decodifica la entrada antes del cambio y la foto anterior sigue visible bajo la máscara. Las solicitudes superadas se descartan y la escala vuelve a su valor normal al terminar. En pantallas estrechas, cada producto abre directamente su ficha táctil. La carta impresa y sus anclas siguen disponibles sin JavaScript.

El pedido usa centavos de dólar y conserva identificadores, variantes y cantidades en `localStorage` bajo `bruma-cafe:order:v1`. Live Server debe usar el mismo host y puerto al recargar para conservar el carrito. Si el almacenamiento está bloqueado, el flujo funciona durante la visita. Finalizar muestra la comanda de simulación y vacía el pedido. No se realizan pagos ni se envían pedidos a un servidor.

La máscara y la continuidad entre fotos se estudiaron en Codrops. El catálogo público de Osmo aportó patrones de vista previa y panel, incluido *Stacked Drawer Navigation*. La orquestación se contrastó con GSAP Timeline. El visor usa Web Animations y el panel usa el diálogo nativo para el foco y el cierre. [Hover Image Reveal](https://tympanus.net/codrops/2020/07/01/creating-a-menu-image-animation-on-hover/) · [Product Preview con Clip-Path](https://tympanus.net/codrops/2025/05/27/animated-product-grid-preview-with-gsap-clip-path/) · [Colección pública de Osmo](https://www.osmo.supply/collection) · [GSAP Timeline](https://gsap.com/docs/v3/GSAP/Timeline/) · [WAI, diálogo modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Imágenes de producto

Las cuatro fotografías preexistentes se conservaron en sus secciones. La carta usa diez imágenes generadas con ImageGen integrado y guardadas como WebP de 704 × 704. Son representaciones de muestra. Para un negocio operativo, hacen falta imágenes autorizadas de los diez productos tal como se sirven.

La dirección común del prompt fue una toma cuadrada a 45° de un único producto, fotográfica y editorial, con luz lateral natural desde la izquierda, mesa de madera espresso, fondo oliva oscuro, cerámica crema y textura de película de 35 mm. El producto ocupa cerca del 62 % del cuadro, con el plato o la taza completos, sin personas, logos ni texto. Se generó una toma por sujeto.

- Espresso corto en demitasse con crema y Americano negro en taza más grande.
- Cappuccino con capa alta de espuma y latte en taza alta con roseta.
- Cold brew negro en vaso transparente con hielo, sin leche ni guarnición.
- Croissant de mantequilla sin relleno y tostada con abanico de aguacate y pimienta.
- Rebanada de bizcocho de banano con canela, sándwich con queso fundido y vegetales, y porción de tarta de ganache de chocolate.

## Créditos
Plantilla original: https://www.tooplate.com/view/2137-barista-cafe. Ver ABOUT THIS TEMPLATE.txt. No redistribuir como plantilla genérica.

## Actualización V02 — filtros y maridajes (15 de diciembre de 2026)

- Toda la carta (10), Café (5), Dulces (3, incluida la repostería) y Salados (2). Los filtros actualizan el contador, las filas visibles y la vista previa de escritorio.
- Cinco sugerencias de café con acompañamiento, con explicación y precio calculado desde el catálogo. El botón «Otro maridaje» recorre las sugerencias compatibles con el filtro; «Ver ambos en la carta» restaura la vista completa.
- «Añadir ambos» agrega una unidad de cada producto, con elección de leche y recargo cuando corresponde. El carrito valida el lote completo antes de guardarlo: si un producto supera el límite, no añade ninguno.
- Se mantienen el pedido simulado, la reserva, la identidad visual y las fotografías originales. No hay pagos ni envíos a un servidor.
- Pruebas realizadas en Chromium (1440 × 900 y 390 × 844): filtros, sugerencias, recargo, adición conjunta, conservación del carrito al filtrar, comanda y actualización de imagen en escritorio. El entorno bloqueó la navegación local; se usó una copia HTML/CSS/JS cargada directamente con imágenes incrustadas y almacenamiento simulado. Falta verificar los imports y el almacenamiento del navegador desde Live Server, así como la publicación.
