import('./live.mjs').catch(() => {
  const error = document.querySelector('#quote-error');
  if (error) error.textContent = 'No pudimos iniciar el cotizador. Recarga la página para volver a intentarlo. Puedes consultar los servicios y precios mientras tanto.';
});
