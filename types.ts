export enum OutputFormat {
  JPEG = 'image/jpeg',
  PNG = 'image/png',
  WEBP = 'image/webp'
}

export interface ImageFile {
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  size: number;
  name: string;
}

export interface ResizeSettings {
  width: number;
  height: number;
  maintainAspectRatio: boolean;
  quality: number; // 0 to 1
  format: OutputFormat;
}

export interface ProcessedImage {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  size: number;
}
