
#  Parkito — Backend

![Status](https://img.shields.io/badge/Estado-En_desarrollo-orange)
![NodeJS](https://img.shields.io/badge/Node.js-Backend-339933)
![NestJS](https://img.shields.io/badge/NestJS-Framework-E0234E)
![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6)
![MongoDB](https://img.shields.io/badge/MongoDB-NoSQL-47A248)

## Descripción

Parkito es un proyecto integrador de la carrera de Tecnología Superior en Desarrollo de Software de la Universidad UTE.

El sistema busca facilitar la búsqueda y localización de parqueaderos, permitiendo consultar información sobre su ubicación, tarifas, horarios, servicios y disponibilidad.

Este repositorio contiene la API REST, la lógica de negocio y la integración con las bases de datos del sistema.

##  Funcionalidades previstas

- Registro e inicio de sesión de usuarios.
- Gestión de usuarios y propietarios.
- Registro y administración de parqueaderos.
- Gestión de tarifas y horarios.
- Consulta de disponibilidad.
- Búsqueda de parqueaderos por sector.
- Gestión de tipos de vehículos.
- Integración con el frontend.

## Tecnologías previstas

- Node.js
- NestJS
- TypeScript
- Base de datos relacional
- MongoDB
- Git y GitHub
- Postman

##  Bases de datos

El proyecto contempla una arquitectura híbrida:

| Base de datos | Cantidad prevista |
|---|---:|
| Relacional | 15 tablas |
| MongoDB | 5 colecciones |

## Organización de ramas

- `main`: versión estable del sistema.
- `develop`: integración de funcionalidades.
- `FEATURE-*`: desarrollo de nuevas funcionalidades.
- `FIX-*`: corrección de errores.

## Clonación del repositorio

```bash
git clone git@github.com:parkito-ute/parkito-backend.git
cd parkito-backend
```

## Normas de colaboración

1. Actualizar la rama develop antes de iniciar una actividad.
2. Crear una rama independiente por funcionalidad.
3. Realizar commits descriptivos.
4. No realizar cambios directamente en main o develop.
5. Crear un Pull Request hacia develop.
6. Revisar el código antes de integrarlo.
7. No subir credenciales ni archivos .env.

## Repositorio frontend

https://github.com/parkito-ute/parkito-frontend

## Información académica

- Universidad: Universidad UTE
- Carrera: Tecnología Superior en Desarrollo de Software
- Semestre: Tercero
- Proyecto integrador: Parkito
- Periodo: 2026-2027

---

Desarrollado por el equipo de Parkito.


## Configuración del entorno de desarrollo

### Requisitos previos

- Node.js 24.x
- npm
- Git
- NVM (recomendado)

### Tecnologías utilizadas

| Tecnología | Versión |
|---|---|
| Node.js | 24.x |
| NestJS | 11.x |
| TypeScript | 5.9.3 |
| Jest | 30.x |
| npm | 11.x |

### Instalación del proyecto

Clonar el repositorio:

```bash
git clone git@github.com:parkito-ute/parkito-backend.git
cd parkito-backend
git switch develop
```

Configurar la versión de Node.js:

```bash
nvm install
nvm use
```

Instalar las dependencias:

```bash
npm ci
```

### Variables de entorno

Crear el archivo de configuración local:

```bash
cp .env.example .env
```

Variables iniciales:

| Variable | Valor de desarrollo |
|---|---|
| PORT | 3000 |
| NODE_ENV | development |
| FRONTEND_URL | http://localhost:5173 |
| DB_HOST | localhost |
| DB_PORT | 5432 |
| DB_USER | Usuario de PostgreSQL (obligatoria) |
| DB_PASSWORD | Clave de PostgreSQL (obligatoria) |
| DB_NAME | parkito |
| MONGO_URI | mongodb://localhost:27017/parkito |
| JWT_SECRET | Obligatoria, mínimo 32 caracteres. Generar con `openssl rand -hex 32` |

PostgreSQL y MongoDB deben estar encendidos y la base `DB_NAME` debe tener las tablas (`parkito.sql` y luego `database/002_rol_usuario.sql`) para iniciar el servidor y ejecutar las pruebas E2E.

El archivo `.env` no debe subirse al repositorio.

### Estructura del código

| Ruta | Responsabilidad |
|---|---|
| `src/config` | Validación de variables de entorno |
| `src/common` | Código compartido, como el filtro de errores |
| `src/database` | Conexión a las bases de datos |
| `src/<modulo>` | Módulo, controlador y servicio de cada funcionalidad |

Todos los errores responden con `statusCode`, `message`, `path` y `timestamp`.

### Ejecutar el servidor

```bash
npm run start:dev
```

Endpoint principal:

`http://localhost:3000/api`

Respuesta esperada:

```json
{
  "name": "Parkito API",
  "version": "1.0.0",
  "status": "online",
  "message": "Bienvenido a la API de Parkito"
}
```

### Endpoints de usuarios

Las rutas con sesión requieren el encabezado `Authorization: Bearer <accessToken>`.

| Método | Ruta | Sesión | Descripción |
|---|---|---|---|
| POST | `/api/auth/registro` | No | Crear cuenta (`nombre`, `apellido`, `correo`, `clave`, `telefono` y `rol` opcionales) |
| POST | `/api/auth/login` | No | Iniciar sesión (`correo`, `clave`) |
| GET, PATCH | `/api/usuarios/perfil` | Sí | Ver y editar el perfil propio |
| GET | `/api/vehiculos/tipos` | Sí | Tipos de vehículo |
| GET, POST | `/api/vehiculos` | Sí | Listar y registrar vehículos propios |
| GET, PATCH, DELETE | `/api/vehiculos/:id` | Sí | Ver, editar y eliminar un vehículo propio |
| GET | `/api/permisos` | Sí | Permisos y respuesta del usuario |
| PUT | `/api/permisos/:id` | Sí | Responder un permiso (`concedido`) |

Registro e inicio de sesión devuelven `accessToken` (dura 8 horas) y `usuario`. Los roles son `USUARIO` y `PROPIETARIO`.

Para proteger una ruta: `@Autenticado()` pide sesión y `@Autenticado(Rol.PROPIETARIO)` pide también el rol.

### Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm run start` | Iniciar el servidor |
| `npm run start:dev` | Iniciar en modo desarrollo |
| `npm run build` | Compilar el proyecto |
| `npm run start:prod` | Ejecutar la versión compilada |
| `npm run test` | Ejecutar pruebas unitarias |
| `npm run test:e2e` | Ejecutar pruebas de extremo a extremo |
| `npm run test:cov` | Generar cobertura de pruebas |
| `npx tsc --noEmit` | Verificar errores de TypeScript |
| `npm audit` | Auditar dependencias |
| `npm audit --omit=dev` | Auditar dependencias de producción |

### Estado inicial del proyecto

- [x] Configuración de NestJS.
- [x] Configuración de TypeScript.
- [x] Variables de entorno.
- [x] Configuración de CORS.
- [x] Validación global.
- [x] Endpoint principal de Parkito API.
- [x] Pruebas unitarias.
- [x] Pruebas E2E.
- [x] Compilación del proyecto.
- [x] Integración con base de datos relacional.
- [ ] Integración con MongoDB.
- [x] Autenticación y autorización.
- [ ] Desarrollo de módulos funcionales.

### Seguridad y mantenimiento

Auditoría inicial realizada el 19 de diciembre de 2026:

- 0 vulnerabilidades detectadas en dependencias de producción.
- 19 vulnerabilidades moderadas en dependencias de desarrollo.
- 4 pruebas unitarias aprobadas.
- 4 pruebas E2E aprobadas.

Las vulnerabilidades de desarrollo quedan pendientes de actualización compatible. No ejecutar `npm audit fix --force` sin revisar previamente los cambios de versión y su impacto en el proyecto.

El script de instalación de `@parcel/watcher` permanece sin aprobar mientras no sea necesario para el funcionamiento del entorno.
