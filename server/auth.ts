import { betterAuth } from 'better-auth';
import { getPool } from './db.js';

let _auth: ReturnType<typeof createAuth> | null = null;

function createAuth() {
  const githubClientId = process.env.GITHUB_CLIENT_ID;
  const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

  return betterAuth({
    database: getPool(),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL || {
      allowedHosts: [
        'techjournal.in',
        'www.techjournal.in',
        'tech-journal-fawn.vercel.app',
        'localhost:*',
      ],
      fallback: 'https://techjournal.in',
      protocol: 'auto',
    },
    advanced: {
      trustedProxyHeaders: true,
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    ...(githubClientId && githubClientSecret
      ? {
          socialProviders: {
            github: {
              clientId: githubClientId,
              clientSecret: githubClientSecret,
              scope: ['read:user', 'repo'],
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        goal: {
          type: 'string',
          required: false,
          defaultValue: 'Python (Basic to Advanced)',
          input: true,
        },
      },
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    trustedOrigins: [
      'https://techjournal.in',
      'https://www.techjournal.in',
      'https://tech-journal-fawn.vercel.app',
      'http://localhost:5173',
      'http://localhost:5180',
      'http://localhost:3000',
    ],
  });
}

export function getAuth() {
  if (!_auth) {
    _auth = createAuth();
  }
  return _auth;
}
