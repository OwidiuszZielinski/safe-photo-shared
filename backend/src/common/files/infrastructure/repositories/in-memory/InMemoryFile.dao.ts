import { FileDao } from '@common/files/application/ports/FileDao';
import { File } from '@common/files/domain/File';

export class InMemoryFileDao implements FileDao {
  private files = new Map<string, File>();

  async findOneById(id: string): Promise<File | null> {
    return this.files.get(id) || null;
  }

  async findAll(): Promise<File[]> {
    return Array.from(this.files.values());
  }

  async save(file: File): Promise<File> {
    this.files.set(file.id, file);
    return file;
  }

  async delete(id: string): Promise<void> {
    this.files.delete(id);
  }
}
