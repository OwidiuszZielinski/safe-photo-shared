import { Sort, SortDirection } from '@common/persistance/application/Sort'

export type PaginationRequestData = {
  page: number
  perPage: number
}

export class PaginationRequest {
  constructor(
    public readonly page: number = 0,
    public readonly perPage: number = 20,
    public readonly sort: Sort = new Sort(),
  ) {}

  static builder() {
    return new PaginationRequestBuilder()
  }
}

export class PaginationRequestBuilder {
  private _page = 0
  private _perPage = 20
  private _sort: Sort = new Sort()

  withPage(page: number) {
    this._page = page
    return this
  }

  withPerPage(perPage: number) {
    this._perPage = perPage
    return this
  }

  withSort(column: string, direction: SortDirection) {
    this._sort = new Sort({ column, direction })
    return this
  }

  build() {
    return new PaginationRequest(this._page, this._perPage, this._sort)
  }
}
