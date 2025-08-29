import { Composer } from 'telegraf';
import { MyContext } from '../interface/mycontext';

const startComposer = new Composer<MyContext>();

startComposer.start((ctx) => {
  ctx.reply('Por favor, elige una opción:', {
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Pago de alquiler', callback_data: 'alquiler' }],
        [{ text: 'Arreglo o remodelación', callback_data: 'remodelacion' }],
        [{ text: 'Servicios comunes', callback_data: 'ServiciosComunes' }],
      ],
    },
  });
});

startComposer.action('alquiler', (ctx) => {
  ctx.answerCbQuery();
  return ctx.scene.enter('payment-wizard');
});

startComposer.action('remodelacion', (ctx) => {
  ctx.answerCbQuery();
  return ctx.scene.enter('arrangement-wizard');
});

startComposer.action('ServiciosComunes', (ctx) => {
  ctx.answerCbQuery();
  return ctx.scene.enter('commonService-wizard');
});

export { startComposer };
