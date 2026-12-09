# Matriz de Trazabilidad de Pruebas — MetaFit

> **Documento:** Matriz de trazabilidad entre Historias de Usuario, criterios de aceptación y tests automatizados  
> **Proyecto:** MetaFit — Sport Gym Sede Santa Rosita  
> **Rama:** `rama-documentacion`  
> **Fecha de generación:** 2026-12-09  
> **Rol responsable:** QA Senior  
> **Documento complementario:** `Casos_De_Prueba.md` (rama `main`)  
> **Fuente de requisitos:** `Historias_de_Usuario_MetaFit.docx`

---

## 1. Resumen de trazabilidad

| Métrica | Resultado |
|---|---:|
| Historias de Usuario analizadas | 15 |
| Casos de prueba automatizados documentados | 71 |
| Casos con evidencia PASS | 71 |
| Casos fallidos detectados en la documentación | 0 |
| Criterios con cobertura parcial o pendiente | 24 |
| Requisitos no funcionales sin prueba automatizada directa | 10 |
| Hallazgos de coherencia HU ↔ implementación/tests | 5 |

### Cómo leer el estado

| Estado | Significado |
|---|---|
| ✅ PASS | El criterio tiene un test que ejecuta el flujo y realiza assertions sobre el resultado. |
| 🟡 Parcial | Existe evidencia relacionada, pero no cubre todo el criterio o lo valida desde otro endpoint/módulo. |
| ⚠️ Pendiente | No se encontró un test automatizado que valide el criterio. |
| 🔎 Hallazgo | La implementación o el test presenta una diferencia respecto de la HU que requiere decisión o corrección. |

> **Alcance:** la matriz cruza los criterios funcionales y los RNF verificables con la suite existente. No se ejecutaron pruebas manuales, de carga ni de disponibilidad en esta sesión. La cobertura de código no se usa como sinónimo de cobertura de criterios.

---

## 2. Matriz de trazabilidad

### 🔐 Autenticación y seguridad — HU-003, HU-005

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-001 | HU-003 | Login exitoso: emisión de JWT y datos del usuario autenticado | `backend/__tests__/dashboardAuthController.test.js` | ✅ PASS |
| TC-002 | HU-003 | Credenciales inválidas con mensaje genérico, sin revelar si el correo existe | `backend/__tests__/dashboardAuthController.test.js`<br>`frontend_web/src/views/__tests__/Login.test.jsx` | ✅ PASS |
| TC-003 | HU-003 | Bloqueo de login para cuentas Pendiente o Inactivo | `backend/__tests__/dashboardAuthController.test.js` | ✅ PASS |
| TC-004 | HU-003 | Validación de correo, contraseña y formato en el login | `backend/__tests__/dashboardAuthController.test.js`<br>`movil/src/screens/__tests__/LoginScreen.test.js` | ✅ PASS |
| TC-005 | HU-003 | Redirección al panel correspondiente según el rol, en web y móvil | `frontend_web/src/components/__tests__/HomeRedirect.test.jsx`<br>`frontend_web/src/__tests__/App.test.jsx`<br>`movil/src/navigation/__tests__/AppNavigator.test.jsx` | ✅ PASS |
| TC-006 | HU-003 | Contraseña hasheada con bcrypt y JWT firmado con el secreto configurado | `backend/__tests__/authService.test.js`<br>`backend/__tests__/dashboardAuthController.test.js` | ✅ PASS |
| TC-007 | HU-005 | Solicitud de recuperación y validación del correo electrónico | `backend/__tests__/dashboardAuthController.test.js`<br>`frontend_web/src/views/__tests__/RecuperarPassword.test.jsx`<br>`movil/src/screens/__tests__/RecuperarPasswordScreen.test.js` | ✅ PASS |
| TC-008 | HU-005 | Envío del enlace de recuperación por Brevo o SMTP | `backend/__tests__/dashboardAuthController.test.js`<br>`backend/__tests__/correoService.test.js` | ✅ PASS |
| TC-009 | HU-005 | Restablecimiento de contraseña con token válido y marcación de uso | `backend/__tests__/api.test.js`<br>`backend/__tests__/dashboardAuthController.test.js`<br>`frontend_web/src/views/__tests__/ResetPassword.test.jsx` | ✅ PASS |
| TC-010 | HU-005 | Rechazo de token usado, inválido o expirado | `backend/__tests__/api.test.js`<br>`backend/__tests__/dashboardAuthController.test.js`<br>`frontend_web/src/views/__tests__/ResetPassword.test.jsx` | ✅ PASS |
| TC-011 | HU-005 | Respuesta genérica anti-enumeración para correos existentes y no existentes | `backend/__tests__/api.test.js`<br>`backend/__tests__/dashboardAuthController.test.js` | ✅ PASS |

