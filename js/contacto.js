const contacto = document.forms.contacto;
const resultado = document.getElementById('contacto-resultado');
const estado = document.getElementById('contacto-estado');
const enviar = contacto.querySelector('button[type="submit"]');
const vistaLocal = ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname);
const campos = [...contacto.querySelectorAll('[required]')];

for (const campo of campos) {
  campo.addEventListener('input', () => campo.setCustomValidity(''));
}

function mostrarResultado(tipo, icono, titulo, mensaje) {
  resultado.dataset.tipo = tipo;
  resultado.querySelector('.contacto-resultado-icono').textContent = icono;
  document.getElementById('contacto-resultado-titulo').textContent = titulo;
  document.getElementById('contacto-resultado-mensaje').textContent = mensaje;
  resultado.showModal();
}

contacto.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (enviar.disabled) return;

  for (const campo of campos) {
    campo.value = campo.value.trim();
    const demasiadoCorto = campo.minLength > 0 && campo.value.length < campo.minLength;
    campo.setCustomValidity(demasiadoCorto
      ? `Ingresá al menos ${campo.minLength} caracteres, sin contar los espacios al principio o al final.`
      : '');
  }
  if (!contacto.reportValidity()) return;

  if (vistaLocal) {
    contacto.reset();
    mostrarResultado('exito', '✓', 'Vista previa del envío',
      'La validación fue correcta. En esta vista local no se envió ningún mensaje.');
    return;
  }

  enviar.disabled = true;
  estado.textContent = 'Enviando mensaje…';
  try {
    const response = await fetch(window.location.pathname, {
      method: 'POST',
      body: new URLSearchParams(new FormData(contacto)),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw new Error('El servidor no aceptó el envío');
    contacto.reset();
    mostrarResultado('exito', '✓', '¡Grazie!',
      'Tu mensaje se envió correctamente.');
  } catch {
    mostrarResultado('error', '!', 'No pudimos confirmar el envío',
      'Tus datos siguen en el formulario. Podés volver e intentar de nuevo.');
  } finally {
    estado.textContent = '';
    enviar.disabled = false;
  }
});

resultado.addEventListener('close', () => enviar.focus());
