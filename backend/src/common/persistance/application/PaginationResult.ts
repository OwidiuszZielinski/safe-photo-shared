import { PaginationRequest, PaginationRequestData } from '@common/persistance/application/PaginationRequest'
import { SortDirection, SortData as SortRequestData } from './Sort'

export type PageResult<T> = {
  total: number
  data: Array<T>
}

export class PaginationResult<T> implements PageResult<T>, PaginationRequestData, SortRequestData {
  data: Array<T>
  total: number

  column: string
  direction: SortDirection

  page: number
  perPage: number

  totalPages: number
  previous: number | null
  next: number | null

  constructor(data: PageResult<T>, request: PaginationRequest) {
    this.data = data.data
    this.total = data.total

    this.perPage = request.perPage || 1
    this.totalPages = Math.ceil(this.total / this.perPage)

    this.page = Math.min(request.page, this.totalPages)

    this.column = request.sort.column
    this.direction = request.sort.direction

    this.previous = this.page > 0 ? this.page - 1 : null
    this.next = this.page < this.totalPages - 1 ? this.page + 1 : null
  }
}
