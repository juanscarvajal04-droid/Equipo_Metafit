# Despliegue MetaFit en Oracle VPS

## URLs activas

- Frontend + API: `https://132-145-203-32.sslip.io`
- API: `https://132-145-203-32.sslip.io/api`
- Health: `https://132-145-203-32.sslip.io/api/health`
- SSH: `ssh -i C:\Users\Sena\.oci\metafit_ssh.key ubuntu@132.145.203.32`

El frontend y la API comparten origen, por lo que no dependen de CORS para el
funcionamiento normal. El backend sigue aceptando el origen de Render para
cuando se actualice el frontend alojado allí.

## Servicios

- `metafit_db`: MariaDB 11, publicada solo en `127.0.0.1:3306`.
- `metafit_backend`: Node.js, publicado solo en `127.0.0.1:3001`.
- `metafit_frontend_prod`: Nginx con TLS, puertos `80` y `443`.
- Volumen `metafit_uploads`: conserva las fotos subidas cuando Cloudinary no
  está configurado.

## Comandos de operación

```bash
cd ~/Equipo_Metafit

# Levantar/actualizar servicios
sudo docker compose up -d db backend frontend_prod

# Reconstruir el frontend con la API nueva
sudo docker run --rm -v "$PWD/frontend_web:/app" -w /app \
  -e VITE_API_URL=https://132-145-203-32.sslip.io/api \
  node:20-alpine sh -c "npm run build"

# Ver estado y logs
sudo docker ps
sudo docker logs --tail 100 metafit_backend
sudo docker exec metafit_frontend_prod nginx -t
```

## TLS

Certificado Let's Encrypt para `132-145-203-32.sslip.io`, renovado por
`certbot.timer`. La renovación usa webroot (`/var/www/certbot`) y recarga
Nginx con el hook configurado. La prueba `certbot renew --dry-run` ya pasó.

## Firewall

La security list de OCI solo permite `22`, `80` y `443`. MySQL y el backend
no son accesibles desde Internet; se enlazan a `127.0.0.1`.

## Render actualizado

El frontend de Render `https://metafit-frontend-78x6.onrender.com` ya apunta
al backend de Oracle y el login fue validado de extremo a extremo:

- `VITE_API_URL=https://132-145-203-32.sslip.io/api` en el servicio estático
  `srv-d9kbkdm1egvs7385ofu0`.
- El CSP corregido quedó publicado en `main` (commit `7f799a5`) y el
  `buildCommand` volvió a `npm install && npm run build`.
- El APK se compila con EAS (`preview`) desde el workflow
  `.github/workflows/build-apk.yml`, se reemplaza en
  `frontend_web/public/app/metafit.apk` y la landing lo descarga desde
  `/app/metafit.apk`.
- Deploy final `dep-dc89a3vsou6s73bk0as0` en estado `live` con el commit
  `e47a9e7`.

## Limitaciones actuales

- `CLOUDINARY_*`, `BREVO_API_KEY` y las variables `SMTP_*` se copiaron desde
  el backend viejo de Render al `.env` de la VPS. Cloudinary autentica al
  arrancar y la clave de Brevo responde correctamente en `/v3/account`.
- La IP pública de la instancia es efímera. Un reinicio conserva la IP; un
  stop/start puede cambiarla. Si eso ocurre hay que actualizar el dominio
  `sslip.io`, el certificado y las URLs.
