# MetaFit

**Sistema de gestión deportiva para Sport Gym Sede Santa Rosita**

MetaFit es una aplicación full-stack para administrar la operación de un gimnasio: afiliados, ciclos de entrenamiento, rutinas, planes nutricionales, pagos, finanzas, restricciones médicas y progreso físico. El personal del gimnasio trabaja desde la web y los afiliados desde una app móvil Android.

> **Este README está orientado a producción y evaluación.**
> Si vas a desarrollar o ejecutar el proyecto en local, consulta [`README_DEV.md`](./README_DEV.md).

[![Web](https://img.shields.io/badge/Web-producci%C3%B3n-e31c25?style=for-the-badge)](https://metafit-frontend-78x6.onrender.com)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI%203.0%20%7C%2093%20endpoints-85EA2D?style=for-the-badge&logo=swagger&logoColor=white)](https://132-145-203-32.sslip.io/api/api-docs/)
[![APK](https://img.shields.io/badge/APK-Android-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://metafit-frontend-78x6.onrender.com/app/metafit.apk)
[![SonarQube](https://img.shields.io/badge/SonarQube-0%20issues-4E9BCD?style=for-the-badge&logo=sonarqube&logoColor=white)](#calidad-y-métricas)

---

## ¿Qué incluye?

| Módulo | Para quién | Funcionalidad principal |
|---|---|---|
| Web de gestión | Administrador, Recepcionista y Entrenador | Dashboard, afiliados, ciclos, rutinas, dietas, pagos, finanzas, personal y restricciones |
| App móvil | Afiliado | Perfil, rutina del día, dieta, progreso, registro de ejercicio, consumo de alimentos, agua y notas |
| API REST | Web y móvil | 93 endpoints documentados con OpenAPI 3.0, autenticación JWT y control de acceso por rol |
| Base de datos | Backend | Modelo relacional en 3FN con vistas para cálculos de IMC, calorías y seguimiento |

La web y la app móvil son **dos clientes del mismo backend**: lo que registra un entrenador en la web aparece en la app del afiliado y viceversa.

---

## Enlaces de producción

| Recurso | URL |
|---|---|
| 🌐 **Aplicación web (staff)** | https://metafit-frontend-78x6.onrender.com |
| 🔌 **API REST (Oracle VPS)** | https://132-145-203-32.sslip.io/api |
| 📖 **Swagger UI (93 endpoints)** | https://132-145-203-32.sslip.io/api/api-docs/ |
| 📄 **Especificación OpenAPI en vivo** | https://132-145-203-32.sslip.io/api/api-docs.json |
| ❤️ **Health check del backend** | https://132-145-203-32.sslip.io/api/health |
| 📱 **Descarga del APK Android** | https://metafit-frontend-78x6.onrender.com/app/metafit.apk |
| 💻 **Repositorio GitHub** | https://github.com/juanscarvajal04-droid/Equipo_Metafit |

> La base de datos y n8n viven en la VPS de Oracle y no tienen panel público: se acceden por SSH o desde el propio backend. Las credenciales completas están en [`documentacion/seguridad.md`](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/seguridad.md).
>
> Las notificaciones operativas se envían por **n8n + Telegram** y los correos transaccionales por **Brevo**. La UI de n8n solo se abre mediante un túnel SSH.
>
> El frontend gratuito de Render puede tardar unos segundos en responder después de un periodo de inactividad.

---

## Arquitectura en la nube

```text
Usuarios web (staff) ──► Render: Frontend React + Vite ──┐
                                                         ├──► Oracle VPS: API Node/Express
App móvil (afiliados) ───────────────────────────────────┘         │
                                                                   ├──► Oracle VPS: MariaDB 11 (Docker)
                                                                   ├──► Oracle VPS: n8n ──► Telegram
                                                                   ├──► Brevo: correo transaccional
                                                                   └──► Cloudinary: fotos
```

| Componente | Plataforma | Detalle |
|---|---|---|
| Frontend web | Render | React 19 + Vite 6, desplegado como sitio estático |
| Backend / API | Oracle Cloud VPS | Node.js + Express en Docker; Nginx hace reverse proxy de `/api` |
| Base de datos | Oracle Cloud VPS | MariaDB 11 en Docker, accesible solo en `127.0.0.1:3306` |
| Automatizaciones | Oracle Cloud VPS | n8n en Docker; webhooks internos y notificaciones a Telegram |
| Correo transaccional | Brevo | API HTTPS con fallback SMTP para recuperación de contraseña y avisos |
| Imágenes | Cloudinary | Fotos de perfil y recursos; fallback local en desarrollo |
| Proxy y TLS | Oracle Cloud VPS | Nginx + Let's Encrypt (certbot) |
| CI/CD | GitHub Actions | Tests de backend, frontend y móvil + deploy automático del frontend a Render |

El backend, la base de datos y n8n corren con Docker Compose en la VPS de Oracle. Solo los puertos `22`, `80` y `443` están expuestos a Internet; la API se publica a través de Nginx en `https://132-145-203-32.sslip.io/api`.

---

## Calidad y métricas

| Indicador | Resultado |
|---|---|
| **SonarQube** | **0 issues** · Quality Gate `MetaFit`: **OK** |
| **Cobertura backend** | **100.00%** · 2474/2474 líneas |
| **Cobertura frontend web** | **99.45%** · 2509/2523 líneas |
| **Cobertura app móvil** | **99.37%** · 944/950 líneas |
| **Duplicación de código** | **0.9%** · 311 líneas |
| **CI/CD** | GitHub Actions en verde: tests + build + deploy |
| **Documentación de API** | 93/93 endpoints documentados en Swagger/OpenAPI 3.0 |

Todas las suites de pruebas se ejecutan en cada push y el pipeline despliega automáticamente el frontend en Render cuando la rama `main` queda en verde. El backend, la base de datos y n8n se actualizan en la VPS de Oracle con Docker Compose.

---

## Cómo usar la app

### 1. Web de gestión (personal del gimnasio)

1. Abre https://metafit-frontend-78x6.onrender.com
2. Entra con una de las cuentas de prueba.
3. Según el rol, verás el dashboard, afiliados, pagos, rutinas, dietas, finanzas o gestión de personal.

### 2. App móvil (afiliados)

1. Descarga el APK desde https://metafit-frontend-78x6.onrender.com/app/metafit.apk
2. En Android, permite la instalación desde orígenes desconocidos si el sistema lo solicita.
3. Instala **MetaFit**, ábrela e inicia sesión con la cuenta de afiliado.

### Credenciales de prueba

| Rol | Correo | Contraseña | Dónde entrar |
|---|---|---|---|
| **Administrador** | `carlos@metafit.com` | `Admin123!` | Web |
| **Recepcionista** | `maria@metafit.com` | `Maria123!` | Web |
| **Entrenador** | `laura@metafit.com` | `Laura123!` | Web |
| **Afiliado** | `ana.lopez@example.com` | `Afiliado123!` | App móvil (o Expo web en local) |

> También existe una segunda cuenta de entrenador: `andres@metafit.com` / `Andres123!`.
>
> Estas cuentas son datos de demostración para la evaluación. No elimines registros ni cambies contraseñas durante la revisión.

### Alcance por rol

| Rol | Puede hacer |
|---|---|
| **Administrador** | Todo: dashboard, afiliados, ciclos, personal, pagos, finanzas, rutinas, dietas y restricciones |
| **Recepcionista** | Gestionar afiliados, registrar pagos y administrar restricciones |
| **Entrenador** | Crear y editar rutinas, dietas y restricciones; consultar afiliados y su progreso |
| **Afiliado** | Ver su perfil, rutina, dieta y progreso; registrar ejercicio, alimentos, agua y notas |

---

## Tecnologías principales

| Capa | Tecnologías |
|---|---|
| Frontend web | React 19, Vite 6, React Router 7, Bootstrap 5, Chart.js, Axios, Storybook |
| App móvil | Expo SDK 55, React Native 0.83, React Navigation, AsyncStorage, Axios |
| Backend | Node.js 22, Express 4, MySQL2, JWT, bcrypt (12 rondas), Multer, Swagger |
| Base de datos | MariaDB 11 en producción (Oracle VPS) · MariaDB 11 en local |
| Notificaciones | n8n + Telegram (avisos operativos) · Brevo (correo transaccional) |
| Infraestructura | Docker Compose, Render (frontend), Oracle Cloud VPS (backend, BD y n8n), Nginx + Let's Encrypt, Cloudinary, GitHub Actions |

---

## Documentación

> **La documentación completa vive en la rama [`rama-documentacion`](https://github.com/juanscarvajal04-droid/Equipo_Metafit/tree/rama-documentacion/documentacion).**
> La rama `main` mantiene únicamente el código y la configuración de despliegue.
> En `rama-documentacion` están el manual de infraestructura, los manuales
> técnicos, las auditorías, las evidencias y el vault de Obsidian.

### Desarrollo

| Documento | Contenido |
|---|---|
| [`README_DEV.md`](./README_DEV.md) | Clonado, entorno local con Docker, tests, migraciones, variables de entorno y generación del APK |
| [`backend/README.md`](./backend/README.md) | Arquitectura MVC + Services, scripts, migraciones y despliegue del backend |
| [`frontend_web/README.md`](./frontend_web/README.md) | Stack, estructura de carpetas, comandos y build del frontend |
| [`movil/README.md`](./movil/README.md) | Expo, ejecución web en `localhost:8081`, tests y compilación del APK |
| [`database/README.md`](./database/README.md) | Orden de scripts SQL, convenciones y ejecución manual |
| [`deploy/README.md`](./deploy/README.md) | Servicios Docker, Nginx, TLS y comandos de la VPS de Oracle |

### Producción y operación (rama `rama-documentacion`)

| Documento | Contenido |
|---|---|
| 📚 [Documentación completa](https://github.com/juanscarvajal04-droid/Equipo_Metafit/tree/rama-documentacion/documentacion) | Índice de toda la documentación del proyecto |
| 🏗️ [INFRAESTRUCTURA_Y_DESPLIEGUE.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/INFRAESTRUCTURA_Y_DESPLIEGUE.md) | Guía desde cero: arquitectura, VPS Oracle, SSH, Docker, Nginx, TLS y n8n |
| [MANUAL_TECNICO.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/MANUAL_TECNICO.md) | Arquitectura, endpoints, base de datos, seguridad y despliegue |
| [MANUAL_USUARIO.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/MANUAL_USUARIO.md) | Guías de uso por rol |
| [MANUAL_POSTMAN.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/MANUAL_POSTMAN.md) | Pruebas de la API con las colecciones Postman |
| [entornos.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/entornos.md) | Separación entre entorno local y producción |
| [infraestructura_vps.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/infraestructura_vps.md) | Referencia histórica de la infraestructura en Oracle |
| [manual_apk_movil.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/manual_apk_movil.md) | Generación, firma y publicación del APK |
| [QA_REPORT.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/QA_REPORT.md) | Reporte de aseguramiento de calidad |
| [seguridad.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/seguridad.md) | Medidas de seguridad y rotación de credenciales |
| [DIAGRAMAS.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/DIAGRAMAS.md) | Diagramas de arquitectura, componentes y flujos |
| [brain/Home.md](https://github.com/juanscarvajal04-droid/Equipo_Metafit/blob/rama-documentacion/documentacion/brain/Home.md) | Vault de Obsidian con documentación viva del proyecto |

---

## Estado del proyecto

Proyecto académico **finalizado y congelado** para entrega. La versión de producción mantiene los 93 endpoints documentados, las suites de pruebas en verde y el Quality Gate de SonarQube aprobado.

---

*MetaFit · Sport Gym Sede Santa Rosita · Bogotá, Colombia*
