import { applyDecorators } from '@nestjs/common'
import { ApiQuery } from '@nestjs/swagger'

export const PaginationQuerySwagger = () =>
  applyDecorators(
    ApiQuery({ name: 'page', required: false, type: Number }),
    ApiQuery({ name: 'perPage', required: false, type: Number }),
    ApiQuery({ name: 'sort[column]', required: false, type: String }),
    ApiQuery({
      name: 'sort[direction]',
      required: false,
      enum: ['asc', 'desc'],
    }),
  )
