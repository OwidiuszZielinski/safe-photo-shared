import { DeepPartial } from 'typeorm'
export abstract class EntityMapperBase<DomainModel, Entity, Context = void> {
  protected omitUndefinedKeys<T>(obj: T): DeepPartial<T> {
    return Object.entries(obj || {}).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value
      }
      return acc
    }, {} as DeepPartial<T>)
  }

  protected isEmpty(obj: Record<string, unknown>): boolean {
    return Object.values(obj).length === 0
  }

  public abstract toEntity(item: DomainModel): DeepPartial<Entity>

  public abstract toDomainModel(entity: Entity, context?: Context): DomainModel
}
