import { PaginationRequest } from '@common/persistance/application/PaginationRequest'
import { SortDirection } from '@common/persistance/application/Sort'

type PostgresPaginationParams = {
  skip: number
  take: number
  order: {
    [column: string]: 'ASC' | 'DESC'
  }
}

export class PostgresPaginationRequest {
  constructor(private readonly request: PaginationRequest) {}

  public query(): PostgresPaginationParams {
    const column = this.request.sort.column
    const direction = this.request.sort.direction
    return {
      skip: this.request.page * this.request.perPage,
      take: this.request.perPage,
      order: {
        [column]: direction === SortDirection.DESC ? 'DESC' : 'ASC',
      },
    }
  }
}
