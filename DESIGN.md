# Sistema visual de Rodrigo Cuahonte Agency

Referencia observada en navegador: [Orbit One](https://orbitonespeakers.framer.website/), en escritorio y móvil.

Se trasladaron su jerarquía editorial, navegación horizontal contenida, secciones alternadas entre texto y objeto, espacio amplio, botones redondeados y transiciones suaves. La web conserva su identidad negra, blanca, verde neón y gris; no incorpora textos, datos, imágenes ni modelos de Orbit One.

## Aplicación

- Portada: tipografía sans de gran formato, Porsche en primer plano y navegación con las tres líneas comerciales.
- Estudio y servicios: escenas de lectura alternadas con el modelo 3D. En móvil se reserva espacio arriba para el coche y el contenido aparece debajo.
- Servicios interactivos: cuatro controles conservados; su descripción se actualiza y el ángulo del coche acompaña el cambio.
- Planes: comparaciones con divisores y jerarquía simple; no cambian tarifas ni alcance.
- FAQ: acordeones nativos con indicador de expansión y respuesta legible.
- Todas las páginas: escala tipográfica, espaciado, navegación, pie de página, tarjetas y controles compartidos.
- Animación: revelados cortos al entrar en pantalla; render 3D bajo demanda, sin bucle permanente ni secuestro del scroll. El recorrido se inicia por defecto y se puede pausar.
- Móvil: hero de pantalla completa, zonas seguras y navegación accesible por teclado. Se conservan las camionetas como fondo tenue en la portada móvil.

Los recursos nuevos son locales. `assets/orbit-design.css` y `assets/orbit-design.js` se cargan después de los estilos base y reemplazan las animaciones visuales anteriores; los controladores comerciales de formularios y calculadoras se conservan.

## Validación

Las comprobaciones incluyen identidad, rutas y anclas, precios existentes, cálculo sin duplicados, integridad de texturas, carga del modelo, navegación y ausencia de desbordamiento en los tamaños probados. La vista previa soporta el prefijo `/Agency/` para comprobar el comportamiento real de un proyecto de GitHub Pages.
