import fs from 'fs';
import path from 'path';
import { generateId } from './utils';

const TMP_DIR = path.join(process.cwd(), 'tmp');
const DELETION_TIMEOUT = 60 * 60 * 1000;

if (!fs.existsSync(TMP_DIR)) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
}

interface FileMetadata {
  fileId: string;
  uploadedAt: number;
  originalName: string;
  type: 'ged' | 'json';
  direction: 'ged-to-json' | 'json-to-ged';
}

const fileMetadata: Map<string, FileMetadata> = new Map();

export function saveFile(fileBuffer: Buffer, originalName: string, direction: 'ged-to-json' | 'json-to-ged'): string {
  const fileId = generateId();
  const fileDir = path.join(TMP_DIR, fileId);

  if (!fs.existsSync(fileDir)) {
    fs.mkdirSync(fileDir, { recursive: true });
  }

  const ext = originalName.split('.').pop()?.toLowerCase();
  const type = ext === 'ged' ? 'ged' : 'json';

  const originalPath = path.join(fileDir, `original.${ext}`);
  fs.writeFileSync(originalPath, fileBuffer);

  fileMetadata.set(fileId, {
    fileId,
    uploadedAt: Date.now(),
    originalName,
    type,
    direction,
  });

  setTimeout(() => {
    deleteFile(fileId);
  }, DELETION_TIMEOUT);

  return fileId;
}

export function saveConvertedFiles(
  fileId: string,
  jsonContent?: string,
  gedcomContent?: string
): void {
  const fileDir = path.join(TMP_DIR, fileId);
  
  if (!fs.existsSync(fileDir)) {
    throw new Error('File directory not found');
  }

  if (jsonContent) {
    const jsonPath = path.join(fileDir, 'converted.json');
    fs.writeFileSync(jsonPath, jsonContent, 'utf-8');
  }

  if (gedcomContent) {
    const gedPath = path.join(fileDir, 'converted.ged');
    fs.writeFileSync(gedPath, gedcomContent, 'utf-8');
  }
}

export function getFile(fileId: string, filename: string): Buffer | null {
  const fileDir = path.join(TMP_DIR, fileId);
  const filePath = path.join(fileDir, filename);
  
  if (!fs.existsSync(filePath)) {
    return null;
  }

  return fs.readFileSync(filePath);
}

export function getFileMetadata(fileId: string): FileMetadata | null {
  return fileMetadata.get(fileId) || null;
}

export function deleteFile(fileId: string): void {
  const fileDir = path.join(TMP_DIR, fileId);
  
  if (fs.existsSync(fileDir)) {
    fs.rmSync(fileDir, { recursive: true, force: true });
  }
  
  fileMetadata.delete(fileId);
}

export function getTimeUntilDeletion(fileId: string): number {
  const metadata = fileMetadata.get(fileId);
  if (!metadata) return 0;
  
  const elapsed = Date.now() - metadata.uploadedAt;
  const remaining = DELETION_TIMEOUT - elapsed;
  return Math.max(0, remaining);
}

export function cleanupOldFiles(): void {
  if (!fs.existsSync(TMP_DIR)) return;
  
  const dirs = fs.readdirSync(TMP_DIR);
  const now = Date.now();
  
  for (const dir of dirs) {
    const fileDir = path.join(TMP_DIR, dir);
    const stat = fs.statSync(fileDir);
    const age = now - stat.mtimeMs;
    
    if (age > DELETION_TIMEOUT) {
      fs.rmSync(fileDir, { recursive: true, force: true });
      fileMetadata.delete(dir);
    }
  }
}

cleanupOldFiles();

