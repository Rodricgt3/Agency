# Rodrigo Cuahonte Agency

La portada está hecha en React, TypeScript, Vite y Motion. Edita la información de la agencia en `landing/src/content.ts` y los estilos en `landing/src/site.css`. Live Studio, Web Leasing, Private Clients y Planes conservan sus rutas y archivos.

## Desarrollo local

```sh
npm install
npm run dev
npm run build
npm test
```

`npm run dev` edita la portada con recarga en vivo. `npm run preview` sirve la raíz publicada localmente, incluidas las páginas existentes y el prefijo `/Agency/`.

## Preparar cambios para Pages

Ejecuta `npm run prepare:pages` cuando cambies la landing. Compila y actualiza la portada estática, su JavaScript, CSS y medios de la raíz. La configuración y publicación desde GitHub Desktop se describen en [DEPLOY.md](DEPLOY.md).
