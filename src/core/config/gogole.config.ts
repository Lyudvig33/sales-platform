import { IGoogleConfig } from '@core/models';
import { registerAs } from '@nestjs/config';

export default registerAs(
  'GOOGLE_CONFIG',
  (): IGoogleConfig => ({
    clientId: process.env.GOOGLE_CLIENT_ID,
    ClientSecret: process.env.GOOGLE_CLIENT_SECRET,
    CallBackUrl:
      process.env.GOOGLE_CALLBACK_URL ||
      'http://localhost:8000/v1/auth/google/callback',
  }),
);
