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
import { Download, FileText, Settings, Code, X, ArrowRight, Plus, Minus, AlertTriangle, Trash2 } from 'lucide-react';
import AdvancedSettings, { AdvancedSettingsData } from '@/components/ui/advanced-settings';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PdfFile, PdfProcessingResult, PdfPage } from '@/utils/PdfFileManager';
import { PdfCard } from '@/components/ui/pdf-card';
import { BASE_URL } from '@/services/backendConversionService';
import { formatFileSize } from '@/utils/formatDetection';
import ExtractionControls, { ExtractionOptions } from '@/components/ui/ExtractionControls';

const ExtractPagesFromPdf = () => {
    const [uploadedPdf, setUploadedPdf] = useState<PdfFile | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [showPreview, setShowPreview] = useState(true);
    const [rotation, setRotation] = useState<Record<string, number>>({});
    const [zoomLevel, setZoomLevel] = useState<Record<string, number>>({});
    const [extractionResult, setExtractionResult] = useState<PdfProcessingResult | null>(null);
    const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
    const [advancedSettings, setAdvancedSettings] = useState<AdvancedSettingsData>({
        resizeOutput: 'Keep original size',
        password: ''
    });
    const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
    const [extractionOptions, setExtractionOptions] = useState<ExtractionOptions>({
        extractionMethod: 'all',
        mergeOutput: false,
        compressionLevel: 'none'
    });
    const { toast } = useToast();

    // Utility function to generate random colors for placeholders
    const getRandomColor = (): string => {
        const colors = ['FF6B6B', '4ECDC4', '45B7D1', '96CEB4', 'FFEAA7', 'DDA0DD', '98D8C8', 'F7DC6F'];
        return colors[Math.floor(Math.random() * colors.length)];
    };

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

            console.log(pdfFile);
            setUploadedPdf(pdfFile);
            toast({
                title: "PDF uploaded successfully",
                description: `${file.name} is ready for page extraction. Select pages you want to extract.`,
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

    const handleDownload = () => {
        if (downloadUrl) {
            try {
                // Ensure the download URL is properly formatted
                const fullUrl = downloadUrl.startsWith('http')
                    ? downloadUrl
                    : `${BASE_URL}${downloadUrl}`;

                // Create a more descriptive filename
                const fileName = extractionOptions.mergeOutput
                    ? `extracted_pages_merged.pdf`
                    : `extracted_pages.zip`;

                const link = document.createElement('a');
                link.href = fullUrl;
                link.download = fileName;
                link.target = '_blank';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);

                toast({
                    title: "Download Started",
                    description: "Your file download has started.",
                });
            } catch (error) {
                toast({
                    title: "Download Failed",
                    description: "Failed to start download. Please try again.",
                    variant: "destructive",
                });
            }
        } else {
            toast({
                title: "No File Available",
                description: "No file is available for download.",
                variant: "destructive",
            });
        }
    };

    const handleCancel = () => {
        setUploadedPdf(null);
        setSelectedPages(new Set());
        setDownloadUrl(null);
        setZoomLevel({});
        setRotation({});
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

    const handlePageSelection = (pageNumber: number, isSelected: boolean) => {
        const newSelected = new Set(selectedPages);
        if (isSelected) {
            newSelected.add(pageNumber);
        } else {
            newSelected.delete(pageNumber);
        }
        setSelectedPages(newSelected);
    };

    // Handle extraction options changes
    const handleExtractionOptionsChange = (options: ExtractionOptions) => {
        const previousOptions = extractionOptions;
        setExtractionOptions(options);

        // Only update selected pages if the extraction method actually changed
        // AND it's not manual or range (which should keep current selection)
        if (uploadedPdf &&
            previousOptions.extractionMethod !== options.extractionMethod &&
            options.extractionMethod !== 'manual' &&
            options.extractionMethod !== 'range') {

            switch (options.extractionMethod) {
                case 'all':
                    setSelectedPages(new Set(uploadedPdf.pages.map(page => page.pageNumber)));
                    break;
                case 'odd':
                    const oddPages = uploadedPdf.pages
                        .filter(page => page.pageNumber % 2 === 1)
                        .map(page => page.pageNumber);
                    setSelectedPages(new Set(oddPages));
                    break;
                case 'even':
                    const evenPages = uploadedPdf.pages
                        .filter(page => page.pageNumber % 2 === 0)
                        .map(page => page.pageNumber);
                    setSelectedPages(new Set(evenPages));
                    break;
            }
        }

        // For merge option, just update the flag - don't change page selection
        // The merge option only affects how pages are extracted (one file vs multiple files)
        // It doesn't change which pages are selected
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

    const resetExtractor = () => {
        setSelectedPages(new Set());
        setDownloadUrl(null);
        setZoomLevel({});
        setRotation({});
    };

    const handleExtractPages = async () => {
        if (!uploadedPdf) return;

        setIsProcessing(true);

        try {
            // Use the existing file_id approach since we already have the file uploaded
            const formData = new FormData();
            formData.append('file_id', uploadedPdf.fileId);

            // Always send individual page numbers - the backend will handle merging
            const sortedPages = Array.from(selectedPages).sort((a, b) => a - b);

            // Validate that we have pages selected
            if (sortedPages.length === 0) {
                throw new Error('Please select at least one page to extract');
            }

            formData.append('page_ranges', JSON.stringify(sortedPages));

            formData.append('merge_output', extractionOptions.mergeOutput.toString());
            formData.append('compression_level', extractionOptions.compressionLevel);

            // Debug log
            console.log('Sending to backend:', {
                file_id: uploadedPdf.fileId,
                page_ranges: sortedPages,
                merge_output: extractionOptions.mergeOutput,
                compression_level: extractionOptions.compressionLevel
            });

            // Add advanced settings if provided
            if (advancedSettings.password) {
                formData.append('password', advancedSettings.password);
            }

            const response = await fetch(`${BASE_URL}/api/pdf_tools/extract-pages`, {
                method: 'POST',
                body: formData,
                headers: { 'ngrok-skip-browser-warning': 'true' }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || errorData.error || `Extraction failed! status: ${response.status}`);
            }

            const result = await response.json();

            console.log('Extraction result:', result); // Debug log

            if (!result.success) {
                throw new Error(result.message || 'Failed to extract pages');
            }

            // Set download URL from result
            if (result.download_url) {
                setDownloadUrl(result.download_url);
            }

            toast({
                title: "Extraction Complete",
                description: result.message || `Your ${extractionOptions.mergeOutput ? 'extracted PDF' : 'extracted pages ZIP'} are ready for download.`,
            });

        } catch (error) {
            toast({
                title: "Extraction Failed",
                description: error instanceof Error ? error.message : "Failed to extract pages",
                variant: "destructive",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <SEOHead
                title="Extract Pages from PDF"
                description="Extract specific pages from PDF documents and download them as separate PDF files."
            />
            <Header />

            <main>
                <div className="container px-4">
                    <Breadcrumb items={[{ label: "Tools" }, { label: "Extract Pages from PDF" }]} />
                </div>

                <section className="pb-8 bg-gradient-subtle">
                    <div className="container px-4">
                        {!uploadedPdf ? (
                            <div className="max-w-4xl mx-auto">
                                {/* File Upload Section */}
                                <div className="text-center mb-12">
                                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Extract Pages from PDF</h1>
                                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                                        Extract specific pages from PDF documents and download them as separate PDF files.
                                        Perfect for creating smaller documents from large PDFs.
                                    </p>
                                </div>
                                <ConsistentFileUpload
                                    onFilesSelected={handleFilesSelected}
                                    acceptedFileTypes=".pdf"
                                    allowMultiple={false}
                                    buttonTitle="Extract Pages"
                                />
                            </div>
                        ) : (
                            <div className="mx-auto">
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
                                                        {showPreview ? (
                                                            <>
                                                                {/* @ts-ignore */}
                                                                <span className="w-4 h-4 mr-1" role="img" aria-label="Hide Preview">🙈</span>
                                                                Hide Preview
                                                            </>
                                                        ) : (
                                                            <>
                                                                {/* @ts-ignore */}
                                                                <span className="w-4 h-4 mr-1" role="img" aria-label="Show Preview">👁️</span>
                                                                Show Preview
                                                            </>
                                                        )}
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={resetExtractor}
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
                                                                Pages Selected for Extraction
                                                            </p>
                                                            <p className="text-sm text-amber-700">
                                                                {selectedPages.size} page(s) will be extracted. {selectedPages.size} page(s) will extracted.
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}



                                            {/* Instructions */}
                                            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                                                <p className="text-sm text-gray-600">
                                                    💡 <strong>Tip:</strong> Hover over cards to see zoom and rotate tools. Select pages you want to extract using the checkboxes.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Extraction Controls */}
                                    <div className="xl:col-span-1">
                                        <div className="bg-white rounded-lg shadow-lg p-6">
                                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Extract Settings</h2>

                                            {/* File Info */}
                                            <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                                                <div className="text-sm font-medium text-gray-700 mb-1">File Info</div>
                                                <div className="text-sm text-gray-900 space-y-1">
                                                    <div>Name: {uploadedPdf?.fileName}</div>
                                                    <div>Size: {uploadedPdf?.size}</div>
                                                    <div>Total Pages: {uploadedPdf?.pages?.length}</div>
                                                </div>
                                            </div>

                                            {/* Extraction Controls Component */}
                                            <ExtractionControls
                                                options={extractionOptions}
                                                onOptionsChange={handleExtractionOptionsChange}
                                                totalPages={uploadedPdf?.pages?.length || 0}
                                                selectedPageCount={selectedPages.size}
                                                className="mb-6"
                                            />

                                            {/* Action Buttons */}
                                            <div className="space-y-3">
                                                <Button
                                                    onClick={handleExtractPages}
                                                    disabled={isProcessing || selectedPages.size === 0}
                                                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                                                >
                                                    {isProcessing ? (
                                                        'Extracting Pages...'
                                                    ) : (
                                                        <>
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            {extractionOptions.mergeOutput ? 'Extract as Single PDF' : 'Extract Selected Pages'}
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
                                                                Your {extractionOptions.mergeOutput ? 'extracted PDF' : 'extracted pages ZIP'} are ready for download.
                                                            </p>
                                                        </div>
                                                        <Button
                                                            onClick={handleDownload}
                                                            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium"
                                                        >
                                                            <Download className="w-4 h-4 mr-2" />
                                                            Download {extractionOptions.mergeOutput ? 'PDF' : 'ZIP'}
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Info */}
                                            {selectedPages.size === uploadedPdf?.pages?.length && (
                                                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                                    <p className="text-sm text-blue-700">
                                                        ℹ️ All pages selected for extraction.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div className="max-w-4xl mx-auto mt-16 mb-16">

                            {/* Guide Section */}
                            <div className="mt-16 bg-white rounded-lg shadow-lg p-8">
                                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                                    How to Extract Pages from PDF (Step-by-Step Guide)
                                </h2>
                                <p className="text-gray-600 mb-6">
                                    Extracting pages from a PDF is quick and easy with FreeConvert. Just follow these steps:
                                </p>

                                <div className="space-y-6">
                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                                            01
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-2">Upload your PDF file</h3>
                                            <p className="text-gray-600">
                                                Upload your PDF file using drag-and-drop, file picker, or import from cloud storage or URL.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                                            02
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-2">Select the pages you want to extract</h3>
                                            <p className="text-gray-600 mb-3">
                                                Select the pages you want to extract using one of the following options:
                                            </p>
                                            <div className="space-y-2 ml-4">
                                                <p className="text-gray-600">• Manual Selection</p>
                                                <p className="text-gray-600">• Odd Pages</p>
                                                <p className="text-gray-600">• Even Pages</p>
                                                <p className="text-gray-600">• Landscape Pages</p>
                                                <p className="text-gray-600">• Portrait Pages</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="flex-shrink-0 w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                                            03
                                        </div>
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-2">Click "Export PDF"</h3>
                                            <p className="text-gray-600">
                                                Click "Export PDF" to generate and download a new PDF file that contains only the selected pages.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-800">
                                        Our Extract PDF Pages tool is free, secure, and works on any device - no installations required.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main >
            <Footer />
        </div >
    );
};

export default ExtractPagesFromPdf;


