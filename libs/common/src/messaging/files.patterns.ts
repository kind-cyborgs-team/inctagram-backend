export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];

export interface FileUploadRequest {
  originalName: string;
  mimetype: string;
  size: number;
  bufferBase64: string;
  ownerUserId?: string;
}

export interface FileUploadResponse {
  id: string;
  s3Key: string;
  url: string;
  mimetype: string;
  originalName: string;
  size: number;
  bucket: string;
}

export const FILES_PATTERNS = {
  HEALTH: 'files.health',
  UPLOAD: 'files.upload',
} as const;
