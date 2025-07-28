import { supabase } from "@/integrations/supabase/client";
import { ConversionOptions } from "@/components/ConversionSettings";
import { FileFormat } from "@/utils/formatDetection";

export interface ConversionJob {
  id: string;
  status: 'pending' | 'uploading' | 'converting' | 'completed' | 'error';
  progress: number;
  error_message?: string;
  original_file_path?: string;
  converted_file_path?: string;
  file_name: string;
  original_format: string;
  target_format: string;
}

export class ConversionService {
  static async uploadFile(file: File): Promise<string> {
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = `uploads/${fileName}`;
    
    const { data, error } = await supabase.storage
      .from('original-files')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      throw new Error(`Upload failed: ${error.message}`);
    }

    return filePath;
  }

  static async createConversionJob(
    fileName: string,
    originalFormat: string,
    targetFormat: string,
    filePath: string
  ): Promise<string> {
    const { data, error } = await supabase
      .from('conversion_jobs')
      .insert({
        file_name: fileName,
        original_format: originalFormat,
        target_format: targetFormat,
        original_file_path: filePath,
        status: 'pending'
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(`Failed to create conversion job: ${error.message}`);
    }

    return data.id;
  }

  static async startConversion(
    jobId: string,
    inputFormat: string,
    outputFormat: string,
    originalFilePath: string,
    settings?: ConversionOptions
  ): Promise<void> {
    const { data, error } = await supabase.functions.invoke('convert-file', {
      body: {
        jobId,
        inputFormat,
        outputFormat,
        originalFilePath,
        settings
      }
    });

    if (error) {
      throw new Error(`Conversion failed: ${error.message}`);
    }
  }

  static async getConversionStatus(jobId: string): Promise<ConversionJob | null> {
    const { data, error } = await supabase
      .from('conversion_jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (error) {
      return null;
    }

    return {
      id: data.id,
      status: data.status as ConversionJob['status'],
      progress: this.getProgressFromStatus(data.status),
      error_message: data.error_message,
      original_file_path: data.original_file_path,
      converted_file_path: data.converted_file_path,
      file_name: data.file_name,
      original_format: data.original_format,
      target_format: data.target_format
    };
  }

  static async getDownloadUrl(filePath: string): Promise<string> {
    const { data } = supabase.storage
      .from('converted-files')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  private static getProgressFromStatus(status: string): number {
    switch (status) {
      case 'pending': return 0;
      case 'uploading': return 10;
      case 'converting': return 50;
      case 'completed': return 100;
      case 'error': return 0;
      default: return 0;
    }
  }

  static subscribeToJobUpdates(jobId: string, callback: (job: ConversionJob) => void) {
    const channel = supabase
      .channel(`conversion-job-${jobId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'conversion_jobs',
          filter: `id=eq.${jobId}`
        },
        (payload) => {
          const data = payload.new;
          callback({
            id: data.id,
            status: data.status,
            progress: this.getProgressFromStatus(data.status),
            error_message: data.error_message,
            original_file_path: data.original_file_path,
            converted_file_path: data.converted_file_path,
            file_name: data.file_name,
            original_format: data.original_format,
            target_format: data.target_format
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  static async batchConvert(
    files: Array<{
      id: string;
      file: File;
      outputFormat: string;
      settings?: ConversionOptions;
    }>,
    onProgress: (fileId: string, job: ConversionJob) => void
  ): Promise<void> {
    const conversions = files.map(async (fileItem) => {
      try {
        // Upload file
        const filePath = await this.uploadFile(fileItem.file);
        
        // Create conversion job
        const jobId = await this.createConversionJob(
          fileItem.file.name,
          fileItem.file.name.split('.').pop() || '',
          fileItem.outputFormat,
          filePath
        );
        
        // Subscribe to updates
        const unsubscribe = this.subscribeToJobUpdates(jobId, (job) => {
          onProgress(fileItem.id, job);
        });
        
        // Start conversion
        await this.startConversion(
          jobId,
          fileItem.file.name.split('.').pop() || '',
          fileItem.outputFormat,
          filePath,
          fileItem.settings
        );
        
        return { fileId: fileItem.id, jobId, unsubscribe };
      } catch (error) {
        onProgress(fileItem.id, {
          id: '',
          status: 'error',
          progress: 0,
          error_message: error instanceof Error ? error.message : 'Conversion failed',
          file_name: fileItem.file.name,
          original_format: fileItem.file.name.split('.').pop() || '',
          target_format: fileItem.outputFormat
        });
        throw error;
      }
    });

    // Execute conversions in parallel (limited concurrency could be added here)
    await Promise.allSettled(conversions);
  }

  static async downloadMultipleFiles(downloadUrls: { name: string; url: string }[]): Promise<void> {
    for (const { name, url } of downloadUrls) {
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Small delay between downloads to avoid browser blocking
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}