/* =========================================================
   Archivo: app.js
   ---------------------------------------------------------
   Funciones generales y reutilizables de La Taberna del Dado.

   Aquí centralizamos:
   - Manejo de usuarios (localStorage)
   - Manejo de pedidos/compras (localStorage)
   - Manejo de sesión activa (sessionStorage)
   - Validaciones comunes de formularios
   - Protección de páginas por rol
   - Actualización dinámica del menú según la sesión

   Conceptos Semana 3:
   - localStorage  → almacenamiento persistente
   - sessionStorage → sesión temporal
   - Roles y acceso protegido
   - Manipulación del DOM
   ========================================================= */


/* ---------------------------------------------------------
   1. Claves de almacenamiento
   --------------------------------------------------------- */
const KEY_USUARIOS = "taberna_usuarios";
const KEY_SESION   = "taberna_sesion";
const KEY_PEDIDOS  = "taberna_pedidos";


/* ---------------------------------------------------------
   2. Usuario administrador inicial
   ---------------------------------------------------------
   La actividad pide al menos 2 roles. En esta app:
   - Los usuarios registrados desde registro.html tendrán rol "cliente".
   - El sistema crea automáticamente un usuario con rol "admin".
   --------------------------------------------------------- */
const ADMIN_INICIAL = {
  nombre: "Administrador de la Taberna",
  usuario: "admin",
  correo: "admin@latabernadeldado.cl",
  password: "Admin123*",
  fechaNacimiento: "1990-01-01",
  direccion: "Av. Libertador 1234, Santiago",
  rol: "admin"
};


/* ---------------------------------------------------------
   4. Inicialización de datos
   ---------------------------------------------------------
   Prepara la app cada vez que carga una página:
   - Crea el admin si no existe.
   - Crea la lista de pedidos vacía si no existe.
   --------------------------------------------------------- */
function inicializarApp() {
  let usuarios = obtenerUsuarios();

  const existeAdmin = usuarios.some(u => u.correo === ADMIN_INICIAL.correo);
  if (!existeAdmin) {
    usuarios.push(ADMIN_INICIAL);
    guardarUsuarios(usuarios);
  }

  if (!localStorage.getItem(KEY_PEDIDOS)) {
    localStorage.setItem(KEY_PEDIDOS, JSON.stringify([]));
  }
}


/* ---------------------------------------------------------
   5. Funciones para usuarios
   ---------------------------------------------------------
   localStorage solo guarda texto, por eso usamos
   JSON.stringify() y JSON.parse().
   --------------------------------------------------------- */
function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(KEY_USUARIOS)) || [];
}

function guardarUsuarios(usuarios) {
  localStorage.setItem(KEY_USUARIOS, JSON.stringify(usuarios));
}


/* ---------------------------------------------------------
   6. Funciones para pedidos / compras
   --------------------------------------------------------- */
function obtenerPedidos() {
  return JSON.parse(localStorage.getItem(KEY_PEDIDOS)) || [];
}

function guardarPedidos(pedidos) {
  localStorage.setItem(KEY_PEDIDOS, JSON.stringify(pedidos));
}


/* ---------------------------------------------------------
   7. Funciones de sesión (sessionStorage)
   --------------------------------------------------------- */
function obtenerSesion() {
  return JSON.parse(sessionStorage.getItem(KEY_SESION));
}

function guardarSesion(usuario) {
  // Guardamos solo lo necesario para identificar al usuario logueado.
  const sesion = {
    logueado: true,
    nombre: usuario.nombre,
    usuario: usuario.usuario,
    correo: usuario.correo,
    rol: usuario.rol
  };
  sessionStorage.setItem(KEY_SESION, JSON.stringify(sesion));
}

function cerrarSesion() {
  sessionStorage.removeItem(KEY_SESION);
  window.location.href = "login.html";
}


/* ---------------------------------------------------------
   8. Protección de páginas por rol
   ---------------------------------------------------------
   Uso:
   protegerPagina(["admin"])             → solo admin
   protegerPagina(["cliente"])           → solo cliente
   protegerPagina(["admin", "cliente"])  → ambos
   --------------------------------------------------------- */
