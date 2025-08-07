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
import { Checkbox } from '@/components/ui/checkbox';
import { PdfFile, PdfPage } from '@/utils/PdfFileManager';
import { Split, Download, Scissors, FileText, Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

interface SplitSettings {
    splitMethod: 'range' | 'individual' | 'every' | 'between-cards';
    pageRanges: string;
    everyNPages: number;
    outputFileName: string;
    splitPosition?: number; // For between-cards splitting
}

const PdfSplit = () => {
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
            // First, upload the file to backend
            const formData = new FormData();
            formData.append('file', file);

            const uploadResponse = await fetch('http://localhost:5000/api/pdf_tools/upload-pdf', {
                method: 'POST',
                body: formData
            });

            if (!uploadResponse.ok) {
                const errorData = await uploadResponse.json().catch(() => ({}));
                throw new Error(errorData.message || `Upload failed! status: ${uploadResponse.status}`);
            }

            const uploadResult = await uploadResponse.json();

            if (!uploadResult.success) {
                throw new Error(uploadResult.message || 'Failed to upload PDF');
            }

            // Then, get PDF pages info from backend
            const pagesResponse = await fetch(`http://localhost:5000/api/pdf_tools/get-pdf-pages/${uploadResult.file_id}`, {
                method: 'GET'
            });

            if (!pagesResponse.ok) {
                const errorData = await pagesResponse.json().catch(() => ({}));
                throw new Error(errorData.message || `Failed to get PDF pages! status: ${pagesResponse.status}`);
            }

            const pagesResult = await pagesResponse.json();

            if (!pagesResult.success) {
                throw new Error(pagesResult.message || 'Failed to get PDF pages');
            }

            // Create PDF file object with pages
            const pdfFile: PdfFile = {
                id: uploadResult.file_id,
                fileName: file.name,
                size: formatFileSize(file.size),
                pages: pagesResult.pages.map((page: any, index: number) => ({
                    id: `${uploadResult.file_id}-page-${page.page_number}`,
                    pageNumber: page.page_number,
                    totalPages: pagesResult.total_pages,
                    previewUrl: page.preview_url,
                    isSelected: true
                })),
                fileId: uploadResult.file_id
            };

            setUploadedPdf(pdfFile);

            // Auto-select all pages
            const allPages = new Set(pdfFile.pages.map(page => page.pageNumber));
            setSelectedPages(allPages);

            // Set initial split position to middle
            setSplitPosition(Math.floor(pdfFile.pages.length / 2));

            toast({
                title: 'PDF loaded successfully',
                description: `Loaded ${pdfFile.pages.length} pages from ${pdfFile.fileName}`,
                variant: "default",
            });
        } catch (error) {
            console.error('Error processing PDF file:', error);
            toast({
                title: 'File processing error',
                description: error instanceof Error ? error.message : 'Could not process PDF. It may be corrupted or encrypted.',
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

    const handlePageSelection = (pageNumber: number, isSelected: boolean) => {
        setSelectedPages(prev => {
            const newSet = new Set(prev);
            if (isSelected) {
                newSet.add(pageNumber);
            } else {
                newSet.delete(pageNumber);
            }
            return newSet;
        });
    };

    const handleSelectAll = () => {
        if (uploadedPdf) {
            const allPages = new Set(uploadedPdf.pages.map(page => page.pageNumber));
            setSelectedPages(allPages);
        }
    };

    const handleSelectNone = () => {
        setSelectedPages(new Set());
    };

    const handleSelectEven = () => {
        if (uploadedPdf) {
            const evenPages = new Set(
                uploadedPdf.pages
                    .filter(page => page.pageNumber % 2 === 0)
                    .map(page => page.pageNumber)
            );
            setSelectedPages(evenPages);
        }
    };

    const handleSelectOdd = () => {
        if (uploadedPdf) {
            const oddPages = new Set(
                uploadedPdf.pages
                    .filter(page => page.pageNumber % 2 === 1)
                    .map(page => page.pageNumber)
            );
            setSelectedPages(oddPages);
        }
    };

    const handleSplitBetweenCards = () => {
        if (!uploadedPdf) return;

        setIsSplitBetweenCards(true);
        setSplitSettings(prev => ({ ...prev, splitMethod: 'between-cards', splitPosition }));

        toast({
            title: 'Split Between Cards Mode',
            description: 'Click the scissors icon to split the PDF into two parts',
            variant: "default",
        });
    };

    const handleScissorsClick = async () => {
        if (!uploadedPdf || splitPosition === 0) return;

        setIsProcessing(true);

        try {
            // Create two groups of pages
            const firstGroup = uploadedPdf.pages.slice(0, splitPosition).map(page => page.pageNumber);
            const secondGroup = uploadedPdf.pages.slice(splitPosition).map(page => page.pageNumber);

            const requestBody = {
                file_id: uploadedPdf.fileId,
                tasks: {
                    split: {
                        options: {
                            split_method: 'between-cards',
                            output_filename: splitSettings.outputFileName,
                            first_group: firstGroup,
                            second_group: secondGroup,
                            split_position: splitPosition
                        }
                    }
                }
            };

            const response = await fetch('http://localhost:5000/api/pdf_tools/split-pdf', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                setDownloadUrl(result.download_url);
                toast({
                    title: 'PDF split successfully',
                    description: `Split into 2 parts: ${firstGroup.length} pages + ${secondGroup.length} pages`,
                    variant: "default",
                });
            } else {
                throw new Error(result.message || 'Failed to split PDF');
            }
        } catch (error) {
            console.error('Error splitting PDF:', error);
            toast({
                title: 'Split failed',
                description: error instanceof Error ? error.message : 'Please try again or contact support.',
                variant: "destructive",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const parsePageRanges = (ranges: string): number[] => {
        const pages: number[] = [];
        const rangeParts = ranges.split(',').map(part => part.trim());

        for (const part of rangeParts) {
            if (part.includes('-')) {
                const [start, end] = part.split('-').map(num => parseInt(num.trim()));
                if (!isNaN(start) && !isNaN(end) && start <= end) {
                    for (let i = start; i <= end; i++) {
                        pages.push(i);
                    }
                }
            } else {
                const pageNum = parseInt(part);
                if (!isNaN(pageNum)) {
                    pages.push(pageNum);
                }
            }
        }

        return [...new Set(pages)].sort((a, b) => a - b);
    };

    const getPagesToSplit = (): number[] => {
        if (!uploadedPdf) return [];

        switch (splitSettings.splitMethod) {
            case 'range':
                if (splitSettings.pageRanges.trim()) {
                    return parsePageRanges(splitSettings.pageRanges);
                }
                return Array.from(selectedPages).sort((a, b) => a - b);

            case 'individual':
                return Array.from(selectedPages).sort((a, b) => a - b);

            case 'every':
                const pages: number[] = [];
                for (let i = 1; i <= uploadedPdf.pages.length; i += splitSettings.everyNPages) {
                    pages.push(i);
                }
                return pages;

            case 'between-cards':
                return Array.from(selectedPages).sort((a, b) => a - b);

            default:
                return Array.from(selectedPages).sort((a, b) => a - b);
        }
    };

    const handleSplit = async () => {
        if (!uploadedPdf) {
            toast({
                title: 'No PDF to split',
                description: 'Please upload a PDF file first',
                variant: "destructive",
            });
            return;
        }

        const pagesToSplit = getPagesToSplit();
        if (pagesToSplit.length === 0) {
            toast({
                title: 'No pages selected',
                description: 'Please select pages to split',
                variant: "destructive",
            });
            return;
        }

        setIsProcessing(true);

        try {
            const requestBody = {
                file_id: uploadedPdf.fileId,
                tasks: {
                    split: {
                        options: {
                            split_method: splitSettings.splitMethod,
                            page_ranges: splitSettings.pageRanges,
                            every_n_pages: splitSettings.everyNPages,
                            output_filename: splitSettings.outputFileName,
                            selected_pages: Array.from(selectedPages)
                        }
                    }
                }
            };

            const response = await fetch('http://localhost:5000/api/pdf_tools/split-pdf', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.success) {
                setDownloadUrl(result.download_url);
                toast({
                    title: 'PDF split successfully',
                    description: 'Your PDF has been split successfully',
                    variant: "default",
                });
            } else {
                throw new Error(result.message || 'Failed to split PDF');
            }
        } catch (error) {
            console.error('Error splitting PDF:', error);
            toast({
                title: 'Split failed',
                description: error instanceof Error ? error.message : 'Please try again or contact support.',
                variant: "destructive",
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDownload = () => {
        if (downloadUrl) {
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `${splitSettings.outputFileName}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const resetSplit = () => {
        setUploadedPdf(null);
        setDownloadUrl(null);
        setSelectedPages(new Set());
        setSplitPosition(0);
        setIsSplitBetweenCards(false);
        setSplitSettings({
            splitMethod: 'range',
            pageRanges: '',
            everyNPages: 2,
            outputFileName: 'split'
        });
    };

    const pagesToSplit = getPagesToSplit();

    // Split Between Cards Component
    const SplitBetweenCardsComponent = () => {
        if (!uploadedPdf || !isSplitBetweenCards) return null;

        const firstGroup = uploadedPdf.pages.slice(0, splitPosition);
        const secondGroup = uploadedPdf.pages.slice(splitPosition);

        return (
            <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Split Between Cards ({uploadedPdf.pages.length} pages)
                    </h2>
                    <div className="flex items-center gap-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setIsSplitBetweenCards(false)}
                        >
                            Exit Split Mode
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

                {/* Split Position Control */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                        <Label className="text-sm font-medium text-gray-700">Split Position:</Label>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSplitPosition(Math.max(0, splitPosition - 1))}
                                disabled={splitPosition <= 0}
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                            <span className="text-sm font-medium text-gray-900 min-w-[60px] text-center">
                                {splitPosition}
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSplitPosition(Math.min(uploadedPdf.pages.length, splitPosition + 1))}
                                disabled={splitPosition >= uploadedPdf.pages.length}
                            >
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        </div>
                        <span className="text-sm text-gray-500">
                            (Split after page {splitPosition})
                        </span>
                    </div>
                </div>

                {/* Two Column Layout with Split Line */}
                <div className="relative">
                    {/* Split Line */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-px bg-blue-400 border-l-2 border-dashed border-blue-400 z-10"></div>

                    {/* Scissors Icon */}
                    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
                        <Button
                            variant="secondary"
                            size="icon"
                            onClick={handleScissorsClick}
                            disabled={isProcessing}
                            className="w-12 h-12 rounded-full bg-blue-500 hover:bg-blue-600 text-white shadow-lg"
                        >
                            <Scissors className="w-6 h-6" />
                        </Button>
                    </div>

                    {/* Two Columns */}
                    <div className="grid grid-cols-2 gap-8">
                        {/* First Group */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                                First Part ({firstGroup.length} pages)
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                {firstGroup.map((page) => (
                                    <div
                                        key={page.id}
                                        className="relative group bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border-2 border-transparent"
                                    >
                                        {/* Page Number Badge */}
                                        <div className="absolute top-2 left-2 z-10">
                                            <span className="bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                                {page.pageNumber}
                                            </span>
                                        </div>

                                        {/* PDF Preview */}
                                        <div className="p-3 pt-8">
                                            <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center mb-2 overflow-hidden relative">
                                                {showPreview && page.previewUrl ? (
                                                    <img
                                                        src={page.previewUrl}
                                                        alt={`Page ${page.pageNumber}`}
                                                        className="w-full h-full object-contain transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center text-center">
                                                        <FileText className="w-6 h-6 text-gray-400 mb-1" />
                                                        <span className="text-xs text-gray-500">Page {page.pageNumber}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Page Info */}
                                            <div className="text-center">
                                                <p className="text-xs text-gray-500">
                                                    Page {page.pageNumber}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Second Group */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
                                Second Part ({secondGroup.length} pages)
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                {secondGroup.map((page) => (
                                    <div
                                        key={page.id}
                                        className="relative group bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border-2 border-transparent"
                                    >
                                        {/* Page Number Badge */}
                                        <div className="absolute top-2 left-2 z-10">
                                            <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                                                {page.pageNumber}
                                            </span>
                                        </div>

                                        {/* PDF Preview */}
                                        <div className="p-3 pt-8">
                                            <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center mb-2 overflow-hidden relative">
                                                {showPreview && page.previewUrl ? (
                                                    <img
                                                        src={page.previewUrl}
                                                        alt={`Page ${page.pageNumber}`}
                                                        className="w-full h-full object-contain transition-transform duration-300"
                                                    />
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center text-center">
                                                        <FileText className="w-6 h-6 text-gray-400 mb-1" />
                                                        <span className="text-xs text-gray-500">Page {page.pageNumber}</span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Page Info */}
                                            <div className="text-center">
                                                <p className="text-xs text-gray-500">
                                                    Page {page.pageNumber}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Instructions */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                        💡 <strong>Tip:</strong> Adjust the split position using the arrows above, then click the scissors icon to split the PDF into two separate files.
                    </p>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-background">
            {!uploadedPdf && (
                <SEOHead
                    title="Split PDF"
                    description="Split PDF documents into multiple files by page ranges, extract specific pages, or split every N pages with customizable options."
                />
            )}
            <Header />

            <main>
                <div className="container px-4">
                    <Breadcrumb items={[{ label: "Tools" }, { label: "Split PDF" }]} />
                </div>

                <section className="py-16 bg-gradient-subtle">
                    <div className="container px-4">
                        <div className="max-w-7xl mx-auto">

                            {!uploadedPdf ? (
                                <ConsistentFileUpload
                                    onFilesSelected={handleFilesSelected}
                                    acceptedFileTypes=".pdf"
                                    allowMultiple={false}
                                />
                            ) : isSplitBetweenCards ? (
                                <SplitBetweenCardsComponent />
                            ) : (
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
                                                        onClick={handleSplitBetweenCards}
                                                        className="bg-blue-500 hover:bg-blue-600 text-white"
                                                    >
                                                        <Scissors className="w-4 h-4 mr-2" />
                                                        Split Between Cards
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

                                            {/* PDF Pages Grid - 4 cards per line */}
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                                {uploadedPdf.pages.map((page) => (
                                                    <div
                                                        key={page.id}
                                                        className={`relative group bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border-2 ${selectedPages.has(page.pageNumber)
                                                            ? 'border-secondary'
                                                            : 'border-transparent'
                                                            }`}
                                                    >
                                                        {/* Page Number Badge */}
                                                        <div className="absolute top-2 left-2 z-10">
                                                            <span className="bg-secondary text-secondary-foreground text-xs font-bold px-2 py-1 rounded-full">
                                                                {page.pageNumber}
                                                            </span>
                                                        </div>

                                                        {/* Selection Checkbox */}
                                                        <div className="absolute top-2 right-2 z-10">
                                                            <Checkbox
                                                                checked={selectedPages.has(page.pageNumber)}
                                                                onCheckedChange={(checked) =>
                                                                    handlePageSelection(page.pageNumber, checked as boolean)
                                                                }
                                                                className="bg-white"
                                                            />
                                                        </div>

                                                        {/* PDF Preview */}
                                                        <div className="p-4 pt-8">
                                                            <div className="aspect-[3/4] bg-gray-100 rounded-lg flex items-center justify-center mb-3 overflow-hidden relative">
                                                                {showPreview && page.previewUrl ? (
                                                                    <img
                                                                        src={page.previewUrl}
                                                                        alt={`Page ${page.pageNumber}`}
                                                                        className="w-full h-full object-contain transition-transform duration-300"
                                                                    />
                                                                ) : (
                                                                    <div className="flex flex-col items-center justify-center text-center">
                                                                        <FileText className="w-8 h-8 text-gray-400 mb-2" />
                                                                        <span className="text-xs text-gray-500">Page {page.pageNumber}</span>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Page Info */}
                                                            <div className="text-center">
                                                                <p className="text-xs text-gray-500">
                                                                    Page {page.pageNumber} of {page.totalPages}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Instructions */}
                                            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                                                <p className="text-sm text-gray-600">
                                                    💡 <strong>Tip:</strong> Select pages you want to split. Use the selection controls above for quick selection options. Try the "Split Between Cards" feature for visual splitting!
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

                                            {/* Split Method */}
                                            <div className="mb-6">
                                                <Label className="text-sm font-medium text-gray-700 mb-3 block">Split Method</Label>
                                                <Select
                                                    value={splitSettings.splitMethod}
                                                    onValueChange={(value: 'range' | 'individual' | 'every' | 'between-cards') =>
                                                        setSplitSettings(prev => ({ ...prev, splitMethod: value }))
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select split method" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="range">Page Ranges</SelectItem>
                                                        <SelectItem value="individual">Individual Pages</SelectItem>
                                                        <SelectItem value="every">Every N Pages</SelectItem>
                                                        <SelectItem value="between-cards">Split Between Cards</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            {/* Page Ranges Input */}
                                            {splitSettings.splitMethod === 'range' && (
                                                <div className="mb-6">
                                                    <Label className="text-sm font-medium text-gray-700 mb-2 block">Page Ranges</Label>
                                                    <Input
                                                        value={splitSettings.pageRanges}
                                                        onChange={(e) => setSplitSettings(prev => ({ ...prev, pageRanges: e.target.value }))}
                                                        placeholder="e.g., 1-3,5,7-9"
                                                        className="w-full"
                                                    />
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Use format: 1-3,5,7-9 (pages 1-3, page 5, pages 7-9)
                                                    </p>
                                                </div>
                                            )}

                                            {/* Every N Pages */}
                                            {splitSettings.splitMethod === 'every' && (
                                                <div className="mb-6">
                                                    <Label className="text-sm font-medium text-gray-700 mb-2 block">Split Every N Pages</Label>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        value={splitSettings.everyNPages}
                                                        onChange={(e) => setSplitSettings(prev => ({ ...prev, everyNPages: parseInt(e.target.value) || 2 }))}
                                                        className="w-full"
                                                    />
                                                </div>
                                            )}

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
                                                    <div>Method: {splitSettings.splitMethod}</div>
                                                    <div>Pages to split: {pagesToSplit.length}</div>
                                                    {pagesToSplit.length > 0 && (
                                                        <div>Pages: {pagesToSplit.join(', ')}</div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="space-y-3">
                                                <Button
                                                    onClick={handleSplit}
                                                    disabled={isProcessing || pagesToSplit.length === 0}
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
                            )}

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

export default PdfSplit;