### 👥 Gestión de usuarios internos — HU-001, HU-006

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-012 | HU-001 | Formulario de alta de personal con nombres, apellidos, correo, contraseña y rol | `frontend_web/src/views/__tests__/GestionPersonal.test.jsx` | ✅ PASS |
| TC-013 | HU-001 | Campos obligatorios del alta y rechazo de registros incompletos | `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`<br>`backend/__tests__/usuarioService.test.js` | ✅ PASS |
| TC-014 | HU-001 / HU-006 | Correo único y traducción del error de duplicado | `backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/GestionPersonal.test.jsx` | ✅ PASS |
| TC-015 | HU-001 | Contraseña con hash bcrypt y estado inicial Pendiente | `backend/__tests__/usuarioModel.test.js` | ✅ PASS |
| TC-016 | HU-001 / HU-006 | Edición y activación de cuentas de personal | `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`<br>`backend/__tests__/usuarioModel.test.js` | ✅ PASS |
| TC-017 | HU-001 / HU-006 | El Administrador no puede desactivar su cuenta ni cambiar su propio rol | `backend/__tests__/usuarioService.test.js`<br>`backend/__tests__/backendControllers.test.js` | ✅ PASS |
| TC-018 | HU-006 | Listado de personal con rol y estado | `backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/GestionPersonal.test.jsx` | ✅ PASS |
| TC-019 | HU-006 | Creación de usuarios con rol Recepcionista o Entrenador | `frontend_web/src/views/__tests__/GestionPersonal.test.jsx`<br>`backend/__tests__/backendControllers.test.js` | ✅ PASS |
| TC-020 | HU-006 | Notificación de personal pendiente de activación | `backend/__tests__/notificacionModel.test.js`<br>`frontend_web/src/components/__tests__/Header.test.jsx` | ✅ PASS |
| TC-021 | HU-001 / HU-006 | Mensajes claros ante validaciones, duplicados y errores de edición | `frontend_web/src/views/__tests__/GestionPersonal.test.jsx` | ✅ PASS |

