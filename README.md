# KatuStyle — Sistema Fullstack de Gestión para Tienda de Ropa

**Estudiante:** Oscar Felipe Valencia Sanchez  
**Carrera:** Informática — Materia: **TAW251**  
**Ubicación comercial:** Calle 7 y Jorge Carrasco, El Alto – La Paz, Bolivia  

---

## Despliegue en Producción (En Vivo)

| Servicio | URL | Plataforma |
| :--- | :--- | :--- |
| **Aplicación Web (Frontend)** | [https://katustyle.vercel.app](https://katustyle.vercel.app) | Vercel (Vite + React) |
| **API Backend** | [https://katustyle-backend.onrender.com/api](https://katustyle-backend.onrender.com/api) | Render (Docker Node 24) |
| **Documentación Swagger** | [https://katustyle-backend.onrender.com/docs](https://katustyle-backend.onrender.com/docs) | Swagger / OpenAPI |
| **Documentación Scalar** | [https://katustyle-backend.onrender.com/reference](https://katustyle-backend.onrender.com/reference) | Scalar API Reference |
| **Base de Datos** | PostgreSQL 17 gestionado | Neon (`us-east-1`, SSL) |
| **Repositorio GitHub** | [https://github.com/OscarLPB/proyecto-backend-II-2026](https://github.com/OscarLPB/proyecto-backend-II-2026) | GitHub (`main`) |

---

## Stack Tecnológico y Funcionalidades

- **Frontend (`proyecto/frontend/`):** React 19, TypeScript, Vite 8, Tailwind CSS 4, Axios, Cloudflare Turnstile (`@marsidev/react-turnstile`), diseño responsivo móvil y `jsPDF` + `jspdf-autotable` con carga bajo demanda y ventana previa (`PdfPreviewModal`) antes de descargar comprobantes o inventarios.
- **Backend (`proyecto/backend/`):** NestJS 12, TypeORM, PostgreSQL, autenticación JWT, contraseñas cifradas con `bcryptjs` y evaluación de fortaleza (`Débil` / `Intermedia` / `Fuerte`), bloqueo temporal tras 3 intentos fallidos, CAPTCHA Turnstile (`CaptchaGuard`), recuperación de contraseña con envío real de correos vía **Brevo API v3**, subida de imágenes con Multer (`/uploads`), registro de logs de acceso (`log_acceso`), reportes PDFKit y documentación Swagger/Scalar.
- **Asistente Inteligente (KatuBot):** endpoint `POST /api/agente/preguntar` conectado al inventario y ventas reales de PostgreSQL usando **Google Gemini (`gemini-3.5-flash-lite`)** cuando `GEMINI_API_KEY` está configurada y motor de respaldo local en BD si la clave no está presente.

---

## Estructura del Repositorio (`proyecto/`)

```text
proyecto/
├── backend/              # API REST NestJS + TypeORM + Dockerfile
│   ├── .env.example      # Plantilla de variables del backend
│   └── src/              # Módulos (auth, captcha, mail, prenda, venta, pedido, reporte, agente, log-acceso, seed)
├── frontend/             # Aplicación React + Vite + Nginx Dockerfile
│   ├── .env.example      # Plantilla de variables VITE_*
│   └── public/assets/    # Logotipos y 24 fotografías reales del catálogo
├── k8s/                  # Manifiestos Kubernetes (config.yaml, backend.yaml, frontend.yaml)
├── .env.example          # Plantilla para Docker Compose
└── docker-compose.yml    # Orquestación local (db PostgreSQL + backend + frontend)
```

---

## Cómo Ejecutar el Proyecto

### Opción 1: Docker Compose (todo en contenedores)
1. Abre **Docker Desktop** y asegúrate de tener tu `.env` (puedes partir de `.env.example`).
2. Dentro de `proyecto/`, ejecuta:
   ```powershell
   docker compose up -d --build
   ```
3. Accesos locales:
   - **Frontend Web:** `http://localhost:8080`
   - **Backend API:** `http://localhost:3001/api`
   - **Swagger / Scalar:** `http://localhost:3001/docs` y `http://localhost:3001/reference`

---

### Opción 2: Kubernetes Local (Docker Desktop)
Mantiene PostgreSQL persistente en Docker Compose (`katustyle_db` en puerto `5439`) y levanta Backend + Frontend como Services `LoadBalancer` en Kubernetes:

1. Activa **Docker Desktop → Settings → Kubernetes**.
2. Inicia solo PostgreSQL y libera los puertos `:3001` y `:8080`:
   ```powershell
   cd proyecto
   docker compose up -d db
   docker compose stop backend frontend
   kubectl apply -f k8s/
   kubectl get pods,svc
   ```
   *(Opcional: crea `k8s/secrets.local.yaml` ignorado por Git con el Secret `katustyle-secrets-local` para inyectar `BREVO_API_KEY`, `BREVO_FROM_MAIL` y `GEMINI_API_KEY`).*
3. Comandos útiles de demostración:
   - **Escalar backend a 3 réplicas:** `kubectl scale deployment katustyle-backend --replicas=3`
   - **Balanceo entre pods:** `1..6 | ForEach-Object { curl.exe -s http://localhost:3001/api/health; "" }`
   - **Simular caída y autorecuperación (`DEMO=true`):** `curl.exe http://localhost:3001/api/crash`
   - **Volver a Compose:** `kubectl delete -f k8s/; docker compose up -d`

---

### Opción 3: Modo Desarrollo y Verificación Local

#### Backend (`proyecto/backend`)
```powershell
cd proyecto/backend
cp .env.example .env
npm install
npm run lint
npm test
npm run start:dev
```
Con `DB_SYNC=true` y `SEED_ON_START=true`, en el primer arranque se crean automáticamente las tablas, roles (`ADMIN`, `VENDEDOR`, `CLIENTE`), cuentas demo, categorías (`Chompas`, `Poleras`) y los 12 modelos iniciales.

#### Frontend (`proyecto/frontend`)
En `proyecto/frontend/.env`:
- `VITE_USE_API=true` conecta con el backend (`http://localhost:3001`).
- `VITE_USE_API=false` permite trabajar en modo demostración offline con `localStorage`.

```powershell
cd proyecto/frontend
cp .env.example .env
npm install
npm run lint
npm run build
npm run dev
```

---

## Variables de Entorno en la Nube (Referencia Rápida)

- **Render (`backend/`):** `DATABASE_URL` (Neon), `DB_SSL=true`, `DB_SYNC=true`, `SEED_ON_START=true`, `JWT_SECRET`, `FRONT_URL=https://katustyle.vercel.app`, `TURNSTILE_SECRET_KEY`, `BREVO_API_KEY`, `BREVO_FROM_MAIL`, `BREVO_FROM_NAME`, `GEMINI_API_KEY` *(opcional)*, `GEMINI_MODEL=gemini-3.5-flash-lite`.
- **Vercel (`frontend/`):** `VITE_USE_API=true`, `VITE_API_URL=https://katustyle-backend.onrender.com`, `VITE_TURNSTILE_SITE_KEY`.

---

## Cuentas Demo Iniciales

| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@katustyle.com` | `Admin123*` |
| **Vendedor** | `vendedor@katustyle.com` | `Ventas2026*` |
| **Cliente** | `cliente@gmail.com` | `Cliente123*` |
