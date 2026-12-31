import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GithubAuthGuard extends AuthGuard('github') {
  canActivate(context: ExecutionContext) {
    const request = context
      .switchToHttp()
      .getRequest<{ query: { redirect_url?: string; state?: string } }>();
    const redirectUrl = request.query.redirect_url;
    if (redirectUrl) {
      request.query.state = Buffer.from(
        JSON.stringify({ redirectUrl }),
      ).toString('base64');
    }
    return super.canActivate(context);
  }
}
