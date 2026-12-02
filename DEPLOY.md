# Publicar Agency con GitHub Desktop

La carpeta del repositorio es `~/Documents/GitHub/Agency`. La portada compilada ya está en la raíz, con los archivos estáticos que necesita GitHub Pages. Si editas la landing, regenera la portada con `npm run prepare:pages` antes del commit.

1. Abre **Agency** en GitHub Desktop y revisa **Changes**.
2. Haz **Commit to main** y luego **Push origin** cuando quieras publicar.
3. En **Settings → Pages** de GitHub, el origen para este repositorio es **Deploy from a branch**, **main**, **/(root)**. Si ya está así, Pages usa ese origen después del push.
4. Cuando termine el despliegue, abre [Rodrigo Cuahonte Agency](https://rodricgt3.github.io/Agency/).

La versión local de revisión se abre con `npm run preview`. También puedes visitar `http://127.0.0.1:4173/Agency/` para comprobar el prefijo de Pages y las rutas existentes.

La generación usa `https://rodricgt3.github.io/Agency/` como URL para compartir. Si cambia el dominio, define `SITE_URL` con la nueva URL al ejecutar `npm run prepare:pages`.
