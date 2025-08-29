import dotenv from 'dotenv';
dotenv.config();

interface Settings {
  token: string;
  apiUrl: string;
  password?: string;
}

export const settings: Settings = {
  token: process.env.BOT_TOKEN || '',
  apiUrl: process.env.API_URL || '',
  password: process.env.BOT_PASSWORD,
};
