/* =========================================================
   Archivo: panel-admin.js
   ---------------------------------------------------------
   Página privada para el rol "admin".
   - Protegida: solo administradores pueden entrar.
   - Muestra estadísticas globales del sistema.
   - Lista todos los usuarios registrados con su rol.
   - Lista todos los pedidos de todos los clientes.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  // Solo admin.
  const sesion = protegerPagina(["admin"]);
  if (!sesion) return;

  document.getElementById("saludoAdmin").textContent = "Hola, " + sesion.nombre + " 👑";

  const usuarios = obtenerUsuarios();
  const pedidos = obtenerPedidos();

  // -------- Estadísticas --------
  const totalUsuarios = usuarios.length;
  const totalClientes = usuarios.filter(u => u.rol === "cliente").length;
  const totalPedidos = pedidos.length;
  const ingresos = pedidos.reduce((suma, p) => suma + p.precio, 0);

  document.getElementById("statUsuarios").textContent = totalUsuarios;
  document.getElementById("statClientes").textContent = totalClientes;
  document.getElementById("statPedidos").textContent = totalPedidos;
  document.getElementById("statIngresos").textContent = "$" + ingresos.toLocaleString("es-CL");

  // -------- Tabla de usuarios --------
  // map() transforma cada usuario en una fila; join("") las une.
  document.getElementById("tablaUsuarios").innerHTML = usuarios.map(function (u) {
    const claseBadge = u.rol === "admin" ? "badge-admin" : "badge-cliente";
    return `
      <tr>
        <td>${u.nombre}</td>
        <td>${u.usuario}</td>
        <td>${u.correo}</td>
        <td><span class="badge-rol ${claseBadge}">${u.rol}</span></td>
      </tr>
    `;
  }).join("");

  // -------- Tabla de pedidos --------
  const tablaPedidos = document.getElementById("tablaPedidos");
  const pedidosVacios = document.getElementById("pedidosVacios");

  if (pedidos.length === 0) {
    tablaPedidos.innerHTML = "";
    pedidosVacios.innerHTML = '<div class="mensaje-vacio">Aún no hay pedidos registrados en el sistema.</div>';
  } else {
    pedidosVacios.innerHTML = "";
    tablaPedidos.innerHTML = pedidos.map(function (p) {
      return `
        <tr>
          <td>${p.nombreUsuario}</td>
          <td>${p.juego}</td>
          <td>${p.categoria}</td>
          <td>$${p.precio.toLocaleString("es-CL")}</td>
          <td>${p.fecha}</td>
        </tr>
      `;
    }).join("");
  }

  // -------- Botón: reiniciar datos del sistema --------
  /*
    Borra todos los usuarios y pedidos guardados en localStorage,
    además de la sesión activa. Al recargar el login, app.js vuelve
    a crear automáticamente solo el usuario admin inicial.
    Usamos las constantes definidas en app.js para evitar errores de tipeo.
  */
  document.getElementById("btnReiniciar").addEventListener("click", function () {
    const confirmar = confirm(
      "¿Seguro que quieres borrar TODOS los usuarios y compras? " +
      "Esto dejará el sistema como recién instalado. Tu sesión se cerrará."
    );
    if (!confirmar) return;

    localStorage.removeItem(KEY_USUARIOS);
    localStorage.removeItem(KEY_PEDIDOS);
    sessionStorage.removeItem(KEY_SESION);

    window.location.href = "login.html";
  });
});
