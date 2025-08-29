import { Telegraf, Scenes, session } from 'telegraf';
import { paymentWizard } from './wizards/payment';
import { settings } from './settings'; // Importar desde settings.ts
import { MyContext } from './interface/mycontext';
import { auth, login } from './middleware/auth';
import { arrangementWizard } from './wizards/arrangement';
import { commonServiceWizard } from './wizards/commonService';
import { startComposer } from './composers/start.composer';
import { errorHandler } from './middleware/errorHandler';


// Define the custom context interface


const bot = new Telegraf<MyContext>(settings.token);
const stage = new Scenes.Stage<MyContext>([paymentWizard,arrangementWizard,commonServiceWizard]);

bot.use(session());
bot.use(stage.middleware());

// Set to store authenticated user IDs
const authenticatedUsers = new Set<number>();

// The login command is defined *before* the middleware, so it's always accessible.
bot.command('login', login);

// Authentication middleware. This runs after the login command is checked.
bot.use(auth);

// All handlers below this line are now protected
bot.use(startComposer);

bot.catch(errorHandler);

bot.on('text', (ctx) => {
    // This middleware will be executed only if no scene is active.
    // We can also handle scene-specific text input within the scene itself.
    if (!ctx.scene.current) {
        ctx.reply('No entiendo ese comando. Por favor, usa /start para ver las opciones.');
    }
});


bot.launch();

// Habilitar el cierre elegante para detener el bot de forma segura (Ctrl+C)
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
