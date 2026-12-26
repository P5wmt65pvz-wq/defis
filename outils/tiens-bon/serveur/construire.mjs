/* Copie tiens-bon/ dans site/ : c’est ce dossier qui est mis en ligne. */
import { cpSync, rmSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const ici = fileURLToPath(new URL('.', import.meta.url)); rmSync(ici + 'site', { recursive: true, force: true }); cpSync(ici + '../../../tiens-bon', ici + 'site', { recursive: true, filter: f => !/LISEZ-MOI\.md$/.test(f) }); console.log('site/ prêt');
