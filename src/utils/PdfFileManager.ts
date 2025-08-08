export interface PdfPage {
    key: string;
    id: string;
    file: File;
    fileName: string;
    fileId: string;
    size: string;
    pageNumber: number;
    totalPages: number;
    previewUrl: string;
    order: number;
    isEncrypted?: boolean;
    password?: string;
    rotation: number;
    previewData?: string; // Base64 image data for preview
    isSelected: boolean;
}

export interface MergeSettings {
    pageSelection: 'all' | 'manual' | 'even' | 'odd' | 'none';
    outputFileName: string;
}

export interface SplitSettings {
    splitMode: 'manual' | 'page_range' | 'fixed_pages' | 'odd_even' | 'split_half' | 'extract_all';
    outputFileName: string;
    // For page range mode
    pageRanges?: Array<{ start: number; end: number }>;
    // For fixed pages mode
    pagesPerFile?: number;
    // For manual mode
    selectedPages?: number[];
}

export interface PdfFile {
    id: string;
    fileName: string;
    size: string;
    pages: PdfPage[];
    fileId: string;
    curPages?: number[];
    selectedPages?: number[];
    rotationPages?: number[];
    isUploading?: boolean;
    isProcessing?: boolean;
}

export interface PdfProcessingOptions {
    selectedPages?: Set<number>;
    outputFileName?: string;
    password?: string;
    quality?: 'low' | 'medium' | 'high';
    format?: 'pdf' | 'jpg' | 'png';
}

export interface PdfProcessingResult {
    success: boolean;
    message: string;
    downloadUrl?: string;
    outputFileName?: string;
    processedPages?: number;
    error?: string;
}

export class PdfFileManager {
    private pdfFiles: Map<string, PdfFile> = new Map();
    private processingQueue: string[] = [];
    private isProcessing: boolean = false;

    constructor() {
        this.pdfFiles = new Map();
        this.processingQueue = [];
        this.isProcessing = false;
    }

    /**
     * Add a new PDF file to the manager
     */
    public addPdfFile(pdfFile: PdfFile): void {
        this.pdfFiles.set(pdfFile.id, pdfFile);
    }

    /**
     * Get a PDF file by ID
     */
    public getPdfFile(id: string): PdfFile | undefined {
        return this.pdfFiles.get(id);
    }

    /**
     * Remove a PDF file from the manager
     */
    public removePdfFile(id: string): boolean {
        return this.pdfFiles.delete(id);
    }

    /**
     * Get all PDF files
     */
    public getAllPdfFiles(): PdfFile[] {
        return Array.from(this.pdfFiles.values());
    }

    /**
     * Get total number of PDF files
     */
    public getTotalFiles(): number {
        return this.pdfFiles.size;
    }

    /**
     * Get total number of pages across all PDF files
     */
    public getTotalPages(): number {
        let total = 0;
        this.pdfFiles.forEach(pdfFile => {
            total += pdfFile.pages.length;
        });
        return total;
    }

    /**
     * Get selected pages from a specific PDF file
     */
    public getSelectedPages(pdfId: string): PdfPage[] {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return [];

        return pdfFile.pages.filter(page => page.isSelected);
    }

    /**
     * Get all selected pages across all PDF files
     */
    public getAllSelectedPages(): PdfPage[] {
        const selectedPages: PdfPage[] = [];
        this.pdfFiles.forEach(pdfFile => {
            selectedPages.push(...pdfFile.pages.filter(page => page.isSelected));
        });
        return selectedPages;
    }

    /**
     * Select a specific page
     */
    public selectPage(pdfId: string, pageNumber: number, isSelected: boolean = true): boolean {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return false;

        const page = pdfFile.pages.find(p => p.pageNumber === pageNumber);
        if (page) {
            page.isSelected = isSelected;
            return true;
        }
        return false;
    }

    /**
     * Select all pages in a PDF file
     */
    public selectAllPages(pdfId: string): boolean {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return false;

        pdfFile.pages.forEach(page => {
            page.isSelected = true;
        });
        return true;
    }

    /**
     * Deselect all pages in a PDF file
     */
    public deselectAllPages(pdfId: string): boolean {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return false;

        pdfFile.pages.forEach(page => {
            page.isSelected = false;
        });
        return true;
    }

    /**
     * Select even pages in a PDF file
     */
    public selectEvenPages(pdfId: string): boolean {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return false;

        pdfFile.pages.forEach(page => {
            page.isSelected = page.pageNumber % 2 === 0;
        });
        return true;
    }

