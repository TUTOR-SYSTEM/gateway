import { SetMetadata } from '@nestjs/common';

export const ALLOW_WHILE_MUST_CHANGE_PASSWORD_KEY = 'allowWhileMustChangePassword';

/** Routes a temporary-password account may still call: changing the password and signing out. */
export const AllowWhileMustChangePassword = () =>
  SetMetadata(ALLOW_WHILE_MUST_CHANGE_PASSWORD_KEY, true);
