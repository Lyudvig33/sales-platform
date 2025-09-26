import { IFacebookConfig } from '@core/models';
import { registerAs } from '@nestjs/config';

export default registerAs(
  'FACEBOOK_CONFIG',
  (): IFacebookConfig => ({
    appId: process.env.FACEBOOK_APP_ID,
    appSecret: process.env.FACEBOOK_APP_SECRET,
    callbackURL:
      process.env.FACEBOOK_CALLBACK_URL ||
      'http://localhost:8000/v1/auth/facebook/callback',
  }),
);
