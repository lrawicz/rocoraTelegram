import {  Scenes } from 'telegraf';
import { settings } from '../config';
import { MyContext } from '../interface/mycontext';
import { z } from 'zod';
import { callApi } from '../utils/apiHandler';

const CommonServiceWizardStateSchema = z.object({
  location: z.string().min(1, 'La locación no puede estar vacía.'),
  amount: z.number().positive('El monto debe ser un número positivo.'),
  motivo: z.string().min(1, 'El motivo no puede estar vacío.'),
});

export type CommonServiceWizardState = z.infer<typeof CommonServiceWizardStateSchema>;

interface CommonServiceContext extends MyContext {
  wizard: {
    state: CommonServiceWizardState;
  };
}

const endpoint="commonService"
export const commonServiceWizard = new Scenes.WizardScene<CommonServiceContext>(
    'commonService-wizard',
    async (ctx: CommonServiceContext) => {
        await ctx.reply('Por favor, ingresa la locación:');
        return ctx.wizard.next();
    },

    //LOCACIÓN
    async (ctx: CommonServiceContext) => {
        const location = ctx.message?.text?.toLowerCase().trim();
        const result = CommonServiceWizardStateSchema.pick({ location: true }).safeParse({ location });
        if (!result.success) {
            await ctx.reply(result.error.errors[0].message);
            return ctx.scene.reenter();
        }
        ctx.wizard.state.location = result.data.location;

        await ctx.reply('Por favor, ingresa el monto:');
        return ctx.wizard.next();
    },
    // MONTO
    async (ctx: CommonServiceContext) => {
        const amountRaw = ctx.message?.text?.toLowerCase().trim();
        const result = CommonServiceWizardStateSchema.pick({ amount: true }).safeParse({ amount: parseFloat(amountRaw || '') });
        if (!result.success) {
            await ctx.reply(result.error.errors[0].message);
            return ctx.scene.reenter();
        }
        ctx.wizard.state.amount = result.data.amount;

        await ctx.reply('Por favor, ingresa el motivo:');
        return ctx.wizard.next();
    },
    //MOTIVO
    async (ctx: CommonServiceContext) => {
        const motivo = ctx.message?.text?.toLowerCase().trim();
        const result = CommonServiceWizardStateSchema.pick({ motivo: true }).safeParse({ motivo });
        if (!result.success) {
            await ctx.reply(result.error.errors[0].message);
            return ctx.scene.reenter();
        }
        ctx.wizard.state.motivo = result.data.motivo;
        const success = await callApi({
            ctx,
            endpoint: endpoint,
            body: ctx.wizard.state,
        });

        if (success) {
            return ctx.scene.leave();
        } else {
            return ctx.scene.reenter(); // Or ctx.scene.leave() depending on desired error handling flow
        }
    }
);