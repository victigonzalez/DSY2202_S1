/* =========================================================
   Archivo: recuperar.js
   ---------------------------------------------------------
   Controla la recuperación simulada de contraseña.
   - Valida correo y nueva contraseña (4+ reglas de seguridad).
   - Busca el usuario en localStorage por correo.
   - Actualiza su contraseña.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const formRecuperar = document.getElementById("formRecuperar");
  const mensajeGeneral = document.getElementById("mensajeGeneral");

  // Toggle de visibilidad de contraseñas.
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

  formRecuperar.addEventListener("submit", function (event) {
    event.preventDefault();

    const correo = document.getElementById("correo").value.trim().toLowerCase();
    const nuevo = document.getElementById("nuevoPassword").value;
    const confirmar = document.getElementById("confirmarPassword").value;

    let valido = true;

    // Correo.
    if (estaVacio(correo)) {
      marcarInvalido("correo", "errorCorreo", "Debes ingresar tu correo registrado.");
      valido = false;
    } else if (!esCorreoValido(correo)) {
      marcarInvalido("correo", "errorCorreo", "Ingresa un correo válido.");
      valido = false;
    } else {
      marcarValido("correo", "errorCorreo");
    }

    // Nueva contraseña (4+ validaciones de seguridad).
    if (estaVacio(nuevo)) {
      marcarInvalido("nuevoPassword", "errorNuevoPassword", "La nueva contraseña es obligatoria.");
      valido = false;
    } else if (!esPasswordSegura(nuevo)) {
      marcarInvalido("nuevoPassword", "errorNuevoPassword", mensajePassword(nuevo));
      valido = false;
    } else {
      marcarValido("nuevoPassword", "errorNuevoPassword");
    }

    // Confirmación.
    if (estaVacio(confirmar)) {
      marcarInvalido("confirmarPassword", "errorConfirmar", "Debes confirmar la nueva contraseña.");
      valido = false;
    } else if (nuevo !== confirmar) {
      marcarInvalido("confirmarPassword", "errorConfirmar", "Las contraseñas no coinciden.");
      valido = false;
    } else {
      marcarValido("confirmarPassword", "errorConfirmar");
    }

    if (!valido) return;

    // Buscar usuario por correo.
    const usuarios = obtenerUsuarios();
    const indice = usuarios.findIndex(u => u.correo === correo);

    if (indice === -1) {
      marcarInvalido("correo", "errorCorreo", "No existe un usuario registrado con este correo.");
      return;
    }

    // Actualizar contraseña en localStorage.
    usuarios[indice].password = nuevo;
    guardarUsuarios(usuarios);

    mensajeGeneral.innerHTML = "";
    const div = document.createElement("div");
    div.className = "alerta alerta--exito";
    div.textContent = "✅ Contraseña actualizada correctamente. Redirigiendo al inicio de sesión...";
    mensajeGeneral.appendChild(div);

    setTimeout(function () {
      window.location.href = "login.html";
    }, 1500);
  });
});
