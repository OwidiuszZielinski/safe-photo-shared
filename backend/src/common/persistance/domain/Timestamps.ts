export type TimestampsData = {
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}

export class Timestamps implements TimestampsData {
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null

  constructor(data?: TimestampsData) {
    this.createdAt = data?.createdAt ?? new Date()
    this.updatedAt = data?.updatedAt ?? new Date()
    this.deletedAt = data?.deletedAt ?? null
  }

  public static create(): Timestamps {
    const currentDate = new Date()
    return new Timestamps({
      createdAt: currentDate,
      updatedAt: currentDate,
      deletedAt: null,
    })
  }

  public update(): Timestamps {
    this.updatedAt = new Date()
    return this
  }

  public delete(): Timestamps {
    const currentDate = new Date()

    this.updatedAt = currentDate
    this.deletedAt = currentDate

    return this
  }
}
