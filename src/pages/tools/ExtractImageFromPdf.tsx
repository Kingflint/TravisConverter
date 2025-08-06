import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Breadcrumb } from '@/components/Breadcrumb';
import { SEOHead } from '@/components/SEOHead';
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { Download, FileText, Image as ImageIcon, AlertTriangle, CheckCircle, Settings, Code, X, ArrowRight } from 'lucide-react';
import AdvancedSettings, { AdvancedSettingsData } from '@/components/ui/advanced-settings';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface ExtractionResult {
  success: boolean;
  message: string;
  zip_filename?: string;
  download_url?: string;
  extracted_count?: number;
  total_pages?: number;
}

const ExtractImageFromPdf = () => {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractionResult, setExtractionResult] = useState<ExtractionResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [advancedSettings, setAdvancedSettings] = useState<AdvancedSettingsData>({
    resizeOutput: 'Keep original size',
    password: ''
  });
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const { toast } = useToast();

  const handleFilesSelected = async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;

    const file = selectedFiles[0];

    // Validate file type
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast({
        title: "Invalid file type",
        description: "Please select a PDF file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (100MB limit)
    const maxSize = 100 * 1024 * 1024; // 100MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Please select a PDF file smaller than 100MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadedFile(file);
    setExtractionResult(null);
    setDownloadUrl(null);
  };

  const handleExtractImages = async () => {
    if (!uploadedFile) return;

    setIsProcessing(true);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('file', uploadedFile);

      // Add advanced settings if provided
      if (advancedSettings.password) {
        formData.append('password', advancedSettings.password);
      }
      if (advancedSettings.resizeOutput !== 'Keep original size') {
        formData.append('resize_output', advancedSettings.resizeOutput);
      }

      // Send extraction request to backend
      const response = await fetch('http://localhost:5000/api/pdf_tools/extract-all-images', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Extraction failed! status: ${response.status}`);
      }

      const result: ExtractionResult = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Failed to extract images');
      }

      setExtractionResult(result);
      setDownloadUrl(result.download_url || null);

      toast({
        title: "Images extracted successfully",
        description: result.message,
      });

    } catch (error) {
      toast({
        title: "Extraction failed",
        description: error instanceof Error ? error.message : "Failed to extract images",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (downloadUrl) {
      // Ensure the download URL is properly formatted
      const fullUrl = downloadUrl.startsWith('http')
        ? downloadUrl
        : `http://localhost:5000${downloadUrl}`;

      const link = document.createElement('a');
      link.href = fullUrl;
      link.download = extractionResult?.zip_filename || 'extracted_images.zip';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleReset = () => {
    setUploadedFile(null);
    setExtractionResult(null);
    setDownloadUrl(null);
  };

  const handleApplyAdvancedSettings = (settings: AdvancedSettingsData) => {
    setAdvancedSettings(settings);
    setShowAdvancedSettings(false);
    toast({
      title: "Settings applied",
      description: "Advanced settings have been applied to all files.",
    });
  };

  const handleOpenAdvancedSettings = () => {
    setShowAdvancedSettings(true);
  };

  const handleExtractButtonClick = () => {
    if (uploadedFile) {
      handleExtractImages();
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Render the attached file display component
  const renderAttachedFile = () => {
    if (!uploadedFile) return null;

    return (
      <div className="w-full max-w-4xl mx-auto">
        {/* Add More Files Button */}
        <div className="flex gap-2 mb-4">
          <Button
            variant="outline"
            className="flex-1 border-dashed border-2 h-12 text-primary hover:bg-primary/5"
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = '.pdf';
              input.multiple = false;
              input.onchange = (event) => {
                const files = Array.from((event.target as HTMLInputElement).files || []);
                if (files.length > 0) {
                  handleFilesSelected(files);
                }
              };
              input.click();
            }}
          >
            <FileText className="w-4 h-4 mr-2" />
            Add More Files
          </Button>
        </div>

        {/* File Details */}
        <div className="border rounded-lg bg-card p-4 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                <p className="font-medium text-sm truncate">{uploadedFile.name}</p>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{formatFileSize(uploadedFile.size)}</p>
            </div>

            <div className="flex items-center gap-2 ml-4">
              {/* Settings Button */}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                onClick={handleOpenAdvancedSettings}
              >
                <Settings className="w-4 h-4" />
              </Button>

              {/* Code View Button */}
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  // TODO: Implement code view functionality
                  toast({
                    title: "Code View",
                    description: "Code view functionality coming soon.",
                  });
                }}
              >
                <Code className="w-4 h-4" />
              </Button>

              {/* Remove Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Status and Action */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Added 1 files
          </div>
          <Button
            onClick={handleExtractButtonClick}
            disabled={isProcessing}
            className="bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-2"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Extracting...
              </>
            ) : (
              <>
                Extract Images
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Extraction Result */}
        {extractionResult && (
          <div className="mt-6 p-4 border rounded-lg bg-red-50 border-red-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-red-600" />
                  <h3 className="font-medium text-red-800">Extraction Complete</h3>
                </div>
                <p className="text-sm text-red-700">{extractionResult.message}</p>
              </div>
              {downloadUrl && (
                <Button
                  onClick={handleDownload}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Images
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Extract Images from PDF"
        description="Extract all images from PDF documents and download them as a ZIP file containing JPG images."
      />
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Extract Images from PDF" }]} />
        </div>

        <section className="pb-8 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-4xl mx-auto">
              {/* File Upload Section */}
              <div className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold mb-6">Extract Images from PDF</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Extract all images from PDF documents and download them as a ZIP file containing JPG images.
                  Perfect for recovering images from scanned documents or PDF presentations.
                </p>
              </div>

              {!uploadedFile ? (
                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes=".pdf"
                  allowMultiple={false}
                  onOpenAdvancedSettings={handleOpenAdvancedSettings}
                  buttonTitle="Extract Images"
                  onButtonClicked={handleExtractButtonClick}
                />
              ) : (
                renderAttachedFile()
              )}

              {/* Guide Section */}
              <div className="mt-16 bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  How to Extract Images from PDF (Step-by-Step Guide)
                </h2>
                <p className="text-gray-600 mb-6">
                  Extracting images from a PDF is easy with FreeConvert. Just follow these steps:
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      1
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Upload Your PDF Files</h3>
                      <p className="text-gray-600">
                        Drag and drop or choose multiple PDFs from your device, Google Drive, Dropbox, or via URL.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      2
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Enter Password (If Needed)</h3>
                      <p className="text-gray-600">
                        For password-protected PDFs, enter the correct password to continue.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      3
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Process the Files</h3>
                      <p className="text-gray-600">
                        Our optimized engine quickly extracts all images from your PDFs.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      4
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">Download Your Images</h3>
                      <p className="text-gray-600">
                        You'll receive a ZIP file containing all extracted images from each uploaded PDF.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800">
                    With FreeConvert's Extract Images from PDF tool, you can retrieve every image in seconds — securely and for free, with no software required.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Advanced Settings Modal */}
      <Dialog open={showAdvancedSettings} onOpenChange={setShowAdvancedSettings}>
        <DialogContent className="sm:max-w-2xl">
          <AdvancedSettings
            onApplyToAll={handleApplyAdvancedSettings}
            defaultSettings={advancedSettings}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExtractImageFromPdf;