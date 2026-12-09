# Infraestructura y despliegue de MetaFit

> **Guía definitiva: cómo construimos MetaFit desde cero en la nube.**
>
> Este documento está pensado como una clase universitaria: primero explica los
> conceptos, después muestra los comandos exactos y al final propone ejercicios de
> verificación. No necesitas experiencia previa en Oracle Cloud, Linux ni Docker.

| Campo | Valor |
|---|---|
| **Proyecto** | MetaFit — Sistema de gestión deportiva para Sport Gym Sede Santa Rosita |
| **Repositorio** | https://github.com/juanscarvajal04-droid/Equipo_Metafit |
| **Rama de código y despliegue** | `main` |
| **Rama de documentación** | `rama-documentacion` |
| **Frontend** | Render — https://metafit-frontend-78x6.onrender.com |
| **API en producción** | Oracle Cloud VPS — https://132-145-203-32.sslip.io/api |
| **Última actualización** | Diciembre de 2026 |

---

## Índice

1. [Arquitectura Cloud](#1-arquitectura-cloud)
2. [Creación del VPS en Oracle Cloud](#2-creación-del-vps-en-oracle-cloud)
3. [El acceso SSH](#3-el-acceso-ssh)
4. [Comandos de supervivencia en Ubuntu](#4-comandos-de-supervivencia-en-ubuntu)
5. [Conexión con GitHub](#5-conexión-con-github)
6. [Despliegue con Docker Compose](#6-despliegue-con-docker-compose)
7. [Glosario](#7-glosario)
8. [Anexos](#8-anexos)

---

## 0. Cómo leer este documento

### 0.1 Mapa mental

MetaFit tiene tres piezas que debes distinguir desde el primer minuto:

```text
┌─────────────────────────────────────────────────────────────────────┐
│ 1. FRONTEND (Render)                                                │
│    React + Vite. Se compila a HTML/CSS/JS y se sirve como sitio     │
│    estático. El navegador lo descarga y ejecuta.                    │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ HTTPS + JSON
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 2. BACKEND (Oracle Cloud VPS)                                       │
│    Node.js + Express. Recibe las peticiones, valida JWT, aplica     │
│    reglas de negocio y consulta la base de datos.                   │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ TCP 3306 (red interna Docker)
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│ 3. BASE DE DATOS (Oracle Cloud VPS)                                 │
│    MariaDB 11. Guarda usuarios, afiliados, rutinas, pagos, etc.     │
│    No está expuesta a Internet: solo la ve el backend.              │
└─────────────────────────────────────────────────────────────────────┘
```

Además, dentro de la misma VPS corre **n8n**, que recibe webhooks del backend y
envía notificaciones a **Telegram**; los correos transaccionales salen por
**Brevo**. Las fotos se almacenan en **Cloudinary** o, si no está configurado,
en el volumen local `metafit_uploads`.

### 0.2 Convenciones

- Los valores entre `<ángulos>` son datos que debes reemplazar.
- Los bloques `bash` se ejecutan en la terminal de Ubuntu del VPS.
- Los bloques `powershell` se ejecutan en tu PC con Windows.
- Los bloques `text` son diagramas o salidas esperadas.
- **Nunca** copies contraseñas, tokens o claves privadas a Git.
- Los ejemplos usan rutas de este proyecto, pero sirven para cualquier VPS.

### 0.3 Advertencia de seguridad

Este manual **no contiene secretos reales**. Donde aparece `<DB_PASSWORD>`,
`<JWT_SECRET>`, `<GITHUB_PAT>` o `<BREVO_API_KEY>` debes usar el valor real que
esté guardado en el gestor de secretos del equipo o en el `.env` privado del
servidor. El archivo `.env` está en `.gitignore` y jamás debe subirse al
repositorio.

---

## 1. Arquitectura Cloud

### 1.1 ¿Qué significa “desplegar en la nube”?

Cuando desarrollamos en local tenemos algo así:

```text
Tu PC
├── frontend en http://localhost:5173
├── backend en http://localhost:3001
└── base de datos en localhost:3306
```

Eso funciona únicamente en tu computadora. Al desplegar, cada pieza pasa a un
servidor accesible por Internet:

```text
Usuario en cualquier lugar
        │
        ▼
https://metafit-frontend-78x6.onrender.com   (Render)
        │
        ▼
https://132-145-203-32.sslip.io/api          (Oracle Cloud VPS)
        │
        ▼
MariaDB + n8n dentro de la VPS               (Oracle Cloud VPS)
```

“Desplegar” no es copiar archivos a una carpeta: es **construir artefactos**,
**configurar redes**, **levantar procesos** y **verificar** que todo responde.

### 1.2 Render vs. Oracle Cloud VPS

| Criterio | Render (PaaS) | Oracle Cloud VPS (IaaS) |
|---|---|---|
| ¿Qué te da? | Plataforma administrada: tú subes el código y Render ejecuta el build | Una máquina virtual Linux: tú administras el sistema operativo |
| Responsabilidad | Render cuida servidores, TLS y despliegue | Tú cuidas Docker, Nginx, TLS, actualizaciones y backups |
| Ideal para | Frontend estático, prototipos, servicios simples | Backend con estado, base de datos, n8n, control total |
| Costo | Tier gratuito con límites | Capa Always Free de Oracle (sujeta a capacidad) |
| Escalabilidad | Automática dentro del plan | Manual: más OCPU/RAM o más instancias |

**Decisión de MetaFit:** el frontend es un sitio estático y Render lo sirve muy
bien con CDN y despliegue automático. El backend, la base de datos y n8n
necesitan procesos persistentes, volúmenes y una red privada; por eso viven en
una VPS de Oracle Cloud.

> **Concepto clave:** no existe una arquitectura “mejor” en abstracto. Existe la
> arquitectura que mejor equilibra costo, complejidad, disponibilidad y control
> para el problema que estás resolviendo.

### 1.3 Diagrama de arquitectura

```text
┌──────────────────────────────┐
│ Usuarios web (staff)         │
│ Navegador: Chrome/Edge       │
└──────────────┬───────────────┘
               │ HTTPS
               ▼
┌──────────────────────────────────────────────┐
│ RENDER — Frontend React + Vite               │
│ https://metafit-frontend-78x6.onrender.com   │
│ Sitio estático: HTML, CSS, JS                │
└──────────────┬───────────────────────────────┘
               │ HTTPS + JSON (VITE_API_URL)
               ▼
┌─────────────────────────────────────────────────────────────────────┐
│ ORACLE CLOUD VPS — 132.145.203.32                                   │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │ Nginx (contenedor metafit_frontend_prod)                     │   │
│  │  - sirve frontend_web/dist                                   │   │
│  │  - termina TLS (Let's Encrypt)                               │   │
│  │  - proxy /api, /uploads y /health → backend:3001             │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                             │ red Docker metafit_net                │
│  ┌──────────────────────────▼───────────────────────────────────┐   │
│  │ Backend Node.js/Express (contenedor metafit_backend)         │   │
│  │  - puerto interno 3001                                       │   │
│  │  - JWT, bcrypt, multer, Cloudinary, Brevo                    │   │
│  └──────────────┬───────────────────────────────┬───────────────┘   │
│                 │ TCP 3306                      │ HTTP 5678         │
│  ┌──────────────▼───────────────┐  ┌────────────▼───────────────┐   │
│  │ MariaDB 11 (metafit_db)      │  │ n8n 3.4.4 (metafit_n8n)    │   │
│  │  - volumen metafit_db_data   │  │  - volumen n8n_data        │   │
│  │  - solo 127.0.0.1:3306       │  │  - solo 127.0.0.1:5678     │   │
│  └──────────────────────────────┘  └────────────┬───────────────┘   │
│                                                 │                   │
└─────────────────────────────────────────────────┼───────────────────┘
                                                  │ HTTPS
                          ┌───────────────────────┴───────────────┐
                          ▼                                       ▼
                 ┌─────────────────┐                     ┌─────────────────┐
                 │ Telegram Bot    │                     │ Brevo (correo)  │
                 │ notificaciones  │                     │ transaccional   │
                 └─────────────────┘                     └─────────────────┘

                 Cloudinary ◄──── fotos de perfil (opcional)
```

> **Analogía:** Render es como alquilar un local ya equipado; la VPS de Oracle
> es como alquilar el terreno y construir el local. Más control, más
> responsabilidad.

### 1.4 Componentes y responsabilidades

| Componente | Plataforma | Tecnología | Responsabilidad |
|---|---|---|---|
| Frontend web | Render | React 19 + Vite 6 | Interfaz del personal del gimnasio |
| API REST | Oracle VPS | Node.js 22 + Express 4 | Autenticación, reglas de negocio, CRUD |
| Base de datos | Oracle VPS | MariaDB 11 (Docker) | Persistencia relacional |
| Proxy inverso | Oracle VPS | Nginx (Docker) | TLS, archivos estáticos, reverse proxy |
| Automatizaciones | Oracle VPS | n8n 3.4.4 (Docker) | Webhooks, Telegram, correos, Google Sheets |
| Correo | Brevo | API HTTPS + SMTP | Bienvenida, recuperación de contraseña, avisos |
| Fotos | Cloudinary | API | Almacenamiento permanente de imágenes |
| DNS/TLS | sslip.io + Let's Encrypt | Certbot | Dominio y certificado HTTPS |
| CI/CD | GitHub Actions | YAML | Tests y despliegue del frontend en Render |

### 1.5 Flujo de una petición: login

Sigamos un login paso a paso para entender quién hace qué:

```text
1. El usuario abre https://metafit-frontend-78x6.onrender.com
   └─ Render entrega index.html, CSS y JS estáticos.

2. React muestra el formulario y el usuario escribe sus credenciales.
   └─ Axios envía POST https://132-145-203-32.sslip.io/api/auth/login

3. La petición llega a Nginx en la VPS (puerto 443).
   └─ Nginx quita el prefijo /api y hace proxy a http://metafit_backend:3001/auth/login

4. Express recibe la petición.
   ├─ Valida el cuerpo y aplica rate limiting.
   ├─ Busca el usuario en MariaDB.
   ├─ Compara la contraseña con bcrypt.
   └─ Genera un JWT firmado con JWT_SECRET.

5. El backend responde { token, usuario }.
   └─ React guarda el token y lo envía en Authorization: Bearer <token>.

6. Las siguientes peticiones viajan por el mismo camino.
   └─ El middleware valida el JWT antes de llegar al controlador.
```

**Lo importante:** el navegador nunca habla directamente con MariaDB. Solo habla
con la API por HTTPS. La base de datos vive en una red privada de Docker.

### 1.6 Puertos y superficies de exposición

| Puerto | Servicio | ¿Expuesto a Internet? | Motivo |
|---|---|---|---|
| `22/tcp` | SSH | Sí, restringido por Security List | Administración del servidor |
| `80/tcp` | Nginx HTTP | Sí | Redirección a HTTPS y reto ACME de Let's Encrypt |
| `443/tcp` | Nginx HTTPS | Sí | Frontend y API pública |
| `3306/tcp` | MariaDB | **No** | Solo `127.0.0.1` y red Docker |
| `3001/tcp` | Backend | **No** | Solo `127.0.0.1` y red Docker |
| `5678/tcp` | n8n | **No** | Solo `127.0.0.1`; se usa por túnel SSH |
| `8080/tcp` | phpMyAdmin | **No** | Opcional; solo túnel SSH |

> **Regla de oro:** si un servicio no necesita Internet, no lo publiques. Menos
> superficie expuesta = menos riesgo.

### 1.7 Ambientes

| Ambiente | Frontend | Backend | Base de datos | n8n |
|---|---|---|---|---|
| Local | Vite en `localhost:5173` | Node en `localhost:3001` | MariaDB en Docker (`db:3306`) | Docker en `localhost:5678` |
| Producción | Render | Oracle VPS (`127.0.0.1:3001`) | Oracle VPS (`127.0.0.1:3306`) | Oracle VPS (`127.0.0.1:5678`) |

### 1.8 Decisiones de diseño y sus consecuencias

1. **Frontend separado del backend:** permite desplegar la interfaz sin tocar la
   API y aprovechar el CDN de Render.
2. **Base de datos privada:** evita exponer datos de afiliados y pagos a Internet.
3. **Nginx como única puerta de entrada:** centraliza TLS, CORS y cabeceras.
4. **Docker Compose:** reproduce la infraestructura con un solo archivo y
   facilita migrar de VPS.
5. **n8n separado del backend:** las automatizaciones se actualizan sin
   recompilar Node.js.
6. **Volúmenes nombrados:** los datos sobreviven a reinicios y recreaciones de
   contenedores.

---

## 2. Creación del VPS en Oracle Cloud

### 2.1 Requisitos previos

- Cuenta de Oracle Cloud (la capa **Always Free** es suficiente para este
  proyecto).
- Un par de llaves SSH (las creamos en la sección 3).
- Acceso a la consola web de Oracle Cloud.
- Conocimientos básicos de redes: dirección IP, máscara de subred y puerto.

> **Importante:** la capa Always Free de Oracle ofrece instancias ARM
> `VM.Standard.A1.Flex` con hasta 4 OCPU y 24 GB de RAM, además de instancias
> AMD. La disponibilidad de capacidad ARM varía por región y por horario.

### 2.2 Conceptos de red que debes dominar

#### 2.2.1 VCN (Virtual Cloud Network)

Una **VCN** es una red virtual privada dentro de Oracle Cloud. Es el equivalente
a la red de tu casa o de una oficina: define el rango de direcciones IP y las
reglas de comunicación.

```text
VCN 10.0.0.0/16
├── Subnet pública  10.0.1.0/24  → puede salir a Internet
└── Subnet privada  10.0.2.0/24  → solo red interna (opcional)
```

En MetaFit usamos una **subnet pública** porque la instancia necesita recibir
tráfico de Internet en 22, 80 y 443.

#### 2.2.2 Subnet pública

Una subnet es una división de la VCN. Es **pública** cuando su tabla de rutas
envía el tráfico `0.0.0.0/0` a un **Internet Gateway**. Eso no significa que todo
esté abierto: la Security List decide qué puertos entran.

#### 2.2.3 Internet Gateway (IGW)

Es la puerta de salida y entrada de la VCN hacia Internet. Sin IGW, la instancia
no puede descargar paquetes ni recibir conexiones externas.

#### 2.2.4 Route Table

La tabla de rutas indica por dónde enviar el tráfico. Para una subnet pública:

| Destino | Target |
|---|---|
| `0.0.0.0/0` | Internet Gateway de la VCN |

#### 2.2.5 Security List

Es un firewall virtual a nivel de subnet. Tiene reglas de **ingress** (entrada) y
**egress** (salida). Es *stateful*: si permites una conexión de entrada, la
respuesta de salida se permite automáticamente.

Reglas de entrada para MetaFit:

| Puerto | Protocolo | Origen | Uso |
|---|---|---|---|
| `22` | TCP | Tu IP pública (recomendado) o `0.0.0.0/0` | SSH |
| `80` | TCP | `0.0.0.0/0` | HTTP / ACME |
| `443` | TCP | `0.0.0.0/0` | HTTPS |

Regla de salida:

| Destino | Protocolo | Uso |
|---|---|---|
| `0.0.0.0/0` | Todos | Descargas, actualizaciones, APIs externas |

> **Buenas prácticas:** limita el puerto 22 a tu IP si tienes IP fija. Si tu IP
> cambia con frecuencia, usa una VPN o un bastión. Nunca abras 3306, 3001 o 5678
> “para probar”.

#### 2.2.6 NSG (Network Security Group)

Es un firewall opcional a nivel de instancia, más granular que la Security List.
Para este proyecto basta con la Security List, pero en producción grande se
combinan ambos.

#### 2.2.7 Shape e imagen

- **Shape:** plantilla de hardware (CPU, RAM, arquitectura). MetaFit usa
  `VM.Standard.A1.Flex` (ARM Ampere).
- **Imagen:** sistema operativo. Usamos **Ubuntu 22.04 LTS**.
- **Boot volume:** disco del sistema. 50 GB es un buen punto de partida.

> **ARM vs x86:** A1.Flex es ARM64. Las imágenes Docker oficiales de Node,
> MariaDB, Nginx y n8n tienen variantes ARM64, así que el stack funciona sin
> cambios. Si usaras una imagen solo x86, el contenedor fallaría con
> `exec format error`.

### 2.3 Paso a paso en la consola de Oracle Cloud

#### 2.3.1 Crear la VCN

1. Inicia sesión en <https://cloud.oracle.com>.
2. Selecciona la región más cercana (por ejemplo, `US East (Ashburn)` o la que
   tenga capacidad A1.Flex).
3. Ve a **Networking → Virtual Cloud Networks → Start VCN Wizard**.
4. Elige **VCN with Internet Connectivity**.
5. Configura:

| Campo | Valor sugerido |
|---|---|
| VCN Name | `metafit-vcn` |
| VCN CIDR | `10.0.0.0/16` |
| Public Subnet CIDR | `10.0.1.0/24` |
| Private Subnet CIDR | `10.0.2.0/24` (opcional) |
| DNS Label | `metafit` |

6. El wizard crea la VCN, la subnet pública, el Internet Gateway, la NAT Gateway
   y las route tables.
7. Finaliza y espera a que el estado sea **Available**.

#### 2.3.2 Revisar la subnet pública

1. Entra a la VCN → **Subnets** → `public-subnet`.
2. Verifica que la **Route Table** tenga `0.0.0.0/0 → Internet Gateway`.
3. Verifica que la subnet esté asociada a la **Default Security List**.

#### 2.3.3 Configurar la Security List

1. En la VCN, abre **Security Lists → Default Security List**.
2. Agrega las reglas de **Ingress**:

| Stateless | Source | IP Protocol | Source Port | Destination Port | Descripción |
|---|---|---|---|---|---|
| No | `0.0.0.0/0` | TCP | All | `80` | HTTP |
| No | `0.0.0.0/0` | TCP | All | `443` | HTTPS |
| No | `<TU_IP>/32` | TCP | All | `22` | SSH restringido |

3. Deja la regla de **Egress** por defecto (`0.0.0.0/0`, all protocols).
4. Guarda los cambios.

> **Si no puedes conectarte por SSH:** revisa primero esta lista, luego la clave
> privada y por último el firewall del sistema operativo. El 90% de los
> “Connection timed out” son Security List o IP equivocada.

#### 2.3.4 Crear la instancia

1. Ve a **Compute → Instances → Create Instance**.
2. Configura:

| Campo | Valor |
|---|---|
| Name | `metafit-vps` |
| Compartment | El de tu proyecto |
| Availability Domain | La que tenga capacidad |
| Image | **Canonical Ubuntu 22.04** |
| Shape | **VM.Standard.A1.Flex** |
| OCPU | `2` (o `1` si no hay capacidad) |
| Memory | `12 GB` (o `6 GB`) |
| Boot volume | `50 GB` |
| Public IPv4 | **Assign a public IPv4 address** |
| SSH keys | **Upload public key** (ver sección 3) |

3. En **Networking**, selecciona la VCN `metafit-vcn` y la subnet pública.
4. En **Add SSH keys**, sube el archivo `.pub` (nunca el privado).
5. Crea la instancia y espera el estado **Running**.
6. Copia la **Public IP address**. En este proyecto es `132.145.203.32`.

> **Capacidad A1.Flex:** si Oracle muestra “Out of host capacity”, prueba otra
> Availability Domain, reduce OCPU/RAM o reintenta más tarde. Es un límite
> temporal de la nube, no un error de tu configuración.

#### 2.3.5 Primer arranque y actualización del sistema

Conéctate por SSH (sección 3) y ejecuta:

```bash
sudo apt update
sudo apt upgrade -y
sudo apt install -y ca-certificates curl gnupg git ufw
```

Verifica la versión:

```bash
lsb_release -a
uname -m
```

Salida esperada:

```text
Distributor ID: Ubuntu
Description:    Ubuntu 22.04.x LTS
Release:        22.04
Codename:       jammy
aarch64
```

`aarch64` confirma que es ARM64 (shape A1.Flex).

#### 2.3.6 Instalar Docker Engine y el plugin Compose

Método oficial (recomendado):

```bash
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | \
  sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Habilita Docker al inicio y agrega tu usuario al grupo:

```bash
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
```

> **Cierra sesión y vuelve a entrar** para que el grupo `docker` surta efecto.
> Mientras tanto, usa `sudo docker ...`.

Verifica:

```bash
docker --version
docker compose version
sudo docker run --rm hello-world
```

#### 2.3.7 Firewall del sistema operativo

Oracle Ubuntu suele venir sin `ufw` activo, pero es buena práctica revisarlo:

```bash
sudo ufw status
```

Si está inactivo, puedes dejarlo así porque la Security List ya filtra, o
activarlo permitiendo solo lo necesario:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status verbose
```

> **Cuidado:** si activas `ufw` sin permitir SSH, perderás el acceso. Abre
> siempre el 22 primero.

### 2.4 Diagrama de la red creada

```text
Internet
   │
   ▼
┌──────────────────────────────┐
│ Internet Gateway             │
└──────────────┬───────────────┘
               │
┌──────────────▼───────────────────────────────┐
│ VCN 10.0.0.0/16                              │
│                                              │
│  ┌────────────────────────────────────────┐  │
│  │ Subnet pública 10.0.1.0/24             │  │
│  │ Security List: 22, 80, 443             │  │
│  │                                        │  │
│  │  ┌──────────────────────────────────┐  │  │
│  │  │ Instancia metafit-vps            │  │  │
│  │  │ Ubuntu 22.04 · A1.Flex · Docker  │  │  │
│  │  │ IP privada 10.0.1.x              │  │  │
│  │  │ IP pública 132.145.203.32        │  │  │
│  │  └──────────────────────────────────┘  │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

### 2.5 Verificación desde tu PC

Cuando la instancia esté lista, comprueba conectividad:

```powershell
Test-NetConnection 132.145.203.32 -Port 22
Test-NetConnection 132.145.203.32 -Port 80
Test-NetConnection 132.145.203.32 -Port 443
```

Los tres deben devolver `TcpTestSucceeded : True`. Si el 22 falla, revisa la
Security List y tu IP.

### 2.6 Particularidades de A1.Flex

- **Arquitectura ARM64:** usa imágenes multi-arquitectura. Las oficiales de
  `node`, `mariadb`, `nginx` y `n8nio/n8n` funcionan.
- **Capacidad limitada:** la capa gratuita no garantiza disponibilidad
  inmediata. Reintenta o cambia de Availability Domain.
- **Rendimiento:** 2 OCPU y 12 GB son más que suficientes para MetaFit. Si
  bajas a 1 OCPU / 6 GB, vigila el uso con `docker stats`.
- **IP pública efímera:** un stop/start puede cambiarla. Para producción real,
  reserva una IP pública o usa un dominio con DNS actualizable.

### 2.7 Checklist de la sección

- [ ] VCN creada con CIDR `10.0.0.0/16`.
- [ ] Subnet pública con ruta `0.0.0.0/0 → Internet Gateway`.
- [ ] Security List con 22, 80 y 443.
- [ ] Instancia Ubuntu 22.04 en shape A1.Flex.
- [ ] IP pública anotada.
- [ ] Docker y Compose instalados.
- [ ] `sudo docker run --rm hello-world` funciona.

---

## 3. El acceso SSH

### 3.1 ¿Qué es SSH y en qué se diferencia de RDP?

**SSH (Secure Shell)** es un protocolo para abrir una terminal remota cifrada en
un servidor Linux. **RDP (Remote Desktop Protocol)** es un protocolo gráfico de
Windows: te muestra el escritorio completo.

| Característica | SSH | RDP |
|---|---|---|
| Sistema típico | Linux / Unix | Windows |
| Interfaz | Terminal (texto) | Escritorio gráfico |
| Puerto por defecto | `22/tcp` | `3389/tcp` |
| Autenticación | Llave pública/privada (recomendada) | Usuario/contraseña, a veces certificado |
| Ancho de banda | Muy bajo | Alto |
| Uso en MetaFit | Administrar la VPS Ubuntu | No se usa |

> **Analogía:** SSH es enviar comandos por carta certificada; RDP es mirar la
> pantalla de otra computadora y mover su mouse.

### 3.2 Cómo funcionan las llaves pública y privada

Una llave SSH es un par criptográfico:

```text
┌─────────────────────┐         ┌─────────────────────┐
│ Llave PRIVADA       │         │ Llave PÚBLICA       │
│ metafit_ssh.key     │         │ metafit_ssh.pub     │
│                     │         │                     │
│ Se queda en TU PC   │  genera │ Se copia al SERVIDOR│
│ NUNCA se comparte   │◄───────►│ ~/.ssh/authorized_keys│
└─────────────────────┘         └─────────────────────┘
```

- La **privada** demuestra tu identidad. Si alguien la copia, puede entrar como
  tú.
- La **pública** se puede repartir sin riesgo. El servidor la usa para verificar
  la firma de la privada.
- Nunca se envía la privada por correo, chat o Git.

### 3.3 Generar el par de llaves en PowerShell

Abre PowerShell y ejecuta:

```powershell
ssh-keygen -t ed25519 -a 100 -C "metafit-vps" -f "$HOME\.ssh\metafit_vps"
```

- `-t ed25519`: algoritmo moderno y rápido.
- `-a 100`: número de rondas de derivación (más resistencia a fuerza bruta).
- `-C`: comentario para identificar la llave.
- `-f`: ruta del archivo.

Se crean dos archivos:

```text
C:\Users\<usuario>\.ssh\metafit_vps       ← privada
C:\Users\<usuario>\.ssh\metafit_vps.pub   ← pública
```

Muestra la pública:

```powershell
Get-Content "$HOME\.ssh\metafit_vps.pub"
```

Salida típica:

```text
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI... metafit-vps
```

> En este proyecto la llave usada está en
> `C:\Users\Sena\.oci\metafit_ssh.key`. Es solo una ubicación; lo importante es
> que la privada tenga permisos restringidos.

### 3.4 Cargar la llave pública en Oracle Cloud

Tienes dos momentos:

**A. Al crear la instancia:** en **Add SSH keys → Upload public key**, selecciona
`metafit_vps.pub`. Oracle la instalará para el usuario `ubuntu`.

**B. En una instancia ya creada:** conéctate por la consola serial o con otra
llave y agrega la pública:

```bash
nano ~/.ssh/authorized_keys
# Pega el contenido de metafit_vps.pub en una línea nueva
chmod 600 ~/.ssh/authorized_keys
chmod 700 ~/.ssh
```

> No pegues la llave privada. El archivo `authorized_keys` solo contiene llaves
> públicas.

### 3.5 Conectarse desde PowerShell: comando exacto

```powershell
ssh -i C:\Users\Sena\.oci\metafit_ssh.key ubuntu@132.145.203.32
```

Desglose:

| Parte | Significado |
|---|---|
| `ssh` | Cliente SSH incluido en Windows 10/11 |
| `-i C:\Users\Sena\.oci\metafit_ssh.key` | Archivo de llave privada |
| `ubuntu` | Usuario de la imagen Ubuntu de Oracle |
| `132.145.203.32` | IP pública de la VPS |

La primera vez verás:

```text
The authenticity of host '132.145.203.32' can't be established.
ED25519 key fingerprint is SHA256:...
Are you sure you want to continue connecting (yes/no/[fingerprint])?
```

Escribe `yes` y presiona Enter. Ese fingerprint se guarda en
`C:\Users\Sena\.ssh\known_hosts`.

Si todo está bien, verás el prompt:

```text
ubuntu@metafit-vps:~$
```

> **Usuario incorrecto:** en Ubuntu de Oracle es `ubuntu`, no `opc` ni `root`.
> En imágenes Oracle Linux el usuario es `opc`. Usar el usuario equivocado da
> `Permission denied (publickey)`.

### 3.6 Simplificar la conexión con `~/.ssh/config`

Crea o edita `C:\Users\Sena\.ssh\config`:

```text
Host metafit-vps
    HostName 132.145.203.32
    User ubuntu
    IdentityFile C:\Users\Sena\.oci\metafit_ssh.key
    ServerAliveInterval 60
    ServerAliveCountMax 3
```

Desde entonces basta:

```powershell
ssh metafit-vps
```

También funciona con `scp`:

```powershell
scp .\backup.sql metafit-vps:~/backups/
```

### 3.7 Permisos de la llave privada en Windows

OpenSSH rechaza llaves privadas con permisos demasiado abiertos:

```text
WARNING: UNPROTECTED PRIVATE KEY FILE!
Permissions for '...' are too open.
```

Solución en PowerShell (ejecuta como tu usuario, no como administrador):

```powershell
$key = "C:\Users\Sena\.oci\metafit_ssh.key"
icacls $key /inheritance:r
icacls $key /grant:r "$($env:USERNAME):(R)"
```

En Linux/macOS:

```bash
chmod 600 ~/.ssh/metafit_vps
chmod 700 ~/.ssh
```

### 3.8 Túneles SSH para servicios privados

n8n y phpMyAdmin no están expuestos a Internet. Para abrirlos de forma segura:

**n8n:**

```powershell
ssh -i C:\Users\Sena\.oci\metafit_ssh.key `
    -L 5678:127.0.0.1:5678 `
    ubuntu@132.145.203.32
```

Luego abre `http://localhost:5678` en tu navegador. El tráfico viaja cifrado por
SSH; el puerto 5678 de la VPS sigue cerrado a Internet.

**phpMyAdmin:**

```powershell
ssh -i C:\Users\Sena\.oci\metafit_ssh.key `
    -L 8080:127.0.0.1:8080 `
    ubuntu@132.145.203.32
```

Luego abre `http://localhost:8080`.

> Deja la terminal SSH abierta mientras uses el túnel. Si la cierras, el túnel
> se corta.

### 3.9 Errores frecuentes y cómo diagnosticarlos

| Síntoma | Causa probable | Solución |
|---|---|---|
| `Connection timed out` | Security List sin 22, IP equivocada, instancia apagada | Revisar Security List, IP y estado |
| `Permission denied (publickey)` | Usuario incorrecto, llave no cargada, llave privada equivocada | Usar `ubuntu`, revisar `authorized_keys`, usar `-v` |
| `UNPROTECTED PRIVATE KEY FILE` | Permisos amplios en Windows | `icacls` como se explicó |
| `Host key verification failed` | La IP se reutilizó y cambió la huella | `ssh-keygen -R 132.145.203.32` y reconectar |
| `Too many authentication failures` | SSH prueba muchas llaves | `-o IdentitiesOnly=yes -i <ruta>` |
| Se corta al rato | NAT/timeout | `ServerAliveInterval 60` en `~/.ssh/config` |

Para depurar:

```powershell
ssh -vvv -i C:\Users\Sena\.oci\metafit_ssh.key ubuntu@132.145.203.32
```

### 3.10 Buenas prácticas de seguridad

- Usa una passphrase en la llave privada.
- No compartas la llave privada ni la subas a Git.
- Restringe el puerto 22 a tu IP cuando sea posible.
- Desactiva autenticación por contraseña en `/etc/ssh/sshd_config`:
  ```text
  PasswordAuthentication no
  PubkeyAuthentication yes
  ```
  Luego `sudo systemctl reload ssh`.
- Rota llaves si un miembro del equipo sale del proyecto.
- Monitorea intentos de login fallidos con `journalctl -u ssh`.

---

## 4. Comandos de supervivencia en Ubuntu

### 4.1 Anatomía del prompt

```text
ubuntu@metafit-vps:~/Equipo_Metafit$
│      │            │
│      │            └── directorio actual
│      └── nombre del servidor
└── usuario
```

- `$` indica usuario normal.
- `#` indica root (¡cuidado!).
- `~` es el home: `/home/ubuntu`.

### 4.2 Navegación y archivos

| Comando | Qué hace | Ejemplo |
|---|---|---|
| `pwd` | Muestra la ruta actual | `pwd` |
| `ls` | Lista archivos | `ls -la` |
| `cd` | Cambia de carpeta | `cd ~/Equipo_Metafit` |
| `cd ..` | Sube un nivel | `cd ..` |
| `mkdir` | Crea carpeta | `mkdir -p ~/backups` |
| `cp` | Copia | `cp .env .env.backup` |
| `mv` | Mueve o renombra | `mv viejo.txt nuevo.txt` |
| `rm` | Borra archivo | `rm archivo.txt` |
| `rm -rf` | Borra carpeta recursivamente | **Peligroso**, verifica dos veces |
| `cat` | Muestra contenido | `cat .env` |
| `less` | Pagina contenido | `less README.md` |
| `head` | Primeras líneas | `head -n 20 archivo` |
| `tail` | Últimas líneas | `tail -n 50 archivo` |
| `grep` | Busca texto | `grep -n "DB_HOST" .env` |
| `find` | Busca archivos | `find . -name "*.md"` |
| `chmod` | Cambia permisos | `chmod 600 archivo` |
| `chown` | Cambia dueño | `sudo chown ubuntu:ubuntu archivo` |
| `df -h` | Espacio en disco | `df -h` |
| `free -h` | Memoria RAM | `free -h` |
| `du -sh` | Tamaño de carpeta | `du -sh *` |
| `history` | Historial de comandos | `history` |
| `clear` | Limpia pantalla | `clear` |

> **Tip:** usa `Tab` para autocompletar y `Ctrl + R` para buscar en el historial.

### 4.3 Editar archivos con `nano`

`nano` es el editor más amigable para principiantes:

```bash
nano .env
```

Atajos:

| Atajo | Acción |
|---|---|
| `Ctrl + O` | Guardar |
| `Enter` | Confirmar nombre |
| `Ctrl + X` | Salir |
| `Ctrl + K` | Cortar línea |
| `Ctrl + U` | Pegar |
| `Ctrl + W` | Buscar |
| `Ctrl + G` | Ayuda |

> Si `nano` no está instalado: `sudo apt install -y nano`.

### 4.4 Sistema y servicios

| Comando | Qué hace |
|---|---|
| `sudo apt update` | Actualiza lista de paquetes |
| `sudo apt upgrade -y` | Instala actualizaciones |
| `systemctl status docker` | Estado de Docker |
| `sudo systemctl restart docker` | Reinicia Docker |
| `journalctl -u docker --no-pager -n 100` | Logs del servicio |
| `sudo reboot` | Reinicia el servidor |
| `uptime` | Tiempo encendido y carga |
| `top` / `htop` | Procesos en tiempo real |
| `whoami` | Usuario actual |
| `hostname` | Nombre del servidor |

### 4.5 Docker: los comandos que más usarás

| Comando | Qué hace |
|---|---|
| `sudo docker ps` | Contenedores corriendo |
| `sudo docker ps -a` | Todos, incluidos los detenidos |
| `sudo docker logs metafit_backend` | Logs completos |
| `sudo docker logs -f --tail 100 metafit_backend` | Últimas 100 líneas y sigue en vivo |
| `sudo docker exec -it metafit_backend sh` | Entra al contenedor |
| `sudo docker inspect metafit_backend` | Configuración detallada |
| `sudo docker stats` | CPU/RAM en vivo |
| `sudo docker images` | Imágenes descargadas |
| `sudo docker system df` | Espacio usado por Docker |
| `sudo docker system prune` | Limpia recursos no usados |
| `sudo docker compose ps` | Estado del compose |
| `sudo docker compose up -d` | Levanta en segundo plano |
| `sudo docker compose up -d --build backend` | Reconstruye el backend |
| `sudo docker compose down` | Detiene y elimina contenedores |
| `sudo docker compose logs -f backend` | Logs del servicio |

> **Diferencia clave:** `docker` maneja un contenedor; `docker compose` maneja
> el conjunto definido en `docker-compose.yml`.

### 4.6 Recetas específicas de MetaFit

**Ver el estado general:**

```bash
cd ~/Equipo_Metafit
sudo docker compose ps
sudo docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

**Ver logs del backend:**

```bash
sudo docker logs --tail 200 metafit_backend
```

**Probar el health check interno:**

```bash
curl -s http://127.0.0.1:3001/health
```

**Probar el health check público:**

```bash
curl -s https://132-145-203-32.sslip.io/api/health
```

**Entrar a MariaDB:**

```bash
sudo docker exec -it metafit_db \
  mariadb -u root -p"$DB_PASSWORD" metafit
```

Dentro de MariaDB:

```sql
SHOW TABLES;
SELECT COUNT(*) FROM USUARIO;
SELECT COUNT(*) FROM AFILIADO;
EXIT;
```

**Validar Nginx:**

```bash
sudo docker exec metafit_frontend_prod nginx -t
```

**Reiniciar solo el backend:**

```bash
sudo docker compose restart backend
```

**Ver uso de disco y memoria:**

```bash
df -h
free -h
sudo docker stats --no-stream
```

### 4.7 Seguridad al usar la terminal

- `rm -rf` no perdona. Antes de ejecutarlo, ejecuta `pwd` y `ls` para confirmar
  dónde estás.
- No pegues comandos de Internet sin entenderlos.
- `sudo` da permisos de root: úsalo solo cuando sea necesario.
- Guarda backups antes de tocar la base de datos.
- No ejecutes `docker compose down -v` en producción: borra los volúmenes.

---

## 5. Conexión con GitHub

### 5.1 Git no es GitHub

- **Git** es el sistema de control de versiones que corre en tu PC y en el VPS.
- **GitHub** es el servicio en la nube donde se aloja el repositorio remoto.

El flujo es:

```text
Tu PC  ──push──►  GitHub  ──pull──►  VPS
   ▲                                  │
   └────────── clone/pull ────────────┘
```

### 5.2 Clonar el repositorio en el VPS

Instala Git (si no está):

```bash
sudo apt update
sudo apt install -y git
```

Clona:

```bash
cd ~
git clone https://github.com/juanscarvajal04-droid/Equipo_Metafit.git
cd Equipo_Metafit
```

Verifica:

```bash
git remote -v
git status
git log --oneline -5
```

Salida esperada del remoto:

```text
origin  https://github.com/juanscarvajal04-droid/Equipo_Metafit.git (fetch)
origin  https://github.com/juanscarvajal04-droid/Equipo_Metafit.git (push)
```

### 5.3 Autenticación con token personal (PAT)

GitHub ya no acepta la contraseña de la cuenta para operaciones Git por HTTPS.
Necesitas un **Personal Access Token (PAT)**.

**Crear el token:**

1. GitHub → **Settings → Developer settings → Personal access tokens**.
2. Elige **Fine-grained tokens** (recomendado) o **Tokens (classic)**.
3. Para fine-grained:
   - Repository access: **Only select repositories → Equipo_Metafit**.
   - Permissions: **Contents → Read and write**.
   - Expiration: 30–90 días.
4. Genera y copia el token. Se muestra **una sola vez**.

> **Nunca** escribas el token en un archivo versionado, en un README o en un
> mensaje de commit. Si se filtra, revócalo inmediatamente.

### 5.4 Configurar el credential helper

En el VPS:

```bash
git config --global user.name "MetaFit Deploy"
git config --global user.email "deploy@metafit.local"
git config --global credential.helper store
```

La primera vez que hagas `git pull`, Git pedirá:

```text
Username for 'https://github.com': juanscarvajal04-droid
Password for 'https://juanscarvajal04-droid@github.com': <PEGAR_EL_PAT>
```

> `credential.helper store` guarda las credenciales en `~/.git-credentials` en
> texto plano. Es cómodo, pero en un servidor compartido es mejor
> `credential.helper 'cache --timeout=3600'` o una deploy key SSH.

Para cambiar el helper:

```bash
git config --global --unset credential.helper
git config --global credential.helper 'cache --timeout=3600'
```

Para borrar credenciales guardadas:

```bash
git credential reject
# protocol=https
# host=github.com
# (Enter)
```

### 5.5 Hacer `git pull` correctamente

Antes de actualizar, revisa que no haya cambios locales:

```bash
cd ~/Equipo_Metafit
git status
```

Si está limpio:

```bash
git pull --ff-only origin main
```

`--ff-only` evita merges automáticos inesperados: si las historias divergieron,
Git falla y te obliga a decidir conscientemente.

Verifica el commit:

```bash
git log -1 --oneline
git rev-parse HEAD
```

### 5.6 Estrategia de ramas del proyecto

| Rama | Contenido | ¿Se despliega? |
|---|---|---|
| `main` | Código, configuración y despliegue | Sí |
| `rama-documentacion` | Manuales, auditorías y documentación | No |
| `feature/*` | Trabajo temporal por funcionalidad | No |

La documentación se separó de `main` para que el repositorio de código no
crezca con manuales, imágenes y evidencias. El README de `main` apunta a:

```text
https://github.com/juanscarvajal04-droid/Equipo_Metafit/tree/rama-documentacion/documentacion
```

**Comandos útiles de ramas:**

```bash
git branch                 # ramas locales
git branch -r              # ramas remotas
git switch main            # cambiar a main
git switch -c feature/x    # crear y cambiar
git push -u origin feature/x
```

### 5.7 Manejo de cambios locales en la VPS

La VPS puede tener ajustes propios (por ejemplo, CSP en `frontend_web/index.html`
o correcciones en `database/01_estructura.sql`). Si haces `git pull` y hay
conflictos:

**Opción A — guardar temporalmente:**

```bash
git stash push -m "ajustes vps"
git pull --ff-only origin main
git stash pop
```

**Opción B — actualizar un solo archivo desde el remoto:**

```bash
git fetch origin main
git show origin/main:frontend_web/src/services/api.js > frontend_web/src/services/api.js
```

**Opción C — comparar antes de decidir:**

```bash
git diff -- archivo
git diff origin/main -- archivo
```

> No hagas `git reset --hard` en la VPS sin backup: perderías ajustes locales
> que pueden ser necesarios para TLS, CSP o la base de datos.

### 5.8 Alternativa recomendada: deploy key SSH

Para un servidor, una **deploy key** es más segura que guardar un PAT:

```bash
ssh-keygen -t ed25519 -C "metafit-vps-deploy" -f ~/.ssh/github_metafit
cat ~/.ssh/github_metafit.pub
```

Copia la pública en GitHub → **Settings → Deploy keys → Add deploy key**
(marca solo lectura si el VPS no necesita hacer push). Configura el remoto:

```bash
git remote set-url origin git@github.com:juanscarvajal04-droid/Equipo_Metafit.git
ssh -T git@github.com
```

### 5.9 Checklist de GitHub

- [ ] Git instalado en el VPS.
- [ ] Repositorio clonado en `~/Equipo_Metafit`.
- [ ] `git remote -v` apunta al repositorio correcto.
- [ ] PAT o deploy key configurados.
- [ ] `git pull --ff-only origin main` funciona.
- [ ] `.env` y llaves privadas fuera de Git.

---

## 6. Despliegue con Docker Compose

### 6.1 Modelo mental de Docker

| Concepto | Qué es | En MetaFit |
|---|---|---|
| Imagen | Plantilla inmutable | `mariadb:11`, `node:22-alpine`, `nginx:alpine` |
| Contenedor | Instancia en ejecución de una imagen | `metafit_db`, `metafit_backend` |
| Volumen | Almacenamiento persistente | `metafit_db_data`, `metafit_uploads`, `n8n_data` |
| Red | Red virtual para que los contenedores se hablen | `metafit_net` |
| Puerto | Mapeo host → contenedor | `127.0.0.1:3001:3001` |
| Compose | Archivo que orquesta varios contenedores | `docker-compose.yml` |

> **Analogía:** la imagen es la receta; el contenedor es el pastel; el volumen es
> la caja donde guardas el pastel; la red es la mesa donde se comunican los
> invitados.

### 6.2 Servicios de MetaFit

| Servicio | Imagen / build | Contenedor | Puerto interno | Publicación | Volumen |
|---|---|---|---|---|---|
| `db` | `mariadb:11` | `metafit_db` | `3306` | `127.0.0.1:3306` | `metafit_db_data` |
| `backend` | `./backend/Dockerfile` | `metafit_backend` | `3001` | `127.0.0.1:3001` | `metafit_uploads` |
| `frontend_prod` | `nginx:alpine` | `metafit_frontend_prod` | `80`, `443` | `0.0.0.0:80`, `0.0.0.0:443` | `frontend_web/dist` (bind) |
| `n8n` | `n8nio/n8n:3.4.4` | `metafit_n8n` | `5678` | `127.0.0.1:5678` | `n8n_data` |
| `phpmyadmin` | `phpmyadmin:latest` | `metafit_phpmyadmin` | `80` | `8080` (opcional) | — |

> `frontend_prod` no construye una imagen propia: usa Nginx y monta la carpeta
> `frontend_web/dist` generada por Vite. Por eso, para actualizar el frontend de
> la VPS hay que reconstruir `dist`, no “reconstruir la imagen del frontend”.

### 6.3 Anatomía del `docker-compose.yml`

Versión simplificada y comentada (los secretos vienen de `.env`):

```yaml
services:
  db:
    image: mariadb:11
    container_name: metafit_db
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
    ports:
      - "127.0.0.1:3306:3306"
    volumes:
      - ./database:/docker-entrypoint-initdb.d:ro
      - metafit_db_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "mariadb-admin", "ping", "--skip-ssl", "-h", "127.0.0.1", "-u", "root", "-p${DB_PASSWORD}"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 40s
    networks:
      - metafit_net

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: metafit_backend
    restart: unless-stopped
    environment:
      NODE_ENV: production
      PORT: ${PORT}
      DB_HOST: db
      DB_PORT: 3306
      DB_USER: ${DB_USER}
      DB_PASSWORD: ${DB_PASSWORD}
      DB_NAME: ${DB_NAME}
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXPIRES_IN: ${JWT_EXPIRES_IN:-8h}
      CORS_ORIGINS: ${CORS_ORIGINS}
      N8N_WEBHOOK_URL: ${N8N_WEBHOOK_URL:-http://n8n:5678}
      FRONTEND_URL: https://metafit-frontend-78x6.onrender.com
    ports:
      - "127.0.0.1:${PORT}:${PORT}"
    volumes:
      - metafit_uploads:/app/uploads
    depends_on:
      db:
        condition: service_healthy
    networks:
      - metafit_net

  frontend_prod:
    image: nginx:alpine
    container_name: metafit_frontend_prod
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./frontend_web/dist:/usr/share/nginx/html:ro
      - ./deploy/nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - /var/www/certbot:/var/www/certbot:ro
    depends_on:
      - backend
    networks:
      - metafit_net

  n8n:
    image: n8nio/n8n:3.4.4
    container_name: metafit_n8n
    restart: unless-stopped
    environment:
      - TZ=America/Bogota
      - GENERIC_TIMEZONE=America/Bogota
      - N8N_HOST=localhost
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - N8N_ENCRYPTION_KEY=${N8N_ENCRYPTION_KEY}
      - N8N_WEBHOOK_URL=http://localhost:5678/
      - N8N_SECURE_COOKIE=false
      - N8N_DIAGNOSTICS_ENABLED=false
    ports:
      - "127.0.0.1:5678:5678"
    volumes:
      - n8n_data:/home/node/.n8n
    networks:
      - metafit_net

volumes:
  metafit_db_data:
  metafit_uploads:
  n8n_data:

networks:
  metafit_net:
    driver: bridge
```

**Claves para leerlo:**

- `depends_on` con `condition: service_healthy` espera a que MariaDB responda.
- `DB_HOST: db` usa el nombre del servicio en la red Docker, no `localhost`.
- Los puertos `127.0.0.1:...` solo escuchan en loopback.
- `./frontend_web/dist:/usr/share/nginx/html:ro` monta el build estático.
- Los certificados viven fuera del contenedor, en `/etc/letsencrypt`.
- Los volúmenes con nombre sobreviven a `docker compose down`.

### 6.4 Crear el archivo `.env`

En la raíz del repositorio:

```bash
cd ~/Equipo_Metafit
cp .env.example .env
nano .env
```

Variables mínimas:

```env
PORT=3001

DB_HOST=db
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<DB_PASSWORD>
DB_NAME=metafit
DB_SSL=false

JWT_SECRET=<JWT_SECRET>
JWT_EXPIRES_IN=8h
CORS_ORIGINS=https://metafit-frontend-78x6.onrender.com,http://localhost:5173,http://127.0.0.1:5173

BREVO_API_KEY=<BREVO_API_KEY>
SMTP_HOST=smtp-relay.sendinblue.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=<SMTP_USER>
SMTP_PASS=<SMTP_PASS>
SMTP_FROM=<SMTP_FROM>

URL_APK=https://metafit-frontend-78x6.onrender.com/app/metafit.apk
FRONTEND_URL=https://metafit-frontend-78x6.onrender.com

N8N_WEBHOOK_URL=http://n8n:5678
N8N_ENCRYPTION_KEY=<N8N_ENCRYPTION_KEY>

CLOUDINARY_CLOUD_NAME=<CLOUDINARY_CLOUD_NAME>
CLOUDINARY_API_KEY=<CLOUDINARY_API_KEY>
CLOUDINARY_API_SECRET=<CLOUDINARY_API_SECRET>

VITE_API_URL=https://132-145-203-32.sslip.io/api
```

> `VITE_API_URL` se usa en tiempo de **build** del frontend, no dentro del
> contenedor de Nginx. Si cambias la URL de la API, reconstruye `dist`.

Protege el archivo:

```bash
chmod 600 .env
```

### 6.5 Primer despliegue paso a paso

#### Paso 1 — Clonar y entrar al proyecto

```bash
cd ~
git clone https://github.com/juanscarvajal04-droid/Equipo_Metafit.git
cd Equipo_Metafit
```

#### Paso 2 — Crear `.env`

```bash
cp .env.example .env
nano .env
chmod 600 .env
```

#### Paso 3 — Levantar la base de datos

```bash
sudo docker compose up -d db
sudo docker compose ps
sudo docker logs --tail 100 metafit_db
```

Espera a que el estado sea `healthy`. La primera vez, MariaDB ejecuta los
scripts de `database/` en orden:

```text
01_estructura.sql
02_migracion_movil.sql
03_mejoras_estructura.sql
04_datos_iniciales.sql
05_password_reset.sql
```

> Los scripts solo se ejecutan si el volumen `metafit_db_data` está vacío. Si
> necesitas reinicializar, `docker compose down -v` **borra los datos**. Úsalo
> solo en local o con backup.

#### Paso 4 — Construir y levantar el backend

```bash
sudo docker compose build backend
sudo docker compose up -d backend
sudo docker logs --tail 100 metafit_backend
```

Verifica:

```bash
curl -s http://127.0.0.1:3001/health
```

Salida esperada:

```json
{"status":"ok","db":"MySQL conectado","timestamp":"..."}
```

#### Paso 5 — Construir el frontend

El frontend de la VPS es un build estático. Se recomienda construirlo con Node
20 en un contenedor para no depender del Node del host:

```bash
cd ~/Equipo_Metafit
sudo docker run --rm \
  -v "$PWD/frontend_web:/app" \
  -w /app \
  -e VITE_API_URL=https://132-145-203-32.sslip.io/api \
  node:20-alpine npm run build
```

Esto genera `frontend_web/dist/`. Verifica:

```bash
ls -la frontend_web/dist
grep -o 'assets/index-[A-Za-z0-9_-]*\.js' frontend_web/dist/index.html | head -1
```

#### Paso 6 — Levantar Nginx

```bash
sudo docker compose up -d frontend_prod
sudo docker exec metafit_frontend_prod nginx -t
sudo docker compose ps
```

Si Nginx dice `syntax is ok`, abre:

```text
https://132-145-203-32.sslip.io
```

> Si el navegador muestra un error de certificado, revisa la sección 6.7.

#### Paso 7 — Levantar n8n

```bash
sudo docker compose up -d n8n
sudo docker logs --tail 100 metafit_n8n
```

Abre un túnel SSH y entra a la UI:

```powershell
ssh -i C:\Users\Sena\.oci\metafit_ssh.key `
    -L 5678:127.0.0.1:5678 `
    ubuntu@132.145.203.32
```

Luego `http://localhost:5678`. Importa los flujos de `n8n/flujos/`, configura
las credenciales de Telegram, Brevo y MySQL, y actívalos.

### 6.6 Cómo funciona Nginx en este proyecto

El archivo `deploy/nginx.conf` define dos servidores:

**Servidor 80 (HTTP):**

```nginx
server {
    listen 80 default_server;
    server_name _;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://132-145-203-32.sslip.io$request_uri;
    }
}
```

- Permite el reto ACME de Let's Encrypt.
- Redirige todo lo demás a HTTPS.

**Servidor 443 (HTTPS):**

```nginx
server {
    listen 443 ssl;
    http2 on;
    server_name 132-145-203-32.sslip.io;

    ssl_certificate     /etc/letsencrypt/live/132-145-203-32.sslip.io/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/132-145-203-32.sslip.io/privkey.pem;

    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        rewrite ^/api/(.*)$ /$1 break;
        proxy_pass http://metafit_backend:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /uploads/ {
        proxy_pass http://metafit_backend:3001;
    }

    location = /health {
        proxy_pass http://metafit_backend:3001;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Puntos clave:

- `/api/` quita el prefijo antes de enviar al backend.
- `/uploads/` sirve las fotos locales si Cloudinary no está configurado.
- `/health` expone el health check.
- `/assets/` cachea los bundles con hash.
- `/` usa `try_files` para que React Router funcione en rutas profundas.

> **SPA:** si entras directo a `/afiliados`, Nginx no encuentra ese archivo y
> devuelve `index.html`; React Router se encarga de mostrar la vista correcta.

### 6.7 TLS con Let's Encrypt

El certificado se emite para `132-145-203-32.sslip.io`. `sslip.io` es un DNS
comodín que resuelve `132-145-203-32.sslip.io` a `132.145.203.32`; no hay que
configurar una zona DNS propia.

**Instalar Certbot:**

```bash
sudo apt update
sudo apt install -y certbot
```

**Emitir el certificado (método webroot):**

```bash
sudo mkdir -p /var/www/certbot
sudo certbot certonly --webroot \
  -w /var/www/certbot \
  -d 132-145-203-32.sslip.io \
  --email <TU_CORREO> \
  --agree-tos \
  --non-interactive
```

Los archivos quedan en:

```text
/etc/letsencrypt/live/132-145-203-32.sslip.io/fullchain.pem
/etc/letsencrypt/live/132-145-203-32.sslip.io/privkey.pem
```

**Renovación automática:**

```bash
sudo systemctl status certbot.timer
sudo certbot renew --dry-run
```

Si la prueba pasa, el `timer` renueva antes de que venza. Para recargar Nginx
después de renovar, agrega un hook en
`/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh`:

```bash
#!/bin/sh
docker exec metafit_frontend_prod nginx -s reload
```

```bash
sudo chmod +x /etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh
```

> **Si la IP cambia:** el dominio `sslip.io`, el certificado y las URLs de la API
> deben actualizarse. Por eso, en producción real conviene un dominio propio y
> una IP reservada.

### 6.8 Inicialización y persistencia de la base de datos

MariaDB guarda los datos en el volumen `metafit_db_data`. Los scripts de
`database/` se ejecutan **solo la primera vez** que el volumen está vacío.

**Ver tablas:**

```bash
sudo docker exec -it metafit_db \
  mariadb -u root -p"$DB_PASSWORD" metafit -e "SHOW TABLES;"
```

**Backup lógico:**

```bash
mkdir -p ~/backups
sudo docker exec metafit_db \
  mariadb-dump -u root -p"$DB_PASSWORD" \
  --single-transaction --routines --triggers --events \
  metafit > ~/backups/metafit_$(date +%F_%H%M).sql
```

**Restaurar:**

```bash
sudo docker exec -i metafit_db \
  mariadb -u root -p"$DB_PASSWORD" metafit < ~/backups/metafit_2026-12-09.sql
```

**Reinicializar (solo local, nunca en producción sin backup):**

```bash
sudo docker compose down -v
sudo docker compose up -d db
```

> **Regla:** antes de cualquier migración, haz backup y prueba la restauración
> en un entorno local.

### 6.9 n8n: automatizaciones y webhooks

n8n corre en la misma red Docker que el backend. El backend lo llama por el
nombre del servicio:

```text
http://n8n:5678
```

Flujos del repositorio:

| Archivo | Disparador | Acción |
|---|---|---|
| `factura-pago.json` | Webhook de pago | Correo de factura por Brevo |
| `recordatorio-pago.json` | Cron diario | Correo de recordatorio |
| `notificaciones-telegram.json` | Webhooks de afiliado, pago y rutina | Mensaje a Telegram |
| `google-sheets-registro.json` | Webhooks de afiliado y pago | Registro en Google Sheets |

**Importar un flujo:**

1. Abre la UI por túnel SSH.
2. Menú **⋯ → Import from File**.
3. Selecciona el JSON de `n8n/flujos/`.
4. Configura credenciales.
5. Activa el flujo.

**Webhooks que dispara el backend:**

```text
POST /webhook/factura-pago
POST /webhook/nuevo-afiliado
POST /webhook/pago-registrado
POST /webhook/rutina-asignada
```

> Si n8n responde 404, el flujo no está importado o no está activo. Revisa
> `docker logs metafit_n8n` y la pestaña de ejecuciones.

**Seguridad de n8n:**

- Solo escucha en `127.0.0.1:5678`.
- La UI se usa por túnel SSH.
- `N8N_ENCRYPTION_KEY` debe ser estable: si cambia, las credenciales guardadas
  dejan de descifrarse.
- No expongas n8n a Internet sin autenticación y HTTPS.

### 6.10 Flujo de actualización

Cuando hay cambios en `main`:

```bash
cd ~/Equipo_Metafit
git pull --ff-only origin main
```

**Si cambió el backend:**

```bash
sudo docker compose build backend
sudo docker compose up -d backend
sudo docker logs --tail 100 metafit_backend
curl -s http://127.0.0.1:3001/health
```

**Si cambió el frontend:**

```bash
sudo docker run --rm \
  -v "$PWD/frontend_web:/app" \
  -w /app \
  -e VITE_API_URL=https://132-145-203-32.sslip.io/api \
  node:20-alpine npm run build
sudo docker compose up -d --force-recreate frontend_prod
```

**Si cambió n8n:**

```bash
sudo docker compose up -d n8n
```

> En Render, el frontend se reconstruye automáticamente al hacer push a `main`.
> En la VPS, el backend y el `dist` del frontend se actualizan con los comandos
> anteriores.

### 6.11 Rollback

Si un despliegue rompe producción:

```bash
cd ~/Equipo_Metafit
git log --oneline -10
git switch --detach <COMMIT_ANTERIOR>
sudo docker compose build backend
sudo docker compose up -d backend
```

Para volver a `main`:

```bash
git switch main
git pull --ff-only origin main
```

> **Base de datos:** un rollback de código no revierte migraciones. Si el cambio
> incluyó SQL, restaura el backup correspondiente y coordina con el equipo.

### 6.12 Backups recomendados

| Qué | Cómo | Frecuencia |
|---|---|---|
| Base de datos | `mariadb-dump` | Diaria |
| Fotos locales | Tar del volumen `metafit_uploads` | Diaria/semanal |
| n8n | Tar del volumen `n8n_data` | Semanal |
| `.env` | Copia cifrada fuera del servidor | Al cambiar |
| Config Nginx/TLS | `deploy/nginx.conf` + `/etc/letsencrypt` | Al cambiar |

Ejemplo de backup de volúmenes:

```bash
sudo docker run --rm \
  -v metafit_uploads:/data \
  -v "$PWD/backups:/backup" \
  alpine tar czf /backup/uploads_$(date +%F).tar.gz -C /data .
```

> Guarda los backups fuera de la VPS. Un backup en el mismo disco no protege
> contra fallos del disco.

### 6.13 Monitoreo y salud

**Estado de contenedores:**

```bash
sudo docker compose ps
sudo docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

**Salud de la API:**

```bash
curl -s https://132-145-203-32.sslip.io/api/health
```

**Certificado:**

```bash
sudo certbot certificates
sudo certbot renew --dry-run
```

**Disco y memoria:**

```bash
df -h
free -h
sudo docker stats --no-stream
```

**Logs:**

```bash
sudo docker logs --tail 200 metafit_backend
sudo docker logs --tail 200 metafit_frontend_prod
sudo docker logs --tail 200 metafit_n8n
```

### 6.14 Troubleshooting

| Síntoma | Causa probable | Solución |
|---|---|---|
| `502 Bad Gateway` | Backend caído o Nginx no lo resuelve | `docker compose ps`, `docker logs metafit_backend`, `nginx -t` |
| `504 Gateway Timeout` | Backend lento o bloqueado | Revisar logs, DB y `docker stats` |
| `db` unhealthy | MariaDB inicializando o volumen corrupto | `docker logs metafit_db`; esperar o restaurar backup |
| `ECONNREFUSED db:3306` | Backend arrancó antes que la DB | Verificar `depends_on` y healthcheck |
| CORS error | Origen no permitido | Agregar el origen a `CORS_ORIGINS` y reiniciar backend |
| Certificado vencido | `certbot.timer` falló | `certbot renew --dry-run`, revisar logs |
| Frontend en blanco | `dist` viejo o error de build | Reconstruir `dist` y revisar consola del navegador |
| n8n webhook 404 | Flujo no importado/inactivo | Importar y activar el flujo |
| `Permission denied` SSH | Usuario/llave incorrectos | Usar `ubuntu`, revisar permisos y `authorized_keys` |
| Disco lleno | Imágenes/logs/volúmenes | `docker system df`, `docker system prune`, limpiar backups |
| `exec format error` | Imagen x86 en ARM | Usar imagen multi-arquitectura/ARM64 |

### 6.15 Checklist final de despliegue

- [ ] VCN, subnet y Security List correctas.
- [ ] SSH funciona con la llave privada.
- [ ] Docker y Compose instalados.
- [ ] Repositorio clonado y actualizado.
- [ ] `.env` creado con permisos `600`.
- [ ] `metafit_db` healthy.
- [ ] `metafit_backend` responde `/health` con `db: MySQL conectado`.
- [ ] `frontend_web/dist` generado con `VITE_API_URL` correcta.
- [ ] `metafit_frontend_prod` sirve HTTPS y `nginx -t` OK.
- [ ] Certificado Let's Encrypt válido y renovación probada.
- [ ] n8n corriendo y flujos activos.
- [ ] `https://132-145-203-32.sslip.io/api/health` responde 200.
- [ ] Login y carga de foto funcionan de extremo a extremo.
- [ ] Backups configurados.

---

## 7. Glosario

| Término | Definición |
|---|---|
| **API** | Interfaz que permite a dos programas comunicarse; en MetaFit es REST/JSON sobre HTTPS. |
| **Backend** | Programa que ejecuta la lógica de negocio y accede a la base de datos. |
| **Contenedor** | Proceso aislado creado a partir de una imagen Docker. |
| **Docker** | Plataforma para empaquetar y ejecutar aplicaciones en contenedores. |
| **Docker Compose** | Herramienta para definir y orquestar varios contenedores con un YAML. |
| **Frontend** | Interfaz que ve el usuario; en MetaFit es React. |
| **JWT** | Token firmado que prueba la identidad del usuario. |
| **Let's Encrypt** | Autoridad certificadora gratuita que emite certificados TLS. |
| **Nginx** | Servidor web y proxy inverso. |
| **n8n** | Herramienta de automatización de flujos de trabajo. |
| **PAT** | Personal Access Token; credencial para Git por HTTPS. |
| **Render** | Plataforma PaaS usada para el frontend. |
| **SSH** | Protocolo de terminal remota cifrada. |
| **Subnet** | División lógica de una VCN. |
| **TLS** | Protocolo que cifra HTTPS. |
| **VCN** | Virtual Cloud Network; red virtual de Oracle Cloud. |
| **VPS** | Virtual Private Server; máquina virtual en la nube. |

---

## 8. Anexos

### 8.1 Chuleta de comandos

```bash
# Conectarse
ssh -i C:\Users\Sena\.oci\metafit_ssh.key ubuntu@132.145.203.32

# Ir al proyecto
cd ~/Equipo_Metafit

# Estado
git status
sudo docker compose ps

# Actualizar código
git pull --ff-only origin main

# Backend
sudo docker compose build backend
sudo docker compose up -d backend
sudo docker logs -f --tail 100 metafit_backend

# Frontend
sudo docker run --rm -v "$PWD/frontend_web:/app" -w /app \
  -e VITE_API_URL=https://132-145-203-32.sslip.io/api \
  node:20-alpine npm run build
sudo docker compose up -d --force-recreate frontend_prod

# n8n
sudo docker compose up -d n8n
sudo docker logs -f --tail 100 metafit_n8n

# Salud
curl -s http://127.0.0.1:3001/health
curl -s https://132-145-203-32.sslip.io/api/health

# Nginx
sudo docker exec metafit_frontend_prod nginx -t

# Base de datos
sudo docker exec -it metafit_db mariadb -u root -p"$DB_PASSWORD" metafit

# Backup
sudo docker exec metafit_db mariadb-dump -u root -p"$DB_PASSWORD" \
  --single-transaction --routines --triggers metafit > ~/backups/metafit.sql
```

### 8.2 URLs de producción

| Recurso | URL |
|---|---|
| Frontend | https://metafit-frontend-78x6.onrender.com |
| API | https://132-145-203-32.sslip.io/api |
| Swagger | https://132-145-203-32.sslip.io/api/api-docs/ |
| OpenAPI JSON | https://132-145-203-32.sslip.io/api/api-docs.json |
| Health | https://132-145-203-32.sslip.io/api/health |
| APK | https://metafit-frontend-78x6.onrender.com/app/metafit.apk |
| Repositorio | https://github.com/juanscarvajal04-droid/Equipo_Metafit |
| Documentación | https://github.com/juanscarvajal04-droid/Equipo_Metafit/tree/rama-documentacion/documentacion |

### 8.3 Decisiones de arquitectura (ADR resumido)

| Decisión | Alternativa descartada | Motivo |
|---|---|---|
| Frontend en Render | Servir frontend desde la VPS | CDN, deploy automático y menor carga en la VPS |
| Backend en VPS | Mantener Render Web Service | Control de red, costos y convivencia con la BD |
| MariaDB en Docker | MySQL gestionado | Persistencia y costo dentro de Always Free |
| Nginx como proxy | Exponer Node directamente | TLS, compresión, caché y una sola entrada |
| n8n en Docker | Automatizaciones dentro del backend | Aislamiento y flujos editables sin recompilar |
| Token PAT para Git | Contraseña de GitHub | GitHub no permite contraseña para Git |
| sslip.io + Let's Encrypt | Comprar dominio | HTTPS sin costo para la demo |

### 8.4 Ejercicios propuestos

1. **Red:** dibuja tu VCN y marca dónde vive la Security List.
2. **SSH:** genera un par de llaves nuevo y conéctate con `-v` para ver el
   handshake.
3. **Docker:** identifica qué contenedor escucha en 443 y cuál en 3306.
4. **Git:** crea una rama `feature/prueba`, haz un commit vacío y bórrala.
5. **Nginx:** explica por qué `/api/health` funciona pero `/health` también.
6. **Base de datos:** haz un backup, restáuralo en local y compara conteos.
7. **TLS:** ejecuta `certbot renew --dry-run` y lee la salida.
8. **n8n:** importa un flujo y verifica el webhook con `curl`.

---

> **Fin del manual.** Si algo no coincide con la realidad del servidor, la
> realidad tiene prioridad: actualiza este documento y deja evidencia del cambio.
> La infraestructura se documenta para que otra persona pueda reproducirla, no
> para decorar el repositorio.
