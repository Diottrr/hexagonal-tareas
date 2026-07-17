import { Task } from '../../../domain/entities/Task';

/**
 * PUERTO DE SALIDA (Output Port)
 * ----------------------------------------------------------------------
 * Define QUÉ necesita la capa de aplicación de la persistencia, sin
 * decir CÓMO se implementa. Cualquier adaptador de salida (memoria,
 * PostgreSQL, MongoDB, un archivo JSON...) debe cumplir este contrato.
 * La capa de aplicación depende de esta interfaz, nunca de una
 * implementación concreta (Principio de Inversión de Dependencias).
 */
export interface TaskRepository {
  guardar(task: Task): Promise<Task>;
  buscarTodas(): Promise<Task[]>;
  buscarPorId(id: number): Promise<Task | null>;
  eliminar(id: number): Promise<boolean>;
  siguienteId(): Promise<number>;
}
