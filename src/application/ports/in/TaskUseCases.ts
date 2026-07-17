import { Task } from '../../../domain/entities/Task';

/**
 * PUERTO DE ENTRADA (Input Port)
 * ----------------------------------------------------------------------
 * Define QUÉ puede pedirle el mundo exterior a la aplicación (los
 * casos de uso disponibles), sin importar si quien pregunta es una
 * API REST, una consola o un test automatizado. Los adaptadores de
 * entrada dependen de esta interfaz, nunca al revés.
 */
export interface TaskUseCases {
  registrarTarea(datos: { titulo: string; descripcion?: string }): Promise<Task>;
  consultarTareas(): Promise<Task[]>;
  consultarTareaPorId(id: number): Promise<Task | null>;
  cambiarEstadoTarea(id: number): Promise<Task>;
  actualizarTarea(id: number, datos: { titulo?: string; descripcion?: string }): Promise<Task>;
  eliminarTarea(id: number): Promise<boolean>;
}
