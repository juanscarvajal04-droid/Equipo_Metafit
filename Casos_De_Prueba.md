# Casos de Prueba — MetaFit

> **Documento:** Casos de prueba formales y evidencia de automatización  
> **Proyecto:** MetaFit — Sport Gym Sede Santa Rosita  
> **Rama:** `main`  
> **Fecha de generación:** 2026-12-09  
> **Rol responsable:** QA Senior  
> **Fuente de requisitos:** `Historias_de_Usuario_MetaFit.docx`  
> **Matriz de trazabilidad:** `documentacion/MATRIZ_PRUEBAS.md` (rama `rama-documentacion`)

---

## 1. Resumen ejecutivo

Se cruzaron las 15 Historias de Usuario (HU) del documento de requisitos con la suite automatizada del proyecto. Como resultado se documentaron **71 casos de prueba automatizados**, distribuidos en **7 módulos funcionales**, todos con evidencia en pruebas de backend, frontend web o aplicación móvil.

| Métrica | Resultado |
|---|---:|
| Historias de Usuario cubiertas | 15 / 15 |
| Módulos funcionales documentados | 7 |
| Casos de prueba automatizados | 71 |
| Casos con resultado PASS | 71 |
| Criterios con cobertura parcial o pendiente | Ver sección de pendientes en `MATRIZ_PRUEBAS.md` |
| Frameworks detectados | Jest (backend y móvil), Vitest (frontend web) |
| Archivos de prueba inventariados | 34 backend, 46 web, 26 móvil |

### Distribución por módulo

| Módulo | Historias de Usuario | Casos |
|---|---|---:|
| Autenticación y seguridad | HU-003, HU-005 | 11 |
| Gestión de usuarios internos | HU-001, HU-006 | 10 |
| Gestión de afiliados | HU-002, HU-004 | 9 |
| Ciclos y planes | HU-007, HU-008, HU-009 | 14 |
| Seguimiento diario y progreso | HU-010, HU-011 | 11 |
| Pagos y dashboard | HU-012, HU-013 | 7 |
| Catálogos y notificaciones | HU-014, HU-015 | 9 |
| **Total** | **15 HU** | **71** |

### Lectura de resultados

- **✅ PASS:** el criterio evaluado tiene al menos un test automatizado que ejecuta el flujo y realiza assertions sobre el resultado.
- **🟡 Parcial:** existe un test relacionado, pero no cubre todo el criterio o lo valida desde otro endpoint/módulo.
- **⚠️ Pendiente:** no se encontró un test que valide el criterio. Estos casos se listan en la matriz de trazabilidad.

> **Nota metodológica:** la cobertura de código del 100 % no equivale a cobertura del 100 % de los criterios de aceptación. La cobertura mide líneas/branches ejecutadas; este documento mide comportamiento verificable contra las HU.

---

## 2. Convenciones

- Los nombres de tests se citan textualmente tal como aparecen en el código.
- Las rutas son relativas a la raíz del repositorio.
- Cuando un criterio se valida con más de un test, se indican ambos.
- Los criterios que no cuentan con evidencia automatizada se desarrollan en la sección **“⚠️ Criterios pendientes por automatizar”** de `documentacion/MATRIZ_PRUEBAS.md`.

---

## 3. Casos de prueba

## 🔐 Módulo 1 — Autenticación y seguridad

### 🧪 Caso de Prueba: [TC-001] - Login exitoso y emisión de JWT

**Módulo:** Autenticación  
**Historia de Usuario:** HU-003 — Iniciar sesión  
**Criterio de Aceptación Evaluado:** Si las credenciales son correctas, el sistema emite un token JWT y devuelve los datos del usuario autenticado.  
**Precondiciones:** Usuario activo registrado en la base de datos con contraseña almacenada como hash bcrypt.  
**Pasos de Ejecución:**
1. Enviar `POST /login` con correo y contraseña válidos.
2. Verificar la respuesta del controlador.
3. Confirmar que se firma el JWT con `sub`, `email` y `role`.

**Resultado Esperado:** Respuesta exitosa con `accessToken` y objeto `user`; la contraseña no se devuelve ni se expone.  
**Resultado Obtenido:** ✅ PASS — Validado por el test `devuelve token y datos del usuario en login exitoso` en `backend/__tests__/dashboardAuthController.test.js`.

---

### 🧪 Caso de Prueba: [TC-002] - Credenciales inválidas con mensaje genérico

**Módulo:** Autenticación  
**Historia de Usuario:** HU-003 — Iniciar sesión  
**Criterio de Aceptación Evaluado:** Ante credenciales inválidas se muestra un mensaje genérico sin revelar si el correo existe o si la contraseña es incorrecta.  
**Precondiciones:** Usuario inexistente y usuario existente con contraseña incorrecta.  
**Pasos de Ejecución:**
1. Enviar `POST /login` con un correo no registrado.
2. Enviar `POST /login` con un correo válido y contraseña incorrecta.
3. Comparar los mensajes obtenidos.

**Resultado Esperado:** Ambos escenarios responden `401` con el mensaje `Correo o contraseña incorrectos`.  
**Resultado Obtenido:** ✅ PASS — Validado por `devuelve 401 si el usuario no existe` y `devuelve 401 si la contraseña no coincide` en `backend/__tests__/dashboardAuthController.test.js`; complementado por `muestra credenciales incorrectas y bloquea afiliados` en `frontend_web/src/views/__tests__/Login.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-003] - Bloqueo de login para cuentas Pendiente o Inactivo

**Módulo:** Autenticación  
**Historia de Usuario:** HU-003 — Iniciar sesión  
**Criterio de Aceptación Evaluado:** Solo los usuarios con estado “Activo” pueden iniciar sesión; un usuario “Pendiente” o “Inactivo” no debe autenticarse.  
**Precondiciones:** Usuario con estado `Inactivo` o `Pendiente` en base de datos.  
**Pasos de Ejecución:**
1. Enviar `POST /login` con credenciales correctas de una cuenta no activa.
2. Verificar el código HTTP y el mensaje.
3. Confirmar que no se ejecuta la comparación bcrypt.

**Resultado Esperado:** Respuesta `403` con mensaje de cuenta no activa; no se emite token.  
**Resultado Obtenido:** ✅ PASS — Validado por `devuelve 403 si la cuenta no está activa (sin comparar bcrypt)` en `backend/__tests__/dashboardAuthController.test.js`.

---

### 🧪 Caso de Prueba: [TC-004] - Validación de campos de entrada del login

**Módulo:** Autenticación  
**Historia de Usuario:** HU-003 — Iniciar sesión  
**Criterio de Aceptación Evaluado:** El sistema solicita correo y contraseña, valida el formato del correo y rechaza contraseñas inválidas o demasiado extensas.  
**Precondiciones:** Cliente web o móvil con formulario de login disponible.  
**Pasos de Ejecución:**
1. Enviar `POST /login` sin correo ni contraseña.
2. Enviar un correo con formato inválido.
3. Enviar una contraseña no string o mayor a 72 bytes.
4. Presionar login con campos vacíos en la app móvil.

**Resultado Esperado:** Respuestas `400` con mensajes claros; la app móvil muestra validación local.  
**Resultado Obtenido:** ✅ PASS — Validado por `exige correo y contraseña`, `valida formato de correo` y `rechaza contraseña no string o mayor a 72 bytes` en `backend/__tests__/dashboardAuthController.test.js`; complementado por `muestra validación si se presiona login con campos vacíos` en `movil/src/screens/__tests__/LoginScreen.test.js`.

---

### 🧪 Caso de Prueba: [TC-005] - Redirección según rol en web y móvil

**Módulo:** Autenticación  
**Historia de Usuario:** HU-003 — Iniciar sesión  
**Criterio de Aceptación Evaluado:** Tras iniciar sesión, el sistema redirige al inicio correspondiente al rol del usuario.  
**Precondiciones:** Sesión autenticada con rol Administrador, Recepcionista, Entrenador o Afiliado.  
**Pasos de Ejecución:**
1. Iniciar sesión en la web y verificar la ruta de destino.
2. Montar `HomeRedirect` con cada rol.
3. Iniciar sesión en la app móvil y verificar el stack de navegación.

**Resultado Esperado:** Cada rol es dirigido a su panel correspondiente; sin sesión se redirige a login.  
**Resultado Obtenido:** ✅ PASS — Validado por `redirige según el rol del contexto` en `frontend_web/src/components/__tests__/HomeRedirect.test.jsx`, `ruta protegida de admin renderiza AdminDashboard` en `frontend_web/src/__tests__/App.test.jsx` y `con token muestra tabs y pantallas de registro` en `movil/src/navigation/__tests__/AppNavigator.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-006] - Contraseña hasheada y token JWT firmado

**Módulo:** Autenticación  
**Historia de Usuario:** HU-003 — Iniciar sesión  
**Criterio de Aceptación Evaluado:** La contraseña nunca se manipula en claro y el token JWT se firma con el secreto configurado.  
**Precondiciones:** Variables de entorno `JWT_SECRET` configuradas.  
**Pasos de Ejecución:**
1. Ejecutar `hashPassword` con una contraseña válida.
2. Comparar la contraseña con el hash generado.
3. Firmar y verificar un token.
4. Revisar que el login invoque `signJWT`.