function protegerPagina(rolesPermitidos) {
  const sesion = obtenerSesion();

  if (!sesion || !sesion.logueado) {
    window.location.href = "login.html";
    return null;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(sesion.rol)) {
    // Redirige al panel que corresponde a su rol.
    if (sesion.rol === "admin") {
      window.location.href = "panel-admin.html";
    } else {
      window.location.href = "panel-cliente.html";
    }
    return null;
  }

  return sesion;
}


/* ---------------------------------------------------------
   9. Validaciones generales reutilizables
   --------------------------------------------------------- */

// ¿El campo está vacío (ignorando espacios)?
function estaVacio(valor) {
  return valor.trim() === "";
}

// ¿El correo tiene formato válido?
function esCorreoValido(correo) {
  const patron = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return patron.test(correo);
}

/*
  Validación de contraseña segura.
  Cumple las 4+ validaciones que pide la actividad:
    1. Longitud mínima (8) y máxima (18)
    2. Al menos una letra mayúscula
    3. Al menos una letra minúscula
    4. Al menos un número
    5. Al menos un carácter especial
  Devuelve un objeto detallando qué regla falla, para poder
  mostrar mensajes precisos en cada formulario.
*/
function analizarPassword(password) {
  return {
    largo:     password.length >= 8 && password.length <= 18,
    mayuscula: /[A-Z]/.test(password),
    minuscula: /[a-z]/.test(password),
    numero:    /[0-9]/.test(password),
    especial:  /[!@#$%^&*(),.?":{}|<>_\-]/.test(password)
  };
}

// Devuelve true solo si la contraseña cumple TODAS las reglas.
function esPasswordSegura(password) {
  const r = analizarPassword(password);
  return r.largo && r.mayuscula && r.minuscula && r.numero && r.especial;
}

/*
  Devuelve el primer mensaje de error de la contraseña, o "" si está OK.
  Permite mostrar al usuario exactamente qué le falta.
*/
function mensajePassword(password) {
  const r = analizarPassword(password);
  if (!r.largo)     return "La contraseña debe tener entre 8 y 18 caracteres.";
  if (!r.mayuscula) return "Debe incluir al menos una letra mayúscula.";
  if (!r.minuscula) return "Debe incluir al menos una letra minúscula.";
  if (!r.numero)    return "Debe incluir al menos un número.";
  if (!r.especial)  return "Debe incluir al menos un carácter especial (!@#$%&*...).";
  return "";
}

// Calcula edad a partir de una fecha (YYYY-MM-DD).
function calcularEdad(fechaTexto) {
  const fechaNac = new Date(fechaTexto);
  const hoy = new Date();
  let edad = hoy.getFullYear() - fechaNac.getFullYear();
  const m = hoy.getMonth() - fechaNac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < fechaNac.getDate())) {
    edad--;
  }
  return edad;
}


/* ---------------------------------------------------------
   10. Marcar campos válidos / inválidos (estilo Bootstrap)
   --------------------------------------------------------- */
function marcarInvalido(idCampo, idError, mensaje) {
  const campo = document.getElementById(idCampo);
  const error = document.getElementById(idError);
  if (campo) {
    campo.classList.add("is-invalid");
    campo.classList.remove("is-valid");
  }
  if (error) {
    error.textContent = mensaje;
    /*
      Mostramos el mensaje de forma explícita.
      Esto es necesario porque en los campos de contraseña el input está
      dentro de un contenedor (.input-password con el botón de ojo), por lo
      que el selector "hermano" de Bootstrap (.is-invalid ~ .invalid-feedback)
      no aplica. Controlándolo aquí, TODOS los errores se ubican igual:
      siempre visibles y debajo de su campo.
    */
    error.style.display = "block";
  }
}

function marcarValido(idCampo, idError) {
  const campo = document.getElementById(idCampo);
  const error = document.getElementById(idError);
  if (campo) {
    campo.classList.remove("is-invalid");
    campo.classList.add("is-valid");
  }
  if (error) {
    error.textContent = "";
    error.style.display = "none";
  }
}


