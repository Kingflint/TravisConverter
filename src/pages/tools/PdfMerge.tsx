import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PdfPage, PdfFile, MergeSettings } from '@/utils/PdfFileManager';
import PdfMergeGrid from '@/components/PdfMergeGrid';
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
import { BASE_URL } from "@/services/backendConversionService";

const PdfMerge = () => {
  const [uploadedPdfs, setUploadedPdfs] = useState<PdfFile[]>([]);
  const [resultPdf, setResultPdf] = useState<PdfFile | null>(null);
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
        toast({
          title: 'Processing failed',
          description: `Could not process ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          variant: "destructive",
        });

        // Remove failed file from state
        setUploadedPdfs(prev => prev.filter(pdf => pdf.id !== pdfFile.id));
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

      const uploadResponse = await fetch(`${BASE_URL}/api/pdf_tools/upload-pdf`, {
        method: 'POST',
        body: formData,
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed! status: ${uploadResponse.status}`);
      }

      const uploadResult = await uploadResponse.json();

      console.log('Upload result:', uploadResult);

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
      const pagesResponse = await fetch(`${BASE_URL}/api/pdf_tools/get-pdf-pages/${uploadResult.file_id}`, {
        method: 'GET',
        headers: {
          'ngrok-skip-browser-warning': 'true'
        }
      });

      if (!pagesResponse.ok) {
        throw new Error(`Page extraction failed! status: ${pagesResponse.status}`);
      }

      const pagesResult = await pagesResponse.json();

      if (!pagesResult.success) {
        throw new Error(pagesResult.message || 'Page extraction failed');
      }

      // Create PdfPage objects from the page extraction result
      const pages: PdfPage[] = pagesResult.pages?.map((pageData: any, index: number) => ({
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

      throw error;
    }
  };

  const handleRemoveFile = (fileId: string) => {
    setUploadedPdfs(prev => prev.filter(pdf => pdf.id !== fileId));
  };

  const resetMerge = () => {
    setUploadedPdfs([]);
    setResultPdf(null);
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

  const handleMerge = async () => {
    if (!resultPdf || resultPdf.pages.length === 0) {
      toast({
        title: 'No PDFs to merge',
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

    setIsProcessing(true);

    try {
      // Prepare page data for merge
      const selectedPages = resultPdf.pages
        .filter(page => page.isSelected)
        .map(page => ({
          file_id: page.fileId,
          page_number: page.pageNumber,
          rotation: page.rotation || 0
        }));

      const requestBody = {
        tasks: {
          merge: {
            options: {
              page_selection: mergeSettings.pageSelection,
              output_filename: mergeSettings.outputFileName,
              pages: selectedPages
            }
          }
        }
      };

      const response = await fetch(`${BASE_URL}/api/pdf_tools/merge-pdfs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.success) {
        setDownloadUrl(`${BASE_URL}${result.download_url}`);
        toast({
          title: 'PDFs merged successfully',
          description: `Merged ${selectedPages.length} pages from ${uploadedPdfs.length} files`,
          variant: "default",
        });
      } else {
        throw new Error(result.message || 'Failed to merge PDFs');
      }
    } catch (error) {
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
          key: crypto.randomUUID()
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
    setMergeSettings(prev => ({
      ...prev,
      pageSelection: 'all'
    }));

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
    setMergeSettings(prev => ({
      ...prev,
      pageSelection: value as 'all' | 'manual' | 'even' | 'odd' | 'none'
    }));

    switch (value) {
      case 'all':
        handleSelectAll();
        break;
      case 'even':
        handleSelectEven();
        break;
      case 'odd':
        handleSelectOdd();
        break;
      case 'manual':
        handleSelectManual();
        break;
    }
  }

  const handleSelectAll = () => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map(page => ({ ...page, isSelected: true }))
      };
    });
  }

  const handleSelectEven = () => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map(page => ({ ...page, isSelected: page.pageNumber % 2 === 0 }))
      };
    });
  }

  const handleSelectOdd = () => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map(page => ({ ...page, isSelected: page.pageNumber % 2 === 1 }))
      };
    });
  }

  const handleSelectManual = () => {
    setResultPdf(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        pages: prev.pages.map(page => ({ ...page, isSelected: false }))
      };
    });
  }


  useEffect(() => {
    const allPages: PdfPage[] = [];

    uploadedPdfs.forEach((pdfFile, fileIndex) => {
      if (pdfFile.pages && pdfFile.pages.length > 0) {
        pdfFile.pages.forEach((page, pageIndex) => {
          allPages.push({
            ...page,
            key: crypto.randomUUID()
          });
        });
      }
    });

    // Create or update resultPdf
    if (allPages.length > 0) {
      setResultPdf({
        id: 'result-pdf',
        fileName: 'Merged PDF',
        size: '0 Bytes', // Will be calculated when merged
        pages: allPages,
        fileId: 'result-pdf',
        isUploading: false,
        isProcessing: false
      });
    } else {
      setResultPdf(null);
    }
  }, [uploadedPdfs]);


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

        {/* Page title and description (consistent style with Split PDF) */}
        <div className="container px-4">
          <div className="max-w-3xl mx-auto text-center mt-6 mb-4">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900">Merge PDF</h1>
            <p className="mt-3 text-base md:text-lg text-muted-foreground">
              Combine multiple PDF documents into a single file. Upload your PDFs, preview pages, select what you
              need, and export one neatly merged PDF.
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
                        How to Merge PDF Files with FreeConvert
                      </h2>
                      <p className="mt-3 text-sm md:text-base text-muted-foreground">
                        Merging PDF files is simple and efficient, and you also get a range of editing options
                        and the ability to upload files from various sources. Follow these steps to combine your
                        PDFs into a single document:
                      </p>

                      <div className="mt-6 space-y-6">
                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">1. Upload Your Files</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Choose PDF files from your device or paste a URL. You can upload multiple files; the
                            process is straightforward for a hassle‑free experience.
                          </p>
                        </div>

                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">2. Preview and Adjust Files</h3>
                          <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            <li>Expand PDFs to view individual pages.</li>
                            <li>Select or deselect specific pages to include in the final merged PDF. Use All, Even, or Odd for quick selection.</li>
                            <li>Drag and drop pages to rearrange their order.</li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">3. Customize Your PDF</h3>
                          <ul className="mt-2 list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            <li>Rotate files or pages individually or in bulk.</li>
                            <li>Zoom into specific pages.</li>
                            <li>Duplicate or delete files/pages as needed.</li>
                            <li>Add a blank page to the document.</li>
                          </ul>
                        </div>

                        <div>
                          <h3 className="text-base md:text-lg font-semibold text-gray-900">4. Export Your Merged PDF</h3>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Once satisfied with your adjustments, click <span className="font-medium">Merge PDFs</span>
                            {" "}to combine your files and download your document.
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
                        <h2 className="text-xl font-semibold text-gray-900">PDF Merge Layout</h2>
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
                            Add another pdf files
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetMerge}
                            className="text-gray-600 hover:text-gray-500"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Clear All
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

                      {/* PDF Pages Grid */}
                      <div className="mt-4">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">PDF Pages Preview</h3>
                        {resultPdf ? (
                          <PdfMergeGrid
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
                        )}
                      </div>
                    </div>
                  </div>

                  {/* PDF Merge Settings */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">PDF Merge Settings</h3>

                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="outputFileName" className="text-sm font-medium text-gray-700">
                            Output Filename
                          </Label>
                          <Input
                            id="outputFileName"
                            type="text"
                            value={mergeSettings.outputFileName}
                            onChange={(e) => setMergeSettings(prev => ({ ...prev, outputFileName: e.target.value }))}
                            placeholder="merged.pdf"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label htmlFor="pageSelection" className="text-sm font-medium text-gray-700">
                            Page Selection
                          </Label>
                          <Select
                            value={mergeSettings.pageSelection}
                            onValueChange={handleSelectionChange}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select page option" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Pages</SelectItem>
                              <SelectItem value="even">Even Pages</SelectItem>
                              <SelectItem value="odd">Odd Pages</SelectItem>
                              <SelectItem value="manual">Manual Selection</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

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
                          onClick={handleMerge}
                          variant="outline"
                          disabled={isProcessing || !resultPdf || resultPdf.pages.length === 0}
                          className="w-full bg-red-200 hover:bg-red-500 hover:text-white border-red-300 text-red-600"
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
                            className="w-full bg-red-600 border-red-600 text-white hover:bg-red-700 hover:text-white"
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