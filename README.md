# 🎲 La Taberna del Dado
## Roles del sistema

- **Administrador** → gestiona usuarios y visualiza todos los pedidos del sistema.
- **Cliente** → compra juegos (simulado), revisa su historial y acumula recompensas según sus compras.

> Cuenta admin de prueba: `admin@latabernadeldado.cl` / `Admin123*`
> Los usuarios registrados desde la web obtienen automáticamente el rol "cliente".

## Estructura del proyecto

```
DSY2202_F1/
├── index.html              # Página principal (catálogo)
├── estrategia.html          # Categoría: Estrategia
├── familiares.html          # Categoría: Familiares
├── cooperativos.html        # Categoría: Cooperativos
├── party.html               # Categoría: Party Games
├── login.html               # Inicio de sesión
├── registro.html            # Registro de usuarios
├── recuperar.html           # Recuperar contraseña
├── perfil.html              # Modificación de perfil (protegida)
├── panel-cliente.html       # Página interna del cliente (protegida)
├── panel-admin.html         # Página interna del admin (protegida)
├── README.md
├── css/
│   └── styles.css           # Estilos: variables, animaciones, media queries, paneles
├── js/
│   ├── app.js               # Motor compartido: usuarios, sesión, roles, validaciones
│   ├── login.js             # Lógica de inicio de sesión
│   ├── registro.js          # Validaciones y registro de usuarios
│   ├── recuperar.js         # Recuperación de contraseña
│   ├── perfil.js            # Modificación de perfil
│   ├── catalogo.js          # Botón "Comprar" en el catálogo (solo clientes)
│   ├── panel-cliente.js     # Historial y recompensas del cliente
│   └── panel-admin.js       # Gestión de usuarios y pedidos
└── img/                     # Imágenes de los juegos
```

## Tecnologías utilizadas

- **HTML5** — Estructura semántica.
- **CSS3** — Variables, animaciones (keyframes), media queries (móvil, tablet, escritorio).
- **Bootstrap 5** — Grilla responsiva y componentes de formulario.
- **JavaScript** — Manipulación del DOM, validaciones y lógica de roles.
- **localStorage** — Almacenamiento persistente de usuarios y pedidos.
- **sessionStorage** — Sesión activa del usuario logueado.

## Estrategia de estilos: Bootstrap vs CSS propio

Para mantener el proyecto uniforme, se sigue una división clara de responsabilidades:

- **Bootstrap 5** se usa para:
  - La grilla responsiva de los formularios (`row`, `col-md-6`, `col-12`).
  - La estructura de los campos de formulario (`form-control`, `form-select`, `form-label`).
  - Los estados de validación (`is-valid`, `is-invalid`, `invalid-feedback`).

- **CSS propio (`styles.css`)** se usa para:
  - La identidad visual de la marca (colores, tipografías, header, footer, hero).
  - Las animaciones (`@keyframes`) y los efectos de las tarjetas del catálogo.
  - El rediseño de los componentes de Bootstrap para que combinen con el tema oscuro
    (inputs, botones, tablas, paneles, badges).


## Validaciones de contraseña (seguridad)

La contraseña exige 5 reglas:

1. Longitud entre 8 y 18 caracteres.
2. Al menos una letra mayúscula.
3. Al menos una letra minúscula.
4. Al menos un número.
5. Al menos un carácter especial (`!@#$%&*`...).

## Flujo de la aplicación

1. El visitante se **registra** (rol cliente) o inicia sesión.
2. Al **iniciar sesión**, se crea una sesión temporal y se redirige según el rol:
   - Admin → `panel-admin.html`
   - Cliente → `panel-cliente.html`
3. Las páginas internas están **protegidas**: si no hay sesión o el rol no corresponde, se redirige.
4. El cliente compra juegos **desde el catálogo** (botón "Comprar" en cada ficha) y sube de nivel de recompensa (Aventurero → Estratega → Maestro del Dado). Su panel "Mi Cuenta" muestra el historial y las estadísticas.
5. Cualquier usuario puede **modificar su perfil** y **recuperar su contraseña**.

## Autor

Víctor González — Desarrollo Full Stack II (DSY2202), Duoc UC