**Resultado Esperado:** El hash bcrypt se genera correctamente, la comparación es válida y el token se firma con el payload esperado.  
**Resultado Obtenido:** ✅ PASS — Validado por `hashPassword rechaza contraseñas vacías o mayores a 72 bytes`, `comparePassword rechaza entradas inválidas y compara hashes válidos` y `firma y verifica tokens de reseteo` en `backend/__tests__/authService.test.js`, y por `devuelve token y datos del usuario en login exitoso` en `backend/__tests__/dashboardAuthController.test.js`.

---

### 🧪 Caso de Prueba: [TC-007] - Solicitud de recuperación de contraseña

**Módulo:** Autenticación  
**Historia de Usuario:** HU-005 — Recuperar contraseña  
**Criterio de Aceptación Evaluado:** El sistema solicita el correo electrónico del usuario y valida su formato antes de iniciar la recuperación.  
**Precondiciones:** Usuario registrado; servicio de recuperación disponible.  
**Pasos de Ejecución:**
1. Abrir la pantalla de recuperación en web o móvil.
2. Enviar un correo vacío o inválido.
3. Enviar un correo válido.
4. Verificar la respuesta del backend.

**Resultado Esperado:** Correo inválido → `400`; correo válido → respuesta genérica de recuperación.  
**Resultado Obtenido:** ✅ PASS — Validado por `valida correo` en `backend/__tests__/dashboardAuthController.test.js`, `muestra el mensaje de éxito al enviar un correo válido` en `frontend_web/src/views/__tests__/RecuperarPassword.test.jsx` y `envía el correo y muestra el mensaje de éxito cuando el envío es real` en `movil/src/screens/__tests__/RecuperarPasswordScreen.test.js`.

---

### 🧪 Caso de Prueba: [TC-008] - Envío del enlace de recuperación por correo

**Módulo:** Autenticación  
**Historia de Usuario:** HU-005 — Recuperar contraseña  
**Criterio de Aceptación Evaluado:** El sistema envía el enlace de restablecimiento por correo electrónico usando Brevo o SMTP.  
**Precondiciones:** Variables de Brevo o SMTP configuradas; plantilla de recuperación disponible.  
**Pasos de Ejecución:**
1. Solicitar recuperación para un usuario existente.
2. Verificar el envío por Brevo.
3. Simular fallo de Brevo y verificar el fallback SMTP.
4. Revisar el contenido HTML/texto del correo.

**Resultado Esperado:** El correo se envía con el enlace de recuperación; si Brevo falla, se usa SMTP.  
**Resultado Obtenido:** ✅ PASS — Validado por `envía por Brevo y oculta el token` y `si Brevo falla usa SMTP como fallback` en `backend/__tests__/dashboardAuthController.test.js`; complementado por `envía html + texto y devuelve true` en `backend/__tests__/correoService.test.js`.

---

### 🧪 Caso de Prueba: [TC-009] - Restablecimiento con token válido

**Módulo:** Autenticación  
**Historia de Usuario:** HU-005 — Recuperar contraseña  
**Criterio de Aceptación Evaluado:** Con un token válido, el usuario define una nueva contraseña y el sistema la actualiza con hash.  
**Precondiciones:** Token de recuperación vigente, no usado y asociado al usuario.  
**Pasos de Ejecución:**
1. Enviar `POST /auth/reset-password` con token y nueva contraseña.
2. Verificar la transacción de actualización.
3. Confirmar que el token se marca como usado.

**Resultado Esperado:** Respuesta `200`, contraseña actualizada y token invalidado.  
**Resultado Obtenido:** ✅ PASS — Validado por `POST /auth/reset-password con token válido → 200 y actualiza contraseña` en `backend/__tests__/api.test.js` y `actualiza contraseña, marca token y hace commit` en `backend/__tests__/dashboardAuthController.test.js`; complementado por `valida longitud, coincidencia y actualiza la contraseña` en `frontend_web/src/views/__tests__/ResetPassword.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-010] - Rechazo de token usado, inválido o expirado

**Módulo:** Autenticación  
**Historia de Usuario:** HU-005 — Recuperar contraseña  
**Criterio de Aceptación Evaluado:** El token se invalida tras usarse o al caducar; con token inválido o expirado se rechaza el restablecimiento.  
**Precondiciones:** Token ya utilizado, token expirado o token con tipo incorrecto.  
**Pasos de Ejecución:**
1. Enviar un token ya utilizado.
2. Enviar un token expirado.
3. Enviar un token con tipo incorrecto.
4. Verificar el mensaje en la interfaz.

**Resultado Esperado:** Respuesta `400` con mensaje de token inválido, expirado o ya utilizado; no se actualiza la contraseña.  
**Resultado Obtenido:** ✅ PASS — Validado por `POST /auth/reset-password con token ya utilizado → 400` en `backend/__tests__/api.test.js` y por `rechaza token inválido o expirado`, `rechaza token con tipo incorrecto` y `rechaza token no vigente y hace rollback` en `backend/__tests__/dashboardAuthController.test.js`; complementado por `muestra el error devuelto por el backend` en `frontend_web/src/views/__tests__/ResetPassword.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-011] - Respuesta genérica anti-enumeración

**Módulo:** Autenticación  
**Historia de Usuario:** HU-005 — Recuperar contraseña  
**Criterio de Aceptación Evaluado:** No se revela si el correo existe; la respuesta es genérica para correos registrados y no registrados.  
**Precondiciones:** Correo existente y correo inexistente.  
**Pasos de Ejecución:**
1. Solicitar recuperación con un correo registrado.
2. Solicitar recuperación con un correo no registrado.
3. Comparar estructura y mensaje de ambas respuestas.

**Resultado Esperado:** Ambas solicitudes responden `200` con el mismo mensaje genérico; el correo inexistente no genera token.  
**Resultado Obtenido:** ✅ PASS — Validado por `POST /auth/recuperar-password con email inexistente → 200 genérico (anti-enumeración)` en `backend/__tests__/api.test.js` y `responde genérico si el usuario no existe` en `backend/__tests__/dashboardAuthController.test.js`.

---

## 👥 Módulo 2 — Gestión de usuarios internos

### 🧪 Caso de Prueba: [TC-012] - Formulario de alta de personal

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 — Registro de usuarios internos por el Administrador  
**Criterio de Aceptación Evaluado:** El sistema muestra un formulario con nombres, apellidos, correo, contraseña y rol para registrar personal.  
**Precondiciones:** Sesión autenticada con rol Administrador en la vista `GestionPersonal`.  
**Pasos de Ejecución:**
1. Abrir la vista de gestión de personal.
2. Presionar “Nuevo empleado”.
3. Verificar los campos del formulario.
4. Completar los datos y enviar.

**Resultado Esperado:** El formulario se muestra y el envío llama a `POST /usuarios` con los datos capturados.  
**Resultado Obtenido:** ✅ PASS — Validado por `renderiza la tabla y cubre creación, edición y eliminación` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-013] - Campos obligatorios del alta de personal

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 — Registro de usuarios internos por el Administrador  
**Criterio de Aceptación Evaluado:** Todos los campos del formulario son obligatorios; el backend rechaza altas incompletas.  
**Precondiciones:** Formulario de alta abierto; servicio de usuarios disponible.  
**Pasos de Ejecución:**
1. Enviar el formulario sin correo.
2. Enviar el formulario sin contraseña.
3. Invocar el servicio de creación con un objeto vacío.

**Resultado Esperado:** La UI muestra “El correo es obligatorio” / “La contraseña es obligatoria” y el servicio lanza `Todos los campos son requeridos`.  
**Resultado Obtenido:** ✅ PASS — Validado por `valida el formulario de creación y muestra el error del backend` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx` y `create exige campos y normaliza al creado` en `backend/__tests__/usuarioService.test.js`.

---

### 🧪 Caso de Prueba: [TC-014] - Correo único y traducción de duplicado

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 / HU-006 — Registro y gestión de personal  
**Criterio de Aceptación Evaluado:** El correo electrónico debe ser único; un duplicado debe rechazarse con un mensaje claro.  
**Precondiciones:** Correo ya registrado en la tabla `USUARIO`.  
**Pasos de Ejecución:**
1. Intentar crear un usuario con un correo existente.
2. Verificar el código HTTP.
3. Verificar el mensaje mostrado en la UI.

**Resultado Esperado:** Respuesta `400` y toast con el mensaje de correo duplicado.  
**Resultado Obtenido:** ✅ PASS — Validado por `create traduce validación, duplicado y error` en `backend/__tests__/backendControllers.test.js` y `valida el formulario de creación y muestra el error del backend` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-015] - Hash bcrypt y estado inicial Pendiente

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 — Registro de usuarios internos por el Administrador  
**Criterio de Aceptación Evaluado:** La contraseña se almacena con hash bcrypt y la cuenta se crea con estado “Pendiente” cuando no se indica otro estado.  
**Precondiciones:** Datos válidos de un nuevo usuario interno.  
**Pasos de Ejecución:**
1. Invocar `UsuarioModel.create` sin estado.
2. Inspeccionar los parámetros del `INSERT`.
3. Verificar el hash y el estado.

**Resultado Esperado:** El parámetro de contraseña es un hash bcrypt y el estado es `Pendiente`.  
**Resultado Obtenido:** ✅ PASS — Validado por `create hashea la contraseña y usa estado por defecto` en `backend/__tests__/usuarioModel.test.js`.

---

### 🧪 Caso de Prueba: [TC-016] - Edición y activación de cuentas de personal

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 / HU-006 — Registro y gestión de personal  
**Criterio de Aceptación Evaluado:** El Administrador puede editar una cuenta y cambiar su estado a “Activo” para habilitar el acceso.  
**Precondiciones:** Cuenta de personal existente en estado `Pendiente` o `Inactivo`.  
**Pasos de Ejecución:**
1. Abrir la edición de un empleado.
2. Modificar sus datos y guardar.
3. Cambiar el estado a `Activo` mediante `PATCH /usuarios/:id`.
4. Verificar la persistencia.

**Resultado Esperado:** La edición se guarda y el estado se actualiza en la base de datos.  
**Resultado Obtenido:** ✅ PASS — Validado por `renderiza la tabla y cubre creación, edición y eliminación` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx` y `update construye sets sólo con campos permitidos` en `backend/__tests__/usuarioModel.test.js`.

