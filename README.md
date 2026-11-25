# 🥑 JOSBECORSA — BeaverVault Backend

> **Sistema Integral de Gestión Mayorista: Acopio, Transporte, Distribución, Kilos y Ventas de Palta**  
> Desarrollado bajo los principios de **Clean Architecture Estricta**, **Domain-Driven Design (DDD)**, Node.js, Express, TypeScript y PostgreSQL.

[![Node.js Version](https://img.shields.io/badge/Node.js-v20%20%7C%20v22-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%20%7C%2016-336791.svg)](https://www.postgresql.org/)
[![Architecture](https://img.shields.io/badge/Architecture-Clean%20Architecture-orange.svg)]()
[![Documentation](https://img.shields.io/badge/API%20Docs-Scalar%20%2F%20OpenAPI%203.0-purple.svg)](http://localhost:3000/docs)

---

## 📑 Tabla de Contenidos
1. [Descripción del Negocio](#-1-descripción-del-negocio)
2. [Flujo Operativo en 4 Etapas](#-2-flujo-operativo-en-4-etapas)
3. [Matriz Estricta de Clasificación](#-3-matriz-estricta-de-clasificación)
4. [Arquitectura de Software (Clean Architecture)](#-4-arquitectura-de-software-clean-architecture)
5. [Seguridad y Control de Acceso](#-5-seguridad-y-control-de-acceso)
6. [Modelo de Datos (PostgreSQL)](#-6-modelo-de-datos-postgresql)
7. [Catálogo de Endpoints de la API](#-7-catálogo-de-endpoints-de-la-api)
8. [Instalación y Puesta en Marcha](#-8-instalación-y-puesta-en-marcha)
9. [Scripts Disponibles](#-9-scripts-disponibles)
10. [Documentación Interactiva](#-10-documentación-interactiva)

---

## 🏢 1. Descripción del Negocio

**JOSBECORSA S.A.C.** es una empresa mayorista comercializadora de palta en el mercado peruano. Gestiona la adquisición de fruta directamente a productores en zonas agrícolas de provincia, su traslado terrestre a Lima y su comercialización en puestos del Mercado Mayorista.

El backend de **BeaverVault** proporciona trazabilidad física y contable completa, control multi-empresa (Multi-Tenant), gestión de gastos operativos en cada punto de la cadena de suministro, y control de saldos y créditos (fiados).

---

## 🔄 2. Flujo Operativo en 4 Etapas

El ciclo de vida del negocio sigue una secuencia rigurosa e irreversible:

```
┌────────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐
│  ETAPA 1: PROVINCIA    │ ───► │  ETAPA 2: TRANSPORTE   │ ───► │    ETAPA 3: LIMA       │ ───► │   ETAPA 4: VENTAS      │
│  Acopio & Jabas        │      │  Flete Terrestre       │      │  Descarga & Almacén    │      │  Kilos (¡Sin Merma!)   │
└────────────────────────┘      └────────────────────────┘      └────────────────────────┘      └────────────────────────┘
```

### 📍 Etapa 1: Provincia (Acopio de Campo)
- **Compra por Lotes:** Registro del lote de acopio con origen geográfico (Chanchamayo, Huaral, etc.), fecha y responsable de compra.
- **Armado de Jabas:** Clasificación de fruta en jabas asignando variedad, categoría, código de color distintivo, número de bultos y peso bruto inicial.
- **Liquidación de Seleccionadores:** Cálculo y registro de pago a seleccionadores de campo por jaba evaluada (`tarifa × cantidad`).

### 🚚 Etapa 2: Transporte (Flete a Lima)
- **Asignación de Flete:** Registro del transportista contratado y costo acordado de transporte.
- **Transición de Estado:** Las jabas y el lote pasan formalmente al estado `En Transito`.
- **Gasto Operativo:** Se crea automáticamente el registro contable de egreso por flete.

### 🏬 Etapa 3: Lima (Llegada, Descarga y Distribución Física)
- **Llegada al Mercado:** Marcación del lote como `Recibido` con fecha y hora de ingreso.
- **Cuadrilla de Descarga:** Liquidación a estibadores y cargadores según tarifa por jaba/bulto.
- **Movimiento Físico:** Traslado de jabas completas a diferentes ubicaciones físicas (`Camara Frio`, `Puesto Principal`, `Puesto Contingencia`).
- **Fraccionamiento (`dividirJaba`):** Capacidad de separar un lote de jabas en dos submódulos con pesos proporcionales para repartir stock a diferentes puestos.

### ⚖️ Etapa 4: Ventas, Stock en Kilos y Fiados
- **Transformación de Jabas a Kilos:** Proceso transaccional en el que la jaba pasa al estado `Convertida_Kilos`.
- ⚠️ **REGLA DE ORO DEL NEGOCIO:** **¡NO EXISTE MERMA!** El 100% del peso bruto de la jaba se convierte íntegramente en kilogramos disponibles en inventario.
- **Venta Mayorista:** Facturación de despacho estrictamente en kilogramos netos por variedad y categoría, descontando stock en tiempo real mediante criterio FIFO.
- **Liquidación Automática de Lote:** Cuando el remanente de peso de un acopio llega a cero, el sistema marca el acopio como `Liquidado`.
- **Módulo de Fiados:** Registro de ventas a crédito, seguimiento de fechas de vencimiento, amortización parcial (abonos) y cancelación total con actualización del método de pago.

---

## 🥑 3. Matriz Estricta de Clasificación

El dominio aplica una validación estricta (`validarClasificacion`) que impide ingresar datos incompatibles:

| Variedad de Palta | Categorías Permitidas |
| :--- | :--- |
| **Fuerte** | `1era`, `2da`, `3era`, `4ta`, `Semimanchada`, `Manchada` |
| **Hass** | `1era`, `2da`, `3era`, `4ta`, `Manchada` |
| **Naval** | `Limpia`, `Manchada` |
| **Villacampa** | `1era`, `Manchada` |

---

## 🏛️ 4. Arquitectura de Software (Clean Architecture)

El proyecto está diseñado bajo Clean Architecture desacoplada en 4 capas concéntricas con regla de dependencia hacia adentro (el dominio no depende de ningún framework ni librería externa):

```
src/
├── domain/                      # Capa 1: Núcleo del Dominio (Lógica Pura)
│   ├── constants/               # Matriz de clasificación, enums de estados y ubicaciones
│   ├── entities/                # Entidades con lógica y reglas de negocio
│   │   ├── Acopio.ts, Jaba.ts, GastoOperativo.ts, InventarioKilos.ts
│   │   ├── Venta.ts, DetalleVenta.ts, Fiado.ts
│   │   └── Empresa.ts, Ubicacion.ts, Usuario.ts, Rol.ts, SuperAdministrador.ts
│   ├── errors/                  # DomainError, ValidationError, BusinessRuleError
│   └── repositories/            # Contratos e interfaces abstractas (IRepository)
│
├── application/                 # Capa 2: Casos de Uso y Orquestación
│   ├── dtos/                    # Schemas de validación Zod y tipos TypeScript
│   └── use-cases/               # Implementación de casos de uso por módulo
│       ├── acopio/              # RegistrarAcopio, RegistrarGastoSeleccionador
│       ├── transporte/          # RegistrarTransporte
│       ├── lima/                # RegistrarDescargaLima, DistribuirUbicacion
│       ├── ventas/              # TransformarJabasAKilos, RegistrarVentaKilos
│       ├── fiados/              # RegistrarFiado
│       ├── auth/                # LoginSuperAdmin (SuperAdmin y Usuarios)
│       └── configuracion/       # RegistrarEmpresa, Rol, Ubicacion, Usuario, SuperAdmin
│
├── interfaces/                  # Capa 3: Adaptadores de Entrada (HTTP / Presentación)
│   ├── controllers/             # Parseo de Request, ejecución de Casos de Uso y Response
│   ├── middlewares/             # authMiddleware (JWT Bearer) y errorHandler global
│   └── routes/                  # api.routes.ts (Montaje de rutas protegidas y públicas)
│
└── infrastructure/              # Capa 4: Frameworks, Base de Datos y Herramientas
    ├── config/                  # env.ts (Lectura y tipado de variables de entorno)
    ├── database/                # pool.ts (Conexión PostgreSQL) y schema.sql
    │   └── seeds/               # seed-superadmin.ts (Inicializador del sistema)
    ├── docs/                    # openapi.ts (Especificación OpenAPI 3.0 completa)
    ├── repositories/            # Implementaciones de repositorios con consultas SQL (pg)
    ├── app.ts                   # Configuración del servidor Express, CORS y Scalar UI
    ├── server.ts                # Entrypoint de arranque del servidor
    └── test-connection.ts       # Script de diagnóstico de base de datos
```

---

## 🔒 5. Seguridad y Control de Acceso

- **Hasheo Seguro de Credenciales:** Las contraseñas se reciben en texto plano sobre HTTPS y son hasheadas con `bcryptjs` (salt de 10 rondas) antes de tocar PostgreSQL. Ningún hash o clave se expone en las respuestas JSON.
- **Autenticación Unificada:** El endpoint `/api/auth/login` permite autenticar tanto a `SuperAdministradores` (acceso global) como a `Usuarios` operativos de empresas específicas.
- **Tokens JWT:** Generación de token firmado con HMAC-SHA256 y expiración de 8 horas.
- **Protección de Endpoints:** Todas las operaciones de negocio requieren el encabezado:
  ```http
  Authorization: Bearer <TOKEN_JWT>
  ```
- **Manejo Centralizado de Errores:** Middleware que traduce errores de validación (`ZodError` → 400), negocio (`BusinessRuleError` → 422), dominio (`ValidationError` → 400) y fallos internos (500) a un formato estandarizado.

---

## 🗄️ 6. Modelo de Datos (PostgreSQL)

12 tablas normalizadas con claves primarias UUID v4 (`uuid_generate_v4()`):

| Tabla | Descripción | Llaves / Relaciones Principales |
| :--- | :--- | :--- |
| `super_administradores` | Usuarios con privilegios globales en la plataforma | `super_admin_id` (PK) |
| `empresas` | Tenants o razones sociales operativas | `empresa_id` (PK) |
| `roles` | Perfiles de acceso (`Administrador`, `Vendedor`, etc.) | `rol_id` (PK) |
| `usuarios` | Personal operativo asignado a una empresa | `empresa_id` (FK), `rol_id` (FK) |
| `ubicaciones` | Almacenes y puestos de venta (`Acopio`, `Camara Frio`, `Puesto Principal`, etc.) | `empresa_id` (FK) |
| `acopios` | Lotes de compra de palta adquiridos en provincia | `empresa_id` (FK), `creado_por_usuario_id` (FK) |
| `jabas` | Bultos individuales con código de color, tipo, calidad y pesos | `acopio_id` (FK), `ubicacion_id` (FK) |
| `gastos_operativos` | Egresos de operación (`Seleccionador`, `Transporte`, `Estibador`, `Cargador`) | `acopio_id` (FK), `usuario_registro_id` (FK) |
| `inventarios_kilos` | Stock neto disponible en puesto comercial por tipo y categoría | `ubicacion_id` (FK) |
| `ventas` | Cabeceras de transacciones de venta en puesto comercial | `empresa_id` (FK), `ubicacion_id` (FK), `vendedor_usuario_id` (FK) |
| `detalles_venta` | Líneas de detalle con kilos despachados, precio y subtotal | `venta_id` (FK) |
| `fiados` | Registro de créditos, fechas de aviso y amortizaciones | `empresa_id` (FK), `creado_por_usuario_id` (FK) |

---

## 🔌 7. Catálogo de Endpoints de la API

Todos los endpoints (salvo `/api/auth/login`, `/health`, `/docs` y `/openapi.json`) requieren autenticación con `Bearer Token`.

### 🔑 Autenticación & Diagnóstico
- `POST /api/auth/login` — Autenticación general de SuperAdmins y Usuarios (retorna JWT).
- `GET /health` — Verificación de disponibilidad del servicio.
- `GET /` — Mensaje de bienvenida con enlaces rápidos a documentación y rutas base.

### 👑 Super Administradores
- `POST /api/super-admins` — Registrar un nuevo super administrador.
- `GET /api/super-admins` — Listar todos los super administradores.
- `DELETE /api/super-admins/:superAdminId` — Eliminar un super administrador.

### 🏢 Configuración (Empresas, Roles, Ubicaciones, Usuarios)
- `POST /api/roles` | `GET /api/roles` | `DELETE /api/roles/:rolId` — CRUD de roles.
- `POST /api/empresas` | `GET /api/empresas` | `DELETE /api/empresas/:empresaId` — CRUD de empresas.
- `POST /api/ubicaciones` | `DELETE /api/ubicaciones/:ubicacionId` — Gestión de ubicaciones físicas.
- `GET /api/empresas/:empresaId/ubicaciones` — Ubicaciones de una empresa.
- `POST /api/usuarios` | `DELETE /api/usuarios/:usuarioId` — Gestión de usuarios con hash automático.
- `GET /api/empresas/:empresaId/usuarios` — Personal de una empresa.

### 🥑 Etapa 1: Acopio (Provincia)
- `POST /api/acopios` — Registrar compra de lote con su lista de jabas clasificadas.
- `GET /api/empresas/:empresaId/acopios` — Listar lotes de una empresa con sus jabas y gastos.
- `DELETE /api/acopios/:acopioId` — Eliminar acopio (limpia inventarios y dependencias).
- `POST /api/acopios/:acopioId/gastos/seleccionador` — Registrar pago a seleccionador de campo.

### 💰 Gastos Operativos (Unificado)
- `GET /api/empresas/:empresaId/gastos` — Historial general de gastos operativos por empresa.
- `GET /api/acopios/:acopioId/gastos` — Gastos imputados a un lote específico.
- `PUT /api/gastos/:gastoId` — Modificar datos o montos de un gasto registrado.
- `DELETE /api/gastos/:gastoId` — Eliminar un gasto operativo.

### 🚚 Etapa 2: Transporte
- `POST /api/acopios/:acopioId/transporte` — Asignar flete terrestre y marcar lote `En Transito`.

### 🏬 Etapa 3: Lima (Distribución)
- `POST /api/acopios/:acopioId/gastos/descarga` — Registrar gasto de estibadores/cargadores y marcar lote `Recibido`.
- `PATCH /api/jabas/:jabaId/ubicacion` — Mover jaba completa a otra ubicación (Cámara, Puesto).
- `POST /api/jabas/:jabaId/dividir` — Fraccionar jaba por bultos y kilos para repartición física.

### ⚖️ Etapa 4: Ventas y Stock en Kilos
- `POST /api/jabas/:jabaId/transformar-kilos` — Transformar jaba a kilos disponibles (¡Sin Merma!).
- `GET /api/ubicaciones/:ubicacionId/inventario-kilos` — Consultar stock disponible de un puesto específico.
- `GET /api/empresas/:empresaId/inventario-kilos` — Resumen consolidado de stock de todos los puestos de la empresa.
- `POST /api/ventas` — Registrar venta por kilos con descuento FIFO automático de inventario.
- `GET /api/empresas/:empresaId/ventas` — Historial de ventas con detalle de productos despachados.
- `PATCH /api/ventas/:ventaId/metodo-pago` — Actualizar forma de pago de un comprobante.

### 📋 Módulo de Fiados (Créditos)
- `POST /api/fiados` — Registrar cuenta por cobrar a un cliente deudor.
- `GET /api/empresas/:empresaId/fiados` — Listado de deudas pendientes y vencidas por empresa.
- `PATCH /api/fiados/:fiadoId` — Actualizar saldo, registrar amortizaciones (abonos) o saldar deuda.
- `DELETE /api/fiados/:fiadoId` — Eliminar o anular un registro de fiado.

---

## 🚀 8. Instalación y Puesta en Marcha

### Prerrequisitos
- **Node.js:** Versión 20.x o 22.x LTS instalada.
- **PostgreSQL:** Versión 15 o superior ejecutándose localmente o en un servidor remoto.
- **Gestor de paquetes:** `npm` (incluido con Node.js).

### Paso a Paso

1. **Clonar el repositorio y situarse en la carpeta:**
   ```bash
   cd BeaverVaultBackend
   ```

2. **Instalar dependencias del proyecto:**
   ```bash
   npm install
   ```

3. **Configurar el entorno (`.env`):**  
   Crea o edita el archivo `.env` en la raíz del backend con los datos reales de tu base de datos:
   ```env
   # Puerto del servidor
   PORT=3000

   # Conexión a PostgreSQL
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=tu_password_real
   DB_NAME=beavervault_db

   # Clave de firma de tokens JWT
   JWT_SECRET=clave_secreta_jwt_muy_segura_2026
   ```

4. **Crear la base de datos y tablas:**  
   En tu cliente PostgreSQL favorito (pgAdmin, DBeaver o `psql`), ejecuta:
   ```sql
   CREATE DATABASE beavervault_db;
   ```
   Luego, ejecuta todo el script de creación contenido en [`src/infrastructure/database/schema.sql`](src/infrastructure/database/schema.sql).

5. **Verificar conexión con PostgreSQL:**
   ```bash
   npm run test:db
   ```
   *Debe confirmar conexión exitosa y listar las 12 tablas detectadas.*

6. **Crear el Super Administrador inicial (Seed):**
   ```bash
   npm run seed:admin
   ```
   *Crea las credenciales de acceso inicial (`josue@josbecorsa.com` / `Admin123*`).*

7. **Iniciar en modo desarrollo:**
   ```bash
   npm run dev
   ```
   *El servidor quedará disponible en `http://localhost:3000` con recarga automática en caliente ante cambios.*

---

## 🛠️ 9. Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor en desarrollo con `tsx watch` (recarga en caliente sin compilar a disco). |
| `npm run build` | Compila todo el código TypeScript a JavaScript estándar en la carpeta `dist/`. |
| `npm start` | Ejecuta el código previamente compilado en `dist/` (modo producción de alto rendimiento). |
| `npm run test:db` | Prueba la conexión con PostgreSQL y valida la presencia de las tablas. |
| `npm run seed:admin` | Registra o actualiza el usuario SuperAdmin inicial en la base de datos. |

---

## 📖 10. Documentación Interactiva

Con el servidor encendido, puedes explorar, consultar y probar todos los endpoints de manera visual:

- **Documentación Interactiva Scalar UI:**  
  👉 [http://localhost:3000/docs](http://localhost:3000/docs)  
  *(Permite autenticarse con el token JWT obtenido del login y ejecutar peticiones directamente desde el navegador).*
- **Especificación OpenAPI 3.0 (JSON):**  
  👉 [http://localhost:3000/openapi.json](http://localhost:3000/openapi.json)
- **Monitoreo de Estado (Healthcheck):**  
  👉 [http://localhost:3000/health](http://localhost:3000/health)

---

### 👥 Equipo
Desarrollado para **JOSBECORSA S.A.C.** — Sistema BeaverVault Backend.
Licencia ISC.
