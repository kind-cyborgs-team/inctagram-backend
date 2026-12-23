export interface FileMetadata {
  s3Key: string;
  mimetype: string;
  originalName: string;
  size: number;
  bucket: string;
  url: string;
  ownerUserId?: string;
}

export const FILES_PATTERNS = {
  HEALTH: 'files.health',
  FILE_UPLOADED: 'files.uploaded',
} as const;
