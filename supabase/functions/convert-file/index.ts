import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ConversionJob {
  id: string
  file_name: string
  original_format: string
  target_format: string
  original_file_path: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { jobId } = await req.json()
    console.log(`Starting conversion for job: ${jobId}`)

    // Get the conversion job
    const { data: job, error: jobError } = await supabase
      .from('conversion_jobs')
      .select('*')
      .eq('id', jobId)
      .single()

    if (jobError || !job) {
      console.error('Job not found:', jobError)
      return new Response(JSON.stringify({ error: 'Job not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // Update status to converting
    await supabase
      .from('conversion_jobs')
      .update({ status: 'converting' })
      .eq('id', jobId)

    // Simulate conversion process
    console.log(`Converting ${job.file_name} from ${job.original_format} to ${job.target_format}`)
    
    // Simulate conversion time (2-5 seconds)
    const conversionTime = Math.random() * 3000 + 2000
    await new Promise(resolve => setTimeout(resolve, conversionTime))

    // For simulation, we'll copy the original file to the converted bucket with new extension
    const originalFileName = job.file_name
    const nameWithoutExt = originalFileName.substring(0, originalFileName.lastIndexOf('.'))
    const convertedFileName = `${nameWithoutExt}.${job.target_format}`
    const convertedFilePath = `${Date.now()}-${convertedFileName}`

    try {
      // Download original file
      const { data: originalFile, error: downloadError } = await supabase.storage
        .from('original-files')
        .download(job.original_file_path)

      if (downloadError) {
        throw new Error(`Failed to download original file: ${downloadError.message}`)
      }

      // Upload to converted files bucket (simulating conversion)
      const { error: uploadError } = await supabase.storage
        .from('converted-files')
        .upload(convertedFilePath, originalFile, {
          contentType: getContentType(job.target_format)
        })

      if (uploadError) {
        throw new Error(`Failed to upload converted file: ${uploadError.message}`)
      }

      // Update job status to completed
      await supabase
        .from('conversion_jobs')
        .update({ 
          status: 'completed',
          converted_file_path: convertedFilePath
        })
        .eq('id', jobId)

      console.log(`Conversion completed for job: ${jobId}`)
      
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Conversion completed',
        convertedFilePath 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })

    } catch (conversionError) {
      console.error('Conversion failed:', conversionError)
      
      // Update job status to error
      await supabase
        .from('conversion_jobs')
        .update({ 
          status: 'error',
          error_message: conversionError.message
        })
        .eq('id', jobId)

      return new Response(JSON.stringify({ 
        error: 'Conversion failed',
        message: conversionError.message
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

  } catch (error) {
    console.error('Error in convert-file function:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})

function getContentType(format: string): string {
  const contentTypes: Record<string, string> = {
    'pdf': 'application/pdf',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'doc': 'application/msword',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp'
  }
  return contentTypes[format.toLowerCase()] || 'application/octet-stream'
}