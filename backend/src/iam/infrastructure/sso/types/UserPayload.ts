export type KCUserPayload = {
  sub: string;
  email?: string;
  email_verified?: boolean;
  preferred_username?: string;
  name?: string;
  given_name?: string;
  family_name?: string;

  realm_access?: {
    roles: string[];
  };
  resource_access?: {
    [client: string]: {
      roles: string[];
    };
  };

  exp?: number;
  iat?: number;
  auth_time?: number;
  jti?: string;
  iss?: string;
  aud?: string | string[];
  typ?: string;
  azp?: string;
  session_state?: string;
  acr?: string;

  scope?: string;
  sid?: string;
  locale?: string;
  zoneinfo?: string;
  updated_at?: number;
  [key: string]: any;
};
