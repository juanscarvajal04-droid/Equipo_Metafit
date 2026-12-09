# MetaFit — Documentación del proyecto

> **Rama `rama-documentacion`.**
> Aquí vive toda la documentación de MetaFit: arquitectura, infraestructura,
> manuales, auditorías, evidencias y material de sustentación.
>
> El código, la configuración de despliegue y los workflows viven en la rama
> [`main`](https://github.com/juanscarvajal04-droid/Equipo_Metafit/tree/main).

**MetaFit** es un sistema de gestión deportiva para Sport Gym Sede Santa Rosita:
afiliados, ciclos de entrenamiento, rutinas, planes nutricionales, pagos,
finanzas, restricciones médicas y progreso físico. El personal trabaja desde la
web y los afiliados desde una app Android.

---

## Documento principal

| Documento | Qué encontrarás |
|---|---|
| **[Infraestructura y despliegue](./documentacion/INFRAESTRUCTURA_Y_DESPLIEGUE.md)** | Guía completa desde cero: arquitectura cloud, VCN, subnet, Security List, instancia A1.Flex, SSH, Ubuntu, GitHub, Docker Compose, Nginx, Let's Encrypt, n8n y troubleshooting |

> Si es tu primera vez en el proyecto, empieza por ese documento. Explica los
> conceptos antes de ejecutar comandos y sirve como material de clase.

---

## Guías técnicas

| Documento | Contenido |
|---|---|
| [`MANUAL_TECNICO.md`](./documentacion/MANUAL_TECNICO.md) | Arquitectura, endpoints, base de datos, seguridad y despliegue |
| [`MANUAL_INGENIERIA_COMPLETO.md`](./documentacion/MANUAL_INGENIERIA_COMPLETO.md) | Visión integral de ingeniería del sistema |
| [`manual_despliegue.md`](./documentacion/manual_despliegue.md) | Historia del despliegue y decisiones tomadas |
| [`infraestructura_vps.md`](./documentacion/infraestructura_vps.md) | Referencia histórica de la infraestructura de la BD en Oracle |
| [`n8n.md`](./documentacion/n8n.md) | Flujos de automatización, webhooks y credenciales |
| [`entornos.md`](./documentacion/entornos.md) | Separación entre entorno local y producción |
| [`seguridad.md`](./documentacion/seguridad.md) | Medidas de seguridad y rotación de credenciales |
| [`DIAGRAMAS.md`](./documentacion/DIAGRAMAS.md) | Diagramas de arquitectura, componentes y flujos |
| [`manual_apk_movil.md`](./documentacion/manual_apk_movil.md) | Generación, firma y publicación del APK |

---

## Uso del sistema

| Documento | Contenido |
|---|---|
| [`MANUAL_USUARIO.md`](./documentacion/MANUAL_USUARIO.md) | Guías de uso por rol |
| [`MANUAL_POSTMAN.md`](./documentacion/MANUAL_POSTMAN.md) | Pruebas de la API con colecciones Postman |
| [`GUION_VIDEO_DEMO.md`](./documentacion/GUION_VIDEO_DEMO.md) | Guion para la demostración en video |
| [`demo_sustentacion.md`](./documentacion/demo_sustentacion.md) | Guion y pasos para la sustentación |
| [`PRESENTACION.md`](./documentacion/PRESENTACION.md) | Estructura de la presentación del proyecto |
| [`flujos_completos_metafit.md`](./documentacion/flujos_completos_metafit.md) | Recorridos funcionales de punta a punta |

---

## Calidad, auditorías y evidencias

| Documento | Contenido |
|---|---|
| [`QA_REPORT.md`](./documentacion/QA_REPORT.md) | Reporte de aseguramiento de calidad |
| [`auditoria_iso_25010_FINAL.md`](./documentacion/auditoria_iso_25010_FINAL.md) | Auditoría con criterios ISO/IEC 25010 |
| [`AUDITORIA_METAFIT.md`](./documentacion/AUDITORIA_METAFIT.md) | Auditoría general del proyecto |
| [`auditoria_coherencia_hu.md`](./documentacion/auditoria_coherencia_hu.md) | Coherencia entre historias de usuario e implementación |
| [`INFORME_ANALISIS_PERSISTENCIA_METAFIT.md`](./documentacion/INFORME_ANALISIS_PERSISTENCIA_METAFIT.md) | Análisis de persistencia de datos |
| [`verificacion_final.md`](./documentacion/verificacion_final.md) | Verificación final de la entrega |
| [`verificacion_persistencia.md`](./documentacion/verificacion_persistencia.md) | Evidencia de pruebas de persistencia |
| [`UPTIME_ROBOT.md`](./documentacion/UPTIME_ROBOT.md) | Configuración de monitoreo |
| [`evidencia/`](./documentacion/evidencia) | JSON, capturas y pruebas de las fases del proyecto |

---

## Vault de Obsidian

| Documento | Contenido |
|---|---|
| [`brain/Home.md`](./documentacion/brain/Home.md) | Entrada al vault con documentación viva del proyecto |
| [`brain/Arquitectura/`](./documentacion/brain/Arquitectura) | Backend, frontend, base de datos y diagrama general |
| [`brain/Despliegue/Oracle/`](./documentacion/brain/Despliegue/Oracle) | Notas de la VPS y la arquitectura en Oracle |
| [`brain/APIs/`](./documentacion/brain/APIs) | Detalle de los módulos de la API |
| [`brain/Bugs y soluciones/`](./documentacion/brain/Bugs%20y%20soluciones) | Historial de bugs y lecciones aprendidas |

> Algunas notas del vault conservan referencias históricas a Dokploy o a la
> arquitectura anterior. Para la realidad actual, usa
> [`INFRAESTRUCTURA_Y_DESPLIEGUE.md`](./documentacion/INFRAESTRUCTURA_Y_DESPLIEGUE.md).

---

## Enlaces de producción

| Recurso | URL |
|---|---|
| Frontend | https://metafit-frontend-78x6.onrender.com |
| API | https://132-145-203-32.sslip.io/api |
| Swagger | https://132-145-203-32.sslip.io/api/api-docs/ |
| Health check | https://132-145-203-32.sslip.io/api/health |
| APK Android | https://metafit-frontend-78x6.onrender.com/app/metafit.apk |
| Repositorio | https://github.com/juanscarvajal04-droid/Equipo_Metafit |

---

## Cómo trabajar con esta rama

```bash
# Traer la última documentación
git fetch origin
git switch rama-documentacion
git pull --ff-only origin rama-documentacion

# Editar un documento
# (usa tu editor favorito)

# Publicar cambios
git add .
git commit -m "docs: describir el cambio"
git push origin rama-documentacion
```

Para volver al código:

```bash
git switch main
git pull --ff-only origin main
```

> **Importante:** `main` ya no contiene la carpeta `documentacion/`. Su README
> enlaza a esta rama. Si agregas documentación nueva, hazlo aquí para mantener
> la separación entre código y documentación.

---

## Estructura de la rama

```text
rama-documentacion/
├── README.md                          ← este índice
├── README_DEV.md                      ← guía de desarrollo (heredada de main)
└── documentacion/
    ├── INFRAESTRUCTURA_Y_DESPLIEGUE.md ← manual principal
    ├── MANUAL_TECNICO.md
    ├── MANUAL_USUARIO.md
    ├── MANUAL_POSTMAN.md
    ├── DIAGRAMAS.md
    ├── seguridad.md
    ├── n8n.md
    ├── QA_REPORT.md
    ├── evidencia/
    └── brain/                         ← vault de Obsidian
```

---

## Créditos

Proyecto académico de **MetaFit · Sport Gym Sede Santa Rosita · Bogotá, Colombia**.
Documentación mantenida por el equipo de desarrollo.
