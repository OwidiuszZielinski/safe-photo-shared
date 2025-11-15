import { BadRequestException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { ErrorMessages } from './ErrorMessages'

export { ErrorMessages } from './ErrorMessages'

export abstract class DomainError extends Error {
  public abstract name: string
  constructor(
    message: string,
    public readonly data: unknown,
  ) {
    super(message)
  }

  public toJSON() {
    return JSON.stringify(this.data)
  }
}

export abstract class Traceable extends DomainError {}
export abstract class Untraceable extends DomainError {}

export class NotFound extends Untraceable {
  name = NotFound.name
}
export class Invalid extends Traceable {
  name = Invalid.name
}
export class Unauthorized extends Traceable {
  name = Unauthorized.name
}
export class Forbidden extends Traceable {
  name = Forbidden.name
}

export class Internal extends Traceable {
  name = Internal.name
}

export const Errors = {
  notFound(message: ErrorMessages, data?: unknown) {
    const cause = new NotFound(message, data)
    return new NotFoundException(message, { cause, description: cause.toJSON() })
  },
  invalid(message: ErrorMessages, data?: unknown) {
    const cause = new Invalid(message, data)
    return new BadRequestException(message, { cause, description: cause.toJSON() })
  },
  unauthorized(message: ErrorMessages, data?: unknown) {
    const cause = new Unauthorized(message, data)
    return new UnauthorizedException(message, { cause, description: cause.toJSON() })
  },
  forbidden(message: ErrorMessages, data?: unknown) {
    const cause = new Forbidden(message, data)
    return new ForbiddenException(message, { cause, description: cause.toJSON() })
  },
  internal(message: ErrorMessages, data?: unknown) {
    const cause = new Internal(message, data)
    return new Internal(message, { cause, description: cause.toJSON() })
  },
}
