/* =========================================================
   Archivo: panel-cliente.js
   ---------------------------------------------------------
   Página privada para el rol "cliente".
   - Protegida: solo clientes pueden entrar.
   - Muestra estadísticas y nivel de recompensa.
   - Muestra el historial de compras del cliente.

   Nota: las compras se realizan desde el CATÁLOGO
   (estrategia.html, familiares.html, etc.) con catalogo.js.
   Aquí solo se visualizan los resultados.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  // Solo clientes.
  const sesion = protegerPagina(["cliente"]);
  if (!sesion) return;

  // Saludo personalizado.
  document.getElementById("saludoCliente").textContent = "Hola, " + sesion.nombre + " 👋";

  // Cargar estadísticas, nivel e historial.
  cargarDatosCliente(sesion);
});


/* ---------------------------------------------------------
   Carga estadísticas, nivel e historial del cliente.
   --------------------------------------------------------- */
function cargarDatosCliente(sesion) {
  // Filtrar solo las compras de este cliente.
  const misCompras = obtenerPedidos().filter(p => p.correoUsuario === sesion.correo);

  // Estadísticas.
  const totalCompras = misCompras.length;
  const totalGastado = misCompras.reduce((suma, p) => suma + p.precio, 0);
  const juegosDistintos = new Set(misCompras.map(p => p.juego)).size;

  document.getElementById("statCompras").textContent = totalCompras;
  document.getElementById("statGastado").textContent = "$" + totalGastado.toLocaleString("es-CL");
  document.getElementById("statJuegos").textContent = juegosDistintos;

  // Nivel de recompensa (función definida en app.js).
  const nivel = calcularNivel(totalCompras);
  const spanNivel = document.getElementById("nivelCliente");
  spanNivel.textContent = nivel.nombre;
  spanNivel.className = "nivel " + nivel.clase;

  // Mensaje de progreso hacia el siguiente nivel.
  const progreso = document.getElementById("progresoCliente");
  if (totalCompras >= 6) {
    progreso.textContent = "¡Alcanzaste el nivel máximo! Gracias por tu fidelidad. 🎉";
  } else if (totalCompras >= 3) {
    progreso.textContent = "Te faltan " + (6 - totalCompras) + " compras para ser Maestro del Dado.";
  } else {
    progreso.textContent = "Te faltan " + (3 - totalCompras) + " compras para subir a Estratega.";
  }

  // Historial.
  const tabla = document.getElementById("tablaCompras");
  const vacias = document.getElementById("comprasVacias");

  if (misCompras.length === 0) {
    tabla.innerHTML = "";
    vacias.innerHTML = '<div class="mensaje-vacio">Todavía no has registrado compras. Visita el catálogo para comprar tu primer juego.</div>';
    return;
  }

  vacias.innerHTML = "";
  tabla.innerHTML = misCompras.map(function (c) {
    return `
      <tr>
        <td>${c.juego}</td>
        <td>${c.categoria}</td>
        <td>$${c.precio.toLocaleString("es-CL")}</td>
        <td>${c.fecha}</td>
      </tr>
    `;
  }).join("");
}
