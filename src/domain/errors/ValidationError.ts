/**
 * Error de dominio: se lanza cuando se viola una regla de negocio.
 * Es un concepto puro del dominio, no depende de HTTP, Express ni nada externo.
 */
export class ValidationError extends Error {
  public readonly errores: string[];

  constructor(errores: string[]) {
    super(errores.join(' '));
    this.name = 'ValidationError';
    this.errores = errores;
  }
}
