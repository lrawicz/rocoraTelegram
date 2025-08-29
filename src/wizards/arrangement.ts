import {  Scenes } from 'telegraf';
import { settings } from '../config';
import { MyContext } from '../interface/mycontext';
import { z } from 'zod';
import { callApi } from '../utils/apiHandler';

const ArrangementWizardStateSchema = z.object({
  location: z.string().min(1, 'La locación no puede estar vacía.'),
  amount: z.number().positive('El monto debe ser un número positivo.'),
});

export type ArrangementWizardState = z.infer<typeof ArrangementWizardStateSchema>;

interface ArrangementContext extends MyContext {
  wizard: {
    state: ArrangementWizardState;
  };
}

export const arrangementWizard = new Scenes.WizardScene<ArrangementContext>(
    'arrangement-wizard',
    async (ctx: ArrangementContext) => {
        await ctx.reply('Por favor, ingresa la locación:');
        return ctx.wizard.next();
    },
    async (ctx: ArrangementContext) => {
        const location = ctx.message?.text?.toLowerCase().trim();

        const result = ArrangementWizardStateSchema.pick({ location: true }).safeParse({ location });
        if (!result.success) {
            await ctx.reply(result.error.errors[0].message);
            return ctx.scene.reenter();
        }
        ctx.wizard.state.location = result.data.location;

        await ctx.reply('Por favor, ingresa el monto:');
        return ctx.wizard.next();
    },
    async (ctx: ArrangementContext) => {
        const amountRaw = ctx.message?.text?.toLowerCase().trim();

        const result = ArrangementWizardStateSchema.pick({ amount: true }).safeParse({ amount: parseFloat(amountRaw || '') });
        if (!result.success) {
            await ctx.reply(result.error.errors[0].message);
            return ctx.scene.reenter();
        }

        const amount = result.data.amount;

        const location = ctx.wizard.state.location;

        const success = await callApi({
            ctx,
            endpoint: 'test',
            body: { location, amount },
        });

        if (success) {
            return ctx.scene.leave();
        } else {
            return ctx.scene.reenter(); // Or ctx.scene.leave() depending on desired error handling flow
        }
    }
);