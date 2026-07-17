# Gestión de Tareas — Arquitectura Hexagonal (Puertos y Adaptadores)

Sistema básico de gestión de tareas implementado con **Arquitectura
Hexagonal**, usando Node.js + TypeScript + Express.

## Requisitos

- Node.js **v18 o superior** (probado con v22.22.2)
- npm **v9 o superior** (probado con v10.9.7)

## Instalación

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd hexagonal-tareas

# 2. Instalar dependencias
npm install
```

## Ejecución

### Opción A: modo desarrollo (TypeScript directo, sin compilar)

```bash
npm run dev
```

### Opción B: compilar y ejecutar (producción)

```bash
npm run build   # genera /dist a partir de /src
npm start       # ejecuta dist/index.js
```

El servidor levanta en **http://localhost:3001** (configurable con `PORT`).

### Opción C: adaptador de consola (CLI)

Además de la API REST, este proyecto incluye un **segundo adaptador
de entrada** que reutiliza exactamente los mismos casos de uso:

```bash
npm run cli -- listar
npm run cli -- crear "Comprar materiales" "Para el proyecto"
npm run cli -- estado 1
npm run cli -- eliminar 1
```

> Nota: el CLI usa un repositorio en memoria propio de cada ejecución
> (no comparte datos con el servidor REST), ya que ambos son procesos
> independientes. Esto es intencional: demuestra que el mismo dominio
> y los mismos casos de uso pueden conectarse a distintos adaptadores.

## Funcionalidades (CRUD) — API REST

| Operación | Endpoint |
|---|---|
| Registrar tarea | `POST /api/tareas` |
| Consultar todas las tareas | `GET /api/tareas` |
| Consultar una tarea | `GET /api/tareas/:id` |
| Cambiar estado (pendiente ⇄ completada) | `PATCH /api/tareas/:id/estado` |
| Actualizar datos de una tarea | `PUT /api/tareas/:id` |
| Eliminar tarea | `DELETE /api/tareas/:id` |

### Ejemplo con curl

```bash
curl -X POST http://localhost:3001/api/tareas \
  -H "Content-Type: application/json" \
  -d '{"titulo":"Diseñar arquitectura","descripcion":"Puertos y adaptadores"}'

curl http://localhost:3001/api/tareas

curl -X PATCH http://localhost:3001/api/tareas/1/estado

curl -X DELETE http://localhost:3001/api/tareas/1
```

## Validaciones implementadas (en el dominio, no en el adaptador)

- El **título** es obligatorio y no puede estar vacío.
- El título no puede superar **100 caracteres**.
- El **estado** solo puede ser `pendiente` o `completada`.
- Las validaciones viven en la entidad `Task` (`src/domain/entities/Task.ts`),
  por lo que se aplican sin importar si la petición viene de la API REST
  o del CLI.

## Estructura del proyecto (organización hexagonal)

```
hexagonal-tareas/
├── src/
│   ├── domain/                          # NÚCLEO: no depende de nada externo
│   │   ├── entities/Task.ts             # Entidad + invariantes de negocio
│   │   └── errors/ValidationError.ts    # Error de dominio
│   │
│   ├── application/                     # Casos de uso (orquestan el dominio)
│   │   ├── ports/in/TaskUseCases.ts     # PUERTO DE ENTRADA (interfaz)
│   │   ├── ports/out/TaskRepository.ts  # PUERTO DE SALIDA (interfaz)
│   │   └── services/TaskService.ts      # Implementa el puerto de entrada
│   │
│   ├── infrastructure/                  # Adaptadores (detalles técnicos)
│   │   ├── adapters/in/web/TaskController.ts   # Adaptador REST (Express)
│   │   ├── adapters/in/cli/cliAdapter.ts       # Adaptador de consola
│   │   ├── adapters/out/persistence/
│   │   │   └── InMemoryTaskRepository.ts       # Adaptador de persistencia
│   │   └── config/server.ts             # Ensambla Express + adaptador REST
│   │
│   └── index.ts                         # Composition root (inyección de dependencias)
│
├── docs/
│   ├── diagrama-hexagonal.svg
│   ├── evidencia-ejecucion-rest.txt
│   └── evidencia-ejecucion-cli.txt
├── package.json
├── tsconfig.json
└── README.md
```

### ¿Qué hace cada capa?

- **Dominio** (`domain/`): la entidad `Task` y sus reglas. No importa
  Express, no importa cómo se guardan los datos. Es TypeScript puro.
- **Aplicación** (`application/`): define los **puertos** (interfaces)
  y el `TaskService`, que implementa los casos de uso combinando el
  dominio con el puerto de salida.
- **Infraestructura** (`infrastructure/`): los **adaptadores**
  concretos. `TaskController` (adaptador de entrada REST) y
  `cliAdapter` (adaptador de entrada CLI) traducen el mundo exterior
  al lenguaje del puerto de entrada. `InMemoryTaskRepository`
  (adaptador de salida) implementa el puerto de persistencia.

### Cómo cambiar la persistencia sin tocar el dominio

Para pasar de memoria a una base de datos real, solo se necesita:

1. Crear una clase, por ejemplo `PostgresTaskRepository`, que
   implemente la interfaz `TaskRepository`.
2. Cambiar una línea en `src/index.ts`:
   ```ts
   const repository = new PostgresTaskRepository(/* conexión */);
   ```

Ningún archivo de `domain/` o `application/` cambia. Esa es la
ventaja central que se compara frente a MVC en el documento
comparativo (`/docs` del repositorio raíz de la actividad).

## Control de versiones

```bash
git init
git add .
git commit -m "Implementación inicial - Gestión de tareas con Arquitectura Hexagonal"
git branch -M main
git remote add origin <URL_DE_TU_REPOSITORIO>
git push -u origin main
```
