import { settings } from "../config";
import { MyContext } from "../interface/mycontext";

const authenticatedUsers = new Set<number>();

// Authentication middleware. This runs after the login command is checked.
export const auth = (ctx:MyContext, next:any) => {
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
}
export const login = (ctx:any) => {
  const inputPassword = ctx.message.text.split(' ')[1];
  if (inputPassword === settings.password) {
    authenticatedUsers.add(ctx.from.id);
    ctx.reply('¡Autenticación exitosa! Ahora puedes usar el bot.');
  } else {
    ctx.reply('Contraseña incorrecta.');
  }
}