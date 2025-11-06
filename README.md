<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>
<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

# Prueba Grupo Promass

Proyecto backend construido con **NestJS**, **Prisma**, **PostgreSQL**, y autenticación JWT. Incluye gestión de usuarios y tareas (`tasks`) con paginación, filtros y validación.

---

## Tecnologías utilizadas

* [NestJS](https://nestjs.com/)
* [Prisma ORM](https://www.prisma.io/)
* [PostgreSQL](https://www.postgresql.org/)
* [JWT](https://jwt.io/)
* [Swagger](https://swagger.io/)
* [Jest](https://jestjs.io/)
* [pnpm](https://pnpm.io/)

---

## Requisitos

* Node.js >= 20
* pnpm >= 8
* Docker & Docker Compose
* PostgreSQL (opcional si usas Docker)

---

## Instalación

1. Clonar el repositorio:

```bash
git clone <repo-url>
cd prueba-grupo-promass
```

2. Instalar dependencias con **pnpm**:

```bash
pnpm install
```

3. Crear archivo `.env` con las variables:

```env
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=promass
DB_HOST=localhost
DB_PORT=5432
JWT_SECRET=supersecretkey
```

---

## Prisma

> ⚠️ Antes de ejecutar los tests o iniciar la app, siempre ejecuta `npx prisma generate` para generar el cliente Prisma y evitar errores de `PrismaClient`.

1. Generar cliente Prisma:

```bash
npx prisma generate
```

2. Ejecutar migraciones:

```bash
npx prisma migrate dev --name init
```

3. Abrir Prisma Studio (opcional):

```bash
npx prisma studio
```

---

## Ejecutar el proyecto

### Modo desarrollo

```bash
pnpm start:dev
```

El servidor correrá en [http://localhost:3000](http://localhost:3000)

### Modo producción

```bash
pnpm build
pnpm start:prod
```

---

## Docker

El proyecto incluye **docker-compose.yml** para levantar solo la base de datos PostgreSQL.

### Levantar contenedor de la base de datos

```bash
docker-compose up -d
```

* PostgreSQL correrá en `localhost:5432`
* Se utiliza un volumen persistente `postgres_data` para mantener los datos.

### Comandos útiles

* Entrar al contenedor de la base de datos:

```bash
docker exec -it promass_db psql -U $DB_USER -d $DB_NAME
```

---

## Endpoints principales

* **Auth**

  * `POST /auth/register` – Registrar usuario
  * `POST /auth/login` – Login

* **Users**

  * `GET /users` – Listar usuarios con paginación y filtro `?search=`
  * `GET /users/me` – Obtener datos del usuario autenticado

* **Tasks**

  * `POST /tasks` – Crear tarea
  * `GET /tasks` – Listar tareas con paginación y filtros `?title=&isCompleted=`
  * `GET /tasks/:id` – Obtener tarea por ID
  * `PATCH /tasks/:id` – Actualizar tarea
  * `DELETE /tasks/:id` – Eliminar tarea

> Nota: Los endpoints de tasks y users requieren autenticación JWT.

---

## Swagger

La documentación de la API está disponible en:

```
http://localhost:3000/docs
```

---

## Testing

Se usan **Jest** y **ts-jest** para pruebas unitarias.

> ⚠️ Recuerda ejecutar `npx prisma generate` antes de correr los tests para que `PrismaClient` funcione correctamente.

* Ejecutar todos los tests:

```bash
pnpm test
```

* Ejecutar en modo watch:

```bash
pnpm test:watch
```

* Generar cobertura:

```bash
pnpm test:cov
```

---

## Estructura del proyecto

```
src/
  auth/        # Módulo de autenticación (login, register, JWT)
  users/       # Gestión de usuarios
  tasks/       # Gestión de tareas
  prisma/      # Prisma Client y servicio
  main.ts      # Entry point
```

---

## Notas importantes

* Se utiliza **pnpm** para manejar dependencias.
* Prisma genera el cliente en `node_modules/.prisma/client`.
* Docker levanta la base de datos en un volumen persistente `postgres_data`.
* Ejecutar siempre `npx prisma generate` antes de tests o iniciar la app si hay cambios en el schema.
