import { Timestamps } from '@common/persistance/domain/Timestamps'

describe('Timestamps', () => {
  it('should initialize correctly with no arguments', () => {
    const before = new Date()
    const timestamps = new Timestamps()
    const after = new Date()

    expect(timestamps.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime())
    expect(timestamps.updatedAt.getTime()).toBeGreaterThanOrEqual(before.getTime())
    expect(timestamps.createdAt.getTime()).toBeLessThanOrEqual(after.getTime())
    expect(timestamps.updatedAt.getTime()).toBeLessThanOrEqual(after.getTime())
    expect(timestamps.deletedAt).toBeNull()
  })

  it('should use provided values in constructor', () => {
    const createdAt = new Date('2022-01-01')
    const updatedAt = new Date('2022-01-02')
    const deletedAt = new Date('2022-01-03')

    const timestamps = new Timestamps({ createdAt, updatedAt, deletedAt })

    expect(timestamps.createdAt).toBe(createdAt)
    expect(timestamps.updatedAt).toBe(updatedAt)
    expect(timestamps.deletedAt).toBe(deletedAt)
  })

  it('create() should set createdAt and updatedAt to same time and deletedAt to null', () => {
    const timestamps = Timestamps.create()

    expect(timestamps.createdAt).toBeInstanceOf(Date)
    expect(timestamps.updatedAt).toBeInstanceOf(Date)
    expect(timestamps.deletedAt).toBeNull()
    expect(timestamps.updatedAt.getTime()).toBeCloseTo(timestamps.createdAt.getTime(), -2)
  })

  it('update() should modify updatedAt but not createdAt', async () => {
    const timestamps = Timestamps.create()
    const oldCreated = timestamps.createdAt
    const oldUpdated = timestamps.updatedAt

    await new Promise(res => setTimeout(res, 10)) // ensure time changes

    timestamps.update()
    expect(timestamps.createdAt).toBe(oldCreated)
    expect(timestamps.updatedAt.getTime()).toBeGreaterThan(oldUpdated.getTime())
  })

  it('delete() should update updatedAt and set deletedAt', async () => {
    const timestamps = Timestamps.create()

    await new Promise(res => setTimeout(res, 10))

    timestamps.delete()

    expect(timestamps.deletedAt).toBeInstanceOf(Date)
    expect(timestamps.updatedAt).toEqual(timestamps.deletedAt)
  })
})
