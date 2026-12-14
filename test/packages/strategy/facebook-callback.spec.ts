import { facebookCallbackUrl } from 'src/packages/strategy/facebook.strategy';

describe('facebookCallbackUrl', () => {
  it('defaults to the local gateway under the api prefix', () => {
    expect(facebookCallbackUrl(undefined)).toBe('http://localhost:8888/api/auth/facebook/callback');
  });

  it.each([
    'https://api.example.com',
    'https://api.example.com/',
    'https://api.example.com/api',
    'https://api.example.com/api/',
  ])('gives one /api for BACKEND_URL=%s', (backendUrl) => {
    expect(facebookCallbackUrl(backendUrl)).toBe(
      'https://api.example.com/api/auth/facebook/callback',
    );
  });
});
