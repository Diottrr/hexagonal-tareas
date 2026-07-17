import { TaskService } from './application/services/TaskService';
import { InMemoryTaskRepository } from './infrastructure/adapters/out/persistence/InMemoryTaskRepository';
import { crearServidor } from './infrastructure/config/server';

/**
 * COMPOSITION ROOT (raíz de composición)
 * ----------------------------------------------------------------------
 * Único lugar de todo el proyecto donde se decide QUÉ implementación
 * concreta de cada puerto se va a usar. Aquí se "cablean" las piezas:
 *
 *   Adaptador de salida (InMemoryTaskRepository) --> implementa --> TaskRepository (puerto salida)
 *   TaskService --> usa --> TaskRepository (puerto salida)
 *   TaskService --> implementa --> TaskUseCases (puerto entrada)
 *   Adaptador de entrada (Express) --> usa --> TaskUseCases (puerto entrada)
 *
 * Si mañana se quiere cambiar el almacenamiento en memoria por una
 * base de datos real, solo se reemplaza esta línea por otra clase que
 * implemente TaskRepository. Ningún otro archivo del proyecto cambia.
 */
const repository = new InMemoryTaskRepository();
const useCases = new TaskService(repository);
const app = crearServidor(useCases);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`[Hexagonal] Servidor escuchando en http://localhost:${PORT}`);
});
