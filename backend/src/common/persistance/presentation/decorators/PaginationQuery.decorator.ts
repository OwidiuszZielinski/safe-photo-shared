import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import { PaginationRequest } from '@common/persistance/application/PaginationRequest'
import { SortDirection } from '@common/persistance/application/Sort'

const SORT_COLUMN_KEY = 'sort[column]'
const SORT_DIRECTION_KEY = 'sort[direction]'

export const PaginationQuery = createParamDecorator((_data: unknown, ctx: ExecutionContext): PaginationRequest => {
  const { query } = ctx.switchToHttp().getRequest()

  const page = isNaN(Number(query.page)) ? 0 : Number(query.page)
  const perPage = isNaN(Number(query.perPage)) ? 20 : Number(query.perPage)

  const sortColumn = query[SORT_COLUMN_KEY]
  const sortDirRaw = (query[SORT_DIRECTION_KEY] as string | undefined)?.toUpperCase()

  const sortDirection = sortDirRaw === 'DESC' ? SortDirection.DESC : SortDirection.ASC

  return PaginationRequest.builder().withPage(page).withPerPage(perPage).withSort(sortColumn, sortDirection).build()
})
