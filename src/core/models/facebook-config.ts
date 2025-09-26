export interface IFacebookConfig {
  readonly appId: string;
  readonly appSecret: string;
  readonly callbackURL: string;
}

export interface IFacebookUser {
  email: string;
  name: string;
  profilePictureUrl: string;
  facebookId: string;
  accessToken: string;
  refreshToken: string;
}
