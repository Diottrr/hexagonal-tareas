import { Task } from '../../domain/entities/Task';
import { TaskUseCases } from '../ports/in/TaskUseCases';
import { TaskRepository } from '../ports/out/TaskRepository';

/**
 * SERVICIO DE APLICACIÓN (Use Case / Application Service)
 * ----------------------------------------------------------------------
 * Implementa el PUERTO DE ENTRADA (TaskUseCases) y orquesta al dominio
 * (Task) y al PUERTO DE SALIDA (TaskRepository).
 *
 * No sabe si el repositorio es en memoria o una base de datos real
 * (eso lo decide quien inyecta la dependencia en tiempo de arranque),
 * y no sabe si quien lo invoca es una API REST o una consola.
 * Esta clase es 100% independiente de frameworks.
 */
export class TaskService implements TaskUseCases {
  constructor(private readonly repository: TaskRepository) {}

  async registrarTarea(datos: { titulo: string; descripcion?: string }): Promise<Task> {
    const id = await this.repository.siguienteId();
    const tarea = Task.crear({
      id,
      titulo: datos.titulo,
      descripcion: datos.descripcion,
    });
    return this.repository.guardar(tarea);
  }

  async consultarTareas(): Promise<Task[]> {
    return this.repository.buscarTodas();
  }

  async consultarTareaPorId(id: number): Promise<Task | null> {
    return this.repository.buscarPorId(id);
  }

  async cambiarEstadoTarea(id: number): Promise<Task> {
    const tarea = await this.repository.buscarPorId(id);
    if (!tarea) {
      throw new Error(`No existe una tarea con id ${id}`);
    }
    tarea.alternarEstado();
    return this.repository.guardar(tarea);
  }

  async actualizarTarea(id: number, datos: { titulo?: string; descripcion?: string }): Promise<Task> {
    const tarea = await this.repository.buscarPorId(id);
    if (!tarea) {
      throw new Error(`No existe una tarea con id ${id}`);
    }
    tarea.actualizarDatos(datos.titulo, datos.descripcion);
    return this.repository.guardar(tarea);
  }

  async eliminarTarea(id: number): Promise<boolean> {
    return this.repository.eliminar(id);
  }
}
