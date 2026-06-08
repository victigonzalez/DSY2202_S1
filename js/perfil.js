/* =========================================================
   Archivo: perfil.js
   ---------------------------------------------------------
   Controla la modificación de perfil.
   - Página protegida: requiere sesión (admin o cliente).
   - Carga los datos actuales del usuario desde localStorage.
   - Permite editar nombre, fecha, dirección y contraseña.
   - Actualiza localStorage y la sesión activa.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  // Proteger: cualquier usuario logueado puede ver su perfil.
  const sesion = protegerPagina(["admin", "cliente"]);
  if (!sesion) return;

  const mensajeGeneral = document.getElementById("mensajeGeneral");
  const formPerfil = document.getElementById("formPerfil");

  // Buscar el usuario completo en localStorage (por correo de la sesión).
  let usuarios = obtenerUsuarios();
  const indice = usuarios.findIndex(u => u.correo === sesion.correo);
  if (indice === -1) {
    cerrarSesion();
    return;
  }
  const usuarioActual = usuarios[indice];

  // Precargar datos en el formulario.
  document.getElementById("usuario").value = usuarioActual.usuario;
  document.getElementById("correo").value = usuarioActual.correo;
  document.getElementById("nombre").value = usuarioActual.nombre;
  document.getElementById("fechaNacimiento").value = usuarioActual.fechaNacimiento || "";
  document.getElementById("direccion").value = usuarioActual.direccion || "";

  // Toggle de contraseñas.
  document.querySelectorAll(".btn-toggle-password").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const input = document.getElementById(this.getAttribute("data-target"));
      const icono = this.querySelector("span");
      if (input.type === "password") {
        input.type = "text";
        icono.textContent = "🙈";
      } else {
        input.type = "password";
        icono.textContent = "👁️";
      }
    });
  });

  // Botón volver: lleva al panel correspondiente.
  document.getElementById("btnVolver").addEventListener("click", function () {
    window.location.href = sesion.rol === "admin" ? "panel-admin.html" : "panel-cliente.html";
  });

  // -------- GUARDAR CAMBIOS --------
  formPerfil.addEventListener("submit", function (event) {
    event.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const fecha = document.getElementById("fechaNacimiento").value;
    const direccion = document.getElementById("direccion").value.trim();
    const nuevoPass = document.getElementById("nuevoPassword").value;
    const confirmar = document.getElementById("confirmarPassword").value;

    let valido = true;

    // Nombre.
    if (estaVacio(nombre)) {
      marcarInvalido("nombre", "errorNombre", "El nombre completo es obligatorio.");
      valido = false;
    } else {
      marcarValido("nombre", "errorNombre");
    }

    // Fecha (mínimo 13 años).
    if (estaVacio(fecha)) {
      marcarInvalido("fechaNacimiento", "errorFecha", "La fecha de nacimiento es obligatoria.");
      valido = false;
    } else if (calcularEdad(fecha) < 13) {
      marcarInvalido("fechaNacimiento", "errorFecha", "Debes tener al menos 13 años.");
      valido = false;
    } else {
      marcarValido("fechaNacimiento", "errorFecha");
    }

    // Contraseña: solo se valida si el usuario escribió algo.
    let cambiarPassword = false;
    if (!estaVacio(nuevoPass) || !estaVacio(confirmar)) {
      cambiarPassword = true;

      if (!esPasswordSegura(nuevoPass)) {
        marcarInvalido("nuevoPassword", "errorNuevoPassword", mensajePassword(nuevoPass));
        valido = false;
      } else {
        marcarValido("nuevoPassword", "errorNuevoPassword");
      }

      if (nuevoPass !== confirmar) {
        marcarInvalido("confirmarPassword", "errorConfirmar", "Las contraseñas no coinciden.");
        valido = false;
      } else if (!estaVacio(confirmar)) {
        marcarValido("confirmarPassword", "errorConfirmar");
      }
    }

    if (!valido) {
      mostrarMensaje("error", "⚠️ Corrige los campos marcados antes de guardar.");
      return;
    }

    // Actualizar datos.
    usuarios[indice].nombre = nombre;
    usuarios[indice].fechaNacimiento = fecha;
    usuarios[indice].direccion = direccion;
    if (cambiarPassword) {
      usuarios[indice].password = nuevoPass;
    }
    guardarUsuarios(usuarios);

    // Actualizar la sesión activa (por si cambió el nombre).
    guardarSesion(usuarios[indice]);
    actualizarMenu();

    // Limpiar campos de contraseña.
    document.getElementById("nuevoPassword").value = "";
    document.getElementById("confirmarPassword").value = "";

    mostrarMensaje("exito", "✅ Tu perfil se actualizó correctamente.");
  });

  function mostrarMensaje(tipo, texto) {
    mensajeGeneral.innerHTML = "";
    const div = document.createElement("div");
    div.className = "alerta " + (tipo === "exito" ? "alerta--exito" : "alerta--error");
    div.textContent = texto;
    mensajeGeneral.appendChild(div);
    mensajeGeneral.scrollIntoView({ behavior: "smooth", block: "center" });
  }
});