---

### 🧪 Caso de Prueba: [TC-017] - Autoprotección del administrador

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 / HU-006 — Registro y gestión de personal  
**Criterio de Aceptación Evaluado:** El Administrador no puede desactivar su propia cuenta ni cambiar su propio rol.  
**Precondiciones:** Sesión de Administrador; intención de modificar su propia cuenta.  
**Pasos de Ejecución:**
1. Intentar cambiar el estado de la propia cuenta a `Inactivo`.
2. Intentar cambiar el rol propio a `Entrenador`.
3. Verificar los mensajes de error.

**Resultado Esperado:** Ambas operaciones se rechazan con mensajes específicos y no se persisten.  
**Resultado Obtenido:** ✅ PASS — Validado por `update bloquea autodesactivación y cambio de rol` en `backend/__tests__/usuarioService.test.js` y `update y delete traducen errores de negocio` en `backend/__tests__/backendControllers.test.js`.

---

### 🧪 Caso de Prueba: [TC-018] - Listado de personal con rol y estado

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-006 — Gestionar el personal del gimnasio  
**Criterio de Aceptación Evaluado:** El sistema lista los usuarios del staff con su rol y estado.  
**Precondiciones:** Usuarios de staff registrados en la base de datos.  
**Pasos de Ejecución:**
1. Solicitar el listado de usuarios.
2. Renderizar la vista de gestión de personal.
3. Verificar nombres, roles y estados.

**Resultado Esperado:** La tabla muestra los usuarios con su rol (Recepcionista/Entrenador/Administrador) y estado.  
**Resultado Obtenido:** ✅ PASS — Validado por `listados y detalle` en `backend/__tests__/backendControllers.test.js` y `renderiza la tabla y cubre creación, edición y eliminación` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-019] - Creación de Recepcionista/Entrenador

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-006 — Gestionar el personal del gimnasio  
**Criterio de Aceptación Evaluado:** El Administrador puede crear usuarios con rol Recepcionista o Entrenador.  
**Precondiciones:** Sesión de Administrador; formulario de alta abierto.  
**Pasos de Ejecución:**
1. Crear un usuario con rol Recepcionista.
2. Crear un usuario con rol Entrenador.
3. Verificar el envío y la respuesta `201`.

**Resultado Esperado:** Ambos usuarios se crean con el rol seleccionado.  
**Resultado Obtenido:** ✅ PASS — Validado por `renderiza la tabla y cubre creación, edición y eliminación` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx` y `create traduce validación, duplicado y error` en `backend/__tests__/backendControllers.test.js`.

---

### 🧪 Caso de Prueba: [TC-020] - Notificación de personal pendiente

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-006 — Gestionar el personal del gimnasio  
**Criterio de Aceptación Evaluado:** El sistema muestra el número de personal pendiente de activación.  
**Precondiciones:** Al menos una cuenta de personal en estado `Pendiente`.  
**Pasos de Ejecución:**
1. Consultar las notificaciones del rol Administrador.
2. Verificar la notificación `personal_pendiente`.
3. Revisar el contador en el panel.

**Resultado Esperado:** La notificación incluye el tipo `personal_pendiente` y la cantidad de cuentas pendientes.  
**Resultado Obtenido:** ✅ PASS — Validado por `Administrador devuelve 3 notificaciones` en `backend/__tests__/notificacionModel.test.js` y `gestiona notificaciones, tema y clics fuera de los menús` en `frontend_web/src/components/__tests__/Header.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-021] - Mensajes claros en validaciones de personal

**Módulo:** Gestión de usuarios internos  
**Historia de Usuario:** HU-001 / HU-006 — Registro y gestión de personal  
**Criterio de Aceptación Evaluado:** El sistema muestra mensajes claros ante errores de validación, correo duplicado o autodesactivación.  
**Precondiciones:** Formulario de alta/edición abierto; backend devolviendo error.  
**Pasos de Ejecución:**
1. Enviar el formulario con campos vacíos.
2. Simular un error de correo duplicado.
3. Simular un error al guardar la edición.

**Resultado Esperado:** Se muestran toasts específicos y comprensibles para cada error.  
**Resultado Obtenido:** ✅ PASS — Validado por `valida el formulario de creación y muestra el error del backend` y `valida la edición, informa errores y cierra con teclado` en `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`.

---

## 🧑‍🤝‍🧑 Módulo 3 — Gestión de afiliados

### 🧪 Caso de Prueba: [TC-022] - Formulario estructurado de registro de afiliado

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-002 — Registro completo de afiliado por recepcionista  
**Criterio de Aceptación Evaluado:** Al presionar “Nuevo afiliado” se muestra un formulario estructurado con datos personales, contacto, información física, restricciones y objetivo/enfoque.  
**Precondiciones:** Sesión con rol Administrador o Recepcionista en `AfiliadosView`.  
**Pasos de Ejecución:**
1. Presionar “Nuevo afiliado”.
2. Recorrer los campos de las secciones del formulario.
3. Verificar que los campos aceptan valores.

**Resultado Esperado:** El formulario se despliega con las secciones y campos editables.  
**Resultado Obtenido:** ✅ PASS — Validado por `recorre todos los campos de los formularios de crear y editar` en `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-023] - Documento obligatorio y validación de campos

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-002 — Registro completo de afiliado por recepcionista  
**Criterio de Aceptación Evaluado:** El número de documento es obligatorio durante la creación y el formulario utiliza validación HTML5 para los campos requeridos.  
**Precondiciones:** Formulario de creación de afiliado abierto.  
**Pasos de Ejecución:**
1. Verificar el atributo `required` del campo Documento en creación.
2. Verificar que en edición el documento no sea obligatorio.
3. Enviar el formulario sin documento.

**Resultado Esperado:** El documento es obligatorio al crear y no editable/obligatorio al editar; el formulario bloquea el envío inválido.  
**Resultado Obtenido:** ✅ PASS — Validado por `recorre todos los campos de los formularios de crear y editar` en `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-024] - Registro transaccional USUARIO + AFILIADO

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-002 — Registro completo de afiliado por recepcionista  
**Criterio de Aceptación Evaluado:** El sistema guarda USUARIO y AFILIADO dentro de una transacción y asigna estado inicial “Activo”.  
**Precondiciones:** Datos válidos de un nuevo afiliado; conexión de base de datos disponible.  
**Pasos de Ejecución:**
1. Invocar `AfiliadoModel.create` con datos válidos.
2. Verificar el `beginTransaction`, los `INSERT` y el `commit`.
3. Simular un fallo y verificar el `rollback`.

**Resultado Esperado:** Ambas tablas se insertan en una sola transacción; ante error se revierte todo y se libera la conexión.  
**Resultado Obtenido:** ✅ PASS — Validado por `genera contraseña temporal, normaliza fecha y estado, y hace commit` y `hace rollback si falla la transacción` en `backend/__tests__/afiliadoModel.test.js`.

---

### 🧪 Caso de Prueba: [TC-025] - Contraseña temporal y correo de bienvenida

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-002 — Registro completo de afiliado por recepcionista  
**Criterio de Aceptación Evaluado:** El sistema genera la contraseña temporal `MF_{documento}@2025` y la envía en el correo de bienvenida.  
**Precondiciones:** Afiliado creado con documento válido; servicio de correo disponible.  
**Pasos de Ejecución:**
1. Crear un afiliado con documento `123`.
2. Verificar la contraseña temporal generada.
3. Verificar el envío del correo de bienvenida.
4. Revisar el HTML/texto del correo.

**Resultado Esperado:** La contraseña temporal es `MF_123@2025`, se hashea y el correo incluye las credenciales.  
**Resultado Obtenido:** ✅ PASS — Validado por `genera contraseña temporal, normaliza fecha y estado, y hace commit` en `backend/__tests__/afiliadoModel.test.js`, `create devuelve 201 y lanza bienvenida y webhook` en `backend/__tests__/afiliadoController.test.js` y `envía el correo con HTML y texto que incluyen las credenciales` en `backend/__tests__/bienvenidaService.test.js`.

---

### 🧪 Caso de Prueba: [TC-026] - Confirmación visual de registro

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-002 — Registro completo de afiliado por recepcionista  
**Criterio de Aceptación Evaluado:** Al completar el formulario, el sistema muestra un mensaje de éxito en pantalla.  
**Precondiciones:** Formulario completo con datos válidos; backend responde `201`.  
**Pasos de Ejecución:**
1. Completar los datos obligatorios.
2. Enviar el formulario.
3. Verificar el toast de éxito.

