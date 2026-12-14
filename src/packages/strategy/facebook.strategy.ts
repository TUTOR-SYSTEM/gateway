import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type Profile } from 'passport-facebook';

export type FacebookProfile = {
  facebookId: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
};

/**
 * Routes live under the global `api` prefix, so the callback is `<origin>/api/auth/facebook/callback`.
 * BACKEND_URL may be set with or without a trailing `/api`; both give the same URL.
 */
export function facebookCallbackUrl(backendUrl?: string): string {
  const base = (backendUrl?.trim() || 'http://localhost:8888')
    .replace(/\/+$/, '')
    .replace(/\/api$/, '');
  return `${base}/api/auth/facebook/callback`;
}

/** Fails at boot when the Facebook app is not configured (no placeholder credentials). */
function facebookOptions(config: ConfigService) {
  const clientID = config.get<string>('FACEBOOK_APP_ID');
  const clientSecret = config.get<string>('FACEBOOK_APP_SECRET');
  if (!clientID || !clientSecret) {
    throw new Error('FACEBOOK_APP_ID and FACEBOOK_APP_SECRET must be set');
  }
  return {
    clientID,
    clientSecret,
    callbackURL: facebookCallbackUrl(config.get<string>('BACKEND_URL')),
    profileFields: ['id', 'emails', 'displayName', 'photos'],
    scope: ['email'],
  };
}

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(config: ConfigService) {
    super(facebookOptions(config));
  }

  validate(_accessToken: string, _refreshToken: string, profile: Profile): FacebookProfile {
    // Facebook only returns emails the account has confirmed, so no verification flag is checked.
    const email = profile.emails?.[0]?.value;
    if (!email) {
      throw new BadRequestException('Facebook account has no public email');
    }

    return {
      facebookId: profile.id,
      email,
      firstName: profile.name?.givenName || profile.displayName || 'Facebook',
      lastName: profile.name?.familyName || 'User',
      avatar: profile.photos?.[0]?.value,
    };
  }
}
