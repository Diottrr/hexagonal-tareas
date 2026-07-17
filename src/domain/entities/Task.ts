import { ValidationError } from '../errors/ValidationError';

/**
 * ENTIDAD DE DOMINIO
 * ----------------------------------------------------------------------
 * Núcleo de la arquitectura hexagonal (el "hexágono"). No conoce nada
 * sobre HTTP, bases de datos, frameworks ni adaptadores. Solo modela
 * el concepto "Tarea" y protege sus propias reglas (invariantes).
 */

export type EstadoTarea = 'pendiente' | 'completada';

export const ESTADOS_VALIDOS: EstadoTarea[] = ['pendiente', 'completada'];

export interface TaskProps {
  id: number;
  titulo: string;
  descripcion?: string;
  estado?: EstadoTarea;
  fechaCreacion?: string;
}

export class Task {
  readonly id: number;
  private _titulo: string;
  private _descripcion: string;
  private _estado: EstadoTarea;
  readonly fechaCreacion: string;

  private constructor(props: Required<TaskProps>) {
    this.id = props.id;
    this._titulo = props.titulo;
    this._descripcion = props.descripcion;
    this._estado = props.estado;
    this.fechaCreacion = props.fechaCreacion;
  }

  /** Fábrica que garantiza que nunca exista una Task en estado inválido. */
  static crear(props: TaskProps): Task {
    const titulo = (props.titulo ?? '').trim();
    const descripcion = (props.descripcion ?? '').trim();
    const estado = props.estado ?? 'pendiente';

    const errores = Task.validar({ titulo, estado });
    if (errores.length > 0) {
      throw new ValidationError(errores);
    }

    return new Task({
      id: props.id,
      titulo,
      descripcion,
      estado,
      fechaCreacion: props.fechaCreacion ?? new Date().toISOString(),
    });
  }

  /** Regla de negocio del dominio: qué hace válida a una tarea. */
  static validar({ titulo, estado }: { titulo?: string; estado?: string }): string[] {
    const errores: string[] = [];

    if (!titulo || titulo.trim().length === 0) {
      errores.push('El título es obligatorio.');
    } else if (titulo.trim().length > 100) {
      errores.push('El título no puede superar los 100 caracteres.');
    }

    if (estado !== undefined && !ESTADOS_VALIDOS.includes(estado as EstadoTarea)) {
      errores.push(`El estado debe ser uno de: ${ESTADOS_VALIDOS.join(', ')}.`);
    }

    return errores;
  }

  cambiarEstado(nuevoEstado: EstadoTarea): void {
    const errores = Task.validar({ titulo: this._titulo, estado: nuevoEstado });
    if (errores.length > 0) throw new ValidationError(errores);
    this._estado = nuevoEstado;
  }

  alternarEstado(): void {
    this.cambiarEstado(this._estado === 'pendiente' ? 'completada' : 'pendiente');
  }

  actualizarDatos(titulo?: string, descripcion?: string): void {
    const nuevoTitulo = titulo !== undefined ? titulo.trim() : this._titulo;
    const errores = Task.validar({ titulo: nuevoTitulo, estado: this._estado });
    if (errores.length > 0) throw new ValidationError(errores);
    this._titulo = nuevoTitulo;
    if (descripcion !== undefined) this._descripcion = descripcion.trim();
  }

  get titulo(): string { return this._titulo; }
  get descripcion(): string { return this._descripcion; }
  get estado(): EstadoTarea { return this._estado; }

  /** Representación plana para serializar (JSON, vistas, etc). */
  toPrimitives() {
    return {
      id: this.id,
      titulo: this._titulo,
      descripcion: this._descripcion,
      estado: this._estado,
      fechaCreacion: this.fechaCreacion,
    };
  }
}