**Resultado Esperado:** Se muestra un mensaje de confirmación y el modal se cierra.  
**Resultado Obtenido:** ✅ PASS — Validado por `crea afiliado con restricción temporal y tolera error al asignarla` en `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` (mensaje observado: “Afiliado creado correctamente”).

---

### 🧪 Caso de Prueba: [TC-027] - Búsqueda y visualización del perfil

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-004 — Actualizar información del afiliado  
**Criterio de Aceptación Evaluado:** La recepcionista busca al afiliado por documento y el sistema muestra su perfil completo.  
**Precondiciones:** Afiliado registrado con documento conocido.  
**Pasos de Ejecución:**
1. Escribir el documento en el buscador.
2. Verificar la fila filtrada.
3. Abrir el detalle del afiliado.

**Resultado Esperado:** La tabla filtra por documento y el detalle muestra los datos del perfil.  
**Resultado Obtenido:** ✅ PASS — Validado por `error de carga deja la tabla vacía; error de detalle avisa; filtro por documento` en `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` y `incluye restricciones y ciclo activo` en `backend/__tests__/afiliadoModel.test.js`.

---

### 🧪 Caso de Prueba: [TC-028] - Edición de información del afiliado

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-004 — Actualizar información del afiliado  
**Criterio de Aceptación Evaluado:** Al seleccionar “Editar información” el sistema habilita los campos y guarda los cambios en la base de datos.  
**Precondiciones:** Afiliado existente; sesión con permisos de staff.  
**Pasos de Ejecución:**
1. Abrir el modal de edición.
2. Modificar nombres y restricciones médicas.
3. Guardar y verificar el `PATCH`.
4. Confirmar la actualización en la base de datos.

**Resultado Esperado:** Los campos se habilitan, el `PATCH` se envía y los cambios persisten.  
**Resultado Obtenido:** ✅ PASS — Validado por `renderiza la tabla y cubre detalle, edición, creación y eliminación` en `frontend_web/src/views/__tests__/AfiliadosView.test.jsx` y `mapea estado a estado_afiliacion y actualiza ambas tablas` en `backend/__tests__/afiliadoModel.test.js`.

---

### 🧪 Caso de Prueba: [TC-029] - Validación de correo, rangos y unicidad

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-004 — Actualizar información del afiliado  
**Criterio de Aceptación Evaluado:** El sistema valida formato, rangos y unicidad del correo antes de guardar los cambios.  
**Precondiciones:** Afiliado existente; datos de actualización con valores inválidos o correo de otro usuario.  
**Pasos de Ejecución:**
1. Enviar un correo con formato inválido.
2. Enviar un peso fuera de rango.
3. Enviar la altura en 0.
4. Intentar usar el correo de otro usuario.

**Resultado Esperado:** Cada caso responde `400` o `409` con un mensaje específico y no persiste cambios.  
**Resultado Obtenido:** ✅ PASS — Validado por `valida %j` (`test.each`) y `rechaza correo en uso por otro usuario` en `backend/__tests__/afiliadoServiceFull.test.js`; complementado por `PATCH /afiliados/me con peso fuera de rango devuelve 400` y `PATCH /afiliados/me con correo en uso por otro devuelve 409` en `backend/__tests__/faseA.test.js`.

---

### 🧪 Caso de Prueba: [TC-030] - Mensajes específicos al editar afiliado

**Módulo:** Gestión de afiliados  
**Historia de Usuario:** HU-004 — Actualizar información del afiliado  
**Criterio de Aceptación Evaluado:** El sistema muestra mensajes específicos ante errores de validación al editar.  
**Precondiciones:** Modal de edición abierto; backend devuelve error de negocio.  
**Pasos de Ejecución:**
1. Enviar una edición que el backend rechaza.
2. Verificar el toast mostrado.
3. Confirmar que el modal permanece abierto.

**Resultado Esperado:** Se muestra el mensaje recibido del backend sin cerrar el modal.  
**Resultado Obtenido:** ✅ PASS — Validado por `editar con error del servidor muestra el mensaje recibido` en `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx`.

---

## 🏋️ Módulo 4 — Ciclos y planes

### 🧪 Caso de Prueba: [TC-031] - Creación de ciclo con objetivo y fechas

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-007 — Gestionar ciclos de entrenamiento  
**Criterio de Aceptación Evaluado:** El sistema permite crear un ciclo con objetivo, fecha de inicio, fecha de fin, nivel y disponibilidad.  
**Precondiciones:** Afiliado existente; sesión de Administrador o Entrenador.  
**Pasos de Ejecución:**
1. Enviar los datos del ciclo a `POST /afiliados/ciclos`.
2. Verificar la normalización de enums y fechas.
3. Confirmar la creación en la base de datos.

**Resultado Esperado:** El ciclo se crea con los campos normalizados y se devuelve su identificador.  
**Resultado Obtenido:** ✅ PASS — Validado por `createCiclo valida campos obligatorios` y `createCiclo normaliza ENUMs y disponibilidad` en `backend/__tests__/afiliadoServiceFull.test.js`; complementado por `getCiclos y createCiclo` en `backend/__tests__/afiliadoController.test.js`.

---

### 🧪 Caso de Prueba: [TC-032] - Edición y eliminación de ciclos

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-007 — Gestionar ciclos de entrenamiento  
**Criterio de Aceptación Evaluado:** El administrador o entrenador puede editar y eliminar ciclos.  
**Precondiciones:** Ciclo existente; sesión con permisos de gestión.  
**Pasos de Ejecución:**
1. Editar las fechas o el objetivo de un ciclo.
2. Verificar la respuesta de éxito.
3. Eliminar el ciclo y confirmar la respuesta.

**Resultado Esperado:** La edición y la eliminación se ejecutan correctamente; los errores se traducen a `404`/`400`/`500`.  
**Resultado Obtenido:** ✅ PASS — Validado por `updateCiclo traduce todos los códigos` y `deleteCiclo responde éxito, 404 y 500` en `backend/__tests__/backendControllers.test.js`; complementado por `edita y elimina ciclos del historial con éxito y error` en `frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-033] - Consulta de ciclo activo e historial en móvil

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-007 — Gestionar ciclos de entrenamiento  
**Criterio de Aceptación Evaluado:** El afiliado puede consultar su ciclo activo y su historial de ciclos desde el móvil.  
**Precondiciones:** Afiliado con ciclos registrados; sesión móvil activa.  
**Pasos de Ejecución:**
1. Abrir la pantalla de rutina en la app móvil.
2. Verificar el ciclo activo.
3. Cambiar de ciclo desde el selector.
4. Consultar el historial de ciclos.

**Resultado Esperado:** El ciclo activo y el historial se muestran correctamente; el selector cambia la rutina del ciclo elegido.  
**Resultado Obtenido:** ✅ PASS — Validado por `ciclo activo con objetivo, fechas y disponibilidad` y `ciclo activo sin fecha_fin muestra Activo` en `movil/src/components/historial/__tests__/ResumenCiclo.test.jsx`; complementado por `cambia de ciclo desde el picker y usa la rutina del día` en `movil/src/screens/__tests__/MiRutinaScreen.interacciones.test.js`.

---

### 🧪 Caso de Prueba: [TC-034] - Aislamiento de ciclos por dueño

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-007 — Gestionar ciclos de entrenamiento  
**Criterio de Aceptación Evaluado:** El sistema garantiza que el afiliado solo accede a sus propios ciclos.  
**Precondiciones:** Ciclo perteneciente a otro afiliado; token de un afiliado distinto.  
**Pasos de Ejecución:**
1. Solicitar un ciclo ajeno con token de afiliado.
2. Verificar la respuesta del middleware `requireOwnCiclo`.
3. Solicitar el ciclo propio y verificar el acceso.

**Resultado Esperado:** Ciclo ajeno → `403`; ciclo propio → acceso permitido; sin token → `401`.  
**Resultado Obtenido:** ✅ PASS — Validado por `403 si el ciclo pertenece a otro usuario`, `pasa si el ciclo es del afiliado` y `exige autenticación` en `backend/__tests__/authMiddleware.test.js`.

---

### 🧪 Caso de Prueba: [TC-035] - Creación de plan de entrenamiento y push

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-008 — Asignar plan de entrenamiento  
**Criterio de Aceptación Evaluado:** El plan de entrenamiento se asocia a un ciclo y, al crearlo, el sistema notifica al afiliado mediante push.  
**Precondiciones:** Ciclo existente; sesión de Administrador o Entrenador; servicio push disponible.  
**Pasos de Ejecución:**
1. Enviar `POST /planes/entrenamiento` con `id_ciclo`.
2. Verificar la respuesta `201`.
3. Confirmar la invocación de `enviarPushAUsuarioDelCiclo`.

**Resultado Esperado:** El plan se crea y la notificación push se dispara sin bloquear la respuesta.  
**Resultado Obtenido:** ✅ PASS — Validado por `createEntrenamiento valida, crea y traduce duplicado` en `backend/__tests__/planController.test.js`; complementado por `envía el push al dueño del ciclo` en `backend/__tests__/pushService.test.js`.

---

### 🧪 Caso de Prueba: [TC-036] - Rutinas por día de la semana

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-008 — Asignar plan de entrenamiento  
**Criterio de Aceptación Evaluado:** El sistema permite agregar rutinas indicando el día de la semana.  
**Precondiciones:** Plan de entrenamiento existente.  
**Pasos de Ejecución:**
1. Crear una rutina para un día válido.
2. Intentar crear una rutina con día inválido.
3. Verificar la respuesta y la persistencia.

**Resultado Esperado:** Día válido → `201`; día inválido o duplicado → `400`.  
**Resultado Obtenido:** ✅ PASS — Validado por `createRutina valida campos, día y duplicado` en `backend/__tests__/planController.test.js`; complementado por `asigna rutina completa a un afiliado sin ciclo` en `frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-037] - Ejercicios con series, repeticiones y peso

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-008 — Asignar plan de entrenamiento  
**Criterio de Aceptación Evaluado:** El sistema permite agregar ejercicios a cada rutina con series, repeticiones y peso.  
**Precondiciones:** Rutina existente; catálogo de ejercicios disponible.  
**Pasos de Ejecución:**
1. Agregar un ejercicio con series, repeticiones y peso.
2. Verificar la respuesta `201`.
3. Editar los valores del ejercicio.
4. Verificar la actualización.

