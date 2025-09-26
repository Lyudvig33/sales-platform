import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-facebook';
import { ConfigService } from '@nestjs/config';
import { IFacebookConfig, IFacebookUser } from '@core/models';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(private readonly configService: ConfigService) {
    const facebookConfig =
      configService.get<IFacebookConfig>('FACEBOOK_CONFIG');

    if (!facebookConfig) {
      throw new Error('Facebook configuration is missing');
    }

    super({
      clientID: facebookConfig.appId,
      clientSecret: facebookConfig.appSecret,
      callbackURL: facebookConfig.callbackURL,
      profileFields: ['id', 'emails', 'name', 'picture.type(large)'],
      scope: ['email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
  ): Promise<IFacebookUser> {
    const email = profile.emails?.[0]?.value;
    if (!email) {
      throw new Error('No email provided by Facebook');
    }

    const name = profile.name
      ? `${profile.name.givenName || ''} ${profile.name.familyName || ''}`.trim()
      : 'Facebook User';

    const user: IFacebookUser = {
      email,
      name,
      profilePictureUrl: profile.photos?.[0]?.value || null,
      facebookId: profile.id,
      accessToken,
      refreshToken,
    };

    return user;
  }
}
