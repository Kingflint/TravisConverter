import React, { useState, useRef } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ConsistentFileUpload } from '@/components/ConsistentFileUpload';
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PdfCard } from '@/components/ui/pdf-card';
import { PdfFile, PdfPage } from '@/utils/PdfFileManager';
import { Split, Download, Scissors, FileText, Eye, EyeOff, ArrowLeft, ArrowRight, ZoomIn, RotateCw } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface SplitSettings {
    splitMethod: 'range' | 'individual' | 'every' | 'between-cards';
    pageRanges: string;
    everyNPages: number;
    outputFileName: string;
    splitPosition?: number;
}

const PdfSplitWithNewCard = () => {
    const [uploadedPdf, setUploadedPdf] = useState<PdfFile | null>(null);
    const [splitSettings, setSplitSettings] = useState<SplitSettings>({
        splitMethod: 'range',
        pageRanges: '',
        everyNPages: 2,
        outputFileName: 'split'
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
    const [showPreview, setShowPreview] = useState(true);
    const [splitPosition, setSplitPosition] = useState<number>(0);
    const [isSplitBetweenCards, setIsSplitBetweenCards] = useState(false);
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
                description: `${file.name} exceeds 50MB limit for splitting`,
                variant: "destructive",
            });
            return;
        }

        setIsUploading(true);

        try {
            // Simulate file upload and processing
            const formData = new FormData();
            formData.append('file', file);

            // Mock response for demonstration
            const mockPdfFile: PdfFile = {
                id: crypto.randomUUID(),
                fileName: file.name,
                size: formatFileSize(file.size),
                fileId: crypto.randomUUID(),
                pages: Array.from({ length: 8 }, (_, i) => ({
                    id: crypto.randomUUID(),
                    key: crypto.randomUUID(),
                    file: file,
                    fileName: file.name,
                    fileId: crypto.randomUUID(),
                    size: formatFileSize(file.size),
                    pageNumber: i + 1,
                    totalPages: 8,
                    previewUrl: `https://via.placeholder.com/300x400/${getRandomColor()}/FFFFFF?text=Page+${i + 1}`,
                    order: i,
                    rotation: 0,
                    isSelected: false
                }))
            };

            setUploadedPdf(mockPdfFile);
            toast({
                title: "PDF uploaded successfully",
                description: `${file.name} is ready for splitting.`,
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
        const colors = ['4F46E5', '10B981', 'F59E0B', 'EF4444', '8B5CF6', 'EC4899', '14B8A6', '6366F1'];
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

    const handleSplit = async () => {
        if (selectedPages.size === 0) {
            toast({
                title: "No pages selected",
                description: "Please select at least one page to split.",
                variant: "destructive",
            });
            return;
        }

        setIsProcessing(true);

        // Simulate processing
        setTimeout(() => {
            setDownloadUrl('https://example.com/split-pdf.zip');
            setIsProcessing(false);
            toast({
                title: "PDF split successfully",
                description: "Your split PDF is ready for download.",
            });
        }, 2000);
    };

    const handleDownload = () => {
        if (downloadUrl) {
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${splitSettings.outputFileName}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const resetSplit = () => {
        setSelectedPages(new Set());
        setDownloadUrl(null);
        setZoomLevel({});
        setRotation({});
    };

    if (!uploadedPdf) {
        return (
            <div className="min-h-screen bg-background">
                <SEOHead
                    title="Split PDF with New Card UI"
                    description="Split PDF documents with enhanced card-based UI featuring selection, zoom, and rotate capabilities."
                />
                <Header />

                <main>
                    <div className="container px-4">
                        <Breadcrumb items={[{ label: "Tools" }, { label: "Split PDF" }]} />
                    </div>

                    <section className="py-16 bg-gradient-subtle">
                        <div className="container px-4">
                            <div className="max-w-4xl mx-auto">
                                <div className="text-center mb-12">
                                    <h1 className="text-4xl md:text-5xl font-bold mb-6">Split PDF with Enhanced UI</h1>
                                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                                        Split PDF documents with our new card-based interface featuring selection, zoom, and rotate capabilities.
                                    </p>
                                </div>

                                <ConsistentFileUpload
                                    onFilesSelected={handleFilesSelected}
                                    acceptedFileTypes=".pdf"
                                    allowMultiple={false}
                                />
                            </div>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Header />

            <main>
                <div className="container px-4">
                    <Breadcrumb items={[{ label: "Tools" }, { label: "Split PDF" }]} />
                </div>

                <section className="py-16 bg-gradient-subtle">
                    <div className="container px-4">
                        <div className="max-w-7xl mx-auto">
                            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                                {/* PDF Pages Grid */}
                                <div className="xl:col-span-3">
                                    <div className="bg-white rounded-lg shadow-lg p-6">
                                        <div className="flex items-center justify-between mb-6">
                                            <h2 className="text-xl font-semibold text-gray-900">
                                                PDF Pages ({uploadedPdf.pages.length} pages)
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
                                                    onClick={resetSplit}
                                                    className="text-red-600 hover:text-red-700"
                                                >
                                                    Clear All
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
                                                Selected: {selectedPages.size} of {uploadedPdf.pages.length} pages
                                            </div>
                                        </div>

                                        {/* PDF Pages Grid with New PdfCard Component */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                            {uploadedPdf.pages.map((page) => (
                                                <PdfCard
                                                    key={page.id}
                                                    id={page.id}
                                                    title={`Page ${page.pageNumber}`}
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
                                        </div>

                                        {/* Instructions */}
                                        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-gray-600">
                                                💡 <strong>Tip:</strong> Hover over cards to see zoom and rotate tools. Select pages you want to split using the checkboxes.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Split Controls */}
                                <div className="xl:col-span-1">
                                    <div className="bg-white rounded-lg shadow-lg p-6">
                                        <h2 className="text-xl font-semibold text-gray-900 mb-6">Split Settings</h2>

                                        {/* File Info */}
                                        <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                                            <div className="text-sm font-medium text-gray-700 mb-1">File Info</div>
                                            <div className="text-sm text-gray-900 space-y-1">
                                                <div>Name: {uploadedPdf.fileName}</div>
                                                <div>Size: {uploadedPdf.size}</div>
                                                <div>Pages: {uploadedPdf.pages.length}</div>
                                            </div>
                                        </div>

                                        {/* Output Filename */}
                                        <div className="mb-6">
                                            <Label className="text-sm font-medium text-gray-700 mb-2 block">Output Filename</Label>
                                            <Input
                                                value={splitSettings.outputFileName}
                                                onChange={(e) => setSplitSettings(prev => ({ ...prev, outputFileName: e.target.value }))}
                                                placeholder="split"
                                                className="w-full"
                                            />
                                        </div>

                                        {/* Split Summary */}
                                        <div className="mb-6 p-3 bg-gray-50 rounded-lg">
                                            <div className="text-sm font-medium text-gray-700 mb-1">Split Summary</div>
                                            <div className="text-sm text-gray-900 space-y-1">
                                                <div>Pages to split: {selectedPages.size}</div>
                                                {selectedPages.size > 0 && (
                                                    <div>Pages: {Array.from(selectedPages).sort((a, b) => a - b).join(', ')}</div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="space-y-3">
                                            <Button
                                                onClick={handleSplit}
                                                disabled={isProcessing || selectedPages.size === 0}
                                                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                                            >
                                                {isProcessing ? (
                                                    'Splitting...'
                                                ) : (
                                                    <>
                                                        <Scissors className="w-4 h-4 mr-2" />
                                                        Split PDF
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
                                                    Download Split PDF
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Loading State */}
                            {isUploading && (
                                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                    <div className="bg-white rounded-lg p-6 flex flex-col items-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                                        <p className="text-gray-700">Uploading and processing PDF...</p>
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

export default PdfSplitWithNewCard; 