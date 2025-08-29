import { MyContext } from '../interface/mycontext';
import { settings } from '../config';

interface ApiCallParams {
  ctx: MyContext;
  endpoint: string;
  body: any;
  successMessage?: string;
  errorMessage?: string;
}

export async function callApi({
  ctx,
  endpoint,
  body,
  successMessage = '¡Operación procesada exitosamente!',
  errorMessage = 'Ocurrió un error al conectar con el servidor. Por favor, intenta más tarde.',
}: ApiCallParams): Promise<boolean> {
  try {
    const response = await fetch(`${settings.apiUrl}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (response.ok) {
      await ctx.reply(successMessage);
      return true;
    } else {
      const errorData = await response.json();
      await ctx.reply(`${errorMessage}: ${errorData.message || response.statusText}`);
      return false;
    }
  } catch (error) {
    console.error('Error en la solicitud POST:', error);
    await ctx.reply(errorMessage);
    return false;
  }
}