**Resultado Esperado:** El ejercicio se agrega y se actualiza correctamente; los duplicados se rechazan.  
**Resultado Obtenido:** ✅ PASS — Validado por `addEjercicio valida y traduce duplicado` y `updateEjercicio cubre cantidad, descripción, 404 y errores` en `backend/__tests__/planController.test.js`; complementado por `edita y quita un ejercicio del plan activo` en `frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-038] - Filtrado de ejercicios por restricciones

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-008 — Asignar plan de entrenamiento  
**Criterio de Aceptación Evaluado:** Los ejercicios disponibles se filtran por las restricciones médicas del afiliado.  
**Precondiciones:** Afiliado con restricciones asignadas; catálogo de ejercicios.  
**Pasos de Ejecución:**
1. Consultar `GET /afiliados/me/ejercicios-disponibles`.
2. Verificar que los ejercicios excluidos no aparezcan.
3. Abrir el selector de ejercicios en la vista de rutinas.

**Resultado Esperado:** Solo se ofrecen ejercicios compatibles con las restricciones del afiliado.  
**Resultado Obtenido:** ✅ PASS — Validado por `catálogos disponibles por afiliado` en `backend/__tests__/catalogoModel.test.js` y `GET /afiliados/me/ejercicios-disponibles devuelve ejercicios (restricciones reales)` en `backend/__tests__/fase1.test.js`; complementado por `error al cargar ejercicios disponibles del afiliado` en `frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-039] - Consulta de rutina diaria en móvil

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-008 — Asignar plan de entrenamiento  
**Criterio de Aceptación Evaluado:** El afiliado consulta su rutina del día desde el móvil según el día y el enfoque muscular.  
**Precondiciones:** Ciclo con plan de entrenamiento; sesión móvil activa.  
**Pasos de Ejecución:**
1. Abrir `MiRutinaScreen`.
2. Seleccionar un día del plan.
3. Verificar los ejercicios mostrados.
4. Consultar la rutina filtrada por grupo muscular.

**Resultado Esperado:** La rutina del día se muestra correctamente y respeta el enfoque muscular.  
**Resultado Obtenido:** ✅ PASS — Validado por `carga la rutina, refresca y cambia de ciclo` en `movil/src/screens/__tests__/MiRutinaScreen.test.js` y `GET rutina/:dia_numero con afiliado dueño del ciclo filtra por enfoque` en `backend/__tests__/faseA.test.js`.

---

### 🧪 Caso de Prueba: [TC-040] - Marcación de ejercicios completados

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-008 — Asignar plan de entrenamiento  
**Criterio de Aceptación Evaluado:** El afiliado puede marcar ejercicios como completados desde el móvil.  
**Precondiciones:** Rutina del día cargada; sesión móvil activa.  
**Pasos de Ejecución:**
1. Expandir el día de la rutina.
2. Marcar un ejercicio como completado.
3. Guardar el progreso.
4. Verificar la llamada al backend.

**Resultado Esperado:** El ejercicio se marca y el progreso se persiste correctamente.  
**Resultado Obtenido:** ✅ PASS — Validado por `expande el día, marca el ejercicio, ve el detalle y abre el registro` y `guarda el progreso y maneja el error de guardado` en `movil/src/screens/__tests__/MiRutinaScreen.interacciones.test.js`.

---

### 🧪 Caso de Prueba: [TC-041] - Creación de plan nutricional y push

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-009 — Asignar plan nutricional  
**Criterio de Aceptación Evaluado:** El plan nutricional se asocia a un ciclo y, al crearlo, el sistema notifica al afiliado mediante push.  
**Precondiciones:** Ciclo existente; sesión de Administrador o Entrenador; servicio push disponible.  
**Pasos de Ejecución:**
1. Enviar `POST /planes/nutricional` con calorías y número de comidas.
2. Verificar la respuesta `201`.
3. Confirmar la invocación de `enviarPushAUsuarioDelCiclo`.

**Resultado Esperado:** El plan se crea y la notificación push se dispara sin bloquear la respuesta.  
**Resultado Obtenido:** ✅ PASS — Validado por `createNutricional acepta alias legacy y traduce errores` en `backend/__tests__/planController.test.js`; complementado por `envía el push al dueño del ciclo` en `backend/__tests__/pushService.test.js`.

---

### 🧪 Caso de Prueba: [TC-042] - Alimentos y macronutrientes

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-009 — Asignar plan nutricional  
**Criterio de Aceptación Evaluado:** El sistema permite agregar alimentos al detalle del plan con sus macronutrientes.  
**Precondiciones:** Plan nutricional existente; catálogo de alimentos disponible.  
**Pasos de Ejecución:**
1. Agregar un alimento con cantidad y comida.
2. Verificar la respuesta `201`.
3. Verificar los macronutrientes calculados.
4. Editar la cantidad del alimento.

**Resultado Esperado:** El alimento se agrega al detalle y los macros se calculan correctamente.  
**Resultado Obtenido:** ✅ PASS — Validado por `addAlimento valida alias, duplicado y error` y `updateDetalle cubre validación, 404, duplicado y constraints` en `backend/__tests__/planController.test.js`; complementado por `clearDetalleNutricional y addAlimentoToDetalle` en `backend/__tests__/planModel.test.js` y `envía la recomendación de agua al guardar el plan` en `frontend_web/src/views/__tests__/DietasView.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-043] - Filtrado de alimentos por restricciones

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-009 — Asignar plan nutricional  
**Criterio de Aceptación Evaluado:** Los alimentos disponibles se filtran por las restricciones del afiliado.  
**Precondiciones:** Afiliado con restricciones alimentarias; catálogo de alimentos.  
**Pasos de Ejecución:**
1. Consultar `GET /afiliados/me/alimentos-disponibles`.
2. Verificar que los alimentos excluidos no aparezcan.
3. Abrir el selector de alimentos en la vista de dietas.

**Resultado Esperado:** Solo se ofrecen alimentos compatibles con las restricciones del afiliado.  
**Resultado Obtenido:** ✅ PASS — Validado por `catálogos disponibles por afiliado` en `backend/__tests__/catalogoModel.test.js` y `GET /afiliados/me/alimentos-disponibles enriquece con calorías (v_alimento_calorias)` en `backend/__tests__/fase1.test.js`; complementado por `getAlimentosFiltrados aplica max_kcal conservando calorías desconocidas` y `getAlimentosFiltrados aplica min_proteinas` en `backend/__tests__/controllersExtra.test.js`.

---

### 🧪 Caso de Prueba: [TC-044] - Consulta de dieta y registro de consumo

**Módulo:** Ciclos y planes  
**Historia de Usuario:** HU-009 — Asignar plan nutricional  
**Criterio de Aceptación Evaluado:** El afiliado consulta su dieta y marca los alimentos consumidos desde el móvil.  
**Precondiciones:** Plan nutricional asignado; sesión móvil activa.  
**Pasos de Ejecución:**
1. Abrir `MiDietaScreen`.
2. Verificar las comidas y alimentos del plan.
3. Registrar el consumo de un alimento.
4. Verificar el envío al backend.

**Resultado Esperado:** La dieta se muestra y el consumo se registra correctamente.  
**Resultado Obtenido:** ✅ PASS — Validado por `carga la dieta, refresca y cambia de ciclo` y `interactúa con agua, alimentos, registro y guardado` en `movil/src/screens/__tests__/MiDietaScreen.test.js`; complementado por `POST /afiliados/me/consumo-alimento-real calcula calorías Atwater` en `backend/__tests__/fase1.test.js`.

---

## 📈 Módulo 5 — Seguimiento diario y progreso

### 🧪 Caso de Prueba: [TC-045] - Registro de vasos de agua

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-010 — Registrar seguimiento diario  
**Criterio de Aceptación Evaluado:** El sistema permite registrar los vasos de agua del día.  
**Precondiciones:** Afiliado autenticado; plan nutricional con meta de agua.  
**Pasos de Ejecución:**
1. Registrar una cantidad de vasos de agua.
2. Verificar el upsert en `PROGRESO_DIARIO`.
3. Confirmar el mensaje devuelto.

**Resultado Esperado:** El consumo de agua se guarda o actualiza para la fecha y el afiliado autenticado.  
**Resultado Obtenido:** ✅ PASS — Validado por `saveAgua valida y delega` en `backend/__tests__/afiliadoServiceFull.test.js` y `saveAgua hace upsert y devuelve mensaje` en `backend/__tests__/seguimientoDiarioModel.test.js`; complementado por `interactúa con agua, alimentos, registro y guardado` en `movil/src/screens/__tests__/MiDietaScreen.test.js`.

---

### 🧪 Caso de Prueba: [TC-046] - Consulta de agua por fecha

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-010 — Registrar seguimiento diario  
**Criterio de Aceptación Evaluado:** El sistema permite consultar el consumo de agua de una fecha.  
**Precondiciones:** Registros de agua en una o más fechas.  
**Pasos de Ejecución:**
1. Consultar `GET /afiliados/me/agua` con una fecha.
2. Verificar los vasos y litros devueltos.
3. Consultar una fecha sin registro.

**Resultado Esperado:** Se devuelve el registro de la fecha o el valor por defecto si no existe.  
**Resultado Obtenido:** ✅ PASS — Validado por `getAgua devuelve la fila o el valor por defecto` en `backend/__tests__/seguimientoDiarioModel.test.js` y `getAguaAfiliado devuelve vasos y litros para el staff` en `backend/__tests__/afiliadoController.test.js`.

---

### 🧪 Caso de Prueba: [TC-047] - Registro de ejercicios completados del día

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-010 — Registrar seguimiento diario  
**Criterio de Aceptación Evaluado:** El sistema permite registrar los ejercicios completados del día.  
**Precondiciones:** Ciclo y rutina asignados; afiliado autenticado.  
**Pasos de Ejecución:**
1. Enviar el registro de un ejercicio con series y repeticiones.
2. Verificar la transacción y el resumen diario.
3. Intentar registrar un ciclo ajeno.

**Resultado Esperado:** El registro se guarda para el afiliado; un ciclo ajeno responde `403`.  
**Resultado Obtenido:** ✅ PASS — Validado por `saveProgresoEjercicio valida y delega` en `backend/__tests__/afiliadoServiceFull.test.js` y `POST /afiliados/me/registro-ejercicio registra y actualiza el resumen diario` en `backend/__tests__/fase1.test.js`; complementado por `envía series y repeticiones al registrar el ejercicio` en `movil/src/screens/__tests__/RegistroEjercicioScreen.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-048] - Registro de alimentos consumidos

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-010 — Registrar seguimiento diario  
**Criterio de Aceptación Evaluado:** El sistema permite registrar los alimentos consumidos del plan.  
**Precondiciones:** Plan nutricional asignado; afiliado autenticado.  
**Pasos de Ejecución:**
1. Enviar el consumo de un alimento con cantidad.
2. Verificar el cálculo de calorías y macros.
3. Consultar el historial de consumos.

