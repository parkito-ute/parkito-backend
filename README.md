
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
