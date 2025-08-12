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
import {
    Trash2,
    Download,
    Eye,
    EyeOff,
    CheckSquare,
    Square,
    RotateCw,
    ZoomIn,
    FileText,
    AlertTriangle
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { PdfFile } from '@/utils/PdfFileManager';
import { BASE_URL } from '@/services/backendConversionService';

const PdfPageRemover = () => {
    const [uploadedPdf, setUploadedPdf] = useState<PdfFile | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
    const [showPreview, setShowPreview] = useState(true);
    const [outputFileName, setOutputFileName] = useState('');
    const [zoomLevel, setZoomLevel] = useState<Record<string, number>>({});
    const [rotation, setRotation] = useState<Record<string, number>>({});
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
                    previewUrl: `${BASE_URL}/${page.preview_url}` || `https://via.placeholder.com/300x400/${getRandomColor()}/FFFFFF?text=Page+${index + 1}`,
                    isSelected: false
                }))
            };

            setUploadedPdf(pdfFile);
            setOutputFileName(file.name.replace('.pdf', '_removed.pdf'));
            toast({
                title: "PDF uploaded successfully",
                description: `${file.name} is ready for page removal. Select pages you want to remove.`,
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

    const handlePageSelection = (pageNumber: number, isSelected: boolean) => {
        const newSelected = new Set(selectedPages);
        if (isSelected) {
            newSelected.add(pageNumber);
        } else {
            newSelected.delete(pageNumber);
        }
        setSelectedPages(newSelected);
    };

    const handleSelectAll = () => {
        if (uploadedPdf) {
            setSelectedPages(new Set(uploadedPdf.pages.map(page => page.pageNumber)));
        }
    };

    const handleSelectNone = () => {
        setSelectedPages(new Set());
    };

    const handleSelectEven = () => {
        if (uploadedPdf) {
            const evenPages = uploadedPdf.pages
                .filter(page => page.pageNumber % 2 === 0)
                .map(page => page.pageNumber);
            setSelectedPages(new Set(evenPages));
        }
    };

    const handleSelectOdd = () => {
        if (uploadedPdf) {
            const oddPages = uploadedPdf.pages
                .filter(page => page.pageNumber % 2 === 1)
                .map(page => page.pageNumber);
            setSelectedPages(new Set(oddPages));
        }
    };

    const handleZoom = (pageId: string) => {
        const currentZoom = zoomLevel[pageId] || 1;
        const newZoom = currentZoom >= 2 ? 1 : currentZoom + 0.5;
        setZoomLevel(prev => ({ ...prev, [pageId]: newZoom }));

        toast({
            title: "Zoom",
            description: `Zoom level: ${newZoom}x`,
        });
    };

    const handleRotate = (pageId: string) => {
        const currentRotation = rotation[pageId] || 0;
        const newRotation = (currentRotation + 90) % 360;
        setRotation(prev => ({ ...prev, [pageId]: newRotation }));

        toast({
            title: "Rotate",
            description: `Rotated ${newRotation}°`,
        });
    };

    const handleRemovePages = async () => {
        if (selectedPages.size === 0) {
            toast({
                title: "No pages selected",
                description: "Please select at least one page to remove.",
                variant: "destructive",
            });
            return;
        }

        if (selectedPages.size === uploadedPdf!.pages.length) {
            toast({
                title: "Cannot remove all pages",
                description: "You cannot remove all pages from a PDF. At least one page must remain.",
                variant: "destructive",
            });
            return;
        }

        setIsProcessing(true);

        try {
            // Send remove pages request to backend
            const removeResponse = await fetch(`${BASE_URL}/api/pdf_tools/remove-pages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                },
                body: JSON.stringify({
                    file_id: uploadedPdf!.fileId,
                    page_ids: Array.from(selectedPages).sort((a, b) => a - b)
                })
            });

            if (!removeResponse.ok) {
                const errorData = await removeResponse.json().catch(() => ({}));
                throw new Error(errorData.message || `Remove failed! status: ${removeResponse.status}`);
            }

            const removeResult = await removeResponse.json();

            if (!removeResult.success) {
                throw new Error(removeResult.message || 'Failed to remove pages');
            }

            setDownloadUrl(removeResult.download_url);
            toast({
                title: "Pages removed successfully",
                description: `Removed ${selectedPages.size} page(s) from the PDF.`,
            });

        } catch (error) {
            toast({
                title: "Remove failed",
                description: error instanceof Error ? error.message : "Failed to remove pages",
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

    const resetRemover = () => {
        setSelectedPages(new Set());
        setDownloadUrl(null);
        setZoomLevel({});
        setRotation({});
    };

    const handleCancel = () => {
        setUploadedPdf(null);
        setSelectedPages(new Set());
        setDownloadUrl(null);
        setZoomLevel({});
        setRotation({});
        setOutputFileName('');
    };

    const getRemainingPages = () => {
        if (!uploadedPdf) return 0;
        return uploadedPdf.pages.length - selectedPages.size;
    };

    return (
        <div className="min-h-screen bg-background" >
            {!uploadedPdf &&
                <SEOHead
                    title="PDF Page Remover"
                    description="Remove unwanted pages from PDF documents with our visual page selection interface."
                />}
            <Header />

            <main>
                <div className="container px-4">
                    <Breadcrumb items={[{ label: "Tools" }, { label: "PDF Page Remover" }]} />
                </div>

                <section className="pb-8 bg-gradient-subtle">
                    <div className="container px-4">
                        {!uploadedPdf ?
                            <div className="max-w-4xl mx-auto">
                                <div className="text-center mb-12">
                                    <h1 className="text-4xl md:text-5xl font-bold mb-6">PDF Page Remover</h1>
                                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                                        Remove unwanted pages from PDF documents with our visual page selection interface.
                                        Simply select the pages you want to remove and download the cleaned PDF.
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
                                                    PDF Pages ({uploadedPdf?.pages?.length} pages)
                                                </h2>
                                                <div className="flex items-center gap-4">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setShowPreview(!showPreview)}
                                                    >
                                                        {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                        {showPreview ? 'Hide' : 'Show'} Preview
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={resetRemover}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        Reset
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleCancel}
                                                        className="text-gray-600 hover:text-gray-700"
                                                    >
                                                        Choose Another PDF
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Selection Controls */}
                                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                                <div className="flex flex-wrap gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleSelectAll}
                                                    >
                                                        Select All
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleSelectNone}
                                                    >
                                                        Select None
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleSelectEven}
                                                    >
                                                        Select Even
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleSelectOdd}
                                                    >
                                                        Select Odd
                                                    </Button>
                                                </div>
                                                <div className="mt-2 text-sm text-gray-600">
                                                    Selected for removal: {selectedPages.size} of {uploadedPdf?.pages?.length} pages
                                                </div>
                                            </div>

                                            {/* PDF Pages Grid with PdfCard Component */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                                {!uploadedPdf ?
                                                    <>
                                                        {isUploading && (
                                                            <div className="flex items-center justify-center">
                                                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                                                {/* <p className="text-gray-700">Uploading and processing PDF...</p> */}
                                                            </div>
                                                        )}
                                                    </>
                                                    :
                                                    <>
                                                        {uploadedPdf?.pages?.map((page) => (
                                                            <PdfCard
                                                                key={page.id}
                                                                id={page.id}
                                                                title={uploadedPdf.fileName}
                                                                previewUrl={showPreview ? page.previewUrl : undefined}
                                                                pageNumber={page.pageNumber}
                                                                totalPages={page.totalPages}
                                                                isSelected={selectedPages.has(page.pageNumber)}
                                                                onSelectionChange={(isSelected) => handlePageSelection(page.pageNumber, isSelected)}
                                                                onZoom={() => handleZoom(page.id)}
                                                                onRotate={() => handleRotate(page.id)}
                                                                showRotationIcon={false}
                                                                showDeleteIcon={false}
                                                            />
                                                        ))}
                                                    </>
                                                }
                                            </div>

                                            {/* Warning Alert */}
                                            {selectedPages.size > 0 && (
                                                <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                                                    <div className="flex items-center gap-2">
                                                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                                                        <div>
                                                            <p className="text-sm font-medium text-amber-800">
                                                                Pages Selected for Removal
                                                            </p>
                                                            <p className="text-sm text-amber-700">
                                                                {selectedPages.size} page(s) will be removed. {getRemainingPages()} page(s) will remain.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Instructions */}
                                            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                                                <p className="text-sm text-gray-600">
                                                    💡 <strong>Tip:</strong> Hover over cards to see zoom and rotate tools. Select pages you want to remove using the checkboxes.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Remove Controls */}
                                    <div className="xl:col-span-1">
                                        <div className="bg-white rounded-lg shadow-lg p-6">
                                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Remove Settings</h2>

                                            {/* File Info */}
                                            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                                                <div className="text-sm font-medium text-gray-700 mb-1">File Info</div>
                                                <div className="text-sm text-gray-900 space-y-1">
                                                    <div>Name: {uploadedPdf?.fileName}</div>
                                                    <div>Size: {uploadedPdf?.size}</div>
                                                    <div>Total Pages: {uploadedPdf?.pages?.length}</div>
                                                </div>
                                            </div>

                                            {/* Output Filename */}
                                            <div className="mb-6">
                                                <Label className="text-sm font-medium text-gray-700 mb-2 block">Output Filename</Label>
                                                <Input
                                                    value={outputFileName}
                                                    onChange={(e) => setOutputFileName(e.target.value)}
                                                    placeholder="removed_pages.pdf"
                                                    className="w-full"
                                                />
                                            </div>

                                            {/* Removal Summary */}
                                            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                                                <div className="text-sm font-medium text-gray-700 mb-1">Removal Summary</div>
                                                <div className="text-sm text-gray-900 space-y-1">
                                                    <div>Pages to remove: {selectedPages.size}</div>
                                                    <div>Pages remaining: {getRemainingPages()}</div>
                                                    {selectedPages.size > 0 && (
                                                        <div>Pages: {Array.from(selectedPages).sort((a, b) => a - b).join(', ')}</div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="space-y-3">
                                                <Button
                                                    onClick={handleRemovePages}
                                                    disabled={isProcessing || selectedPages.size === 0 || selectedPages.size === uploadedPdf?.pages?.length}
                                                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                                                >
                                                    {isProcessing ? (
                                                        'Removing Pages...'
                                                    ) : (
                                                        <>
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Remove Selected Pages
                                                        </>
                                                    )}
                                                </Button>

                                                {downloadUrl && (
                                                    <div className="space-y-3">
                                                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                                <p className="text-sm font-medium text-green-800">
                                                                    PDF Processing Complete!
                                                                </p>
                                                            </div>
                                                            <p className="text-sm text-green-700 mt-1">
                                                                Your cleaned PDF is ready for download.
                                                            </p>
                                                        </div>
                                                        <Button
                                                            onClick={handleDownload}
                                                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                                                        >
                                                            <Download className="w-4 h-4 mr-2" />
                                                            Download Cleaned PDF
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Warning */}
                                            {selectedPages.size === uploadedPdf?.pages?.length && (
                                                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                                    <p className="text-sm text-red-700">
                                                        ⚠️ You cannot remove all pages from a PDF. At least one page must remain.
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

export default PdfPageRemover; 