**Resultado Esperado:** El consumo se registra con sus macros y queda asociado al afiliado y la fecha.  
**Resultado Obtenido:** ✅ PASS — Validado por `saveConsumoAlimento valida y delega` en `backend/__tests__/afiliadoServiceFull.test.js` y `POST /afiliados/me/consumo-alimento-real calcula calorías Atwater` en `backend/__tests__/fase1.test.js`; complementado por `envía la cantidad consumida al registrar el consumo` en `movil/src/screens/__tests__/RegistroConsumoScreen.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-049] - Historiales de agua, alimentos y ejercicios

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-010 — Registrar seguimiento diario  
**Criterio de Aceptación Evaluado:** El sistema ofrece historiales de varios días para agua, alimentos y ejercicios.  
**Precondiciones:** Registros de seguimiento en múltiples fechas.  
**Pasos de Ejecución:**
1. Consultar el historial de agua con y sin filtros.
2. Consultar el historial de consumos.
3. Consultar el historial de ejercicios.
4. Verificar la respuesta en la app móvil.

**Resultado Esperado:** Los historiales devuelven los registros filtrados por fecha y usuario.  
**Resultado Obtenido:** ✅ PASS — Validado por `getAguaHistorial sin filtros usa solo el usuario`, `getConsumoHistorial sin filtros y con filtros` y `getProgresoEjercicioHistorial combina todos los filtros` en `backend/__tests__/seguimientoDiarioModel.test.js`; complementado por `muestra historiales completos, agua, ejercicios y consumos` en `movil/src/screens/__tests__/MiProgresoScreen.test.js`.

---

### 🧪 Caso de Prueba: [TC-050] - Asociación de registros a fecha y afiliado autenticado

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-010 — Registrar seguimiento diario  
**Criterio de Aceptación Evaluado:** Cada registro queda asociado a la fecha y al afiliado autenticado.  
**Precondiciones:** Token de afiliado y peticiones a endpoints `/me`.  
**Pasos de Ejecución:**
1. Solicitar un endpoint de seguimiento sin token.
2. Solicitar el mismo endpoint con token.
3. Verificar que el controlador use `req.user.sub`.

**Resultado Esperado:** Sin token → `401`; con token → registro asociado al afiliado autenticado.  
**Resultado Obtenido:** ✅ PASS — Validado por `GET /progreso/resumen sin token devuelve 401` y `POST /afiliados/me/registro-ejercicio con ciclo ajeno devuelve 403` en `backend/__tests__/fase1.test.js`; complementado por `getMe, mis ciclos, mi progreso y restricciones` en `backend/__tests__/afiliadoController.test.js`.

---

### 🧪 Caso de Prueba: [TC-051] - Registro de medición física

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-011 — Registrar y consultar progreso físico  
**Criterio de Aceptación Evaluado:** El staff registra una medición con peso, porcentaje de grasa y medidas.  
**Precondiciones:** Afiliado con ciclo activo; sesión de Administrador o Entrenador.  
**Pasos de Ejecución:**
1. Registrar una medición con peso, grasa y medidas.
2. Verificar la delegación al modelo.
3. Confirmar la creación del registro.

**Resultado Esperado:** La medición se guarda y se asocia al afiliado y al ciclo activo.  
**Resultado Obtenido:** ✅ PASS — Validado por `createProgreso valida y delega` en `backend/__tests__/afiliadoServiceFull.test.js` y `createProgreso traduce validación y duplicado` en `backend/__tests__/afiliadoController.test.js`.

---

### 🧪 Caso de Prueba: [TC-052] - Cálculo de IMC sin almacenamiento

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-011 — Registrar y consultar progreso físico  
**Criterio de Aceptación Evaluado:** El sistema calcula el IMC a partir del peso y la estatura, sin almacenarlo.  
**Precondiciones:** Afiliado con peso y estatura registrados.  
**Pasos de Ejecución:**
1. Consultar el perfil o el progreso del afiliado.
2. Verificar el IMC calculado.
3. Probar con perfil incompleto o estatura 0.

**Resultado Esperado:** El IMC se calcula en la consulta; con datos incompletos queda en `null`.  
**Resultado Obtenido:** ✅ PASS — Validado por `perfil incompleto deja IMC null y usa fallbacks` y `si la estatura es 0 no calcula IMC` en `backend/__tests__/afiliadoServiceFull.test.js`; complementado por `PATCH /afiliados/me actualiza correo, teléfono, talla y peso (con IMC)` en `backend/__tests__/faseA.test.js`.

---

### 🧪 Caso de Prueba: [TC-053] - Consulta de progreso con IMC en móvil

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-011 — Registrar y consultar progreso físico  
**Criterio de Aceptación Evaluado:** El afiliado consulta su historial de progreso con IMC desde el móvil.  
**Precondiciones:** Historial de mediciones registrado; sesión móvil activa.  
**Pasos de Ejecución:**
1. Abrir `MiProgresoScreen`.
2. Verificar el historial de peso y medidas.
3. Confirmar el IMC mostrado.

**Resultado Esperado:** El historial y el IMC se muestran correctamente en la app móvil.  
**Resultado Obtenido:** ✅ PASS — Validado por `carga el progreso y refresca con pull-to-refresh` y `muestra historiales completos, agua, ejercicios y consumos` en `movil/src/screens/__tests__/MiProgresoScreen.test.js`; complementado por `getHistorialCiclos y getRestricciones` en `movil/src/services/__tests__/perfilService.test.js`.

---

### 🧪 Caso de Prueba: [TC-054] - Validación de peso y estatura

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-011 — Registrar y consultar progreso físico  
**Criterio de Aceptación Evaluado:** El sistema valida los campos de peso y estatura antes de persistir.  
**Precondiciones:** Datos de actualización con peso o estatura fuera de rango.  
**Pasos de Ejecución:**
1. Enviar peso menor a 20 o mayor a 300.
2. Enviar estatura en 0 o mayor a 300.
3. Verificar la respuesta.

**Resultado Esperado:** Respuesta `400` con mensaje de rango y sin persistencia.  
**Resultado Obtenido:** ✅ PASS — Validado por `valida %j` (`test.each`) en `backend/__tests__/afiliadoServiceFull.test.js` y `PATCH /afiliados/me con peso fuera de rango devuelve 400` en `backend/__tests__/faseA.test.js`.

---

### 🧪 Caso de Prueba: [TC-055] - Conservación del historial de mediciones

**Módulo:** Seguimiento diario y progreso  
**Historia de Usuario:** HU-011 — Registrar y consultar progreso físico  
**Criterio de Aceptación Evaluado:** El sistema conserva el historial de mediciones previas al registrar nuevas.  
**Precondiciones:** Afiliado con una o más mediciones previas.  
**Pasos de Ejecución:**
1. Registrar una nueva medición.
2. Consultar el historial de progreso.
3. Verificar que las mediciones anteriores siguen presentes.

**Resultado Esperado:** El historial devuelve las mediciones previas y la nueva sin sobrescribir.  
**Resultado Obtenido:** ✅ PASS — Validado por `progreso físico: listar y crear con peso legacy` en `backend/__tests__/catalogoModel.test.js`; complementado por `muestra historiales completos, agua, ejercicios y consumos` en `movil/src/screens/__tests__/MiProgresoScreen.test.js`.

---

## 💳 Módulo 6 — Pagos y dashboard

### 🧪 Caso de Prueba: [TC-056] - Registro de pago de membresía

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-012 — Registrar pagos de membresía  
**Criterio de Aceptación Evaluado:** El sistema permite registrar un pago indicando el afiliado y el valor.  
**Precondiciones:** Afiliado existente; sesión de Recepcionista o Administrador.  
**Pasos de Ejecución:**
1. Abrir el modal de registro de pago.
2. Confirmar el pago con el valor de la membresía.
3. Verificar el `POST /afiliados/:id/pagos`.
4. Confirmar la respuesta `201` y la factura.

**Resultado Esperado:** El pago se registra con su fecha, valor y usuario responsable; se dispara la factura.  
**Resultado Obtenido:** ✅ PASS — Validado por `create registra pago y dispara factura/webhook` en `backend/__tests__/backendControllers.test.js` y `muestra estados, busca y registra pago e historial` en `frontend_web/src/views/__tests__/PagosView.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-057] - Historial de pagos por afiliado

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-012 — Registrar pagos de membresía  
**Criterio de Aceptación Evaluado:** El sistema muestra el historial de pagos por afiliado.  
**Precondiciones:** Pagos registrados para un afiliado.  
**Pasos de Ejecución:**
1. Consultar `GET /afiliados/:id/pagos`.
2. Abrir el historial desde la vista de pagos.
3. Verificar la lista de pagos y sus estados.

