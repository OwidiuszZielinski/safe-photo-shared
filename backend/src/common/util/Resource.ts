import { applyDecorators } from '@nestjs/common'
import { ApiNotFoundResponse } from '@nestjs/swagger'

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
export function Resource<T extends Function>(type: T) {
  const name = type.name.replace('ResponseDto', '')
  return applyDecorators(ApiNotFoundResponse({ description: `${name} not found` }))
}
