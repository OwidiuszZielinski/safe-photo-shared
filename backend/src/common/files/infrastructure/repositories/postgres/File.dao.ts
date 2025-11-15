import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { File } from '@common/files/domain/File'
import { StoredFileEntity } from '@common/files/infrastructure/repositories/postgres/entities/StoredFile.entity'
import { FileDao } from '@common/files/application/ports/FileDao'
import { StoredFileEntityMapper } from '@common/files/infrastructure/repositories/postgres/mappers/StoredFileEntity.mapper'

@Injectable()
export class PostgresFileDao implements FileDao {
  constructor(
    @InjectRepository(StoredFileEntity)
    private readonly fileRepository: Repository<StoredFileEntity>,
    private readonly fileMapper: StoredFileEntityMapper,
  ) {}

  async findOneById(id: string): Promise<File | null> {
    const entity = await this.fileRepository.findOne({ where: { id } })
    return entity ? this.fileMapper.toDomainModel(entity) : null
  }

  async save(file: File): Promise<File> {
    const entity = this.fileMapper.toEntity(file)
    await this.fileRepository.save(entity)
    return file
  }

  async delete(id: string): Promise<void> {
    await this.fileRepository.softDelete(id)
  }
}
