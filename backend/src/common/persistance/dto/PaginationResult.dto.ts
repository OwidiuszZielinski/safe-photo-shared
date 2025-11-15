import { PaginationResult } from '@common/persistance/application/PaginationResult'
import { SortDirection } from '@common/persistance/application/Sort'
import { ApiProperty } from '@nestjs/swagger'

export class PaginationResultDto<T> {
  data: T[]

  @ApiProperty({ description: 'Total items' })
  total: number

  @ApiProperty({ description: 'Total pages with current pagination' })
  totalPages: number

  @ApiProperty({ description: 'Sorting column', enum: SortDirection })
  column: string

  @ApiProperty({ description: 'Sorting direction', enum: SortDirection })
  direction: SortDirection

  @ApiProperty({ description: 'Page number' })
  page: number

  @ApiProperty({ description: 'Previous page number' })
  previous: number | null

  @ApiProperty({ description: 'Next page number' })
  next: number | null

  @ApiProperty({ description: 'Number of items per page' })
  perPage: number

  constructor(result: PaginationResult<T>) {
    this.data = result.data
    this.total = result.total
    this.totalPages = result.totalPages
    this.column = result.column
    this.direction = result.direction
    this.page = result.page
    this.previous = result.previous
    this.next = result.next
    this.perPage = result.perPage
  }

  as<U>(ctor: new (item: T) => U): PaginationResultDto<U> {
    const result = new PaginationResultDto<U>(this as any)
    result.data = this.data.map(item => new ctor(item))
    return result
  }
}
