import { MyContext } from "../interface/mycontext";

export const errorHandler = async (err: unknown, ctx: MyContext) => {
  console.error(`Error caught by error handler: `, err);
  let errorMessage = 'Ocurrió un error inesperado. Por favor, intenta más tarde.';

  if (err instanceof Error) {
    errorMessage = err.message;
  } else if (typeof err === 'string') {
    errorMessage = err;
  }

  // Check if ctx.reply is available before trying to use it
  if (ctx.reply) {
    await ctx.reply(errorMessage);
  } else {
    console.error('Context reply not available to send error message.', errorMessage);
  }
};
