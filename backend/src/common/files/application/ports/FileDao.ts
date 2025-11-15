import { File as DomainFile } from '@common/files/domain/File'

export abstract class FileDao {
  abstract findOneById(id: string): Promise<DomainFile | null>
  abstract save(file: DomainFile): Promise<DomainFile>
  abstract delete(id: string): Promise<void>
}
