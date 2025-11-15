import { BadRequestException, UseInterceptors } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

export interface FileUploadOptions {
  fieldName?: string;
  maxSize?: number;
  allowedMimeTypes?: string[];
  multiple?: boolean;
}

export function FileUploadInterceptor(options: FileUploadOptions = {}) {
  const {
    fieldName = 'files',
    maxSize = 5 * 1024 * 1024,
    allowedMimeTypes = ['image/png', 'image/jpeg'],
    multiple = false,
  } = options;

  const interceptor = multiple
    ? FilesInterceptor(fieldName, 10, {
        storage: memoryStorage(),
        limits: { fileSize: maxSize },
        fileFilter: (req, file, cb) => {
          if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(
              new BadRequestException(
                `Only ${allowedMimeTypes.join(', ')} files are allowed`,
              ),
              false,
            );
          }
          cb(null, true);
        },
      })
    : FileInterceptor(fieldName, {
        storage: memoryStorage(),
        limits: { fileSize: maxSize },
        fileFilter: (req, file, cb) => {
          if (!allowedMimeTypes.includes(file.mimetype)) {
            return cb(
              new BadRequestException(
                `Only ${allowedMimeTypes.join(', ')} files are allowed`,
              ),
              false,
            );
          }
          cb(null, true);
        },
      });

  return UseInterceptors(interceptor);
}
