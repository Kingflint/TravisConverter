import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ConversionRequest {
  jobId: string;
  inputFormat: string;
  outputFormat: string;
  originalFilePath: string;
  settings?: {
    quality?: number;
    dpi?: number;
    compression?: string;
    orientation?: string;
    colorSpace?: string;
    preserveMetadata?: boolean;
    resolution?: string;
    bitrate?: number;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { jobId, inputFormat, outputFormat, originalFilePath, settings }: ConversionRequest = await req.json();

    console.log(`Starting conversion job ${jobId}: ${inputFormat} -> ${outputFormat}`);

    // Update job status to converting
    await supabaseClient
      .from('conversion_jobs')
      .update({ 
        status: 'converting',
        updated_at: new Date().toISOString()
      })
      .eq('id', jobId);

    // Simulate conversion process with realistic delays
    const conversionSteps = [
      { step: 'Preparing file...', progress: 10, delay: 1000 },
      { step: 'Analyzing format...', progress: 25, delay: 1500 },
      { step: 'Converting...', progress: 60, delay: 3000 },
      { step: 'Optimizing...', progress: 85, delay: 2000 },
      { step: 'Finalizing...', progress: 100, delay: 1000 },
    ];

    for (const step of conversionSteps) {
      await new Promise(resolve => setTimeout(resolve, step.delay));
      console.log(`${jobId}: ${step.step} (${step.progress}%)`);
    }

    // Download the original file from storage
    const { data: originalFile, error: downloadError } = await supabaseClient.storage
      .from('original-files')
      .download(originalFilePath);

    if (downloadError) {
      throw new Error(`Failed to download original file: ${downloadError.message}`);
    }

    // Simulate file conversion by renaming the file extension
    // In a real implementation, this would use actual conversion libraries
    const originalFileName = originalFilePath.split('/').pop() || 'file';
    const baseName = originalFileName.split('.')[0];
    const convertedFileName = `${baseName}.${outputFormat}`;
    const convertedFilePath = `converted/${Date.now()}-${convertedFileName}`;

    // Upload the "converted" file (for now, just the same file with new extension)
    const { data: uploadData, error: uploadError } = await supabaseClient.storage
      .from('converted-files')
      .upload(convertedFilePath, originalFile, {
        contentType: getContentType(outputFormat),
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Failed to upload converted file: ${uploadError.message}`);
    }

    // Get the public URL for download
    const { data: { publicUrl } } = supabaseClient.storage
      .from('converted-files')
      .getPublicUrl(convertedFilePath);

    // Update job status to completed
    await supabaseClient
      .from('conversion_jobs')
      .update({
        status: 'completed',
        converted_file_path: convertedFilePath,
        updated_at: new Date().toISOString()
      })
      .eq('id', jobId);

    console.log(`Conversion job ${jobId} completed successfully`);

    return new Response(
      JSON.stringify({
        success: true,
        jobId,
        downloadUrl: publicUrl,
        convertedFilePath
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Conversion error:', error);

    // Try to update job status to error if we have the jobId
    try {
      const { jobId } = await req.clone().json();
      if (jobId) {
        const supabaseClient = createClient(
          Deno.env.get('SUPABASE_URL') ?? '',
          Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        await supabaseClient
          .from('conversion_jobs')
          .update({
            status: 'error',
            error_message: error.message,
            updated_at: new Date().toISOString()
          })
          .eq('id', jobId);
      }
    } catch (updateError) {
      console.error('Failed to update job status:', updateError);
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

function getContentType(extension: string): string {
  const contentTypes: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    mp4: 'video/mp4',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    txt: 'text/plain',
    zip: 'application/zip',
  };
  
  return contentTypes[extension.toLowerCase()] || 'application/octet-stream';
}