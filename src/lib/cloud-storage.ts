import { put, del, head } from '@vercel/blob';
import { promises as fs } from 'fs';
import path from 'path';

export interface CloudStorageConfig {
  provider: 'vercel' | 'aws' | 'google' | 'dropbox';
  credentials: {
    [key: string]: string;
  };
}

export interface UploadResult {
  url: string;
  path: string;
  size: number;
  uploadedAt: string;
}

export class CloudStorageManager {
  private config: CloudStorageConfig;

  constructor(config: CloudStorageConfig) {
    this.config = config;
  }

  async uploadFile(
    filePath: string,
    options: {
      filename?: string;
      folder?: string;
      public?: boolean;
      cacheControl?: string;
    } = {}
  ): Promise<UploadResult> {
    const { filename, folder = 'generated', public: isPublic = true, cacheControl = 'max-age=31536000' } = options;

    try {
      const fileBuffer = await fs.readFile(filePath);
      const fileName = filename || path.basename(filePath);
      const blobPath = folder ? `${folder}/${fileName}` : fileName;

      switch (this.config.provider) {
        case 'vercel':
          return await this.uploadToVercel(fileBuffer, blobPath, isPublic, cacheControl);
        case 'aws':
          return await this.uploadToAWS(fileBuffer, blobPath, isPublic, cacheControl);
        case 'google':
          return await this.uploadToGoogle(fileBuffer, blobPath, isPublic, cacheControl);
        case 'dropbox':
          return await this.uploadToDropbox(fileBuffer, blobPath, isPublic, cacheControl);
        default:
          throw new Error(`Unsupported storage provider: ${this.config.provider}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      throw new Error(`Failed to upload file: ${error}`);
    }
  }

  async uploadMultipleFiles(
    filePaths: string[],
    options: {
      folder?: string;
      public?: boolean;
      cacheControl?: string;
    } = {}
  ): Promise<UploadResult[]> {
    const uploadPromises = filePaths.map(filePath => 
      this.uploadFile(filePath, options)
    );

    try {
      return await Promise.all(uploadPromises);
    } catch (error) {
      console.error('Batch upload error:', error);
      throw new Error(`Failed to upload files: ${error}`);
    }
  }

  async deleteFile(url: string): Promise<boolean> {
    try {
      switch (this.config.provider) {
        case 'vercel':
          await del(url);
          return true;
        case 'aws':
          return await this.deleteFromAWS(url);
        case 'google':
          return await this.deleteFromGoogle(url);
        case 'dropbox':
          return await this.deleteFromDropbox(url);
        default:
          throw new Error(`Unsupported storage provider: ${this.config.provider}`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      return false;
    }
  }

  async getFileInfo(url: string): Promise<{
    size: number;
    lastModified: string;
    contentType: string;
  }> {
    try {
      switch (this.config.provider) {
        case 'vercel':
          const blob = await head(url);
          return {
            size: blob.size,
            lastModified: blob.uploadedAt.toISOString(),
            contentType: blob.contentType || 'application/octet-stream'
          };
        case 'aws':
          return await this.getAWSFileInfo(url);
        case 'google':
          return await this.getGoogleFileInfo(url);
        case 'dropbox':
          return await this.getDropboxFileInfo(url);
        default:
          throw new Error(`Unsupported storage provider: ${this.config.provider}`);
      }
    } catch (error) {
      console.error('Get file info error:', error);
      throw new Error(`Failed to get file info: ${error}`);
    }
  }

  async createZipAndUpload(
    files: Array<{ path: string; name: string }>,
    zipName: string,
    options: {
      folder?: string;
      public?: boolean;
    } = {}
  ): Promise<UploadResult> {
    const archiver = require('archiver');
    const { folder = 'generated', public: isPublic = true } = options;

    try {
      // Create zip file
      const zipPath = path.join(process.cwd(), 'tmp', `${zipName}.zip`);
      await fs.mkdir(path.dirname(zipPath), { recursive: true });

      const output = require('fs').createWriteStream(zipPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      return new Promise((resolve, reject) => {
        output.on('close', async () => {
          try {
            const result = await this.uploadFile(zipPath, {
              filename: `${zipName}.zip`,
              folder,
              public: isPublic
            });
            
            // Clean up local zip file
            await fs.unlink(zipPath).catch(() => {});
            resolve(result);
          } catch (error) {
            reject(error);
          }
        });

        archive.on('error', reject);
        archive.pipe(output);

        files.forEach(file => {
          archive.file(file.path, { name: file.name });
        });

        archive.finalize();
      });
    } catch (error) {
      console.error('Zip creation error:', error);
      throw new Error(`Failed to create zip: ${error}`);
    }
  }

  private async uploadToVercel(
    fileBuffer: Buffer,
    blobPath: string,
    isPublic: boolean,
    cacheControl: string
  ): Promise<UploadResult> {
    // Convert cacheControl to number (assuming it's in seconds)
    const cacheControlSeconds = parseInt(cacheControl.replace(/\D/g, '')) || 31536000;
    
    const blob = await put(blobPath, fileBuffer, {
      access: 'public', // Vercel Blob currently only supports 'public'
      cacheControlMaxAge: cacheControlSeconds
    });

    return {
      url: blob.url,
      path: blobPath,
      size: fileBuffer.length,
      uploadedAt: new Date().toISOString()
    };
  }

  private async uploadToAWS(
    fileBuffer: Buffer,
    blobPath: string,
    isPublic: boolean,
    cacheControl: string
  ): Promise<UploadResult> {
    // AWS S3 implementation would go here
    // This is a placeholder - you'd need to implement actual AWS SDK calls
    throw new Error('AWS S3 integration not implemented');
  }

  private async uploadToGoogle(
    fileBuffer: Buffer,
    blobPath: string,
    isPublic: boolean,
    cacheControl: string
  ): Promise<UploadResult> {
    // Google Cloud Storage implementation would go here
    // This is a placeholder - you'd need to implement actual GCS SDK calls
    throw new Error('Google Cloud Storage integration not implemented');
  }

  private async uploadToDropbox(
    fileBuffer: Buffer,
    blobPath: string,
    isPublic: boolean,
    cacheControl: string
  ): Promise<UploadResult> {
    // Dropbox API implementation would go here
    // This is a placeholder - you'd need to implement actual Dropbox SDK calls
    throw new Error('Dropbox integration not implemented');
  }

  private async deleteFromAWS(url: string): Promise<boolean> {
    // AWS S3 delete implementation
    throw new Error('AWS S3 delete not implemented');
  }

  private async deleteFromGoogle(url: string): Promise<boolean> {
    // Google Cloud Storage delete implementation
    throw new Error('Google Cloud Storage delete not implemented');
  }

  private async deleteFromDropbox(url: string): Promise<boolean> {
    // Dropbox delete implementation
    throw new Error('Dropbox delete not implemented');
  }

  private async getAWSFileInfo(url: string): Promise<{
    size: number;
    lastModified: string;
    contentType: string;
  }> {
    // AWS S3 file info implementation
    throw new Error('AWS S3 file info not implemented');
  }

  private async getGoogleFileInfo(url: string): Promise<{
    size: number;
    lastModified: string;
    contentType: string;
  }> {
    // Google Cloud Storage file info implementation
    throw new Error('Google Cloud Storage file info not implemented');
  }

  private async getDropboxFileInfo(url: string): Promise<{
    size: number;
    lastModified: string;
    contentType: string;
  }> {
    // Dropbox file info implementation
    throw new Error('Dropbox file info not implemented');
  }
}

// Utility functions
export async function generateUniqueFilename(originalName: string): Promise<string> {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  const extension = path.extname(originalName);
  const nameWithoutExt = path.basename(originalName, extension);
  
  return `${nameWithoutExt}_${timestamp}_${random}${extension}`;
}

export function getFileSizeInMB(bytes: number): number {
  return bytes / (1024 * 1024);
}

export function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

export function isValidFileType(filename: string, allowedTypes: string[]): boolean {
  const extension = path.extname(filename).toLowerCase();
  return allowedTypes.includes(extension);
}

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
}
