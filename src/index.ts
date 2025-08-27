import { Telegraf } from 'telegraf';
import 'dotenv/config';

const token = process.env.BOT_TOKEN;
const password = process.env.BOT_PASSWORD;

if (!token) {
  throw new Error('¡La variable de entorno BOT_TOKEN debe ser proporcionada!');
}
if (!password) {
    throw new Error('¡La variable de entorno BOT_PASSWORD debe ser proporcionada!');
}

const bot = new Telegraf(token);

// Set to store authenticated user IDs
const authenticatedUsers = new Set<number>();

// The login command is defined *before* the middleware, so it's always accessible.
bot.command('login', (ctx) => {
  const inputPassword = ctx.message.text.split(' ')[1];
  if (inputPassword === password) {
    authenticatedUsers.add(ctx.from.id);
    ctx.reply('¡Autenticación exitosa! Ahora puedes usar el bot.');
  } else {
    ctx.reply('Contraseña incorrecta.');
  }
});

// Authentication middleware. This runs after the login command is checked.
bot.use((ctx, next) => {
    if (ctx.from && authenticatedUsers.has(ctx.from.id)) {
        return next(); // User is authenticated, proceed
    }

    // User is not authenticated.
    console.log(`Blocked request from unauthenticated user: ${ctx.from?.id}`);

    // Answer callback query if it's one, to remove the "loading" icon
    if (ctx.updateType === 'callback_query') {
        ctx.answerCbQuery('Acceso denegado. Usa /login <contraseña>');
    } else {
        ctx.reply('Acceso denegado. Usa /login <contraseña>');
    }
});

// All handlers below this line are now protected
bot.start((ctx) => {
  ctx.reply('Por favor, elige una opción:', {
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Pago de alquiler', callback_data: 'A' }],
        [{ text: 'Arreglo o remodelación', callback_data: 'B' }],
        [{ text: 'Pago de servicios comunes', callback_data: 'C' }]
      ]
    }
  });
});

bot.action('A', (ctx) => {
  ctx.answerCbQuery();
  ctx.reply('Has seleccionado la Opción A');
});

bot.action('B', (ctx) => {
  ctx.answerCbQuery();
  ctx.reply('Has seleccionado la Opción B');
});

bot.action('C', (ctx) => {
  ctx.answerCbQuery();
  ctx.reply('Has seleccionado la Opción C');
});

bot.on('text', (ctx) => {
  ctx.reply('No entiendo ese comando. Por favor, usa /start para ver las opciones.');
});

bot.launch();

// Habilitar el cierre elegante para detener el bot de forma segura (Ctrl+C)
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
