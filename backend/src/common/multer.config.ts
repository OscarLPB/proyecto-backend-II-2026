import { BadRequestException } from '@nestjs/common';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';

export const UPLOADS_DIR = join(process.cwd(), 'uploads');
mkdirSync(UPLOADS_DIR, { recursive: true });

export const imageMulterOptions = {
  storage: diskStorage({
    destination: UPLOADS_DIR,
    filename: (_req, file, cb) => {
      cb(null, `prenda-${randomUUID()}${extname(file.originalname).toLowerCase()}`);
    },
  }),
  fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
    if (!/^image\/(jpeg|jpg|png|webp|gif)$/.test(file.mimetype)) {
      return cb(new BadRequestException('Solo se permiten imágenes (jpg, jpeg, png, webp, gif)'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 3 * 1024 * 1024 },
};