### 🧑‍🤝‍🧑 Gestión de afiliados — HU-002, HU-004

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-022 | HU-002 | Formulario estructurado de registro con datos personales, contacto, información física y enfoque | `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` | ✅ PASS |
| TC-023 | HU-002 | Documento obligatorio al crear y validación HTML5 de campos requeridos | `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` | ✅ PASS |
| TC-024 | HU-002 | Registro transaccional USUARIO + AFILIADO con rollback ante error | `backend/__tests__/afiliadoModel.test.js` | ✅ PASS |
| TC-025 | HU-002 | Contraseña temporal `MF_{documento}@2025` y correo de bienvenida | `backend/__tests__/afiliadoModel.test.js`<br>`backend/__tests__/afiliadoController.test.js`<br>`backend/__tests__/bienvenidaService.test.js` | ✅ PASS |
| TC-026 | HU-002 | Confirmación visual del registro de afiliado | `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` | ✅ PASS |
| TC-027 | HU-004 | Búsqueda por documento y visualización del perfil completo | `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx`<br>`backend/__tests__/afiliadoModel.test.js` | ✅ PASS |
| TC-028 | HU-004 | Edición de información del afiliado y persistencia de cambios | `frontend_web/src/views/__tests__/AfiliadosView.test.jsx`<br>`backend/__tests__/afiliadoModel.test.js` | ✅ PASS |
| TC-029 | HU-004 | Validación de correo, rangos de peso/estatura y unicidad | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/faseA.test.js` | ✅ PASS |
| TC-030 | HU-004 | Mensajes específicos ante errores de edición | `frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` | ✅ PASS |

### 🏋️ Ciclos y planes — HU-007, HU-008, HU-009

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-031 | HU-007 | Creación de ciclo con objetivo, fechas, nivel y disponibilidad | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/afiliadoController.test.js` | ✅ PASS |
| TC-032 | HU-007 | Edición y eliminación de ciclos con traducción de errores | `backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx` | ✅ PASS |
| TC-033 | HU-007 | Consulta del ciclo activo e historial desde el móvil | `movil/src/components/historial/__tests__/ResumenCiclo.test.jsx`<br>`movil/src/screens/__tests__/MiRutinaScreen.interacciones.test.js` | ✅ PASS |
| TC-034 | HU-007 | Aislamiento de ciclos: el afiliado solo accede a los propios | `backend/__tests__/authMiddleware.test.js` | ✅ PASS |
| TC-035 | HU-008 | Creación de plan de entrenamiento asociado a ciclo y push al afiliado | `backend/__tests__/planController.test.js`<br>`backend/__tests__/pushService.test.js` | ✅ PASS |
| TC-036 | HU-008 | Rutinas indicando el día de la semana | `backend/__tests__/planController.test.js`<br>`frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx` | ✅ PASS |
| TC-037 | HU-008 | Ejercicios con series, repeticiones y peso | `backend/__tests__/planController.test.js`<br>`frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx` | ✅ PASS |
| TC-038 | HU-008 | Filtrado de ejercicios disponibles por restricciones médicas | `backend/__tests__/catalogoModel.test.js`<br>`backend/__tests__/fase1.test.js`<br>`frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx` | ✅ PASS |
| TC-039 | HU-008 | Consulta de la rutina del día en el móvil | `movil/src/screens/__tests__/MiRutinaScreen.test.js`<br>`backend/__tests__/faseA.test.js` | ✅ PASS |
| TC-040 | HU-008 | Marcación de ejercicios completados desde el móvil | `movil/src/screens/__tests__/MiRutinaScreen.interacciones.test.js` | ✅ PASS |
| TC-041 | HU-009 | Creación de plan nutricional asociado a ciclo y push al afiliado | `backend/__tests__/planController.test.js`<br>`backend/__tests__/pushService.test.js` | ✅ PASS |
| TC-042 | HU-009 | Alimentos y macronutrientes en el detalle del plan | `backend/__tests__/planController.test.js`<br>`backend/__tests__/planModel.test.js`<br>`frontend_web/src/views/__tests__/DietasView.test.jsx` | ✅ PASS |
| TC-043 | HU-009 | Filtrado de alimentos disponibles por restricciones | `backend/__tests__/catalogoModel.test.js`<br>`backend/__tests__/fase1.test.js`<br>`backend/__tests__/controllersExtra.test.js` | ✅ PASS |
| TC-044 | HU-009 | Consulta de la dieta y registro de consumo desde el móvil | `movil/src/screens/__tests__/MiDietaScreen.test.js`<br>`backend/__tests__/fase1.test.js` | ✅ PASS |