    /**
     * Select odd pages in a PDF file
     */
    public selectOddPages(pdfId: string): boolean {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return false;

        pdfFile.pages.forEach(page => {
            page.isSelected = page.pageNumber % 2 === 1;
        });
        return true;
    }

    /**
     * Select pages by range
     */
    public selectPageRange(pdfId: string, startPage: number, endPage: number): boolean {
        const pdfFile = this.pdfFiles.get(pdfId);
        if (!pdfFile) return false;

        pdfFile.pages.forEach(page => {
            page.isSelected = page.pageNumber >= startPage && page.pageNumber <= endPage;
        });
        return true;
    }

    /**
     * Get page count for a specific PDF file
     */
    public getPageCount(pdfId: string): number {
        const pdfFile = this.pdfFiles.get(pdfId);
        return pdfFile ? pdfFile.pages.length : 0;
    }

    /**
     * Get file size in a readable format
     */
    public static formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Validate PDF file
     */
    public static validatePdfFile(file: File): { isValid: boolean; error?: string } {
        // Check file type
        if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
            return { isValid: false, error: 'File is not a valid PDF' };
        }

        // Check file size (50MB limit)
        const maxSize = 50 * 1024 * 1024;
        if (file.size > maxSize) {
            return { isValid: false, error: 'File size exceeds 50MB limit' };
        }

        return { isValid: true };
    }

    /**
     * Create a new PDF file object
     */
    public static createPdfFile(
        id: string,
        fileName: string,
        size: number,
        pages: PdfPage[],
        fileId: string,
        curPages?: number[],
        selectedPages?: number[],
        rotationPages?: number[]
    ): PdfFile {
        return {
            id,
            fileName,
            size: this.formatFileSize(size),
            pages,
            fileId,
            curPages: curPages || pages.map(page => page.pageNumber),
            selectedPages: selectedPages || [],
            rotationPages: rotationPages || []
        };
    }

    /**
     * Create page objects from page data
     */
    public static createPages(
        file: File,
        fileName: string,
        size: string,
        totalPages: number,
        previewUrls: string[],
        selectedPages: Set<number> = new Set(),
        fileId?: string
    ): PdfPage[] {
        const pages: PdfPage[] = [];

        for (let i = 1; i <= totalPages; i++) {
            pages.push({
                key: `page_${i}_${Date.now()}`,
                id: `page_${i}`,
                file,
                fileName,
                size,
                fileId: fileId || `file_${Date.now()}`,
                pageNumber: i,
                totalPages,
                previewUrl: previewUrls[i - 1] || '',
                order: i,
                rotation: 0,
                isSelected: selectedPages.has(i)
            });
        }

        return pages;
    }

    /**
     * Add file to processing queue
     */
    public addToProcessingQueue(pdfId: string): void {
        if (!this.processingQueue.includes(pdfId)) {
            this.processingQueue.push(pdfId);
        }
    }

    /**
     * Remove file from processing queue
     */
    public removeFromProcessingQueue(pdfId: string): void {
        const index = this.processingQueue.indexOf(pdfId);
        if (index > -1) {
            this.processingQueue.splice(index, 1);
        }
    }

    /**
     * Get processing queue
     */
    public getProcessingQueue(): string[] {
        return [...this.processingQueue];
    }

    /**
     * Check if file is in processing queue
     */
    public isInProcessingQueue(pdfId: string): boolean {
        return this.processingQueue.includes(pdfId);
    }

    /**
     * Set processing status
     */
    public setProcessingStatus(isProcessing: boolean): void {
        this.isProcessing = isProcessing;
    }

    /**
     * Get processing status
     */
    public getProcessingStatus(): boolean {
        return this.isProcessing;
    }

    /**
     * Clear all data
     */
    public clear(): void {
        this.pdfFiles.clear();
        this.processingQueue = [];
        this.isProcessing = false;
    }

    /**
     * Export data for persistence
     */
    public exportData(): string {
        return JSON.stringify({
            pdfFiles: Array.from(this.pdfFiles.entries()),
            processingQueue: this.processingQueue,
            isProcessing: this.isProcessing
        });
    }

    /**
     * Import data from persistence
     */
    public importData(data: string): boolean {
        try {
            const parsed = JSON.parse(data);
            this.pdfFiles = new Map(parsed.pdfFiles);
            this.processingQueue = parsed.processingQueue;
            this.isProcessing = parsed.isProcessing;
            return true;
        } catch (error) {
            console.error('Failed to import PDF file manager data:', error);
            return false;
        }
    }
}

export default PdfFileManager;
