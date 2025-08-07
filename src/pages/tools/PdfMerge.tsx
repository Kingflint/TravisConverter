import React, { useState, useRef, useCallback } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Merge,
  Download,
  ArrowRight,
  RotateCw as ResetIcon,
  Plus,
  X,
  RotateCw,
  ZoomIn,
  Copy,
  GripVertical,
  FileText,
  AlertCircle
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';

// Set up PDF.js to work locally without external workers
if (typeof window !== 'undefined') {
  // Use a local worker or disable worker completely
  pdfjsLib.GlobalWorkerOptions.workerSrc = '';
}

interface PdfPage {
  id: string;
  file: File;
  fileName: string;
  size: string;
  pageNumber: number;
  totalPages: number;
  previewUrl: string;
  order: number;
  isEncrypted?: boolean;
  password?: string;
  rotation: number;
  previewData?: string; // Base64 image data for preview
}

interface MergeSettings {
  pageSelection: 'all' | 'manual' | 'even' | 'odd' | 'none';
  outputFileName: string;
}

const PdfMerge = () => {
  const [uploadedPdfs, setUploadedPdfs] = useState<PdfPage[]>([]);
  const [mergeSettings, setMergeSettings] = useState<MergeSettings>({
    pageSelection: 'all',
    outputFileName: 'merged.pdf'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [loadingPreviews, setLoadingPreviews] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFilesSelected = async (selectedFiles: File[]) => {
    console.log('Files selected:', selectedFiles.length, selectedFiles.map(f => f.name));

    if (selectedFiles.length === 0) return;

    // Validate file count
    if (uploadedPdfs.length + selectedFiles.length > 10) {
      toast({
        title: 'Too many files',
        description: 'Maximum 10 PDF files allowed',
        variant: "destructive",
      });
      return;
    }

    // Validate each file
    for (const file of selectedFiles) {
      if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
        toast({
          title: 'Invalid file type',
          description: `${file.name} is not a valid PDF file`,
          variant: "destructive",
        });
        return;
      }

      // Validate file size (10MB per file)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        toast({
          title: 'File too large',
          description: `${file.name} exceeds 10MB limit`,
          variant: "destructive",
        });
        return;
      }
    }

    // Process each file
    const newPdfs: PdfPage[] = [];
    let currentOrder = uploadedPdfs.length;

    for (const file of selectedFiles) {
      try {
        const pdfPages = await processPdfFile(file, currentOrder);
        newPdfs.push(...pdfPages);
        currentOrder += pdfPages.length;
      } catch (error) {
        console.error(`Error processing ${file.name}:`, error);
        toast({
          title: 'File processing error',
          description: `Could not process ${file.name}. It may be corrupted or encrypted.`,
          variant: "destructive",
        });
      }
    }

    console.log('Setting uploaded PDFs, total new pages:', newPdfs.length);
    setUploadedPdfs(prev => {
      const updated = [...prev, ...newPdfs];
      console.log('Total pages after update:', updated.length);
      return updated;
    });
  };

  const processPdfFile = async (file: File, startOrder: number): Promise<PdfPage[]> => {
    try {
      console.log('Processing PDF file:', file.name);

      // Read the PDF file
      const arrayBuffer = await file.arrayBuffer();
      console.log('File read successfully, size:', arrayBuffer.byteLength);

      // Load PDF with pdf-lib to get metadata
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const totalPages = pdfDoc.getPageCount();
      const isEncrypted = pdfDoc.isEncrypted;

      console.log('PDF metadata - Pages:', totalPages, 'Encrypted:', isEncrypted);

      // If PDF is encrypted, we can't process it
      if (isEncrypted) {
        console.log('PDF is encrypted, creating fallback entry');
        const fallbackPage: PdfPage = {
          id: `${Date.now()}-${Math.random()}-encrypted`,
          file,
          fileName: file.name,
          size: formatFileSize(file.size),
          pageNumber: 1,
          totalPages: totalPages,
          previewUrl: URL.createObjectURL(file),
          order: startOrder,
          isEncrypted: true,
          rotation: 0
        };
        return [fallbackPage];
      }

      // Load PDF with pdf.js for actual page content rendering
      let pdfjsDoc;
      try {
        console.log('Loading PDF with PDF.js for content rendering...');
        pdfjsDoc = await pdfjsLib.getDocument({
          data: arrayBuffer,
          verbosity: 0,
          useWorkerFetch: false,
          isEvalSupported: false
        }).promise;
        console.log('PDF.js document loaded successfully');
      } catch (pdfjsError) {
        console.error('PDF.js failed to load, creating placeholder previews:', pdfjsError);
        // Create placeholder previews if PDF.js fails
        const pdfPages: PdfPage[] = [];
        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
          const pdfPage = await createPlaceholderPreview(file, pageNum, totalPages, startOrder + pageNum - 1);
          pdfPages.push(pdfPage);
        }
        return pdfPages;
      }

      // Render actual page content
      console.log(`Rendering ${totalPages} pages with actual content...`);
      const pdfPages: PdfPage[] = [];

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        try {
          console.log(`Rendering page ${pageNum}/${totalPages} content...`);

          // Get the actual PDF page
          const page = await pdfjsDoc.getPage(pageNum);

          // Create canvas for rendering
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');

          if (!context) {
            throw new Error('Could not get canvas context');
          }

          // Calculate viewport for preview size
          const viewport = page.getViewport({ scale: 0.4 }); // Scale for preview

          canvas.width = viewport.width;
          canvas.height = viewport.height;

          console.log(`Canvas created for page ${pageNum} - Width: ${canvas.width}, Height: ${canvas.height}`);

          // Render the actual page content to canvas
          const renderContext = {
            canvasContext: context,
            viewport: viewport
          };

          await page.render(renderContext).promise;
          console.log(`Page ${pageNum} content rendered successfully`);

          // Convert to base64 for preview
          const previewData = canvas.toDataURL('image/jpeg', 0.8);

          const pdfPage: PdfPage = {
            id: `${Date.now()}-${Math.random()}-${pageNum}`,
            file,
            fileName: file.name,
            size: formatFileSize(file.size),
            pageNumber: pageNum,
            totalPages: totalPages,
            previewUrl: URL.createObjectURL(file),
            order: startOrder + pageNum - 1,
            isEncrypted: false,
            rotation: 0,
            previewData: previewData
          };

          pdfPages.push(pdfPage);
          console.log(`Page ${pageNum} created with actual content preview`);

        } catch (pageError) {
          console.error(`Error rendering page ${pageNum} content:`, pageError);
          // Create placeholder if content rendering fails
          const pdfPage = await createPlaceholderPreview(file, pageNum, totalPages, startOrder + pageNum - 1);
          pdfPages.push(pdfPage);
        }
      }

      console.log(`Total pages processed: ${pdfPages.length} out of ${totalPages} expected`);

      // Verify we have all pages
      if (pdfPages.length !== totalPages) {
        console.warn(`Warning: Expected ${totalPages} pages but processed ${pdfPages.length}`);
      }

      return pdfPages;

    } catch (error) {
      console.error('Error processing PDF file:', error);

      // Fallback: create a single page entry without preview
      console.log('Creating fallback page entry');
      const fallbackPage: PdfPage = {
        id: `${Date.now()}-${Math.random()}-fallback`,
        file,
        fileName: file.name,
        size: formatFileSize(file.size),
        pageNumber: 1,
        totalPages: 1,
        previewUrl: URL.createObjectURL(file),
        order: startOrder,
        isEncrypted: false,
        rotation: 0
      };

      return [fallbackPage];
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const createPlaceholderPreview = async (file: File, pageNum: number, totalPages: number, order: number): Promise<PdfPage> => {
    // Create a simple placeholder preview using canvas
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (context) {
      // Set canvas size for preview
      canvas.width = 200;
      canvas.height = 280;

      // Create a simple page preview
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);

      // Add border
      context.strokeStyle = '#e5e7eb';
      context.lineWidth = 1;
      context.strokeRect(0, 0, canvas.width, canvas.height);

      // Add page number
      context.fillStyle = '#6b7280';
      context.font = '12px Arial';
      context.textAlign = 'center';
      context.fillText(`Page ${pageNum}`, canvas.width / 2, canvas.height / 2);

      // Add file name
      context.font = '10px Arial';
      context.fillText(file.name.substring(0, 20), canvas.width / 2, canvas.height / 2 + 20);

      // Convert to base64
      const previewData = canvas.toDataURL('image/png', 0.8);

      return {
        id: `${Date.now()}-${Math.random()}-${pageNum}`,
        file,
        fileName: file.name,
        size: formatFileSize(file.size),
        pageNumber: pageNum,
        totalPages: totalPages,
        previewUrl: URL.createObjectURL(file),
        order: order,
        isEncrypted: false,
        rotation: 0,
        previewData: previewData
      };
    } else {
      // Fallback without preview
      return {
        id: `${Date.now()}-${Math.random()}-${pageNum}`,
        file,
        fileName: file.name,
        size: formatFileSize(file.size),
        pageNumber: pageNum,
        totalPages: totalPages,
        previewUrl: URL.createObjectURL(file),
        order: order,
        isEncrypted: false,
        rotation: 0
      };
    }
  };

  const handleAddFiles = () => {
    console.log('Add button clicked');
    console.log('File input ref:', fileInputRef.current);
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('File input change event triggered');
    const files = Array.from(event.target.files || []);
    console.log('Files from input:', files.length, files.map(f => f.name));
    handleFilesSelected(files);
    // Reset input
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleRemovePage = (pageId: string) => {
    setUploadedPdfs(prev => {
      const filtered = prev.filter(page => page.id !== pageId);
      // Reorder remaining pages
      return filtered.map((page, index) => ({
        ...page,
        order: index
      }));
    });
  };

  const handleDuplicatePage = (pageId: string) => {
    setUploadedPdfs(prev => {
      const pageToDuplicate = prev.find(page => page.id === pageId);
      if (!pageToDuplicate) return prev;

      const newPage: PdfPage = {
        ...pageToDuplicate,
        id: `${Date.now()}-${Math.random()}`,
        order: pageToDuplicate.order + 1
      };

      // Insert the duplicate after the original
      const newPdfs = [...prev];
      newPdfs.splice(pageToDuplicate.order + 1, 0, newPage);

      // Reorder all pages after the insertion point
      return newPdfs.map((page, index) => ({
        ...page,
        order: index
      }));
    });
  };

  const handleRotatePage = (pageId: string) => {
    setUploadedPdfs(prev => prev.map(pdf => {
      if (pdf.id === pageId) {
        return {
          ...pdf,
          rotation: (pdf.rotation + 90) % 360
        };
      }
      return pdf;
    }));

    toast({
      title: 'Page rotated',
      description: 'Page rotation will be applied during merge',
      variant: "default",
    });
  };

  const handleDragStart = (e: React.DragEvent, pageId: string) => {
    setDraggedItem(pageId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetPageId: string) => {
    e.preventDefault();

    if (!draggedItem || draggedItem === targetPageId) return;

    setUploadedPdfs(prev => {
      const draggedPage = prev.find(page => page.id === draggedItem);
      const targetPage = prev.find(page => page.id === targetPageId);

      if (!draggedPage || !targetPage) return prev;

      const newPdfs = prev.filter(page => page.id !== draggedItem);
      const targetIndex = newPdfs.findIndex(page => page.id === targetPageId);

      newPdfs.splice(targetIndex, 0, draggedPage);

      // Reorder all pages
      return newPdfs.map((page, index) => ({
        ...page,
        order: index
      }));
    });

    setDraggedItem(null);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleMerge = async () => {
    if (uploadedPdfs.length === 0) {
      toast({
        title: 'No PDFs to merge',
        description: 'Please upload at least one PDF file',
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();

      // Add all PDF files in order
      uploadedPdfs.forEach((pdf, index) => {
        formData.append(`file_${index}`, pdf.file);
      });

      const requestBody = {
        tasks: {
          merge: {
            options: {
              page_selection: mergeSettings.pageSelection,
              output_filename: mergeSettings.outputFileName,
              file_order: uploadedPdfs.map(pdf => pdf.id)
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(requestBody));

      const response = await fetch('http://localhost:5000/api/pdf_tools/merge-pdfs', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setDownloadUrl(`http://localhost:5000${result.download_url}`);
        toast({
          title: 'PDFs merged successfully',
          description: `Merged ${uploadedPdfs.length} pages from ${new Set(uploadedPdfs.map(pdf => pdf.fileName)).size} files`,
          variant: "default",
        });
      } else {
        throw new Error(result.message || 'Failed to merge PDFs');
      }
    } catch (error) {
      console.error('Error merging PDFs:', error);
      toast({
        title: 'Merge failed',
        description: error instanceof Error ? error.message : 'Please try again or contact support.',
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = mergeSettings.outputFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetMerge = () => {
    // Clean up preview URLs
    uploadedPdfs.forEach(pdf => {
      URL.revokeObjectURL(pdf.previewUrl);
    });

    setUploadedPdfs([]);
    setDownloadUrl(null);
    setMergeSettings({
      pageSelection: 'all',
      outputFileName: 'merged.pdf'
    });
  };

  const sortedPdfs = [...uploadedPdfs].sort((a, b) => a.order - b.order);

  // Debug logging
  React.useEffect(() => {
    console.log('Uploaded PDFs updated:', uploadedPdfs.length);
    console.log('Sorted PDFs:', sortedPdfs.length);
  }, [uploadedPdfs, sortedPdfs]);

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no PDFs are uploaded */}
      {uploadedPdfs.length === 0 && (
        <SEOHead
          title="Merge PDF"
          description="Merge multiple PDF documents into a single file with customizable page order and drag-and-drop functionality."
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Merge PDF" }]} />
        </div>

        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-7xl mx-auto">

              {uploadedPdfs.length === 0 ? (
                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes=".pdf"
                  allowMultiple={true}
                />
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                  {/* PDF Pages Grid */}
                  <div className="xl:col-span-3">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">PDF Pages ({uploadedPdfs.length} pages)</h2>
                        <div className="flex items-center gap-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetMerge}
                            className="text-red-600 hover:text-red-700"
                          >
                            Clear All
                          </Button>
                        </div>
                      </div>

                      {/* PDF Pages Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {/* Add Button */}
                        <div className="relative">
                          <Button
                            variant="secondary"
                            size="icon"
                            onClick={handleAddFiles}
                            className="w-12 h-12 rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
                          >
                            <Plus className="w-6 h-6" />
                          </Button>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept=".pdf"
                            onChange={handleFileInputChange}
                            className="hidden"
                          />
                        </div>

                        {/* PDF Page Cards */}
                        {sortedPdfs.map((pdf) => (
                          <div
                            key={pdf.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, pdf.id)}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, pdf.id)}
                            onDragEnd={handleDragEnd}
                            className={`relative group bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border-2 ${draggedItem === pdf.id ? 'border-secondary opacity-50' : 'border-transparent'
                              }`}
                          >
                            {/* Order Badge */}
                            <div className="absolute top-2 left-2 z-10">
                              <span className="bg-secondary text-secondary-foreground text-xs font-bold px-2 py-1 rounded-full">
                                {pdf.order + 1}
                              </span>
                            </div>

                            {/* Toolbox (Hover) */}
                            <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <div className="flex gap-1">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleRotatePage(pdf.id)}
                                  className="w-8 h-8 p-0"
                                >
                                  <RotateCw className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleDuplicatePage(pdf.id)}
                                  className="w-8 h-8 p-0"
                                >
                                  <Copy className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => handleRemovePage(pdf.id)}
                                  className="w-8 h-8 p-0"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            {/* Drag Handle */}
                            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                            </div>

                            {/* PDF Preview */}
                            <div className="p-4 pt-8">
                              <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center mb-3 overflow-hidden relative">
                                {pdf.previewData ? (
                                  <img
                                    src={pdf.previewData}
                                    alt={`Page ${pdf.pageNumber}`}
                                    className="w-full h-full object-contain transition-transform duration-300"
                                    style={{ transform: `rotate(${pdf.rotation}deg)` }}
                                    onLoad={() => console.log(`Preview image loaded for page ${pdf.pageNumber}`)}
                                    onError={(e) => console.error(`Failed to load preview for page ${pdf.pageNumber}:`, e)}
                                  />
                                ) : (
                                  <div className="flex flex-col items-center justify-center text-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mb-2"></div>
                                    <span className="text-xs text-gray-500">Loading Preview...</span>
                                  </div>
                                )}
                              </div>

                              {/* Filename & Page Info */}
                              <div className="text-center">
                                <p className="text-xs font-medium text-gray-700 truncate" title={pdf.fileName}>
                                  {pdf.fileName}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Page {pdf.pageNumber} of {pdf.totalPages}
                                </p>
                                {pdf.isEncrypted && (
                                  <div className="flex items-center justify-center mt-1">
                                    <AlertCircle className="w-3 h-3 text-yellow-500 mr-1" />
                                    <span className="text-xs text-yellow-600">Encrypted</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Instructions */}
                      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-600">
                          💡 <strong>Tip:</strong> Drag and drop cards to reorder pages. Use the toolbox on hover to rotate, duplicate, or remove pages.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Merge Controls */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">Merge Settings</h2>

                      {/* Page Selection */}
                      <div className="mb-6">
                        <Label className="text-sm font-medium text-gray-700 mb-3 block">Pages to Merge</Label>
                        <Select
                          value={mergeSettings.pageSelection}
                          onValueChange={(value: 'all' | 'manual' | 'even' | 'odd' | 'none') =>
                            setMergeSettings(prev => ({ ...prev, pageSelection: value }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select page range" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Pages</SelectItem>
                            <SelectItem value="manual">Manual Selection</SelectItem>
                            <SelectItem value="even">Even Pages</SelectItem>
                            <SelectItem value="odd">Odd Pages</SelectItem>
                            <SelectItem value="none">None</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Output Filename */}
                      <div className="mb-6">
                        <Label className="text-sm font-medium text-gray-700 mb-2 block">Output Filename</Label>
                        <Input
                          value={mergeSettings.outputFileName}
                          onChange={(e) => setMergeSettings(prev => ({ ...prev, outputFileName: e.target.value }))}
                          placeholder="merged.pdf"
                          className="w-full"
                        />
                      </div>

                      {/* File Summary */}
                      <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium text-gray-700 mb-1">Merge Summary</div>
                        <div className="text-sm text-gray-900 space-y-1">
                          <div>Pages: {uploadedPdfs.length}</div>
                          <div>Files: {new Set(uploadedPdfs.map(pdf => pdf.fileName)).size}</div>
                          <div>Order: {sortedPdfs.map((pdf, index) => index + 1).join(' → ')}</div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Button
                          onClick={handleMerge}
                          disabled={isProcessing || uploadedPdfs.length === 0}
                          className="w-full bg-red-600 hover:bg-red-700 text-white"
                        >
                          {isProcessing ? (
                            'Merging...'
                          ) : (
                            <>
                              <Merge className="w-4 h-4 mr-2" />
                              Merge PDFs
                            </>
                          )}
                        </Button>

                        {downloadUrl && (
                          <Button
                            variant="outline"
                            onClick={handleDownload}
                            className="w-full"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Merged PDF
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default PdfMerge;