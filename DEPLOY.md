# Publicar con GitHub Desktop y GitHub Pages

La carpeta final es:

`C:\Users\lrodr\OneDrive\Documentos\github gt3\Astradale`

Los archivos públicos están listos. No se han creado commits ni enviado cambios a GitHub automáticamente.

## Paso a paso

1. Abre **GitHub Desktop**.
2. Selecciona el repositorio **Agency** (su carpeta local se llama Astradale). Si no aparece, usa **File → Add local repository** y elige la carpeta indicada arriba.
3. En **Changes**, revisa las modificaciones. Verás archivos antiguos eliminados y los nuevos recursos de la web; `.git` y la conexión al repositorio se conservan.
4. Escribe un resumen, por ejemplo: `Actualizar Rodrigo Cuahonte Agency y experiencia 3D`.
5. Pulsa **Commit to main**.
6. Pulsa **Push origin**.
7. Abre **Repository → View on GitHub**.
8. En GitHub entra en **Settings → Pages**.
9. En **Build and deployment**, selecciona **Deploy from a branch**.
10. Elige **main** y **/(root)**. Pulsa **Save** si todavía no estaba configurado así.
11. Cuando termine el despliegue, abre el enlace que muestra GitHub Pages. Para este repositorio corresponde a `https://rodricgt3.github.io/Agency/`.

El archivo `.nojekyll` permite servir los archivos estáticos directamente. `index.html` está en la raíz y los recursos se alojan dentro del mismo repositorio; no depende de Framer ni de un servidor Node en producción.

## Si todavía ves una versión anterior

Espera a que termine el despliegue en **Actions**. Después recarga con **Ctrl + F5**, o abre el enlace en una pestaña privada. El script y los estilos del Porsche usan versiones por contenido para evitar cargar un bundle anterior.

## Qué se limpió

La carpeta final conserva páginas, imágenes y fuentes utilizadas, modelo optimizado, licencias, catálogos, scripts necesarios para mantenimiento, pruebas y documentación. Se retiraron plantillas antiguas de ChiliCode y recursos sin referencias. No contiene `node_modules`, capturas de pruebas, respaldos HTML ni el modelo original pesado.

## Formularios

Las solicitudes descargables deben compartirse por WhatsApp. No existe todavía un receptor automático. La publicación de la web no habilita por sí sola Firebase, recepción de correos, pagos o reservas.
