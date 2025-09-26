import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';
import { IGoogleConfig, IGoogleUser } from '@core/models';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(private readonly configService: ConfigService) {
    const googleConfig = configService.get<IGoogleConfig>('GOOGLE_CONFIG');

    if (!googleConfig) {
      throw new Error('Google configuration is missing');
    }

    super({
      clientID: googleConfig.clientId,
      clientSecret: googleConfig.ClientSecret,
      callbackURL: googleConfig.CallBackUrl,
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
  ): Promise<IGoogleUser> {
    const email = profile.emails?.[0]?.value;
    if (!email) {
      throw new Error('No email provided by Google');
    }

    const name = profile.name
      ? `${profile.name.givenName || ''} ${profile.name.familyName || ''}`.trim()
      : 'Google User';

    const user: IGoogleUser = {
      email,
      name,
      profilePictureUrl: profile.photos?.[0]?.value || null,
      googleId: profile.id,
      accessToken,
      refreshToken,
    };

    return user;
  }
}
