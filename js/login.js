/* =========================================================
   Archivo: login.js
   ---------------------------------------------------------
   Controla el formulario de inicio de sesión.
   - Valida correo y contraseña.
   - Busca el usuario en localStorage.
   - Crea la sesión en sessionStorage.
   - Redirige según el rol.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const formLogin = document.getElementById("formLogin");

  // Toggle de visibilidad de contraseña.
  activarToggorPassword();

  formLogin.addEventListener("submit", function (event) {
    event.preventDefault(); // No recargar la página: validamos con JS.

    const correo = document.getElementById("correo").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    let valido = true;

    // Validar correo.
    if (estaVacio(correo)) {
      marcarInvalido("correo", "errorCorreo", "Debes ingresar tu correo.");
      valido = false;
    } else if (!esCorreoValido(correo)) {
      marcarInvalido("correo", "errorCorreo", "Ingresa un correo válido.");
      valido = false;
    } else {
      marcarValido("correo", "errorCorreo");
    }

    // Validar contraseña (en login solo verificamos que no esté vacía).
    if (estaVacio(password)) {
      marcarInvalido("password", "errorPassword", "Debes ingresar tu contraseña.");
      valido = false;
    } else {
      marcarValido("password", "errorPassword");
    }

    if (!valido) return;

    // Buscar usuario en localStorage.
    const usuarios = obtenerUsuarios();
    const encontrado = usuarios.find(u => u.correo === correo && u.password === password);

    if (!encontrado) {
      marcarInvalido("correo", "errorCorreo", "Correo o contraseña incorrectos.");
      marcarInvalido("password", "errorPassword", "Correo o contraseña incorrectos.");
      return;
    }

    // Crear sesión y redirigir según rol.
    guardarSesion(encontrado);

    if (encontrado.rol === "admin") {
      window.location.href = "panel-admin.html";
    } else {
      window.location.href = "panel-cliente.html";
    }
  });
});


/* Función reutilizable: muestra/oculta la contraseña. */
function activarToggorPassword() {
  const botones = document.querySelectorAll(".btn-toggle-password");
  botones.forEach(function (btn) {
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
}