**Resultado Esperado:** El historial devuelve los pagos del afiliado ordenados y visibles en la UI.  
**Resultado Obtenido:** ✅ PASS — Validado por `findByAfiliado y getUltimo` en `backend/__tests__/backendModels.test.js`, `consultas de pagos y métricas` en `backend/__tests__/backendControllers.test.js` y `muestra estados, busca y registra pago e historial` en `frontend_web/src/views/__tests__/PagosView.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-058] - Métricas financieras del administrador

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-012 — Registrar pagos de membresía  
**Criterio de Aceptación Evaluado:** El administrador consulta métricas de ingresos por mes, por recepcionista y total.  
**Precondiciones:** Pagos registrados en diferentes fechas y por diferentes recepcionistas.  
**Pasos de Ejecución:**
1. Consultar `GET /pagos/metricas`.
2. Verificar los agregados por mes y por recepcionista.
3. Abrir la vista de finanzas.

**Resultado Esperado:** Se devuelven ingresos por mes, pagos por recepcionista, total recaudado y últimos pagos.  
**Resultado Obtenido:** ✅ PASS — Validado por `getMetricas devuelve agregados y total numérico` en `backend/__tests__/backendModels.test.js`, `consultas de pagos y métricas` en `backend/__tests__/backendControllers.test.js` y `renderiza métricas, gráficas, filtros y últimos pagos` en `frontend_web/src/views/__tests__/FinanzasView.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-059] - Configuración del precio de membresía

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-012 — Registrar pagos de membresía  
**Criterio de Aceptación Evaluado:** El administrador puede configurar el precio de la membresía.  
**Precondiciones:** Sesión de Administrador; configuración existente o valor por defecto.  
**Pasos de Ejecución:**
1. Consultar el precio actual.
2. Actualizar el precio con un valor válido.
3. Intentar guardar valores inválidos.
4. Verificar la actualización en el dashboard.

**Resultado Esperado:** El precio se obtiene, se actualiza y los valores inválidos se rechazan.  
**Resultado Obtenido:** ✅ PASS — Validado por `configuración de precio: obtener, actualizar y validar` en `backend/__tests__/backendControllers.test.js` y `renderiza KPIs, gráficas, tabla y permite editar el precio` en `frontend_web/src/views/__tests__/AdminDashboard.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-060] - Recordatorios de pagos vencidos

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-012 — Registrar pagos de membresía  
**Criterio de Aceptación Evaluado:** El sistema genera recordatorios de pagos vencidos.  
**Precondiciones:** Pagos con fecha de vencimiento pasada y sin recordatorio previo.  
**Pasos de Ejecución:**
1. Ejecutar el cron de recordatorios.
2. Verificar el envío de correos.
3. Confirmar que se omite a quienes ya fueron recordados o no tienen correo.
4. Ejecutar el schedule horario.

**Resultado Esperado:** Se envían recordatorios solo a pagos vencidos pendientes; el cron se registra y ejecuta.  
**Resultado Obtenido:** ✅ PASS — Validado por `envía recordatorios y omite pagos sin correo o ya recordados`, `devuelve 0 si la consulta de pagos falla` y `registra el schedule horario y ejecuta la pasada` en `backend/__tests__/cronRecordatorioPagos.test.js`.

---

### 🧪 Caso de Prueba: [TC-061] - KPIs del dashboard

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-013 — Visualizar dashboard de indicadores (KPIs)  
**Criterio de Aceptación Evaluado:** El sistema muestra el total de afiliados, afiliados activos, ciclos en curso y restricciones.  
**Precondiciones:** Datos de afiliados, ciclos y restricciones en la base de datos; sesión de Administrador.  
**Pasos de Ejecución:**
1. Consultar `GET /dashboard/kpis`.
2. Verificar los valores de los KPIs.
3. Abrir el dashboard y comprobar su renderizado.

**Resultado Esperado:** Los KPIs se devuelven y se muestran en las tarjetas del dashboard.  
**Resultado Obtenido:** ✅ PASS — Validado por `responde con los KPIs` en `backend/__tests__/dashboardAuthController.test.js`, `getDashboardKPIs combina KPIs y objetivos` en `backend/__tests__/catalogoModel.test.js` y `renderiza KPIs, gráficas, tabla y permite editar el precio` en `frontend_web/src/views/__tests__/AdminDashboard.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-062] - Gráficas de distribución del dashboard

**Módulo:** Pagos y dashboard  
**Historia de Usuario:** HU-013 — Visualizar dashboard de indicadores (KPIs)  
**Criterio de Aceptación Evaluado:** El sistema presenta las gráficas de distribución calculadas en el frontend.  
**Precondiciones:** Datos de KPIs y objetivos disponibles.  
**Pasos de Ejecución:**
1. Abrir el dashboard.
2. Verificar las gráficas de distribución.
3. Probar el estado sin datos.

**Resultado Esperado:** Las gráficas se renderizan con los datos y muestran estados vacíos cuando corresponde.  
**Resultado Obtenido:** ✅ PASS — Validado por `renderiza KPIs, gráficas, tabla y permite editar el precio` y `usa el fallback de objetivos y refresca al volver a estar visible` en `frontend_web/src/views/__tests__/AdminDashboard.test.jsx`; complementado por `renderiza la gráfica con datos de peso e IMC` y `sin datos muestra el estado vacío` en `frontend_web/src/components/graficos/__tests__/graficos.test.jsx`.

---

## 📚 Módulo 7 — Catálogos y notificaciones

### 🧪 Caso de Prueba: [TC-063] - CRUD de ejercicios

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-014 — Administrar catálogos  
**Criterio de Aceptación Evaluado:** El sistema permite crear, editar y eliminar ejercicios.  
**Precondiciones:** Sesión de Administrador o Entrenador; catálogo de ejercicios.  
**Pasos de Ejecución:**
1. Crear un ejercicio.
2. Editarlo.
3. Eliminarlo.
4. Verificar las respuestas y los errores de duplicado/referencia.

**Resultado Esperado:** El CRUD se ejecuta correctamente y los errores se traducen a `400`/`404`/`409`.  
**Resultado Obtenido:** ✅ PASS — Validado por `ejercicios: listar, crear, actualizar y borrar` y `ejercicios: validaciones, 404, duplicado, referencia y error` en `backend/__tests__/backendControllers.test.js`; complementado por `crea un ejercicio nuevo y valida el nombre obligatorio` en `frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-064] - CRUD de alimentos

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-014 — Administrar catálogos  
**Criterio de Aceptación Evaluado:** El sistema permite crear, editar y eliminar alimentos.  
**Precondiciones:** Sesión de Administrador o Entrenador; catálogo de alimentos.  
**Pasos de Ejecución:**
1. Crear un alimento.
2. Editarlo.
3. Eliminarlo.
4. Verificar los errores de conflicto.

**Resultado Esperado:** El CRUD se ejecuta correctamente y los conflictos se informan en la UI.  
**Resultado Obtenido:** ✅ PASS — Validado por `alimentos: CRUD y errores` en `backend/__tests__/backendControllers.test.js` y `CRUD de alimentos` en `backend/__tests__/catalogoModel.test.js`; complementado por `crea un alimento nuevo y valida el nombre obligatorio` y `elimina un alimento y maneja el conflicto 409` en `frontend_web/src/views/__tests__/DietasView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-065] - Catálogo de restricciones y asignación a afiliados

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-014 — Administrar catálogos  
**Criterio de Aceptación Evaluado:** El administrador puede gestionar el catálogo de restricciones y asignarlas a los afiliados.  
**Precondiciones:** Sesión de Administrador; afiliado y restricciones existentes.  
**Pasos de Ejecución:**
1. Listar el catálogo de restricciones.
2. Crear, editar y eliminar una restricción.
3. Asignar una restricción a un afiliado.
4. Removerla.

