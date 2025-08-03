import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { supabase } from '@/integrations/supabase/client';
import { detectFileFormat, getAvailableOutputFormats, type FileFormat } from '@/utils/formatDetection';

export interface ConversionJob {
  id: string;
  status: 'pending' | 'uploading' | 'converting' | 'completed' | 'failed';
  progress: number;
  originalFileName: string;
  convertedFileName?: string;
  inputFormat: FileFormat;
  outputFormat: FileFormat;
  s3Key?: string;
  convertedS3Key?: string;
  downloadUrl?: string;
  error?: string;
  settings?: Record<string, any>;
}

export class AWSConversionService {
  private s3Client: S3Client | null = null;
  private bucket = 'freeconvert-rmh';
  private region = 'us-east-1';

  private async initializeS3Client(): Promise<S3Client> {
    if (this.s3Client) {
      return this.s3Client;
    }

    try {
      // Get AWS credentials from Supabase Edge Function
      const { data, error } = await supabase.functions.invoke('get-aws-credentials');
      
      if (error || !data) {
        throw new Error('AWS credentials not configured. Please set up your AWS credentials.');
      }

      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: data.accessKeyId,
          secretAccessKey: data.secretAccessKey,
        },
      });

      return this.s3Client;
    } catch (error) {
      console.error('Failed to initialize S3 client:', error);
      throw new Error('AWS credentials not configured. Please set up your AWS credentials.');
    }
  }

  async checkCredentials(): Promise<{ isConfigured: boolean; error?: string }> {
    try {
      await this.initializeS3Client();
      return { isConfigured: true };
    } catch (error) {
      return { 
        isConfigured: false, 
        error: error instanceof Error ? error.message : 'AWS credentials not configured'
      };
    }
  }

  async uploadFile(file: File, onProgress?: (progress: number) => void): Promise<string> {
    const s3Client = await this.initializeS3Client();
    const key = `uploads/${Date.now()}-${file.name}`;

    try {
      const upload = new Upload({
        client: s3Client,
        params: {
          Bucket: this.bucket,
          Key: key,
          Body: file,
          ContentType: file.type,
        },
      });

      if (onProgress) {
        upload.on('httpUploadProgress', (progress) => {
          if (progress.loaded && progress.total) {
            const percentage = Math.round((progress.loaded / progress.total) * 100);
            onProgress(percentage);
          }
        });
      }

      await upload.done();
      return key;
    } catch (error) {
      console.error('Upload failed:', error);
      throw new Error('Failed to upload file to S3');
    }
  }

  async convertFile(
    inputS3Key: string,
    inputFormat: FileFormat,
    outputFormat: FileFormat,
    settings?: Record<string, any>
  ): Promise<string> {
    const s3Client = await this.initializeS3Client();
    
    try {
      // Download the original file
      const getCommand = new GetObjectCommand({
        Bucket: this.bucket,
        Key: inputS3Key,
      });
      
      const response = await s3Client.send(getCommand);
      const arrayBuffer = await response.Body?.transformToByteArray();
      
      if (!arrayBuffer) {
        throw new Error('Failed to download file from S3');
      }

      // Perform JavaScript-based conversion
      const convertedBuffer = await this.performConversion(
        arrayBuffer,
        inputFormat,
        outputFormat,
        settings
      );

      // Generate output key
      const originalName = inputS3Key.split('/').pop() || 'file';
      const nameWithoutExt = originalName.substring(0, originalName.lastIndexOf('.'));
      const outputKey = `converted/${Date.now()}-${nameWithoutExt}.${outputFormat.extension}`;

      // Upload converted file
      const putCommand = new PutObjectCommand({
        Bucket: this.bucket,
        Key: outputKey,
        Body: convertedBuffer,
        ContentType: outputFormat.mimeType,
      });

      await s3Client.send(putCommand);
      return outputKey;
    } catch (error) {
      console.error('Conversion failed:', error);
      throw new Error('Failed to convert file');
    }
  }

  private async performConversion(
    inputBuffer: Uint8Array,
    inputFormat: FileFormat,
    outputFormat: FileFormat,
    settings?: Record<string, any>
  ): Promise<Uint8Array> {
    // For now, we'll implement basic conversions using Canvas API and other browser APIs
    
    if (inputFormat.category === 'image' && outputFormat.category === 'image') {
      return this.convertImage(inputBuffer, inputFormat, outputFormat, settings);
    }
    
    // For other formats, simulate conversion by copying the buffer
    // In a real implementation, you would integrate with conversion libraries or APIs
    console.log(`Simulating conversion from ${inputFormat.name} to ${outputFormat.name}`);
    return inputBuffer;
  }

  private async convertImage(
    inputBuffer: Uint8Array,
    inputFormat: FileFormat,
    outputFormat: FileFormat,
    settings?: Record<string, any>
  ): Promise<Uint8Array> {
    return new Promise((resolve, reject) => {
      try {
        // Create a blob from the input buffer
        const blob = new Blob([inputBuffer as BlobPart], { type: inputFormat.mimeType });
        const url = URL.createObjectURL(blob);

        // Create an image element
        const img = new Image();
        img.onload = () => {
          try {
            // Create a canvas
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            if (!ctx) {
              reject(new Error('Canvas context not available'));
              return;
            }

            // Apply settings
            let width = img.width;
            let height = img.height;
            
            if (settings?.width || settings?.height) {
              if (settings.width && settings.height) {
                width = settings.width;
                height = settings.height;
              } else if (settings.width) {
                const ratio = img.height / img.width;
                width = settings.width;
                height = width * ratio;
              } else if (settings.height) {
                const ratio = img.width / img.height;
                height = settings.height;
                width = height * ratio;
              }
            }

            canvas.width = width;
            canvas.height = height;

            // Draw the image
            ctx.drawImage(img, 0, 0, width, height);

            // Convert to target format
            const quality = settings?.quality ? settings.quality / 100 : 0.9;
            
            canvas.toBlob((blob) => {
              if (!blob) {
                reject(new Error('Failed to convert image'));
                return;
              }

              // Convert blob to Uint8Array
              const reader = new FileReader();
              reader.onload = () => {
                const arrayBuffer = reader.result as ArrayBuffer;
                resolve(new Uint8Array(arrayBuffer));
              };
              reader.onerror = () => reject(new Error('Failed to read converted image'));
              reader.readAsArrayBuffer(blob);
            }, outputFormat.mimeType, quality);

            URL.revokeObjectURL(url);
          } catch (error) {
            URL.revokeObjectURL(url);
            reject(error);
          }
        };
        
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Failed to load image'));
        };
        
        img.src = url;
      } catch (error) {
        reject(error);
      }
    });
  }

  async getDownloadUrl(s3Key: string): Promise<string> {
    const s3Client = await this.initializeS3Client();
    
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
      });

      const response = await s3Client.send(command);
      
      if (!response.Body) {
        throw new Error('File not found');
      }

      // Create a blob URL for download
      const arrayBuffer = await response.Body.transformToByteArray();
      const blob = new Blob([arrayBuffer as BlobPart]);
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Failed to get download URL:', error);
      throw new Error('Failed to get download URL');
    }
  }

  async batchConvert(
    files: File[],
    outputFormat: FileFormat,
    settings?: Record<string, any>,
    onFileProgress?: (fileId: string, status: string, progress: number) => void,
    onFileComplete?: (fileId: string, job: ConversionJob) => void,
    onFileError?: (fileId: string, error: string) => void
  ): Promise<ConversionJob[]> {
    const jobs: ConversionJob[] = [];

    for (const file of files) {
      const fileId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const inputFormat = detectFileFormat(file);
      
      if (!inputFormat) {
        onFileError?.(fileId, 'Unsupported file format');
        continue;
      }

      const job: ConversionJob = {
        id: fileId,
        status: 'pending',
        progress: 0,
        originalFileName: file.name,
        inputFormat,
        outputFormat,
        settings,
      };

      jobs.push(job);
      onFileProgress?.(fileId, 'uploading', 0);

      try {
        // Upload file
        job.status = 'uploading';
        const s3Key = await this.uploadFile(file, (progress) => {
          job.progress = Math.round(progress * 0.3); // Upload is 30% of total
          onFileProgress?.(fileId, 'uploading', job.progress);
        });

        job.s3Key = s3Key;
        job.status = 'converting';
        job.progress = 30;
        onFileProgress?.(fileId, 'converting', job.progress);

        // Convert file
        const convertedS3Key = await this.convertFile(s3Key, inputFormat, outputFormat, settings);
        
        job.convertedS3Key = convertedS3Key;
        job.convertedFileName = `${file.name.substring(0, file.name.lastIndexOf('.'))}.${outputFormat.extension}`;
        
        // Get download URL
        job.downloadUrl = await this.getDownloadUrl(convertedS3Key);
        
        job.status = 'completed';
        job.progress = 100;
        onFileProgress?.(fileId, 'completed', 100);
        onFileComplete?.(fileId, job);
        
      } catch (error) {
        job.status = 'failed';
        job.error = error instanceof Error ? error.message : 'Conversion failed';
        onFileError?.(fileId, job.error);
      }
    }

    return jobs;
  }

  async downloadMultipleFiles(jobs: ConversionJob[]): Promise<void> {
    for (const job of jobs) {
      if (job.status === 'completed' && job.downloadUrl && job.convertedFileName) {
        const link = document.createElement('a');
        link.href = job.downloadUrl;
        link.download = job.convertedFileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  }
}

export const awsConversionService = new AWSConversionService();