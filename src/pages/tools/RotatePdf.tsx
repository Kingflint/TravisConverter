import React, { useState } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { PdfCard } from '@/components/ui/pdf-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  RotateCw,
  Download,
  Eye,
  EyeOff,
  CheckSquare,
  Square,
  ZoomIn,
  FileText,
  AlertTriangle,
  RotateCcw,
  RefreshCw
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { PdfFile } from '@/utils/PdfFileManager';
import { PdfCardLayout } from '@/components/ui/pdf-card-layout';
import { BASE_URL } from '@/services/backendConversionService';

const RotatePdf = () => {
  const [uploadedPdf, setUploadedPdf] = useState<PdfFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [outputFileName, setOutputFileName] = useState('');
  const { toast } = useToast();

  const handleFilesSelected = async (selectedFiles: File[]) => {
    if (selectedFiles.length === 0) return;

    const file = selectedFiles[0];

    if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
      toast({
        title: 'Invalid file type',
        description: `${file.name} is not a valid PDF file`,
        variant: "destructive",
      });
      return;
    }

    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast({
        title: 'File too large',
        description: `${file.name} exceeds 50MB limit`,
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Upload file to backend
      const formData = new FormData();
      formData.append('file', file);

      const uploadResponse = await fetch(`${BASE_URL}/api/pdf_tools/upload-pdf`, {
        method: 'POST',
        body: formData,
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });

      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json().catch(() => ({}));
        throw new Error(errorData.message || `Upload failed! status: ${uploadResponse.status}`);
      }

      const uploadResult = await uploadResponse.json();

      if (!uploadResult.success) {
        throw new Error(uploadResult.message || 'Failed to upload PDF');
      }

      // Get PDF pages from backend
      const pdfPagesResponse = await fetch(`${BASE_URL}/api/pdf_tools/get-pdf-pages/${uploadResult.file_id}`, {
        method: 'GET',
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });

      if (!pdfPagesResponse.ok) {
        throw new Error('Failed to get PDF pages');
      }

      const pdfPages = await pdfPagesResponse.json();

      if (!pdfPages.success) {
        throw new Error(pdfPages.message || 'Failed to get PDF pages');
      }

      // Create PDF file object with backend data
      const pdfFile: PdfFile = {
        id: uploadResult.file_id,
        fileName: file.name,
        size: formatFileSize(file.size),
        fileId: uploadResult.file_id,
        pages: pdfPages.pages.map((page: any, index: number) => ({
          id: page.id || crypto.randomUUID(),
          pageNumber: page.page_number || index + 1,
          totalPages: pdfPages.total_pages || pdfPages.pages.length,
          previewUrl: `${BASE_URL}${page.preview_url}` || `https://via.placeholder.com/300x400/${getRandomColor()}/FFFFFF?text=Page+${index + 1}`,
          isSelected: false
        })),
        curPages: pdfPages.pages.map((page: any, index: number) => page.page_number || index + 1),
        selectedPages: pdfPages.pages.map((page: any, index: number) => 0),
        rotationPages: pdfPages.pages.map((page: any, index: number) => 0)
      };

      setUploadedPdf(pdfFile);
      setOutputFileName(file.name.replace('.pdf', '_rotated.pdf'));
      toast({
        title: "PDF uploaded successfully",
        description: `${file.name} is ready for rotation. Select pages and choose rotation settings.`,
      });

    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Failed to upload PDF",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getRandomColor = (): string => {
    const colors = ['4F46E5', '10B981', 'F59E0B', 'EF4444', '8B5CF6', 'EC4899', '14B8A6', '6366F1', 'F97316', '06B6D4', '8B5A2B', 'DC2626'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handlePageSelection = (index: number) => {
    if (!uploadedPdf) return;

    const newSelectedPages = [...uploadedPdf.selectedPages];
    if (newSelectedPages[index] === 0) {
      newSelectedPages[index] = 1;
    } else {
      newSelectedPages[index] = 0;
    }

    setUploadedPdf({
      ...uploadedPdf,
      selectedPages: newSelectedPages
    });
  };

  const handleSelectAll = () => {
    if (uploadedPdf && uploadedPdf.curPages) {
      setUploadedPdf({
        ...uploadedPdf,
        selectedPages: uploadedPdf.curPages.map((pageNumber: number) => 1)
      });
    }
  };

  const handleSelectNone = () => {
    if (uploadedPdf) {
      setUploadedPdf({
        ...uploadedPdf,
        selectedPages: uploadedPdf.curPages.map((pageNumber: number) => 0)
      });
    }
  };

  const handleSelectEven = () => {
    if (uploadedPdf && uploadedPdf.curPages) {
      setUploadedPdf({
        ...uploadedPdf,
        selectedPages: uploadedPdf.curPages.map((pageNumber: number, index: number) => index % 2 === 1 ? 1 : 0)
      });
    }
  };

  const handleSelectOdd = () => {
    if (uploadedPdf && uploadedPdf.curPages) {
      setUploadedPdf({
        ...uploadedPdf,
        selectedPages: uploadedPdf.curPages.map((pageNumber: number, index: number) => index % 2 === 0 ? 1 : 0)
      });
    }
  };

  const handleDuplicate = (index: number) => {
    const pageNumber = uploadedPdf?.curPages[index];
    const page = uploadedPdf?.pages[pageNumber];
    if (page && uploadedPdf) {
      const newCurPagesArray = [...uploadedPdf.curPages];
      const newSelectedPagesArray = [...uploadedPdf.selectedPages];
      const newRotationPagesArray = [...uploadedPdf.rotationPages];
      if (index !== -1) {
        // Insert at the next position after the duplicated page
        newCurPagesArray.splice(index + 1, 0, pageNumber);
        newSelectedPagesArray.splice(index + 1, 0, 0);
        newRotationPagesArray.splice(index + 1, 0, uploadedPdf.rotationPages[index]);
      }

      setUploadedPdf({
        ...uploadedPdf,
        curPages: newCurPagesArray,
        selectedPages: newSelectedPagesArray,
        rotationPages: newRotationPagesArray
      });

      toast({
        title: "Page Duplicated",
        description: `Page ${page.pageNumber} added next to original page`,
      });
    }
  };

  const handleImageRotate = (index: number, rotation: number) => {
    if (!uploadedPdf) return;

    const newRotationPagesArray = [...uploadedPdf.rotationPages];
    newRotationPagesArray[index] = rotation;

    setUploadedPdf({
      ...uploadedPdf,
      rotationPages: newRotationPagesArray
    });

    toast({
      title: "Image Rotated",
      description: `Image rotated ${rotation}°`,
    });
  };

  const handleRotatePages = async () => {
    if (!uploadedPdf || !uploadedPdf.selectedPages || uploadedPdf.selectedPages.length === 0) {
      toast({
        title: "No pages selected",
        description: "Please select at least one page to rotate.",
        variant: "destructive",
      });
      return;
    }

    // Check if any selected pages have rotation applied
    const hasRotation = uploadedPdf.selectedPages.some((isSelected: number, index: number) => {
      return isSelected === 1;
    });

    if (!hasRotation) {
      toast({
        title: "No rotation applied",
        description: "Please rotate the selected pages using the rotation controls on each card.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const formData = new FormData();

      // Prepare rotation data for selected pages
      const selectedPageRotations = uploadedPdf.selectedPages
        .map((isSelected: number, index: number) => {
          if (isSelected === 1) {
            const pageNumber = uploadedPdf.curPages[index];
            const rotation = uploadedPdf.rotationPages[index] || 0;
            return {
              page_number: pageNumber,
              rotation: rotation
            };
          }
          return null;
        })
        .filter(Boolean);

      const requestBody = {
        tasks: {
          file_id: uploadedPdf.fileId,
          rotate: {
            options: {
              pages: selectedPageRotations
            }
          }
        }
      };

      formData.append('input_body', JSON.stringify(requestBody));

      const rotateResponse = await fetch(`${BASE_URL}/api/pdf_tools/rotate-pdf/${uploadedPdf.fileId}`, {
        method: 'POST',
        body: formData,
        headers: { 'ngrok-skip-browser-warning': 'true' }
      });

      if (!rotateResponse.ok) {
        const errorData = await rotateResponse.json().catch(() => ({}));
        throw new Error(errorData.message || `Rotation failed! status: ${rotateResponse.status}`);
      }

      const rotateResult = await rotateResponse.json();

      if (!rotateResult.success) {
        throw new Error(rotateResult.message || 'Failed to rotate pages');
      }

      setDownloadUrl(rotateResult.download_url);
      toast({
        title: "Pages rotated successfully",
        description: `Rotated ${selectedPageRotations.length} page(s).`,
      });

    } catch (error) {
      toast({
        title: "Rotation failed",
        description: error instanceof Error ? error.message : "Failed to rotate pages",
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
        : `${BASE_URL}${downloadUrl}`;

      const link = document.createElement('a');
      link.href = fullUrl;
      link.download = outputFileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetRotator = () => {
    if (uploadedPdf) {
      setUploadedPdf({
        ...uploadedPdf,
        curPages: uploadedPdf.curPages.map((pageNumber: number) => pageNumber),
        selectedPages: uploadedPdf.curPages.map((pageNumber: number) => 0),
        rotationPages: uploadedPdf.curPages.map((pageNumber: number) => 0)
      });
    }
    setDownloadUrl(null);
    toast({
      title: "Reset Complete",
      description: "All selections and rotations have been reset.",
    });
  };

  const resetAllRotations = () => {
    if (uploadedPdf) {
      setUploadedPdf({
        ...uploadedPdf,
        rotationPages: uploadedPdf.curPages.map((pageNumber: number) => 0)
      });
      toast({
        title: "Rotations Reset",
        description: "All image rotations have been reset to 0°.",
      });
    }
  };

  const handleCancel = () => {
    setUploadedPdf(null);
    setDownloadUrl(null);
    setOutputFileName('');
  };

  const getSelectedPagesCount = () => {
    return uploadedPdf?.selectedPages?.length || 0;
  };

  function handleDelete(index: number): void {
    const pageNumber = uploadedPdf?.curPages[index];
    const page = uploadedPdf?.pages[pageNumber];
    if (page && uploadedPdf) {
      // Remove the page from curPages
      const newCurPagesArray = [...uploadedPdf.curPages];
      const newSelectedPagesArray = [...uploadedPdf.selectedPages];
      const newRotationPagesArray = [...uploadedPdf.rotationPages];
      newCurPagesArray.splice(index, 1);
      newSelectedPagesArray.splice(index, 1);
      newRotationPagesArray.splice(index, 1);

      setUploadedPdf({
        ...uploadedPdf,
        curPages: newCurPagesArray,
        selectedPages: newSelectedPagesArray,
        rotationPages: newRotationPagesArray
      });

      toast({
        title: "Page Deleted",
        description: `Page ${page.pageNumber} removed from display`,
      });
    }
  }

  return (
    <div className="min-h-screen bg-background" >
      {!uploadedPdf &&
        <SEOHead
          title="Rotate PDF"
          description="Rotate PDF pages to correct orientation and improve readability with our visual page selection interface."
        />}
      <Header />

      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "Tools" }, { label: "Rotate PDF" }]} />
        </div>

        <section className="pb-8 bg-gradient-subtle">
          <div className="container px-4">
            {!uploadedPdf ?
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                  <h1 className="text-4xl md:text-5xl font-bold mb-6">Rotate PDF</h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Rotate PDF pages to correct orientation and improve readability.
                    Select specific pages or rotate all pages with our visual interface.
                  </p>
                </div>

                <ConsistentFileUpload
                  onFilesSelected={handleFilesSelected}
                  acceptedFileTypes=".pdf"
                  allowMultiple={false}
                />
              </div> :
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                  {/* PDF Pages Grid */}
                  <div className="xl:col-span-3">
                    <div className="bg-white rounded-lg shadow-lg p-6">

                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-semibold text-gray-900">
                          PDF Pages ({uploadedPdf?.curPages?.length || 0} pages)
                        </h2>
                        <div className="flex items-center gap-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetRotator}
                            className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                          >
                            <RefreshCw className="w-4 h-4 mr-1" />
                            Reset All
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={resetAllRotations}
                            className="text-red-500 hover:text-red-600 border-red-200 hover:border-red-300"
                          >
                            <RotateCcw className="w-4 h-4 mr-1" />
                            Reset Rotations
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCancel}
                            className="text-red-400 hover:text-red-500 border-red-200 hover:border-red-300"
                          >
                            Choose Another PDF
                          </Button>
                        </div>
                      </div>

                      {/* Selection Controls */}
                      <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-100">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleSelectAll}
                            className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400 hover:bg-red-50"
                          >
                            Select All
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleSelectNone}
                            className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400 hover:bg-red-50"
                          >
                            Select None
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleSelectEven}
                            className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400 hover:bg-red-50"
                          >
                            Select Even
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleSelectOdd}
                            className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400 hover:bg-red-50"
                          >
                            Select Odd
                          </Button>
                        </div>
                        <div className="mt-2 text-sm text-red-700">
                          Selected for rotation: {getSelectedPagesCount()} of {uploadedPdf?.curPages?.length || 0} pages
                        </div>
                      </div>

                      {/* PDF Pages Grid with PdfCard Component */}
                      <PdfCardLayout
                        columns={4}
                        gap="md"
                        padding="md"
                        maxWidth="full"
                        centerContent={true}
                        showGridLines={false}
                      >
                        {uploadedPdf?.curPages && Array.from(uploadedPdf.curPages)
                          // .sort((a, b) => a - b)
                          .map((pageNumber, index) => {
                            const page = uploadedPdf.pages.find(p => p.pageNumber === pageNumber);
                            if (!page) return null;

                            return (
                              <PdfCard
                                key={`${page.id}-${index}`}
                                id={page.id}
                                title={`Page ${page.pageNumber}`}
                                previewUrl={page.previewUrl}
                                pageNumber={index + 1}
                                totalPages={uploadedPdf?.curPages?.length}
                                isSelected={uploadedPdf?.selectedPages[index] === 1}
                                className={uploadedPdf?.rotationPages[index] && uploadedPdf.rotationPages[index] > 0 ? "border-red-300 bg-red-50" : ""}
                                onSelectionChange={() => handlePageSelection(index)}
                                onDuplicate={() => handleDuplicate(index)}
                                onDelete={() => handleDelete(index)}
                                onImageRotate={(rotation) => handleImageRotate(index, rotation)}
                                imageRotation={uploadedPdf?.rotationPages[index] || 0}
                                showRotationIcon={true}
                                showDeleteIcon={true}
                              />
                            );
                          })}
                      </PdfCardLayout>

                      {/* Info Alert */}
                      {uploadedPdf?.selectedPages && uploadedPdf.selectedPages.length > 0 && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-center gap-2">
                            <RotateCw className="w-5 h-5 text-red-600" />
                            <div>
                              <p className="text-sm font-medium text-red-800">
                                Pages Selected for Rotation
                              </p>
                              <p className="text-sm text-red-700">
                                {uploadedPdf.selectedPages.filter((selected: number) => selected === 1).length} page(s) selected.
                              </p>
                              {(() => {
                                const rotatedPages = uploadedPdf.selectedPages
                                  .map((isSelected: number, index: number) => {
                                    if (isSelected === 1 && uploadedPdf.rotationPages[index] && uploadedPdf.rotationPages[index] > 0) {
                                      return {
                                        page: uploadedPdf.curPages[index],
                                        rotation: uploadedPdf.rotationPages[index]
                                      };
                                    }
                                    return null;
                                  })
                                  .filter(Boolean);

                                if (rotatedPages.length > 0) {
                                  return (
                                    <p className="text-sm text-red-600 mt-1">
                                      Rotations: {rotatedPages.map((p: any) => `Page ${p.page} (${p.rotation}°)`).join(', ')}
                                    </p>
                                  );
                                }
                                return (
                                  <p className="text-sm text-red-500 mt-1">
                                    ⚠️ Use rotation controls on cards to apply rotation
                                  </p>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Instructions */}
                      <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-100">
                        <p className="text-sm text-red-700">
                          💡 <strong>Tip:</strong> Hover over cards to see zoom and rotate tools. Select pages you want to rotate using the checkboxes.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Rotation Controls */}
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                      <h2 className="text-xl font-semibold text-gray-900 mb-6">Rotation Settings</h2>

                      {/* File Info */}
                      <div className="mb-6 p-3 bg-red-50 rounded-lg border border-red-100">
                        <div className="text-sm font-medium text-red-800 mb-1">File Info</div>
                        <div className="text-sm text-red-900 space-y-1">
                          <div>Name: {uploadedPdf?.fileName}</div>
                          <div>Size: {uploadedPdf?.size}</div>
                          <div>Total Pages: {uploadedPdf?.pages?.length}</div>
                          <div>Displayed Pages: {uploadedPdf?.curPages?.length || 0}</div>
                          <div>Selected Pages: {uploadedPdf?.selectedPages?.length || 0}</div>
                          <div>Rotated Pages: {uploadedPdf?.rotationPages?.length || 0}</div>
                        </div>
                      </div>

                      {/* Output Filename */}
                      <div className="mb-6">
                        <Label className="text-sm font-medium text-red-800 mb-2 block">Output Filename</Label>
                        <Input
                          value={outputFileName}
                          onChange={(e) => setOutputFileName(e.target.value)}
                          placeholder="rotated_pdf.pdf"
                          className="w-full border-red-200 focus:border-red-500 focus:ring-red-500"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-3">
                        <Button
                          onClick={handleRotatePages}
                          disabled={isProcessing || !uploadedPdf?.selectedPages || uploadedPdf.selectedPages.length === 0}
                          className="w-full bg-red-600 hover:bg-red-700 text-white"
                        >
                          {isProcessing ? (
                            'Rotating Pages...'
                          ) : (
                            <>
                              <RotateCw className="w-4 h-4 mr-2" />
                              Rotate Selected Pages
                            </>
                          )}
                        </Button>

                        {downloadUrl && (
                          <div className="space-y-3">
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                <p className="text-sm font-medium text-red-800">
                                  PDF Rotation Complete!
                                </p>
                              </div>
                              <p className="text-sm text-red-700 mt-1">
                                Your rotated PDF is ready for download.
                              </p>
                            </div>
                            <Button
                              onClick={handleDownload}
                              className="w-full bg-red-600 hover:bg-red-700 text-white"
                            >
                              <Download className="w-4 h-4 mr-2" />
                              Download Rotated PDF
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      {(!uploadedPdf?.selectedPages || uploadedPdf.selectedPages.length === 0) && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm text-red-700">
                            ℹ️ Select pages you want to rotate using the checkboxes above.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>
        </section>
      </main>

      <Footer />
    </div >
  );
}

export default RotatePdf;