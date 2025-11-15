const { randomUUID, randomBytes } = require('crypto');

function base64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function nowSeconds() {
  return Math.floor(Date.now() / 1000);
}

function randomEmail() {
  // user-<6 hex>@example.com
  return `user-${randomBytes(3).toString('hex')}@example.com`;
}

function parseArgs() {
  const args = {};
  for (const a of process.argv.slice(2)) {
    if (a.startsWith('--email=')) args.email = a.split('=')[1];
  }
  return args;
}

(function main() {
  const args = parseArgs();
  const email = args.email || randomEmail();
  const iat = nowSeconds();
  const exp = iat + 60 * 60 * 24 * 7; // 7 days
  const sub = randomUUID();
  const jti = randomUUID();

  const header = { alg: 'none', typ: 'JWT' };

  const payload = {
    jti,
    exp,
    iat,
    iss: 'https://keycloak.example/auth/realms/demo',
    nbf: iat,
    sub, // user id
    typ: 'Bearer',
    azp: 'account',
    session_state: randomUUID(),
    realm_access: {
      roles: ['offline_access', 'uma_authorization', 'user'],
    },
    resource_access: {
      account: { roles: ['manage-account', 'manage-account-links'] },
    },
    preferred_username: email.split('@')[0],
    given_name: 'Mock',
    family_name: 'User',
    email,
    email_verified: false,
  };

  const token = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(payload))}.`;

  console.log('\n--- decoded payload ---\n');
  console.log(JSON.stringify(payload, null, 2));
  console.log('\n--- token ---\n');
  console.log(token);
})();
