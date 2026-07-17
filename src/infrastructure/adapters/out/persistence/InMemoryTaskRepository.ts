import { Task } from '../../../../domain/entities/Task';
import { TaskRepository } from '../../../../application/ports/out/TaskRepository';

/**
 * ADAPTADOR DE SALIDA (Output Adapter)
 * ----------------------------------------------------------------------
 * Implementación CONCRETA del puerto TaskRepository usando una
 * estructura en memoria (un array). Podría reemplazarse por un
 * adaptador de PostgreSQL, MongoDB o un archivo JSON sin tocar
 * ni una línea del dominio ni de los casos de uso: solo habría que
 * crear otra clase que implemente la misma interfaz TaskRepository.
 */
export class InMemoryTaskRepository implements TaskRepository {
  private tareas: Map<number, Task> = new Map();
  private contador = 1;

  async guardar(task: Task): Promise<Task> {
    this.tareas.set(task.id, task);
    return task;
  }

  async buscarTodas(): Promise<Task[]> {
    return Array.from(this.tareas.values()).sort((a, b) => a.id - b.id);
  }

  async buscarPorId(id: number): Promise<Task | null> {
    return this.tareas.get(id) ?? null;
  }

  async eliminar(id: number): Promise<boolean> {
    return this.tareas.delete(id);
  }

  async siguienteId(): Promise<number> {
    return this.contador++;
  }
}