**Resultado Esperado:** El catálogo se gestiona y las asignaciones se reflejan en el afiliado.  
**Resultado Obtenido:** ✅ PASS — Validado por `restricciones: listar, crear, actualizar y borrar` en `backend/__tests__/backendControllers.test.js`, `CRUD de restricciones` y `restricciones por afiliado: listar, agregar y quitar` en `backend/__tests__/catalogoModel.test.js`; complementado por `asigna y remueve restricciones desde el detalle (refresco sin cerrar)` en `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-066] - Catálogos filtrados por restricciones

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-014 — Administrar catálogos  
**Criterio de Aceptación Evaluado:** El sistema ofrece los ejercicios y alimentos disponibles según las restricciones del afiliado.  
**Precondiciones:** Afiliado con restricciones; catálogos base cargados.  
**Pasos de Ejecución:**
1. Consultar los catálogos disponibles del afiliado.
2. Verificar que se excluyan los elementos restringidos.
3. Aplicar filtros de calorías o proteínas.

**Resultado Esperado:** Los catálogos solo incluyen elementos compatibles y respetan los filtros.  
**Resultado Obtenido:** ✅ PASS — Validado por `catálogos disponibles por afiliado` en `backend/__tests__/catalogoModel.test.js`, `catálogos disponibles devuelven los datos filtrados` en `backend/__tests__/controllersExtra.test.js` y `GET /afiliados/me/ejercicios-disponibles devuelve ejercicios (restricciones reales)` en `backend/__tests__/fase1.test.js`.

---

### 🧪 Caso de Prueba: [TC-067] - Seguridad de escritura del catálogo de restricciones

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-014 — Administrar catálogos  
**Criterio de Aceptación Evaluado:** La escritura del catálogo de restricciones está reservada al Administrador.  
**Precondiciones:** Usuarios con roles Administrador, Entrenador y sin token.  
**Pasos de Ejecución:**
1. Intentar crear una restricción sin token.
2. Intentar crearla con rol no administrador.
3. Crearla con rol Administrador.

**Resultado Esperado:** Sin token → `401`; rol no admin → `403`; Administrador → creación exitosa.  
**Resultado Obtenido:** ✅ PASS — Validado por `POST /catalogo/restricciones sin token devuelve 401`, `POST /catalogo/restricciones con rol no admin devuelve 403` y `POST /catalogo/restricciones con admin crea y devuelve id` en `backend/__tests__/fase2.test.js`.

---

### 🧪 Caso de Prueba: [TC-068] - Registro del token push

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-015 — Recibir notificaciones  
**Criterio de Aceptación Evaluado:** El sistema registra el token push del dispositivo al iniciar sesión.  
**Precondiciones:** Usuario autenticado en la app móvil; token de Expo disponible.  
**Pasos de Ejecución:**
1. Iniciar sesión en la app móvil.
2. Solicitar el token de notificaciones.
3. Enviar el token a `PUT /usuarios/me/push-token`.
4. Simular un fallo de red.

**Resultado Esperado:** El token se registra en el backend; un fallo de red no bloquea la sesión.  
**Resultado Obtenido:** ✅ PASS — Validado por `guarda el token directamente` y `auto-sana la columna si no existe y reintenta` en `backend/__tests__/usuarioService.test.js`, `update, push token y delete` en `backend/__tests__/backendControllers.test.js` y `registra el token en el backend e ignora el error de red` en `movil/src/services/__tests__/notifications.test.js`.

---

### 🧪 Caso de Prueba: [TC-069] - Push al crear un plan

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-015 — Recibir notificaciones  
**Criterio de Aceptación Evaluado:** El sistema envía notificaciones push al afiliado cuando se crea un plan de entrenamiento o nutricional.  
**Precondiciones:** Ciclo con afiliado y push token registrado; creación de plan.  
**Pasos de Ejecución:**
1. Crear un plan de entrenamiento.
2. Crear un plan nutricional.
3. Verificar la invocación del servicio push.
4. Simular que el afiliado no tiene token.

**Resultado Esperado:** El push se envía al dueño del ciclo; si no hay token, el servicio devuelve un resultado controlado sin romper la creación.  
**Resultado Obtenido:** ✅ PASS — Validado por `createEntrenamiento valida, crea y traduce duplicado` y `createNutricional acepta alias legacy y traduce errores` en `backend/__tests__/planController.test.js`; complementado por `envía el push al dueño del ciclo` y `devuelve reason si el usuario no tiene push_token` en `backend/__tests__/pushService.test.js`.

---

### 🧪 Caso de Prueba: [TC-070] - Notificación de personal pendiente

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-015 — Recibir notificaciones  
**Criterio de Aceptación Evaluado:** El sistema notifica al administrador cuando hay personal pendiente de activación.  
**Precondiciones:** Cuenta de personal en estado `Pendiente`.  
**Pasos de Ejecución:**
1. Consultar las notificaciones del Administrador.
2. Verificar la notificación `personal_pendiente`.
3. Abrir el panel de notificaciones.

**Resultado Esperado:** El Administrador ve la notificación con el número de cuentas pendientes.  
**Resultado Obtenido:** ✅ PASS — Validado por `Administrador devuelve 3 notificaciones` en `backend/__tests__/notificacionModel.test.js` y `gestiona notificaciones, tema y clics fuera de los menús` en `frontend_web/src/components/__tests__/Header.test.jsx`.

---

### 🧪 Caso de Prueba: [TC-071] - Consulta de notificaciones en el panel

**Módulo:** Catálogos y notificaciones  
**Historia de Usuario:** HU-015 — Recibir notificaciones  
**Criterio de Aceptación Evaluado:** El usuario consulta sus notificaciones desde el panel según su rol.  
**Precondiciones:** Sesión autenticada con rol Administrador, Recepcionista o Entrenador.  
**Pasos de Ejecución:**
1. Consultar `GET /notificaciones`.
2. Verificar las notificaciones devueltas para el rol.
3. Abrir el panel en la web y comprobar el renderizado.

**Resultado Esperado:** Las notificaciones se devuelven y se muestran en el panel; sin token → `401`.  
**Resultado Obtenido:** ✅ PASS — Validado por `devuelve las notificaciones del rol` en `backend/__tests__/controllersExtra.test.js`, `GET /notificaciones como admin devuelve 200 y un array` y `GET /notificaciones sin token devuelve 401` en `backend/__tests__/api.test.js`; complementado por `gestiona notificaciones, tema y clics fuera de los menús` en `frontend_web/src/components/__tests__/Header.test.jsx`.

---

## 4. Criterios fuera del alcance de este documento

Los siguientes criterios no tienen un caso PASS en este documento porque su evidencia es parcial o inexistente. Se detallan con su estado, observación y acción recomendada en la sección **“⚠️ Criterios pendientes por automatizar”** de `documentacion/MATRIZ_PRUEBAS.md`:

- Rol Administrador no asignable desde el formulario de alta de personal (HU-001).
- Validación de formato de correo en el alta de personal (HU-001).
- Cobertura de integración de `requireAdmin` sobre las rutas `/usuarios` (HU-001/HU-006).
- Peso y porcentaje de grasa en el formulario inicial de afiliado (HU-002).
- Validación por campo y unicidad específica de documento/correo en la creación de afiliado (HU-002).
- Vigencia exacta de 8 horas del JWT y rate limit de login (HU-003).
- Búsqueda por correo, validación del `PATCH /afiliados/:id` y marca de ajuste físico (HU-004).
- Envío de correo de recuperación sin bloquear la respuesta (HU-005).
- Unicidad y solapamiento de fechas de ciclos (HU-007).
- Preservación explícita de `DETALLE_NUTRICIONAL` al actualizar el plan (HU-009).
- Integridad de un registro por elemento/fecha en ejercicios y consumos (HU-010).
- Registro de pagos con usuario responsable y rendimiento de métricas (HU-012).
- Acceso al dashboard y consulta agregada única (HU-013).
- Aislamiento de notificaciones por usuario individual (HU-015).

---

## 5. Trazabilidad y mantenimiento

- **Rama de este documento:** `main`.
- **Documento complementario:** `documentacion/MATRIZ_PRUEBAS.md` en `rama-documentacion`.
- **Fuente de verdad de requisitos:** `Historias_de_Usuario_MetaFit.docx`.
- **Comando backend:** `npm test` dentro de `backend/`.
- **Comando frontend web:** `npm test` dentro de `frontend_web/`.
- **Comando móvil:** `npm test` dentro de `movil/`.

> Este documento no modifica código fuente ni configuración de la aplicación. Su alcance es exclusivamente documental (`.md`).
