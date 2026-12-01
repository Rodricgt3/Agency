# Rodrigo Cuahonte Agency

Sitio estático en español de México, preparado para GitHub Pages desde la raíz del repositorio `Rodricgt3/Agency`.

## Publicación

Los archivos ya incluyen el bundle del Porsche 3D y todos los recursos necesarios. **No hay que instalar npm ni ejecutar un build para publicar.** Consulta [DEPLOY.md](DEPLOY.md) para los pasos con GitHub Desktop.

Entrada: `index.html`. Líneas comerciales: `private-clients/`, `web-leasing/` y `live-studio/`. Todas las rutas de navegación y recursos son relativas y soportan `/Agency/`.

Para vista previa local con Node instalado: ejecutar `node preview.cjs` y abrir `http://127.0.0.1:4173/Agency/`. No abrir el HTML con doble clic: el modelo y los catálogos requieren HTTP.

## Desarrollo opcional

1. Ejecutar `npm ci`.
2. Editar los archivos del proyecto.
3. Si cambia `assets/car-scroll.source.js`, ejecutar `npm run build:car`.
4. Verificar con `npm test` y `python scripts/verify-site.py`.

`assets/orbit-design.css` y `assets/orbit-design.js` contienen el sistema visual compartido. El cotizador de LIVE STUDIO está en `live-studio/`, con catálogo centralizado en `catalog.mjs`. Consultar [DESIGN.md](DESIGN.md) y [ANIMACION-3D.md](ANIMACION-3D.md).

## Solicitudes

El proyecto no tiene receptor de formularios ni credenciales Firebase. LIVE STUDIO y WEB LEASING preparan archivos descargables para compartir por el contacto comercial existente. PRIVATE CLIENTS valida sus campos localmente. Ninguno confirma un envío que no exista. No se activan cobros ni suscripciones automáticas.

Los créditos y la licencia declarada del modelo se conservan en `assets/models/README.md` y en el propio GLB.
