/* eslint-disable no-console */
import { TaskService } from '../../../../application/services/TaskService';
import { InMemoryTaskRepository } from '../../out/persistence/InMemoryTaskRepository';

/**
 * ADAPTADOR DE ENTRADA (Input Adapter) - Consola (CLI)
 * ----------------------------------------------------------------------
 * Alternativa al adaptador REST. Usa EXACTAMENTE el mismo puerto de
 * entrada (TaskUseCases) y el mismo dominio: no repite ninguna regla
 * de negocio. Solo cambia la forma en que se reciben las órdenes
 * (argumentos de consola) y cómo se muestra el resultado (texto plano).
 *
 * Ejecutar con:
 *   npm run cli -- crear "Comprar materiales" "Para el proyecto"
 *   npm run cli -- listar
 *   npm run cli -- estado 1
 *   npm run cli -- eliminar 1
 */
async function main() {
  const repository = new InMemoryTaskRepository();
  const useCases = new TaskService(repository);

  // Datos de ejemplo para que el comando "listar" no salga vacío al probar
  await useCases.registrarTarea({ titulo: 'Tarea de ejemplo (CLI)', descripcion: 'Creada al iniciar' });

  const [comando, ...args] = process.argv.slice(2);

  switch (comando) {
    case 'crear': {
      const [titulo, descripcion] = args;
      const tarea = await useCases.registrarTarea({ titulo, descripcion });
      console.log('Tarea creada:', tarea.toPrimitives());
      break;
    }
    case 'listar': {
      const tareas = await useCases.consultarTareas();
      console.table(tareas.map((t) => t.toPrimitives()));
      break;
    }
    case 'estado': {
      const id = Number(args[0]);
      const tarea = await useCases.cambiarEstadoTarea(id);
      console.log('Estado actualizado:', tarea.toPrimitives());
      break;
    }
    case 'eliminar': {
      const id = Number(args[0]);
      const ok = await useCases.eliminarTarea(id);
      console.log(ok ? `Tarea ${id} eliminada.` : `Tarea ${id} no existe.`);
      break;
    }
    default:
      console.log('Comandos disponibles: crear "<titulo>" "<descripcion>" | listar | estado <id> | eliminar <id>');
  }
}

main().catch((err) => {
  console.error('Error:', err.message ?? err);
  process.exit(1);
});
