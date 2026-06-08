/* =========================================================
   Archivo: catalogo.js
   ---------------------------------------------------------
   Se usa en las páginas de categorías (estrategia, familiares,
   cooperativos, party).

   Objetivo:
   - Si el usuario logueado es CLIENTE, agrega dinámicamente un
     botón "Comprar" a cada ficha de juego.
   - Al comprar, registra el pedido en localStorage (función
     registrarCompra de app.js) y muestra una confirmación.
   - Si no hay sesión de cliente, no se muestran botones de compra.

   Conceptos Semana 3:
   - sessionStorage (saber quién está logueado y su rol)
   - localStorage (guardar la compra)
   - Manipulación del DOM (crear botones y leer datos de las fichas)
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const sesion = obtenerSesion();

  // Solo los clientes logueados pueden comprar desde el catálogo.
  if (!sesion || !sesion.logueado || sesion.rol !== "cliente") {
    return;
  }

  // Categoría de la página actual (definida en data-categoria del <section>).
  const seccion = document.querySelector(".juegos");
  const categoria = seccion ? (seccion.getAttribute("data-categoria") || "General") : "General";

  // Recorremos cada ficha de juego de la página.
  const fichas = document.querySelectorAll(".juego-card");

  fichas.forEach(function (ficha) {
    // Leemos el nombre del juego desde la ficha.
    const nombreEl = ficha.querySelector(".juego-card__nombre");
    const precioEl = ficha.querySelector(".juego-card__precio");
    const contenido = ficha.querySelector(".juego-card__contenido");
    if (!nombreEl || !precioEl || !contenido) return;

    const nombreJuego = nombreEl.textContent.trim();

    // Convertimos el precio "$25.490" a número 25490.
    const precio = parseInt(precioEl.textContent.replace(/\D/g, ""), 10) || 0;

    // Creamos el botón de compra dinámicamente.
    const boton = document.createElement("button");
    boton.className = "btn-comprar";
    boton.textContent = "🛒 Comprar";

    boton.addEventListener("click", function () {
      const ok = registrarCompra(nombreJuego, precio, categoria);
      if (ok) {
        mostrarToast("✅ " + nombreJuego + " agregado a tu historial de compras.");
      }
    });

    // Lo agregamos al final del contenido de la ficha.
    contenido.appendChild(boton);
  });
});


/* ---------------------------------------------------------
   Muestra un aviso flotante (toast) temporal.
   --------------------------------------------------------- */
function mostrarToast(mensaje) {
  // Si ya hay un toast, lo eliminamos para no acumular.
  const existente = document.querySelector(".toast-compra");
  if (existente) existente.remove();

  const toast = document.createElement("div");
  toast.className = "toast-compra";
  toast.textContent = mensaje;
  document.body.appendChild(toast);

  // Forzamos un reflow y mostramos con animación.
  requestAnimationFrame(function () {
    toast.classList.add("toast-compra--visible");
  });

  // Lo ocultamos tras 2.5 segundos.
  setTimeout(function () {
    toast.classList.remove("toast-compra--visible");
    setTimeout(function () {
      toast.remove();
    }, 400);
  }, 2500);
}
