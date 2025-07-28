import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Upload, Download, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ConversionJob {
  id: string;
  file_name: string;
  original_format: string;
  target_format: string;
  status: 'queued' | 'converting' | 'completed' | 'error';
  original_file_path: string;
  converted_file_path?: string;
  error_message?: string;
  created_at: string;
}

const SUPPORTED_FORMATS = ['pdf', 'docx', 'doc', 'jpg', 'jpeg', 'png', 'gif', 'webp'];

const FileConverter = () => {
  const [jobs, setJobs] = useState<ConversionJob[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchJobs();
    
    // Set up real-time subscription for job updates
    const channel = supabase
      .channel('conversion-jobs-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversion_jobs'
        },
        () => {
          fetchJobs(); // Refresh jobs when changes occur
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchJobs = async () => {
    const { data, error } = await supabase
      .from('conversion_jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching jobs:', error);
      return;
    }

    setJobs(data as ConversionJob[] || []);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    try {
      for (const file of Array.from(files)) {
        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        if (!fileExtension || !SUPPORTED_FORMATS.includes(fileExtension)) {
          toast({
            title: "Unsupported file format",
            description: `${file.name} format is not supported`,
            variant: "destructive"
          });
          continue;
        }

        // Upload file to storage
        const fileName = `${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('original-files')
          .upload(fileName, file);

        if (uploadError) {
          toast({
            title: "Upload failed",
            description: `Failed to upload ${file.name}`,
            variant: "destructive"
          });
          continue;
        }

        // Create conversion job record
        const { error: jobError } = await supabase
          .from('conversion_jobs')
          .insert({
            file_name: file.name,
            original_format: fileExtension,
            target_format: fileExtension === 'pdf' ? 'docx' : 'pdf', // Default target
            original_file_path: fileName,
            status: 'queued'
          });

        if (jobError) {
          console.error('Error creating job:', jobError);
          toast({
            title: "Job creation failed",
            description: `Failed to create conversion job for ${file.name}`,
            variant: "destructive"
          });
        }
      }

      toast({
        title: "Files uploaded successfully",
        description: "Conversion jobs have been queued"
      });
      
      // Reset file input
      event.target.value = '';
      
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload error",
        description: "An error occurred during upload",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const updateTargetFormat = async (jobId: string, targetFormat: string) => {
    const { error } = await supabase
      .from('conversion_jobs')
      .update({ target_format: targetFormat })
      .eq('id', jobId);

    if (error) {
      console.error('Error updating target format:', error);
      toast({
        title: "Update failed",
        description: "Failed to update target format",
        variant: "destructive"
      });
    } else {
      toast({
        title: "Target format updated",
        description: "Conversion target has been updated"
      });
    }
  };

  const startConversion = async (jobId: string) => {
    try {
      const { error } = await supabase.functions.invoke('convert-file', {
        body: { jobId }
      });

      if (error) {
        console.error('Error starting conversion:', error);
        toast({
          title: "Conversion failed",
          description: "Failed to start conversion",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Conversion started",
          description: "File conversion has been initiated"
        });
      }
    } catch (error) {
      console.error('Conversion error:', error);
      toast({
        title: "Conversion error",
        description: "An error occurred during conversion",
        variant: "destructive"
      });
    }
  };

  const downloadFile = async (filePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage
        .from('converted-files')
        .download(filePath);

      if (error) {
        toast({
          title: "Download failed",
          description: "Failed to download converted file",
          variant: "destructive"
        });
        return;
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: "Download error",
        description: "An error occurred during download",
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: ConversionJob['status']) => {
    const variants = {
      queued: 'secondary',
      converting: 'default',
      completed: 'default',
      error: 'destructive'
    } as const;

    const colors = {
      queued: 'bg-muted text-muted-foreground',
      converting: 'bg-primary text-primary-foreground animate-pulse',
      completed: 'bg-success text-success-foreground',
      error: 'bg-destructive text-destructive-foreground'
    } as const;

    return (
      <Badge variant={variants[status]} className={colors[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            File Converter Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Input
                type="file"
                multiple
                accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.gif,.webp"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="cursor-pointer"
              />
              <p className="text-sm text-muted-foreground mt-2">
                Supported formats: PDF, DOCX, DOC, JPG, JPEG, PNG, GIF, WEBP
              </p>
            </div>
            
            {isUploading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Uploading files...
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Conversion Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File Name</TableHead>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No conversion jobs yet. Upload some files to get started!
                  </TableCell>
                </TableRow>
              ) : (
                jobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-medium">{job.file_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{job.original_format.toUpperCase()}</Badge>
                    </TableCell>
                    <TableCell>
                      {job.status === 'queued' ? (
                        <Select
                          value={job.target_format}
                          onValueChange={(value) => updateTargetFormat(job.id, value)}
                        >
                          <SelectTrigger className="w-24">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SUPPORTED_FORMATS
                              .filter(format => format !== job.original_format)
                              .map(format => (
                                <SelectItem key={format} value={format}>
                                  {format.toUpperCase()}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant="outline">{job.target_format.toUpperCase()}</Badge>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(job.status)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {job.status === 'queued' && (
                          <Button
                            size="sm"
                            onClick={() => startConversion(job.id)}
                          >
                            Convert
                          </Button>
                        )}
                        {job.status === 'completed' && job.converted_file_path && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => downloadFile(
                              job.converted_file_path!,
                              `${job.file_name.split('.')[0]}.${job.target_format}`
                            )}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        )}
                        {job.status === 'error' && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => toast({
                              title: "Conversion Error",
                              description: job.error_message || "Unknown error occurred",
                              variant: "destructive"
                            })}
                          >
                            View Error
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default FileConverter;