/* ---------------------------------------------------------
   10.b Registrar una compra (reutilizable)
   ---------------------------------------------------------
   Guarda un pedido en localStorage asociado al usuario en sesión.
   Devuelve true si se registró, false si no hay sesión de cliente.
   La usa el catálogo (estrategia.html, familiares.html, etc.).
   --------------------------------------------------------- */
function registrarCompra(nombreJuego, precio, categoria) {
  const sesion = obtenerSesion();
  if (!sesion || !sesion.logueado || sesion.rol !== "cliente") {
    return false;
  }

  const pedidos = obtenerPedidos();
  pedidos.push({
    correoUsuario: sesion.correo,
    nombreUsuario: sesion.nombre,
    juego: nombreJuego,
    categoria: categoria,
    precio: precio,
    fecha: new Date().toLocaleString("es-CL")
  });
  guardarPedidos(pedidos);
  return true;
}


/* ---------------------------------------------------------
   11. Nivel de recompensa del cliente
   ---------------------------------------------------------
   Conecta con el requisito de la semana 2: recompensar a
   quienes compran más. Según la cantidad de compras:
   --------------------------------------------------------- */
function calcularNivel(cantidadCompras) {
  if (cantidadCompras >= 6) {
    return { nombre: "Maestro del Dado 🏆", clase: "nivel-oro" };
  } else if (cantidadCompras >= 3) {
    return { nombre: "Estratega ⚔️", clase: "nivel-plata" };
  } else {
    return { nombre: "Aventurero 🎲", clase: "nivel-bronce" };
  }
}


/* ---------------------------------------------------------
   12. Menú de navegación dinámico
   ---------------------------------------------------------
   Las páginas tienen <ul id="navLista">. Esta función agrega
   o quita opciones según la sesión activa, demostrando
   manipulación del DOM.
   --------------------------------------------------------- */
function actualizarMenu() {
  const menu = document.getElementById("navLista");
  if (!menu) return;

  const sesion = obtenerSesion();

  // Enlaces base del catálogo (siempre visibles).
  let html = `
    <li><a href="index.html" class="nav__enlace">Inicio</a></li>
    <li><a href="estrategia.html" class="nav__enlace">Estrategia</a></li>
    <li><a href="familiares.html" class="nav__enlace">Familiares</a></li>
    <li><a href="cooperativos.html" class="nav__enlace">Cooperativos</a></li>
    <li><a href="party.html" class="nav__enlace">Party Games</a></li>
  `;

  if (!sesion || !sesion.logueado) {
    // Visitante sin sesión.
    html += `
      <li><a href="login.html" class="nav__enlace">Iniciar Sesión</a></li>
      <li><a href="registro.html" class="nav__enlace">Registro</a></li>
    `;
  } else if (sesion.rol === "admin") {
    // Administrador.
    html += `
      <li><a href="panel-admin.html" class="nav__enlace">Panel Admin</a></li>
      <li><a href="perfil.html" class="nav__enlace">Mi Perfil</a></li>
      <li><a href="#" class="nav__enlace" onclick="cerrarSesion(); return false;">Salir (${sesion.usuario})</a></li>
    `;
  } else {
    // Cliente.
    html += `
      <li><a href="panel-cliente.html" class="nav__enlace">Mi Cuenta</a></li>
      <li><a href="perfil.html" class="nav__enlace">Mi Perfil</a></li>
      <li><a href="#" class="nav__enlace" onclick="cerrarSesion(); return false;">Salir (${sesion.usuario})</a></li>
    `;
  }

  menu.innerHTML = html;
}


/* ---------------------------------------------------------
   13. Evento global al cargar cada página
   --------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  inicializarApp();
  actualizarMenu();
});


/* ---------------------------------------------------------
   14. Menú hamburguesa (responsive)
   --------------------------------------------------------- */
function toggleMenu() {
  const nav = document.getElementById("navLista");
  if (nav) {
    nav.classList.toggle("nav__lista--abierto");
  }
}
