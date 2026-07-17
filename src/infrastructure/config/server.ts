import express, { Express } from 'express';
import { crearTaskRouter } from '../adapters/in/web/TaskController';
import { TaskUseCases } from '../../application/ports/in/TaskUseCases';

/**
 * CONFIGURACIÓN DEL SERVIDOR
 * ----------------------------------------------------------------------
 * Ensambla la app Express y monta el adaptador de entrada REST.
 * Recibe los casos de uso ya construidos (inyección de dependencias),
 * no los crea aquí: quien decide qué repositorio usar es index.ts.
 */
export function crearServidor(useCases: TaskUseCases): Express {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use('/api', crearTaskRouter(useCases));

  app.get('/', (_req, res) => {
    res.json({
      mensaje: 'API de Gestión de Tareas - Arquitectura Hexagonal',
      endpoints: {
        registrar: 'POST /api/tareas',
        listar: 'GET /api/tareas',
        consultarUna: 'GET /api/tareas/:id',
        cambiarEstado: 'PATCH /api/tareas/:id/estado',
        actualizar: 'PUT /api/tareas/:id',
        eliminar: 'DELETE /api/tareas/:id',
      },
    });
  });

  return app;
}
