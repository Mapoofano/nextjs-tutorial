// next-auth v5 beta ships ESM-only entry points, which Jest's CommonJS runtime
// cannot resolve. Tests map every `next-auth` import to this stub.

export class AuthError extends Error {
  type: string;

  constructor(type: string = 'AuthError') {
    super(type);
    this.name = 'AuthError';
    this.type = type;
  }
}

export class CredentialsSignin extends AuthError {
  constructor() {
    super('CredentialsSignin');
  }
}

const NextAuth = () => ({
  auth: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  handlers: {},
});

export default NextAuth;
