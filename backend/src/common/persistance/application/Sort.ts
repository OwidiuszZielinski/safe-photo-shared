export enum SortDirection {
  ASC = 'ASC',
  DESC = 'DESC',
}

export const DEFAULT_SORT_DATA = {
  column: 'id',
  direction: SortDirection.ASC,
}

export type SortData = {
  column: string
  direction: SortDirection
}

export class Sort {
  public readonly column: string
  public readonly direction: SortDirection

  constructor(data?: Partial<SortData>) {
    this.column = data?.column ?? DEFAULT_SORT_DATA.column
    this.direction = data?.direction ?? DEFAULT_SORT_DATA.direction
  }
}
