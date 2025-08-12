import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { PdfPage, PdfFile, SplitSettings } from '@/utils/PdfFileManager';
import {
  FileText,
  Plus,
  X,
  RotateCw,
  Download,
  Merge
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import PdfSplitGrid from '@/components/PdfSplitGrid';
import SplitPreviewGrid from '@/components/SplitPreviewGrid';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { BASE_URL } from '@/services/backendConversionService';

const PdfSplit = () => {
  const [uploadedPdfs, setUploadedPdfs] = useState<PdfFile[]>([]);
  const [resultPdf, setResultPdf] = useState<PdfFile | null>(null);
  const [splitPreview, setSplitPreview] = useState<Array<{ id: string, pages: PdfPage[], title: string }>>([]);
  const [splitSettings, setSplitSettings] = useState<SplitSettings>({
    splitMode: 'page_range',
    outputFileName: 'split pdfs.zip',
    pagesPerFile: 1,
    pageRanges: []
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [showPageSelection, setShowPageSelection] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFilesSelected = async (selectedFiles: File[]) => {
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

    // Create PdfFile objects for each selected file and start uploading
    const newPdfFiles: PdfFile[] = [];

    for (const file of selectedFiles) {
      const fileId = `${Date.now()}-${Math.random()}`;
      const pdfFile: PdfFile = {
        id: fileId,
        fileName: file.name,
        size: formatFileSize(file.size),
        pages: [],
        fileId: fileId,
        isUploading: true,
        isProcessing: false
      };

      newPdfFiles.push(pdfFile);
    }

    // Add files to state immediately to show uploading status
    setUploadedPdfs(prev => [...prev, ...newPdfFiles]);

    // Upload each file to backend sequentially with real-time status updates
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const pdfFile = newPdfFiles[i];

      try {
        // Update status to show upload starting
        setUploadedPdfs(prev => prev.map(pdf => {
          if (pdf.id === pdfFile.id) {
            return {
              ...pdf,
              isUploading: true,
              isProcessing: false
            };
          }
          return pdf;
        }));

        await uploadFileToBackend(file, pdfFile);

        toast({
          title: 'File processed successfully',
          description: `${file.name} uploaded and pages extracted`,
          variant: "default",
        });

      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

        toast({
          title: 'Processing failed',
          description: `Could not process ${file.name}: ${errorMessage}`,
          variant: "destructive",
        });

        // Remove failed file from state
        setUploadedPdfs(prev => prev.filter(pdf => pdf.id !== pdfFile.id));

        // Log error for debugging
        console.error(`Failed to process file ${file.name}:`, error);
      }
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const uploadFileToBackend = async (file: File, pdfFile: PdfFile): Promise<void> => {
    try {
      // Step 1: Upload the PDF file
      const formData = new FormData();
      formData.append('file', file);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const uploadResponse = await fetch(`${BASE_URL}/api/pdf_tools/upload-pdf`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });

      clearTimeout(timeoutId);

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed! status: ${uploadResponse.status}`);
      }

      const uploadResult = await uploadResponse.json();

      if (!uploadResult.success) {
        throw new Error(uploadResult.message || 'Upload failed');
      }

      // Update status to show upload completed
      setUploadedPdfs(prev => prev.map(pdf => {
        if (pdf.id === pdfFile.id) {
          return {
            ...pdf,
            isUploading: false,
            isProcessing: true, // Start processing for page extraction
            fileId: uploadResult.file_id || pdf.fileId
          };
        }
        return pdf;
      }));

      // Step 2: Extract page information
      const pagesController = new AbortController();
      const pagesTimeoutId = setTimeout(() => pagesController.abort(), 30000); // 30 second timeout

      const pagesResponse = await fetch(`${BASE_URL}/api/pdf_tools/get-pdf-pages/${uploadResult.file_id}`, {
        method: 'GET',
        signal: pagesController.signal,
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });

      clearTimeout(pagesTimeoutId);

      if (!pagesResponse.ok) {
        throw new Error(`Page extraction failed! status: ${pagesResponse.status}`);
      }

      const pagesResult = await pagesResponse.json();

      if (!pagesResult.success) {
        throw new Error(pagesResult.message || 'Page extraction failed');
      }

      // Create PdfPage objects from the page extraction result
      const pages: PdfPage[] = pagesResult.pages?.map((pageData: any, index: number) => ({
        key: `${pdfFile.id}-page-${index + 1}-${Date.now()}`,
        id: `${pdfFile.id}-page-${index + 1}`,
        file: file,
        fileId: uploadResult.file_id || pdfFile.fileId,
        fileName: pdfFile.fileName,
        size: pdfFile.size,
        pageNumber: index + 1,
        totalPages: pagesResult.total_pages || pagesResult.pages?.length || 1,
        previewUrl: pageData.preview_url || pageData.thumbnail_url || '',
        order: index + 1,
        isEncrypted: false,
        rotation: 0,
        isSelected: false
      })) || [];

      // Update the PDF file with page information
      setUploadedPdfs(prev => prev.map(pdf => {
        if (pdf.id === pdfFile.id) {
          return {
            ...pdf,
            isUploading: false,
            isProcessing: false, // Processing completed
            fileId: uploadResult.file_id || pdf.fileId,
            pages: pages
          };
        }
        return pdf;
      }));
    } catch (error) {
      // Update the file state to show processing failed
      setUploadedPdfs(prev => prev.map(pdf => {
        if (pdf.id === pdfFile.id) {
          return {
            ...pdf,
            isUploading: false,
            isProcessing: false
          };
        }
        return pdf;
      }));

      // Handle specific error types
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again.');
        }
        throw error;
      }
      throw new Error('An unexpected error occurred during file processing.');
    }
  };

  const handleRemoveFile = (fileId: string) => {
    setUploadedPdfs(prev => prev.filter(pdf => pdf.id !== fileId));
  };

  const resetSplit = () => {
    setUploadedPdfs([]);
    setResultPdf(null);
    setSplitPreview([]);
    setShowPageSelection(false);
    setDownloadUrl(null);
  };

  const handleAddFiles = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      handleFilesSelected(files);
    }
    // Reset the input value to allow selecting the same files again
    event.target.value = '';
  };

  const handleSplit = async () => {
    if (!resultPdf || resultPdf.pages.length === 0) {
      toast({
        title: 'No PDFs to split',
        description: 'Please upload at least one PDF file',
        variant: "destructive",
      });
      return;
    }

    // Check if any files are still uploading or processing
    const stillUploading = uploadedPdfs.some(pdf => pdf.isUploading);
    const stillProcessing = uploadedPdfs.some(pdf => pdf.isProcessing);

    if (stillUploading || stillProcessing) {
      toast({
        title: 'Files still processing',
        description: 'Please wait for all files to finish uploading and processing',
        variant: "destructive",
      });
      return;
    }

    // Validate split mode specific requirements
    if (splitSettings.splitMode === 'manual') {
      const selectedPages = resultPdf.pages.filter(page => page.isSelected);
      if (selectedPages.length === 0) {
        toast({
          title: 'No pages selected',
          description: 'Please select at least one page for manual split',
          variant: "destructive",
        });
        return;
      }
    }

    if (splitSettings.splitMode === 'page_range') {
      if (!splitSettings.pageRanges || splitSettings.pageRanges.length === 0) {
        toast({
          title: 'No page ranges specified',
          description: 'Please enter page ranges for page range split',
          variant: "destructive",
        });
        return;
      }

      const totalPagesInRanges = splitSettings.pageRanges.reduce((total, range) => {
        return total + (range.end - range.start + 1);
      }, 0);

      if (totalPagesInRanges === 0) {
        toast({
          title: 'Invalid page ranges',
          description: 'The specified page ranges will not select any pages',
          variant: "destructive",
        });
        return;
      }
    }

    if (splitSettings.splitMode === 'fixed_pages' && (!splitSettings.pagesPerFile || splitSettings.pagesPerFile < 1)) {
      toast({
        title: 'Invalid pages per file',
        description: 'Please enter a valid number of pages per file',
        variant: "destructive",
      });
      return;
    }

    // Validate output filename
    if (!splitSettings.outputFileName || splitSettings.outputFileName.trim() === '') {
      toast({
        title: 'Invalid output filename',
        description: 'Please enter a valid output filename',
        variant: "destructive",
      });
      return;
    }

    // Validate filename doesn't contain invalid characters
    const invalidChars = /[<>:"/\\|?*]/;
    if (invalidChars.test(splitSettings.outputFileName)) {
      toast({
        title: 'Invalid filename',
        description: 'Filename contains invalid characters. Please use only letters, numbers, spaces, and common punctuation.',
        variant: "destructive",
      });
      return;
    }

    // Validate that splitPreview is available
    if (splitPreview.length === 0) {
      toast({
        title: 'No split preview available',
        description: 'Please configure your split settings to generate a preview',
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Use splitPreview to create the split configuration
      const splitConfigurations = splitPreview.map((splitDoc, index) => ({
        id: splitDoc.id,
        title: splitDoc.title,
        pages: splitDoc.pages.map(page => ({
          file_id: page.fileId,
          page_number: page.pageNumber,
          rotation: page.rotation || 0
        }))
      }));

      const requestBody = {
        tasks: {
          split: {
            options: {
              split_mode: splitSettings.splitMode,
              output_filename: splitSettings.outputFileName,
              split_configurations: splitConfigurations,
              pages_per_file: splitSettings.pagesPerFile,
              page_ranges: splitSettings.pageRanges
            }
          }
        }
      };

      const splitController = new AbortController();
      const splitTimeoutId = setTimeout(() => splitController.abort(), 60000); // 60 second timeout for split operation

      const response = await fetch(`${BASE_URL}/api/pdf_tools/split-pdfs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(requestBody),
        signal: splitController.signal
      });

      clearTimeout(splitTimeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setDownloadUrl(`${BASE_URL}${result.download_url}`);

        let description = '';
        switch (splitSettings.splitMode) {
          case 'manual':
            description = `Split ${splitPreview.reduce((sum, doc) => sum + doc.pages.length, 0)} selected pages from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
            break;
          case 'page_range':
            description = `Split PDFs by page ranges from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
            break;
          case 'fixed_pages':
            description = `Split PDFs into ${splitSettings.pagesPerFile}-page chunks from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
            break;
          case 'odd_even':
            description = `Split PDFs into odd and even pages from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
            break;
          case 'split_half':
            description = `Split PDFs in half from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
            break;
          case 'extract_all':
            description = `Extracted all pages from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
            break;
          default:
            description = `Split ${splitPreview.reduce((sum, doc) => sum + doc.pages.length, 0)} pages from ${uploadedPdfs.length} files into ${splitPreview.length} document${splitPreview.length !== 1 ? 's' : ''}`;
        }

        toast({
          title: 'PDFs split successfully',
          description: description,
          variant: "default",
        });
      } else {
        throw new Error(result.message || 'Failed to split PDFs');
      }
    } catch (error) {
      let errorMessage = 'Please try again or contact support.';

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMessage = 'Split operation timed out. Please try again with fewer files or smaller files.';
        } else {
          errorMessage = error.message;
        }
      }

      toast({
        title: 'Split failed',
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (downloadUrl) {
      try {
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = splitSettings.outputFileName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
          title: 'Download started',
          description: 'Your split PDFs are being downloaded',
          variant: "default",
        });
      } catch (error) {
        toast({
          title: 'Download failed',
          description: 'Please try again or contact support',
          variant: "destructive",
        });
      }
    }
  };

  // Grid component handlers - now working with resultPdf
  const handlePageSelectionChange = (key: string, isSelected: boolean) => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map(page =>
          page.key === key
            ? { ...page, isSelected }
            : page
        )
      };
    });
  };

  const handlePageRotate = (key: string, rotation: number) => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map((page) =>
          page.key === key
            ? { ...page, rotation }
            : page
        )
      };
    });
  };

  const handlePageDuplicate = (key: string, index: number) => {
    setResultPdf(prev => {
      if (!prev) return prev;
      const pageToDuplicate = prev.pages.find(page => page.key === key);
      if (pageToDuplicate) {
        const newPage: PdfPage = {
          ...pageToDuplicate,
          key: `${pageToDuplicate.key}-duplicate-${Date.now()}`,
          id: `${pageToDuplicate.id}-duplicate-${Date.now()}`
        };
        return {
          ...prev,
          pages: prev.pages.slice(0, index + 1).concat(newPage).concat(prev.pages.slice(index + 1))
        };
      }
      return prev;
    });
  };

  const handlePageDelete = (key: string) => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.filter(page => page.key !== key)
      };
    });
  };

  const handlePageZoom = (key: string) => {
    // TODO: Implement zoom functionality
    console.log('Zoom page:', key);
  };

  const handleResetSettings = () => {
    setSplitSettings(prev => ({
      ...prev,
      splitMode: 'manual',
      pageRanges: [],
      pagesPerFile: 1
    }));

    setShowPageSelection(false);

    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map(page => ({
          ...page,
          isSelected: false,
          rotation: 0
        }))
      };
    });
  };

  const handleSelectionChange = (value: string) => {
    setSplitSettings(prev => ({
      ...prev,
      splitMode: value as 'manual' | 'page_range' | 'fixed_pages' | 'odd_even' | 'split_half' | 'extract_all',
      // Reset mode-specific settings when changing modes
      pageRanges: value === 'page_range' ? prev.pageRanges : [],
      pagesPerFile: value === 'fixed_pages' ? prev.pagesPerFile : 1
    }));
  }

  const generateSplitPreview = useCallback(() => {
    if (!resultPdf || resultPdf.pages.length === 0) {
      setSplitPreview([]);
      return;
    }

    const allPages = resultPdf.pages;
    const preview: Array<{ id: string, pages: PdfPage[], title: string }> = [];

    switch (splitSettings.splitMode) {
      case 'manual':
        // Group selected pages into one document
        const selectedPages = allPages.filter(page => page.isSelected);
        if (selectedPages.length > 0) {
          preview.push({
            id: 'manual-split',
            pages: selectedPages,
            title: `Manual Selection - ${selectedPages.length} pages`
          });
        }
        break;

      case 'page_range':
        // Create documents based on page ranges
        if (splitSettings.pageRanges && splitSettings.pageRanges.length > 0) {
          splitSettings.pageRanges.forEach((range, rangeIndex) => {
            preview.push({
              id: `range-${rangeIndex}`,
              pages: allPages.slice(range.start - 1, range.end),
              title: `PDF ${rangeIndex + 1} - ${range.end - range.start + 1} pages (${range.start}-${range.end})`
            });
          });
        } else {
          // If no ranges specified, show all pages as one document
          preview.push({
            id: 'all-pages',
            pages: allPages,
            title: `PDF 1 - ${allPages.length} pages (All pages)`
          });
        }
        break;

      case 'fixed_pages':
        // Split into chunks of fixed size
        const pagesPerFile = splitSettings.pagesPerFile || 1;
        for (let i = 0; i < allPages.length; i += pagesPerFile) {
          const chunk = allPages.slice(i, i + pagesPerFile);
          const startPage = chunk[0]?.pageNumber || i + 1;
          const endPage = chunk[chunk.length - 1]?.pageNumber || i + pagesPerFile;
          preview.push({
            id: `fixed-${Math.floor(i / pagesPerFile)}`,
            pages: chunk,
            title: `PDF ${Math.floor(i / pagesPerFile) + 1} - ${chunk.length} pages (${startPage}-${endPage})`
          });
        }
        break;

      case 'odd_even':
        // Split into odd and even pages
        const oddPages = allPages.filter(page => page.pageNumber % 2 === 1);
        const evenPages = allPages.filter(page => page.pageNumber % 2 === 0);

        if (oddPages.length > 0) {
          preview.push({
            id: 'odd-pages',
            pages: oddPages,
            title: `PDF 1 - ${oddPages.length} pages (Odd pages)`
          });
        }

        if (evenPages.length > 0) {
          preview.push({
            id: 'even-pages',
            pages: evenPages,
            title: `PDF 2 - ${evenPages.length} pages (Even pages)`
          });
        }
        break;

      case 'split_half':
        // Split in half
        const midPoint = Math.ceil(allPages.length / 2);
        const firstHalf = allPages.slice(0, midPoint);
        const secondHalf = allPages.slice(midPoint);

        if (firstHalf.length > 0) {
          preview.push({
            id: 'first-half',
            pages: firstHalf,
            title: `PDF 1 - ${firstHalf.length} pages (First half)`
          });
        }

        if (secondHalf.length > 0) {
          preview.push({
            id: 'second-half',
            pages: secondHalf,
            title: `PDF 2 - ${secondHalf.length} pages (Second half)`
          });
        }
        break;

      case 'extract_all':
        // Each page becomes a separate document
        allPages.forEach((page, index) => {
          preview.push({
            id: `pdf-${index + 1}`,
            pages: [page],
            title: `PDF ${index + 1} - 1 page (Page ${page.pageNumber})`
          });
        });
        break;
    }

    setSplitPreview(preview);
  }, [resultPdf, splitSettings]);

  useEffect(() => {
    const allPages: PdfPage[] = [];

    uploadedPdfs.forEach((pdfFile, fileIndex) => {
      if (pdfFile.pages && pdfFile.pages.length > 0) {
        pdfFile.pages.forEach((page, pageIndex) => {
          allPages.push({
            ...page,
            key: page.key || `${page.id}-${Date.now()}-${Math.random()}`
          });
        });
      }
    });

    // Create or update resultPdf
    if (allPages.length > 0) {
      setResultPdf({
        id: 'result-pdf',
        fileName: 'Split PDFs',
        size: '0 Bytes', // Will be calculated when split
        pages: allPages,
        fileId: 'result-pdf',
        isUploading: false,
        isProcessing: false
      });
    } else {
      setResultPdf(null);
    }
  }, [uploadedPdfs]);

  useEffect(() => {
    generateSplitPreview();
  }, [splitSettings, resultPdf, generateSplitPreview]);

  // Cleanup effect to prevent memory leaks
  useEffect(() => {
    return () => {
      // Cleanup any pending timeouts or abort controllers
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  return (
    <div className="min-h-screen bg-background">
      {/* Only show SEOHead when no PDFs are uploaded */}
      {uploadedPdfs.length === 0 && (
        <SEOHead
          title="Split PDF"
          description="Split a PDF file into multiple files with customizable page order and drag-and-drop functionality."
        />
      )}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Split PDF" }]} />
        </div>

        {/* Page title and description (consistent with Merge PDF) */}
        <div className="container px-4">
          <div className="max-w-3xl mx-auto text-center mt-6 mb-4">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">Split PDF</h1>
            <p className="mt-3 text-base md:text-lg text-muted-foreground">
              Split a PDF into multiple files using manual selection, page ranges, fixed page sizes, odd/even pages,
              halves, or extract every page. Upload a PDF to see a live preview and configure your split.
            </p>
          </div>
        </div>

        <section className="pb-8 bg-gradient-subtle">
          <div className="container px-4">
            <div className="max-w-7xl mx-auto">

              {uploadedPdfs.length === 0 ? (
                <>
                  <ConsistentFileUpload
                    onFilesSelected={handleFilesSelected}
                    acceptedFileTypes=".pdf"
                    allowMultiple={true}
                  />

                  {/* How-to description (same width as upload zone) */}
                  <div className="w-full max-w-4xl mx-auto mt-8">
                    <div className="bg-white border rounded-lg shadow-sm p-6">
                      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900">
                        How to Split PDF Pages with FreeConvert
                      </h2>
                      <p className="mt-3 text-sm md:text-base text-muted-foreground">
                        Splitting PDF pages is simple and efficient. Use our Split PDF tool to separate pages into
                        individual PDFs or custom page ranges. Follow these steps to get started:
                      </p>

                      <div className="mt-6 space-y-6">
                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">1. Upload Your Files</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Choose PDF files from your device or paste a URL. You can upload multiple files; the
                            process is straightforward, ensuring a hassle‑free experience.
                          </p>
                        </div>

                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">2. Preview and Adjust Files Using Intuitive Split Modes</h3>
                          <ul className="mt-2 list-disc list-inside space-y-2 text-sm text-muted-foreground">
                            <li>
                              <span className="font-medium text-foreground">Manual Split</span>: Select specific pages to split or
                              combine selections across files.
                            </li>
                            <li>
                              <span className="font-medium text-foreground">Pages per PDF</span>: Break a PDF into multiple smaller PDFs
                              with a fixed number of pages each.
                            </li>
                            <li>
                              <span className="font-medium text-foreground">By page range</span>: Create PDFs from custom ranges such as
                              1–3, 5–7, 10–12.
                            </li>
                            <li>
                              <span className="font-medium text-foreground">Odd/Even pages</span>: Split into two PDFs—one with odd pages
                              and one with even pages.
                            </li>
                            <li>
                              <span className="font-medium text-foreground">Split in half</span>: Divide the document into two equal halves.
                            </li>
                            <li>
                              <span className="font-medium text-foreground">Extract all pages</span>: Export every page as an individual PDF.
                            </li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">3. Download Files</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            When you’re ready, click <span className="font-medium">Split PDFs</span> to process your
                            settings and download the results.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                  {/* PDF Files Table */}
                  <div className="xl:col-span-3">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">PDF Split Layout</h2>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".pdf"
                          onChange={handleFileInputChange}
                          className="hidden"
                        />

                        {/* Add Files Button and Status */}
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            onClick={handleAddFiles}
                            size="sm"
                            className="bg-gray-50 text-gray-600 hover:text-gray-500"
                          >
                            <Plus className="w-4 h-4 mr-2" />
                            Add another pdf file
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetSplit}
                            className="text-gray-600 hover:text-gray-500"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Clear All Files
                          </Button>
                        </div>
                      </div>

                      {/* Files Table */}
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-200">No</th>
                              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-200">FileName</th>
                              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-200">Uploading</th>
                              <th className="px-4 py-2 text-left text-sm font-medium text-gray-700 border-r border-gray-200">Processing</th>
                              {/* <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Action</th> */}
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {uploadedPdfs.map((pdfFile, index) => (
                              <tr key={pdfFile.id} className="hover:bg-gray-50">
                                <td className="px-2 py-2 text-center text-sm text-gray-900 border-r border-gray-200">
                                  {index + 1}
                                </td>
                                <td className="px-2 py-2 text-sm text-gray-900 border-r border-gray-200">
                                  <div className="flex items-center">
                                    <FileText className="w-4 h-4 text-red-600 mr-2" />
                                    <span className="font-medium">{pdfFile.fileName}</span>
                                  </div>
                                  {/* <div className="text-xs text-gray-500 mt-1">{pdfFile.size}</div> */}
                                </td>
                                <td className="px-2 py-2 text-sm border-r border-gray-200">
                                  {pdfFile.isUploading ? (
                                    <div className="flex items-center">
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                                      <span className="text-blue-600">Uploading...</span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center text-green-600">
                                      <div className="w-4 h-4 rounded-full bg-green-600 flex items-center justify-center mr-2">
                                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                      <span>Complete</span>
                                    </div>
                                  )}
                                </td>
                                <td className="px-2 py-2 text-sm border-r border-gray-200">
                                  {!pdfFile.isUploading && <>
                                    {
                                      pdfFile.isProcessing ? (
                                        <div className="flex items-center">
                                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                                          <span className="text-blue-600">Processing...</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center text-green-600">
                                          <div className="w-4 h-4 rounded-full bg-green-600 flex items-center justify-center mr-2">
                                            <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                          </div>
                                          <span>Complete</span>
                                        </div>
                                      )
                                    }</>}
                                </td>
                                {/* <td className="px-2 text-sm">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleRemoveFile(pdfFile.id)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 h-6"
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                </td> */}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Split Preview Grid */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {splitSettings.splitMode === 'manual' && showPageSelection ? 'Page Selection' : 'Split Preview'}
                          </h3>
                          {splitSettings.splitMode === 'manual' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setShowPageSelection(!showPageSelection)}
                              className="text-sm"
                            >
                              {showPageSelection ? 'Show Preview' : 'Show Page Selection'}
                            </Button>
                          )}
                        </div>

                        {/* Split Summary */}
                        {splitPreview.length > 0 && !showPageSelection && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="text-sm font-medium text-blue-900">
                                  Split Summary
                                </h4>
                                <p className="text-sm text-blue-700 mt-1">
                                  Your PDF will be split into {splitPreview.length} document{splitPreview.length !== 1 ? 's' : ''} with a total of {splitPreview.reduce((sum, doc) => sum + doc.pages.length, 0)} pages
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-medium text-blue-900">
                                  {splitPreview.length} PDF{splitPreview.length !== 1 ? 's' : ''}
                                </div>
                                <div className="text-xs text-blue-600">
                                  {splitPreview.map((doc, index) => `${doc.pages.length} page${doc.pages.length !== 1 ? 's' : ''}${index < splitPreview.length - 1 ? ', ' : ''}`)}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {splitSettings.splitMode === 'manual' && showPageSelection ? (
                          // Show page selection grid for manual mode
                          resultPdf ? (
                            <PdfSplitGrid
                              pdfFile={resultPdf}
                              onPageSelectionChange={handlePageSelectionChange}
                              onPageRotate={handlePageRotate}
                              onPageDuplicate={handlePageDuplicate}
                              onPageDelete={handlePageDelete}
                              onPageZoom={handlePageZoom}
                            />
                          ) : (
                            <div className="text-center py-12">
                              <div className="text-gray-500">
                                <p className="text-lg font-medium">No PDF pages to display</p>
                                <p className="text-sm">Upload PDF files to see their pages here</p>
                              </div>
                            </div>
                          )
                        ) : (
                          // Show split preview
                          splitPreview.length > 0 ? (
                            <SplitPreviewGrid
                              splitPreview={splitPreview}
                              onPageSelectionChange={handlePageSelectionChange}
                              onPageRotate={handlePageRotate}
                              onPageDuplicate={handlePageDuplicate}
                              onPageDelete={handlePageDelete}
                              onPageZoom={handlePageZoom}
                            />
                          ) : resultPdf ? (
                            <div className="text-center py-12">
                              <div className="text-gray-500">
                                <p className="text-lg font-medium">Select a split mode to see preview</p>
                                <p className="text-sm">Choose how you want to split your PDF files</p>
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-12">
                              <div className="text-gray-500">
                                <p className="text-lg font-medium">No PDF pages to display</p>
                                <p className="text-sm">Upload PDF files to see their pages here</p>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* PDF Split Settings */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">PDF Split Settings</h3>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="outputFileName" className="text-sm font-medium text-gray-700">
                            Output Filename
                          </Label>
                          <Input
                            id="outputFileName"
                            type="text"
                            value={splitSettings.outputFileName}
                            onChange={(e) => setSplitSettings(prev => ({ ...prev, outputFileName: e.target.value }))}
                            placeholder="split_pdfs.zip"
                            className="mt-1"
                            aria-label="Output filename for split PDFs"
                          />
                        </div>

                        <div>
                          <Label htmlFor="splitMode" className="text-sm font-medium text-gray-700">
                            Split Mode
                          </Label>
                          <Select
                            value={splitSettings.splitMode}
                            onValueChange={handleSelectionChange}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select split mode" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="manual">Manual Split</SelectItem>
                              <SelectItem value="page_range">By Page Range</SelectItem>
                              <SelectItem value="fixed_pages">Fixed Pages Per PDF</SelectItem>
                              <SelectItem value="odd_even">Odd/Even Pages</SelectItem>
                              <SelectItem value="split_half">Split in Half</SelectItem>
                              <SelectItem value="extract_all">Extract All Pages</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Split Mode Description */}
                        <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                          {splitSettings.splitMode === 'manual' && (
                            <p>Select specific pages to split into individual PDF files.</p>
                          )}
                          {splitSettings.splitMode === 'page_range' && (
                            <p>Split PDFs by specifying page ranges (e.g., 1-3, 5-7). Each range becomes a separate PDF.</p>
                          )}
                          {splitSettings.splitMode === 'fixed_pages' && (
                            <p>Split PDFs into chunks with a fixed number of pages per file.</p>
                          )}
                          {splitSettings.splitMode === 'odd_even' && (
                            <p>Split PDFs into two files: one with odd-numbered pages and one with even-numbered pages.</p>
                          )}
                          {splitSettings.splitMode === 'split_half' && (
                            <p>Split PDFs into two equal halves: first half and second half.</p>
                          )}
                          {splitSettings.splitMode === 'extract_all' && (
                            <p>Extract each page as a separate PDF file.</p>
                          )}
                        </div>

                        {/* Page Range Input for page_range mode */}
                        {splitSettings.splitMode === 'page_range' && (
                          <div>
                            <Label htmlFor="pageRanges" className="text-sm font-medium text-gray-700">
                              Page Ranges (e.g., 1-3, 5-7)
                            </Label>
                            <Input
                              id="pageRanges"
                              type="text"
                              placeholder="1-3, 5-7, 9-12"
                              className="mt-1"
                              aria-label="Page ranges for PDF splitting"
                              onChange={(e) => {
                                const inputValue = e.target.value.trim();
                                if (!inputValue) {
                                  setSplitSettings(prev => ({ ...prev, pageRanges: [] }));
                                  return;
                                }

                                const ranges = inputValue.split(',').map((range, index) => {
                                  const trimmedRange = range.trim();
                                  if (!trimmedRange) return null;

                                  // Handle single page (e.g., "5")
                                  if (!trimmedRange.includes('-')) {
                                    const pageNum = parseInt(trimmedRange);
                                    if (isNaN(pageNum) || pageNum < 1) return null;
                                    return { start: pageNum, end: pageNum };
                                  }

                                  // Handle range (e.g., "1-3")
                                  const [startStr, endStr] = trimmedRange.split('-');
                                  const start = parseInt(startStr);
                                  const end = parseInt(endStr);

                                  if (isNaN(start) || isNaN(end) || start < 1 || end < 1 || start > end) {
                                    return null;
                                  }

                                  return { start, end };
                                }).filter(range => range !== null);

                                setSplitSettings(prev => ({ ...prev, pageRanges: ranges }));
                              }}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Enter page ranges separated by commas. Each range can be a single page (e.g., "5") or a range (e.g., "1-3").
                            </p>
                            {splitSettings.pageRanges && splitSettings.pageRanges.length > 0 && (
                              <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs">
                                <p className="text-blue-800 font-medium mb-1">Current page ranges:</p>
                                <div className="space-y-1">
                                  {splitSettings.pageRanges.map((range, index) => (
                                    <div key={index} className="text-blue-700">
                                      Range {index + 1}: Pages {range.start}-{range.end}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Pages Per File Input for fixed_pages mode */}
                        {splitSettings.splitMode === 'fixed_pages' && (
                          <div>
                            <Label htmlFor="pagesPerFile" className="text-sm font-medium text-gray-700">
                              Pages Per PDF File
                            </Label>
                            <Input
                              id="pagesPerFile"
                              type="number"
                              min="1"
                              max="100"
                              value={splitSettings.pagesPerFile}
                              onChange={(e) => setSplitSettings(prev => ({
                                ...prev,
                                pagesPerFile: parseInt(e.target.value) || 1
                              }))}
                              className="mt-1"
                              aria-label="Number of pages per PDF file"
                            />
                          </div>
                        )}

                        <Button
                          variant="outline"
                          disabled={isProcessing || !resultPdf || resultPdf.pages.length === 0}
                          onClick={handleResetSettings}
                          className="w-full bg-gray-200 text-gray-600 hover:text-gray-800"
                        >
                          <RotateCw className="w-4 h-4 mr-2" />
                          Reset All Settings
                        </Button>

                        <Button
                          onClick={handleSplit}
                          variant="outline"
                          disabled={isProcessing || !resultPdf || resultPdf.pages.length === 0}
                          className="w-full bg-red-200 hover:bg-red-500 hover:text-white border-red-300 text-red-600"
                        >
                          {isProcessing ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Splitting...
                            </>
                          ) : (
                            <>
                              <Merge className="w-4 h-4 mr-2" />
                              Split PDFs
                            </>
                          )}
                        </Button>

                        {downloadUrl && (
                          <Button
                            variant="outline"
                            onClick={handleDownload}
                            className="w-full bg-red-600 border-red-600 text-white hover:bg-red-700 hover:text-white"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Split PDFs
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

export default PdfSplit;