import { Scenes } from 'telegraf';
import { settings } from '../config';
import { MyContext } from '../interface/mycontext';
import dayjs from "dayjs"
import { z } from 'zod';
import { callApi } from '../utils/apiHandler';

const PaymentWizardStateSchema = z.object({
  location: z.string().min(1, 'La locación no puede estar vacía.'),
  amount: z.number().positive('El monto debe ser un número positivo.'),
  date: z.date(),
});

export type PaymentWizardState = z.infer<typeof PaymentWizardStateSchema>;

interface PaymentContext extends MyContext {
  wizard: {
    state: PaymentWizardState;
  };
}


const quitCommands: string[] = ["quit", "salir", "cancelar", "cancel","c","q"];
const backCommands: string[] = ["back", "atras", "volver", "b"];

const start_Location = async (ctx: PaymentContext) => {
    console.log("step 1")
    await ctx.reply('Por favor, ingresa la locación:');
    return ctx.wizard.next();
};

const location_amount = async (ctx: PaymentContext) => {
    console.log("step 2")
    const location = ctx.message?.text?.toLowerCase().trim();

    const result = PaymentWizardStateSchema.pick({ location: true }).safeParse({ location });
    if (!result.success) {
        await ctx.reply(result.error.errors[0].message);
        return ctx.scene.reenter();
    }

    ctx.wizard.state.location = result.data.location;

    await ctx.reply('Por favor, ingresa el monto:');
    return ctx.wizard.next();
};

const amount_date = async (ctx: PaymentContext) => {
    console.log("step 3")
    const amountRaw = ctx.message?.text?.toLowerCase().trim();

    const result = PaymentWizardStateSchema.pick({ amount: true }).safeParse({ amount: parseFloat(amountRaw || '') });
    if (!result.success) {
        await ctx.reply(result.error.errors[0].message);
        return ctx.wizard.back();
    }

    ctx.wizard.state.amount = result.data.amount;
    await ctx.reply('Por favor, ingresa la fecha en formato DD/MM/AAAA, o ingrese "ok" si la fecha es la de hoy');
    return ctx.wizard.next();
};

const date_end = async (ctx: PaymentContext) => {
    console.log("step 4")
    const dateOrOk:string = ctx.message?.text?.toLowerCase().trim() || '';
    
    let date: Date;
    if (dateOrOk === "ok") {
        date = new Date();
    } else {
        const dateFormat: string[] = ['DD/MM/YYYY', 'D/M/YYYY', 'DD/MM/YY', 'D/M/YY'];
        const parsedDate = dayjs(dateOrOk, dateFormat, true);
        if (!parsedDate.isValid()) {
            await ctx.reply('Fecha inválida. Por favor, ingresa una fecha válida o "ok".');
            return ctx.scene.reenter();
        }
        date = parsedDate.toDate();
    }

    const result = PaymentWizardStateSchema.pick({ date: true }).safeParse({ date });
    if (!result.success) {
        await ctx.reply(result.error.errors[0].message);
        return ctx.scene.reenter();
    }

    ctx.wizard.state.date = result.data.date;

    const {location,amount,date} = ctx.wizard.state

    const success = await callApi({
      ctx,
      endpoint: 'test',
      body: { location, amount, date },
    });

    if (success) {
      return ctx.scene.leave();
    } else {
      return ctx.scene.reenter(); // Or ctx.scene.leave() depending on desired error handling flow
    }
};

const wizardSteps = [start_Location, location_amount, amount_date, date_end];

export const paymentWizard = new Scenes.WizardScene<PaymentContext>(
    'payment-wizard',
    ...wizardSteps
);

paymentWizard.on('text', async (ctx: PaymentContext, next) => {
    if (!ctx.message || !('text' in ctx.message)) {
        return next();
    }
    const text = ctx.message.text.toLowerCase().trim();

    if (quitCommands.includes(text)) {
        await ctx.reply('Cancelando operación.');
        return ctx.scene.leave();
    }

    if (backCommands.includes(text)) {
        if (ctx.wizard.cursor > 0) {
            await ctx.reply('Volviendo al paso anterior.');
            ctx.wizard.back();
            const handler = wizardSteps[ctx.wizard.cursor];
            return handler(ctx);
        } else {
            await ctx.reply('No hay un paso anterior.');
            const handler = wizardSteps[ctx.wizard.cursor];
            return handler(ctx);
        }
    }

    return next();
});