### 📈 Seguimiento diario y progreso — HU-010, HU-011

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-045 | HU-010 | Registro de vasos de agua del día | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/seguimientoDiarioModel.test.js`<br>`movil/src/screens/__tests__/MiDietaScreen.test.js` | ✅ PASS |
| TC-046 | HU-010 | Consulta del consumo de agua por fecha | `backend/__tests__/seguimientoDiarioModel.test.js`<br>`backend/__tests__/afiliadoController.test.js` | ✅ PASS |
| TC-047 | HU-010 | Registro de ejercicios completados del día | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/fase1.test.js`<br>`movil/src/screens/__tests__/RegistroEjercicioScreen.test.jsx` | ✅ PASS |
| TC-048 | HU-010 | Registro de alimentos consumidos con cálculo de macros | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/fase1.test.js`<br>`movil/src/screens/__tests__/RegistroConsumoScreen.test.jsx` | ✅ PASS |
| TC-049 | HU-010 | Historiales de agua, consumos y ejercicios | `backend/__tests__/seguimientoDiarioModel.test.js`<br>`movil/src/screens/__tests__/MiProgresoScreen.test.js` | ✅ PASS |
| TC-050 | HU-010 | Asociación de registros a fecha y afiliado autenticado | `backend/__tests__/fase1.test.js`<br>`backend/__tests__/afiliadoController.test.js` | ✅ PASS |
| TC-051 | HU-011 | Registro de medición física con peso, grasa y medidas | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/afiliadoController.test.js` | ✅ PASS |
| TC-052 | HU-011 | Cálculo de IMC sin almacenamiento | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/faseA.test.js` | ✅ PASS |
| TC-053 | HU-011 | Consulta del progreso con IMC desde el móvil | `movil/src/screens/__tests__/MiProgresoScreen.test.js`<br>`movil/src/services/__tests__/perfilService.test.js` | ✅ PASS |
| TC-054 | HU-011 | Validación de peso y estatura | `backend/__tests__/afiliadoServiceFull.test.js`<br>`backend/__tests__/faseA.test.js` | ✅ PASS |
| TC-055 | HU-011 | Conservación del historial de mediciones | `backend/__tests__/catalogoModel.test.js`<br>`movil/src/screens/__tests__/MiProgresoScreen.test.js` | ✅ PASS |

### 💳 Pagos y dashboard — HU-012, HU-013

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-056 | HU-012 | Registro de pago de membresía con fecha, valor y factura | `backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/PagosView.test.jsx` | ✅ PASS |
| TC-057 | HU-012 | Historial de pagos por afiliado | `backend/__tests__/backendModels.test.js`<br>`backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/PagosView.test.jsx` | ✅ PASS |
| TC-058 | HU-012 | Métricas financieras: ingresos por mes, por recepcionista y total | `backend/__tests__/backendModels.test.js`<br>`backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/FinanzasView.test.jsx` | ✅ PASS |
| TC-059 | HU-012 | Configuración del precio de la membresía | `backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/AdminDashboard.test.jsx` | ✅ PASS |
| TC-060 | HU-012 | Recordatorios automáticos de pagos vencidos | `backend/__tests__/cronRecordatorioPagos.test.js` | ✅ PASS |
| TC-061 | HU-013 | KPIs del dashboard: afiliados, activos, ciclos y restricciones | `backend/__tests__/dashboardAuthController.test.js`<br>`backend/__tests__/catalogoModel.test.js`<br>`frontend_web/src/views/__tests__/AdminDashboard.test.jsx` | ✅ PASS |
| TC-062 | HU-013 | Gráficas de distribución del dashboard y estados vacíos | `frontend_web/src/views/__tests__/AdminDashboard.test.jsx`<br>`frontend_web/src/components/graficos/__tests__/graficos.test.jsx` | ✅ PASS |

### 📚 Catálogos y notificaciones — HU-014, HU-015

| ID Caso | Historia de Usuario | Criterio | Archivo de Test | Estado |
|---|---|---|---|---|
| TC-063 | HU-014 | CRUD de ejercicios | `backend/__tests__/backendControllers.test.js`<br>`frontend_web/src/views/__tests__/RutinasView.interacciones.test.jsx` | ✅ PASS |
| TC-064 | HU-014 | CRUD de alimentos | `backend/__tests__/backendControllers.test.js`<br>`backend/__tests__/catalogoModel.test.js`<br>`frontend_web/src/views/__tests__/DietasView.interacciones.test.jsx` | ✅ PASS |
| TC-065 | HU-014 | Catálogo de restricciones y asignación a afiliados | `backend/__tests__/backendControllers.test.js`<br>`backend/__tests__/catalogoModel.test.js`<br>`frontend_web/src/views/__tests__/AfiliadosView.interacciones.test.jsx` | ✅ PASS |
| TC-066 | HU-014 | Catálogos de ejercicios y alimentos filtrados por restricciones | `backend/__tests__/catalogoModel.test.js`<br>`backend/__tests__/controllersExtra.test.js`<br>`backend/__tests__/fase1.test.js` | ✅ PASS |
| TC-067 | HU-014 | Escritura del catálogo de restricciones reservada al Administrador | `backend/__tests__/fase2.test.js` | ✅ PASS |
| TC-068 | HU-015 | Registro del token push al iniciar sesión | `backend/__tests__/usuarioService.test.js`<br>`backend/__tests__/backendControllers.test.js`<br>`movil/src/services/__tests__/notifications.test.js` | ✅ PASS |
| TC-069 | HU-015 | Push al afiliado al crear un plan de entrenamiento o nutricional | `backend/__tests__/planController.test.js`<br>`backend/__tests__/pushService.test.js` | ✅ PASS |
| TC-070 | HU-015 | Notificación al Administrador cuando hay personal pendiente | `backend/__tests__/notificacionModel.test.js`<br>`frontend_web/src/components/__tests__/Header.test.jsx` | ✅ PASS |
| TC-071 | HU-015 | Consulta de notificaciones en el panel según el rol | `backend/__tests__/controllersExtra.test.js`<br>`backend/__tests__/api.test.js`<br>`frontend_web/src/components/__tests__/Header.test.jsx` | ✅ PASS |

---

## 3. Cobertura por Historia de Usuario

| Historia de Usuario | Casos asociados | Estado general |
|---|---|---|
| HU-001 — Registro de usuarios internos | TC-012, TC-013, TC-014, TC-015, TC-016, TC-017, TC-021 | ✅ Cubierta |
| HU-002 — Registro completo de afiliado | TC-022, TC-023, TC-024, TC-025, TC-026 | ✅ Cubierta |
| HU-003 — Iniciar sesión | TC-001, TC-002, TC-003, TC-004, TC-005, TC-006 | ✅ Cubierta |
| HU-004 — Actualizar información del afiliado | TC-027, TC-028, TC-029, TC-030 | ✅ Cubierta |
| HU-005 — Recuperar contraseña | TC-007, TC-008, TC-009, TC-010, TC-011 | ✅ Cubierta |
| HU-006 — Gestionar el personal del gimnasio | TC-014, TC-016, TC-017, TC-018, TC-019, TC-020, TC-021 | ✅ Cubierta |
| HU-007 — Gestionar ciclos de entrenamiento | TC-031, TC-032, TC-033, TC-034 | ✅ Cubierta |
| HU-008 — Asignar plan de entrenamiento | TC-035, TC-036, TC-037, TC-038, TC-039, TC-040 | ✅ Cubierta |
| HU-009 — Asignar plan nutricional | TC-041, TC-042, TC-043, TC-044 | ✅ Cubierta |
| HU-010 — Registrar seguimiento diario | TC-045, TC-046, TC-047, TC-048, TC-049, TC-050 | ✅ Cubierta |
| HU-011 — Registrar y consultar progreso físico | TC-051, TC-052, TC-053, TC-054, TC-055 | ✅ Cubierta |
| HU-012 — Registrar pagos de membresía | TC-056, TC-057, TC-058, TC-059, TC-060 | ✅ Cubierta |
| HU-013 — Visualizar dashboard de KPIs | TC-061, TC-062 | ✅ Cubierta |
| HU-014 — Administrar catálogos | TC-063, TC-064, TC-065, TC-066, TC-067 | ✅ Cubierta |
| HU-015 — Recibir notificaciones | TC-068, TC-069, TC-070, TC-071 | ✅ Cubierta |

---

## 4. ⚠️ Criterios pendientes por automatizar

Los siguientes criterios no cuentan con un caso PASS directo. Se clasifican como **parciales** cuando existe evidencia relacionada y como **pendientes** cuando no se encontró ningún test que los valide.

| ID | Historia de Usuario | Criterio pendiente o parcial | Evidencia actual | Estado | Acción recomendada |
|---|---|---|---|---|---|
| PEND-001 | HU-001 | El rol Administrador no se asigna desde el formulario de alta de personal | `GestionPersonal.jsx` incluye `Admin` en `ROLES`; ningún test verifica su ausencia | 🔎 Hallazgo | Restringir opciones a Recepcionista/Entrenador y agregar test de ausencia |
| PEND-002 | HU-001 | Validación de formato de correo en el alta de personal | `usuarioService.create` solo exige que el correo no esté vacío; no hay test de formato | ⚠️ Pendiente | Agregar validación de formato y test unitario/integración |
| PEND-003 | HU-001 / HU-006 | Solo el Administrador puede crear y activar cuentas de personal | `requireAdmin` está probado como middleware, pero no hay test de integración sobre `/usuarios` | 🟡 Parcial | Test de integración: sin token 401, rol no admin 403, admin 201 |
| PEND-004 | HU-002 | Unicidad del documento del afiliado | Solo se traduce `ER_DUP_ENTRY` de forma genérica; no hay test específico de documento duplicado | 🟡 Parcial | Test de creación con documento duplicado |
| PEND-005 | HU-002 | Unicidad del correo en la creación del afiliado | La unicidad de correo se prueba en actualización de perfil, no en creación | 🟡 Parcial | Test de creación con correo duplicado |
| PEND-006 | HU-002 | Peso inicial y porcentaje de grasa en el formulario de registro | El formulario de creación no incluye esos campos; el test de “todos los campos” no los cubre | 🔎 Hallazgo | Agregar campos al formulario o ajustar el alcance de la HU |
| PEND-007 | HU-002 | Mensajes de error por campo en el registro de afiliado | La UI usa validación HTML5 y toasts generales; no hay test por campo | ⚠️ Pendiente | Agregar validaciones y tests por campo |
| PEND-008 | HU-003 | Vigencia exacta de 8 horas del JWT | `EXPIRES_IN` tiene valor por defecto `8h`, pero el test no verifica el claim `exp` | 🟡 Parcial | Test que decodifique el JWT y valide la expiración |
| PEND-009 | HU-003 | Rate limit de 10 intentos de login cada 15 minutos | El limitador existe en `server.js`, pero no hay test que provoque `429` | ⚠️ Pendiente | Test de integración con reintentos y verificación de `429` |
| PEND-010 | HU-004 | Búsqueda del afiliado por correo electrónico | Solo se prueba el filtro por documento | 🟡 Parcial | Test de filtro por correo |
| PEND-011 | HU-004 | Validación del `PATCH /afiliados/:id` realizado por staff | Las validaciones se prueban en `PATCH /afiliados/me`, no en la edición de staff | 🟡 Parcial | Test de integración del endpoint de staff |
| PEND-012 | HU-004 | Marca de ajuste en el siguiente ciclo por cambios físicos | No se encontró implementación ni test de esta regla | ⚠️ Pendiente | Definir regla, implementarla y automatizarla |
| PEND-013 | HU-004 | Preservación del historial de progreso al actualizar el afiliado | El update no toca la tabla de progreso, pero no hay assertion que lo confirme | ⚠️ Pendiente | Test que cree progreso, actualice afiliado y verifique que sigue intacto |
| PEND-014 | HU-005 | Envío de correo de recuperación sin bloquear la respuesta | El controlador espera el envío; no hay prueba de latencia o no bloqueo | ⚠️ Pendiente | Test de tiempo o envío asíncrono con cola |
| PEND-015 | HU-007 | Único ciclo activo al crear uno nuevo | El modelo desactiva ciclos anteriores en la transacción, pero el test no asserta ese `UPDATE` | 🟡 Parcial | Assert del cierre del ciclo anterior |
| PEND-016 | HU-007 | Fechas de ciclos no solapadas | Solo se valida que `fecha_fin > fecha_inicio`; no se encontró validación de solapamiento | ⚠️ Pendiente | Implementar validación de intervalos y test |
| PEND-017 | HU-008 / HU-009 | Caso negativo de exclusión por restricciones | Se prueba el endpoint positivo, pero no se asserta que un ejercicio/alimento restringido quede excluido | 🟡 Parcial | Test con restricción asignada y elemento excluido |
| PEND-018 | HU-009 | Actualización del plan sin perder `DETALLE_NUTRICIONAL` | `updateNutricional` no borra el detalle, pero no hay test que lo verifique | 🟡 Parcial | Test de actualización con detalle previo y verificación posterior |
| PEND-019 | HU-010 | Un registro por elemento y fecha | Agua usa upsert; ejercicios y consumos insertan filas nuevas | 🟡 Parcial | Definir regla de unicidad y test de duplicados |
| PEND-020 | HU-011 | Solo staff registra progreso; afiliado consulta lo propio | Los middlewares están probados, pero no hay integración del `POST` de progreso | 🟡 Parcial | Test de integración RBAC sobre el endpoint de registro |
| PEND-021 | HU-012 | El pago guarda el usuario que lo registró | El controlador pasa `req.user.sub`, pero el test no asserta `registrado_por` | 🟡 Parcial | Assert del parámetro en el modelo |
| PEND-022 | HU-012 | Solo el Administrador configura el precio | El guard de ruta no se prueba en integración | 🟡 Parcial | Test 401/403/200 sobre la ruta de configuración |
| PEND-023 | HU-013 | Solo el Administrador accede al dashboard | El middleware está probado, pero no la ruta completa | 🟡 Parcial | Test de integración del dashboard |
| PEND-024 | HU-015 | Cada usuario consulta solo sus notificaciones | La implementación es por rol, no por usuario individual | 🟡 Parcial | Definir alcance y test de aislamiento |

---

## 5. RNF sin prueba automatizada directa

| ID | Historia de Usuario | RNF | Situación | Acción recomendada |
|---|---|---|---|---|
| RNF-001 | HU-001 | Registro de personal en menos de 3 segundos | Sin prueba de rendimiento | Medición con datos representativos o test de carga |
| RNF-002 | HU-002 | Disponibilidad del sistema 24/7 | Sin prueba automatizada de disponibilidad | Evidencia de monitoreo, uptime y plan de contingencia |
| RNF-003 | HU-002 | Cifrado de datos sensibles | Solo se verifica bcrypt para contraseñas; no hay evidencia de cifrado en reposo para el resto de datos | Documentar controles de cifrado y respaldo |
| RNF-004 | HU-003 | Login en menos de 3 segundos | Sin prueba de rendimiento | Medición de latencia en entorno controlado |
| RNF-005 | HU-004 | Actualización en menos de 2 segundos | Sin prueba de rendimiento | Medición de latencia del `PATCH` |
| RNF-006 | HU-007 | Consulta del ciclo activo con vista optimizada | Sin test de plan de ejecución ni de índice | Evidencia de `EXPLAIN` y uso de `v_ciclo_activo_afiliado` |
| RNF-007 | HU-010 | Disponibilidad móvil y registro en pocos toques | Sin prueba de usabilidad ni de disponibilidad móvil | Prueba de usabilidad y monitoreo de la app |
| RNF-008 | HU-012 | Métricas financieras eficientes | Sin prueba de rendimiento | Medición de consultas agregadas |
| RNF-009 | HU-013 | KPIs en una sola consulta agregada | `getDashboardKPIs` ejecuta dos consultas: KPIs y `por_objetivo` | Revisar el criterio o unificar la consulta |
| RNF-010 | HU-015 | Envío de push sin bloquear la respuesta | El push se dispara con `void`, pero no hay medición de latencia | Test de no bloqueo o medición de tiempo |

---

## 6. 🔎 Hallazgos de coherencia

1. **HU-001 — Rol Administrador en el formulario de alta.**  
   La constante `ROLES` de `frontend_web/src/views/GestionPersonal.jsx` incluye `Admin`, y el formulario de creación la usa para poblar el `<select>`. La HU-001 indica que el rol Administrador no se asigna desde este formulario. No hay test que verifique la ausencia de esa opción.

2. **HU-002 — Campos del formulario inicial.**  
   El formulario de creación de afiliado en `frontend_web/src/views/AfiliadosView.jsx` no incluye peso inicial ni porcentaje de grasa, y varios campos que la HU marca como obligatorios no tienen el atributo `required` (por ejemplo, teléfono y fecha de nacimiento). El test llamado “recorre todos los campos” no cubre esos campos.

3. **HU-002 — Mensaje de confirmación.**  
   La HU solicita el mensaje “Afiliado registrado correctamente”. La UI muestra “Afiliado creado correctamente”. La funcionalidad existe, pero el texto no coincide literalmente.

4. **HU-007 — Solapamiento de ciclos.**  
   La validación encontrada en `afiliadoService` verifica el orden de las fechas (`fecha_fin > fecha_inicio`), pero no se encontró una validación que impida el solapamiento entre ciclos del mismo afiliado.

5. **HU-013 — Consulta agregada única.**  
   `CatalogoModel.getDashboardKPIs` ejecuta una consulta para los KPIs y otra para la distribución por objetivo. El criterio de la HU menciona una sola consulta agregada; conviene revisar si el criterio es funcional o de rendimiento.

---

## 7. Conclusión

La suite automatizada cubre las 15 Historias de Usuario y permite trazar **71 casos PASS** a tests concretos de backend, frontend web y móvil. La cobertura es sólida en flujos funcionales principales: autenticación, recuperación de contraseña, gestión de personal y afiliados, ciclos, planes, seguimiento, pagos, dashboard, catálogos y notificaciones.

Las brechas se concentran en:

- RNF de rendimiento, disponibilidad y cifrado.
- Casos negativos de restricciones y unicidad específica.
- Validaciones de integración RBAC sobre rutas completas.
- Reglas de negocio no evidenciadas en tests: solapamiento de ciclos, marca de ajuste físico y aislamiento de notificaciones por usuario.

Ninguno de estos puntos invalida los 71 casos PASS; delimitan el alcance de la evidencia y definen el trabajo pendiente para considerar la cobertura de criterios como completa.

---

> Documento exclusivamente documental. No modifica código fuente, configuración ni infraestructura.
