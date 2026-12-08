# KatuStyle – Sistema Fullstack de Chompas y Poleras (El Alto - La Paz)
**Estudiante:** Oscar Felipe Valencia Sanchez  
**Carrera:** Informática – Materia: TAW251 (Backend / Fullstack)

---

## Estructura del Proyecto (`proyecto/`)

- `proyecto/frontend/` — Aplicación React 19 + TypeScript + Vite + Tailwind CSS + Axios + Cloudflare Turnstile + jsPDF (con vista previa antes de descargar PDF y carga de fotografía por prenda).
- `proyecto/backend/` — API REST en NestJS 12 + TypeORM + PostgreSQL + JWT + bcryptjs + Turnstile + Multer (`uploads/`) + Logs de Acceso + Swagger (`/docs`) + Scalar (`/reference`) + PDFKit.
- `proyecto/docker-compose.yml` — Orquestación completa (`db` PostgreSQL 17 + `backend` + `frontend` Nginx).
- `proyecto/k8s/` — Manifiestos de Kubernetes (`config.yaml`, `backend.yaml`, `frontend.yaml`) conectados a PostgreSQL persistente en Docker Compose.

---

## Opción 1: Ejecutar todo con Docker

1. Abre **Docker Desktop** en tu equipo.
2. En la carpeta `proyecto/`, ejecuta:

```powershell
docker compose up -d --build
```

3. Accesos:
   - **Frontend Web:** [http://localhost:8080](http://localhost:8080)
   - **Backend API:** [http://localhost:3001/api](http://localhost:3001/api)
   - **Swagger:** [http://localhost:3001/docs](http://localhost:3001/docs)
   - **Scalar:** [http://localhost:3001/reference](http://localhost:3001/reference)

---

## Opción 2: Demo en Kubernetes (como en la auxiliatura)

Mantiene PostgreSQL persistente en Docker Compose (`katustyle_db`) y corre Backend y Frontend en Kubernetes (`LoadBalancer` en `:3001` y `:8080`):

1. En **Docker Desktop $\rightarrow$ Settings $\rightarrow$ Kubernetes**, habilita **Enable Kubernetes** (`kubeadm`) y espera que esté en verde.
2. Asegúrate de que PostgreSQL ya haya creado las tablas con `docker compose up -d` y libera los puertos `3001` y `8080` deteniendo los contenedores app de Compose:

```powershell
cd proyecto
docker compose up -d db
docker compose stop backend frontend
kubectl apply -f k8s/
kubectl get pods
```

3. Comandos útiles para defender ante el docente:
   - **Escalar a 3 copias del backend:** `kubectl scale deployment katustyle-backend --replicas=3`
   - **Ver reparto entre pods:** `1..6 | ForEach-Object { curl.exe -s http://localhost:3001/api/health; "" }`
   - **Simular caída y recuperación automática:** `curl.exe http://localhost:3001/api/crash`
   - **Limpiar y volver a Compose:** `kubectl delete -f k8s/; docker compose up -d`

---

## Opción 3: Modo Desarrollo (Local)

### Backend (`proyecto/backend`)
```powershell
cd proyecto/backend
npm run start:dev
```
Con `SEED_ON_START=true` carga roles (`ADMIN`, `VENDEDOR`, `CLIENTE`), los 3 usuarios demo, las categorías (`Chompas`, `Poleras`) y los 12 modelos reales con sus 24 variantes.

### Frontend (`proyecto/frontend`)
En `proyecto/frontend/.env`:
- `VITE_USE_API=true` conecta en vivo con NestJS (`http://localhost:3001`).
- `VITE_USE_API=false` funciona sin backend en modo local.

```powershell
cd proyecto/frontend
npm run dev
```

---

## Cuentas de Prueba

| Rol | Correo | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@katustyle.com` | `Admin123*` |
| **Vendedor** | `vendedor@katustyle.com` | `Ventas2026*` |
| **Cliente** | `cliente@gmail.com` | `Cliente123*` |
