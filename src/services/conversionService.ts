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
}