import { Request, Response, Router } from 'express';
import { TaskUseCases } from '../../../../application/ports/in/TaskUseCases';
import { ValidationError } from '../../../../domain/errors/ValidationError';

/**
 * ADAPTADOR DE ENTRADA (Input Adapter) - API REST
 * ----------------------------------------------------------------------
 * Traduce peticiones HTTP a llamadas sobre el PUERTO DE ENTRADA
 * (TaskUseCases). No contiene reglas de negocio: solo parsea la
 * petición, invoca el caso de uso y traduce el resultado (o el error)
 * a una respuesta HTTP.
 *
 * Este mismo puerto de entrada (TaskUseCases) también es usado por el
 * adaptador de consola (cliAdapter.ts) sin ningún cambio en la
 * aplicación ni en el dominio: esa es la ventaja principal de la
 * arquitectura hexagonal.
 */
export function crearTaskRouter(useCases: TaskUseCases): Router {
  const router = Router();

  router.post('/tareas', async (req: Request, res: Response) => {
    try {
      const { titulo, descripcion } = req.body;
      const tarea = await useCases.registrarTarea({ titulo, descripcion });
      res.status(201).json(tarea.toPrimitives());
    } catch (err) {
      manejarError(err, res);
    }
  });

  router.get('/tareas', async (_req: Request, res: Response) => {
    const tareas = await useCases.consultarTareas();
    res.json(tareas.map((t) => t.toPrimitives()));
  });

  router.get('/tareas/:id', async (req: Request, res: Response) => {
    const tarea = await useCases.consultarTareaPorId(Number(req.params.id));
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(tarea.toPrimitives());
  });

  router.patch('/tareas/:id/estado', async (req: Request, res: Response) => {
    try {
      const tarea = await useCases.cambiarEstadoTarea(Number(req.params.id));
      res.json(tarea.toPrimitives());
    } catch (err) {
      manejarError(err, res);
    }
  });

  router.put('/tareas/:id', async (req: Request, res: Response) => {
    try {
      const { titulo, descripcion } = req.body;
      const tarea = await useCases.actualizarTarea(Number(req.params.id), { titulo, descripcion });
      res.json(tarea.toPrimitives());
    } catch (err) {
      manejarError(err, res);
    }
  });

  router.delete('/tareas/:id', async (req: Request, res: Response) => {
    const eliminado = await useCases.eliminarTarea(Number(req.params.id));
    if (!eliminado) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.status(204).send();
  });

  return router;
}

function manejarError(err: unknown, res: Response) {
  if (err instanceof ValidationError) {
    return res.status(400).json({ errores: err.errores });
  }
  if (err instanceof Error && err.message.includes('No existe')) {
    return res.status(404).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
