import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ITokenPayload, IGoogleUser, IFacebookUser } from '@core/models';

export const TokenUser = createParamDecorator(
  (
    data: keyof (ITokenPayload & IGoogleUser & IFacebookUser),
    ctx: ExecutionContext,
  ) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as ITokenPayload | IGoogleUser;
    if (!user) return null;
    return data ? user[data] : user;
  },
);
