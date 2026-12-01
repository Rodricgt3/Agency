# Recorrido 3D del Porsche

La portada existente incorpora un canvas WebGL transparente controlado por el desplazamiento de la página. El coche comienza entre las camionetas y cambia de posición, tamaño y orientación al recorrer estudio, servicios, proceso, planes, preguntas y contacto. No se secuestra el scroll ni se agregan tramos vacíos para animar.

En móvil el hero ocupa 100svh (la pantalla visible completa), con una camioneta arriba, el Porsche en el centro y la segunda camioneta abajo. El título tiene espacio reservado bajo la navegación. El respaldo estático mantiene esa distribución usando el Porsche de la fotografía original mientras el 3D no está activo. El encuadre se calcula con la altura real del hero, y el modelo pasa a una presencia más pequeña y tenue durante la lectura. Los textos, tarjetas y botones quedan por delante; el canvas no recibe clics ni gestos.

## Rendimiento y accesibilidad

- Three.js y Meshopt se sirven desde el proyecto; no hay dependencias de CDN ni llamadas externas para cargar el modelo.
- La geometría pasó de 2,660 a 25 mallas compatibles, manteniendo todos los triángulos y materiales. Archivo de 20.7 MB a 8.2 MB. Texturas utilizadas idénticas por SHA-256.
- Render bajo demanda: durante el scroll y sus transiciones. Se detiene al estabilizarse y cuando la pestaña está oculta.
- Límite de 30 actualizaciones por segundo en móvil y 45 en escritorio, con densidad de píxel limitada y reducción adicional si el render tarda demasiado. Son límites configurados, no garantías de FPS en cualquier dispositivo.
- Sin sombras dinámicas, postprocesado ni una librería adicional de animación.
- Botón accesible para pausar y reactivar. Con movimiento reducido se carga el modelo 3D en una pose fija dentro del hero; no se anima por las secciones. El botón permite activar o pausar el recorrido sin reemplazar el modelo por la foto. Se recuerda únicamente esa preferencia visual en localStorage (`rc-car-motion`). El modelo se carga automáticamente al iniciar, sin solicitar activación previa.
- La imagen original permanece como respaldo hasta cargar modelo y fondo. Se restaura al pausar, fallar la carga o perderse el contexto WebGL.

## Archivos y reproducción

- `assets/car-scroll.source.js`: iluminación, posiciones por sección, límites y controles.
- `assets/car-scroll.css`: capas, legibilidad y adaptación móvil.
- `assets/car-scroll.bundle.js`: bundle listo para servir, con licencias de dependencias en `assets/vendor`.
- `assets/models/porsche-optimized.glb`: modelo optimizado y créditos en la misma carpeta.
- `assets/garage-empty.webp`: fondo sin el Porsche, generado con la herramienta integrada de edición de imágenes a partir de `assets/motor.webp`. Prompt: retirar únicamente el Porsche verde y su reflejo, reconstruir el piso oscuro, conservar las dos camionetas, el encuadre y la iluminación. Se utilizó el modo integrado, sin API externa ni claves.

Para modificar código: `npm ci`, editar `assets/car-scroll.source.js` y ejecutar `npm run build:car`. La web estática no necesita npm en producción.

Para repetir la optimización: guardar el original como `.work/3d/porsche-original.glb` y ejecutar `npm run optimize:car`. El original no se incorpora a Git ni se sirve como dependencia de la web. Ejecutar `node scripts/verify-car.mjs` para verificar la versión optimizada.

## Verificación

Chrome con viewport de escritorio y móvil de 390 × 844: modelo cargado, encuadre inicial, recorrido entre secciones, pausa/reactivación y respaldo estático. No hubo errores WebGL o de consola en las pruebas. Pruebas existentes de cálculo y enlaces locales también pasan. Esto no sustituye una prueba física en cada teléfono o GPU.

## Publicación

El modelo declara CC BY-NC-SA 4.0: se conservaron créditos, fuente, licencia y descripción de cambios. La publicación en la agencia requiere autorización comercial del autor. No se han realizado commits ni despliegues.

Fondo móvil: `assets/garage-mobile-vertical.webp`, generado con la herramienta integrada a partir de la foto original. Prompt final: conservar los dos SUV negros de frente; colocar el G-Class entre 26 % y 44 % de la altura y el SUV redondeado en la zona inferior; reservar el 25 % superior para menú y título y el centro para el Porsche 3D; fondo negro, piso oscuro, sin texto ni coche adicional. Verificado en 390 × 844 y 375 × 667, con hero igual a la altura del viewport, sin desbordamiento horizontal ni solapamiento del título con la navbar.

Actualización de activación: por petición del propietario, el recorrido se inicia activo por defecto, incluso cuando el sistema indica movimiento reducido. El botón permite pausarlo conservando el Porsche 3D, y se recuerda la elección explícita del visitante. La carga se inicia automáticamente; el botón controla únicamente la preferencia explícita de pausa. `assets/responsive.css` adapta alturas dinámicas, áreas seguras, tablets, orientación horizontal y monitores ultrapanorámicos; la escala del coche se limita tanto por ancho como por alto.

Validación responsive adicional: 320×568, 360×800, 390×844, 412×915, 430×932, 480×1040, 844×390, 1024×768, 1440×900, 2560×1080 y 3440×1440 sin desbordamiento horizontal en la portada. Se verificaron también las otras diez páginas a 390 px, sin desbordamiento. Chrome confirmó `car3d-active` y modo `animated` tras recargar, sin clic de activación. Las pruebas son de viewport; no se afirma haber usado físicamente modelos específicos de iPhone o Samsung. El build genera versiones por hash para evitar que el navegador siga usando scripts o estilos del coche anteriores.
