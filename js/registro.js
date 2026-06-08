/* =========================================================
   Archivo: registro.js
   ---------------------------------------------------------
   Controla el formulario de registro.
   - Valida todos los campos (nombre, usuario, correo, contraseñas,
     fecha de nacimiento). La dirección es opcional.
   - Evita correos y usuarios duplicados.
   - Guarda el nuevo usuario con rol "cliente" en localStorage.
   - Muestra barra de fortaleza y checklist de contraseña en vivo.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const formRegistro = document.getElementById("formRegistro");
  const btnLimpiar = document.getElementById("btnLimpiar");
  const inputPassword = document.getElementById("password");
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

  // Barra de fortaleza + checklist en tiempo real.
  inputPassword.addEventListener("input", function () {
    actualizarFortaleza(this.value);
    actualizarChecklist(this.value);
  });

  // -------- ENVÍO DEL FORMULARIO --------
  formRegistro.addEventListener("submit", function (event) {
    event.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const usuario = document.getElementById("usuario").value.trim();
    const correo = document.getElementById("correo").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmar = document.getElementById("confirmarPassword").value;
    const fecha = document.getElementById("fechaNacimiento").value;
    const direccion = document.getElementById("direccion").value.trim();

    let valido = true;

    // Nombre completo.
    if (estaVacio(nombre)) {
      marcarInvalido("nombre", "errorNombre", "El nombre completo es obligatorio.");
      valido = false;
    } else {
      marcarValido("nombre", "errorNombre");
    }

    // Nombre de usuario.
    if (estaVacio(usuario)) {
      marcarInvalido("usuario", "errorUsuario", "El nombre de usuario es obligatorio.");
      valido = false;
    } else if (usuario.length < 3) {
      marcarInvalido("usuario", "errorUsuario", "Debe tener al menos 3 caracteres.");
      valido = false;
    } else if (/\s/.test(usuario)) {
      marcarInvalido("usuario", "errorUsuario", "No puede contener espacios.");
      valido = false;
    } else {
      marcarValido("usuario", "errorUsuario");
    }

    // Correo.
    if (estaVacio(correo)) {
      marcarInvalido("correo", "errorCorreo", "El correo es obligatorio.");
      valido = false;
    } else if (!esCorreoValido(correo)) {
      marcarInvalido("correo", "errorCorreo", "El correo no tiene un formato válido.");
      valido = false;
    } else {
      marcarValido("correo", "errorCorreo");
    }

    // Contraseña (4+ validaciones de seguridad desde app.js).
    if (estaVacio(password)) {
      marcarInvalido("password", "errorPassword", "La contraseña es obligatoria.");
      valido = false;
    } else if (!esPasswordSegura(password)) {
      marcarInvalido("password", "errorPassword", mensajePassword(password));
      valido = false;
    } else {
      marcarValido("password", "errorPassword");
    }

    // Confirmar contraseña.
    if (estaVacio(confirmar)) {
      marcarInvalido("confirmarPassword", "errorConfirmar", "Debes confirmar la contraseña.");
      valido = false;
    } else if (password !== confirmar) {
      marcarInvalido("confirmarPassword", "errorConfirmar", "Las contraseñas no coinciden.");
      valido = false;
    } else {
      marcarValido("confirmarPassword", "errorConfirmar");
    }

    // Fecha de nacimiento (mínimo 13 años).
    if (estaVacio(fecha)) {
      marcarInvalido("fechaNacimiento", "errorFecha", "La fecha de nacimiento es obligatoria.");
      valido = false;
    } else {
      const edad = calcularEdad(fecha);
      if (edad < 13) {
        marcarInvalido("fechaNacimiento", "errorFecha", "Debes tener al menos 13 años para registrarte.");
        valido = false;
      } else if (edad > 120) {
        marcarInvalido("fechaNacimiento", "errorFecha", "La fecha no es válida.");
        valido = false;
      } else {
        marcarValido("fechaNacimiento", "errorFecha");
      }
    }

    if (!valido) {
      mostrarMensaje("error", "⚠️ Corrige los campos marcados antes de continuar.");
      return;
    }

    // Verificar duplicados.
    const usuarios = obtenerUsuarios();

    if (usuarios.some(u => u.correo === correo)) {
      marcarInvalido("correo", "errorCorreo", "Este correo ya está registrado.");
      return;
    }
    if (usuarios.some(u => u.usuario.toLowerCase() === usuario.toLowerCase())) {
      marcarInvalido("usuario", "errorUsuario", "Este nombre de usuario ya está en uso.");
      return;
    }

    // Crear y guardar usuario (rol cliente).
    const nuevoUsuario = {
      nombre: nombre,
      usuario: usuario,
      correo: correo,
      password: password,
      fechaNacimiento: fecha,
      direccion: direccion,
      rol: "cliente"
    };

    usuarios.push(nuevoUsuario);
    guardarUsuarios(usuarios);

    mostrarMensaje("exito", "✅ ¡Registro exitoso, " + nombre + "! Redirigiendo al inicio de sesión...");

    // Redirigir al login tras 1.5 segundos.
    setTimeout(function () {
      window.location.href = "login.html";
    }, 1500);
  });

  // -------- LIMPIAR FORMULARIO --------
  btnLimpiar.addEventListener("click", function () {
    formRegistro.reset();
    // Quitar estados visuales.
    document.querySelectorAll(".form-control").forEach(function (campo) {
      campo.classList.remove("is-valid", "is-invalid");
    });
    document.querySelectorAll(".invalid-feedback").forEach(function (e) {
      e.textContent = "";
    });
    document.getElementById("barraFortaleza").style.width = "0%";
    document.getElementById("textoFortaleza").textContent = "";
    actualizarChecklist("");
    mensajeGeneral.innerHTML = "";
  });


  /* ---------- Funciones auxiliares ---------- */

  // Mensaje general (éxito o error) creado dinámicamente en el DOM.
  function mostrarMensaje(tipo, texto) {
    mensajeGeneral.innerHTML = "";
    const div = document.createElement("div");
    div.className = "alerta " + (tipo === "exito" ? "alerta--exito" : "alerta--error");
    div.textContent = texto;
    mensajeGeneral.appendChild(div);
    mensajeGeneral.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Barra visual de fortaleza.
  function actualizarFortaleza(valor) {
    const barra = document.getElementById("barraFortaleza");
    const texto = document.getElementById("textoFortaleza");

    const r = analizarPassword(valor);
    let puntos = 0;
    if (r.largo) puntos++;
    if (r.mayuscula) puntos++;
    if (r.minuscula) puntos++;
    if (r.numero) puntos++;
    if (r.especial) puntos++;

    let mensaje = "";
    let color = "";
    if (puntos <= 2) { mensaje = "Débil"; color = "#e94560"; }
    else if (puntos <= 3) { mensaje = "Aceptable"; color = "#f5a623"; }
    else if (puntos <= 4) { mensaje = "Fuerte"; color = "#2ecc71"; }
    else { mensaje = "Muy fuerte"; color = "#27ae60"; }

    barra.style.width = (puntos / 5 * 100) + "%";
    barra.style.backgroundColor = color;
    texto.textContent = valor.length > 0 ? mensaje : "";
    texto.style.color = color;
  }

  // Checklist de requisitos: marca cada regla en verde al cumplirse.
  function actualizarChecklist(valor) {
    const r = analizarPassword(valor);
    pintarRequisito("reqLargo", r.largo, "8-18 caracteres");
    pintarRequisito("reqMayus", r.mayuscula, "1 mayúscula");
    pintarRequisito("reqMinus", r.minuscula, "1 minúscula");
    pintarRequisito("reqNum", r.numero, "1 número");
    pintarRequisito("reqEsp", r.especial, "1 carácter especial");
  }

  function pintarRequisito(id, cumplido, texto) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = (cumplido ? "✔ " : "○ ") + texto;
    el.style.color = cumplido ? "#2ecc71" : "rgba(240,240,240,0.5)";
  }
});
