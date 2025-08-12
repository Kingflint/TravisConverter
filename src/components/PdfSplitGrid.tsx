import React from 'react';
import { BASE_URL } from '@/services/backendConversionService';
import { PdfCard } from '@/components/ui/pdf-card';
import { PdfFile } from '@/utils/PdfFileManager';

interface PdfSplitGridProps {
    pdfFile: PdfFile;
    onPageSelectionChange: (key: string, isSelected: boolean) => void;
    onPageRotate: (key: string, rotation: number) => void;
    onPageDuplicate: (key: string, index: number) => void;
    onPageDelete: (key: string) => void;
    onPageZoom: (key: string) => void;
}

export const PdfSplitGrid: React.FC<PdfSplitGridProps> = ({
    pdfFile,
    onPageSelectionChange,
    onPageRotate,
    onPageDuplicate,
    onPageDelete,
    onPageZoom,
}) => {
    const allPages = pdfFile.pages;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {allPages.map((page, index) => (
                <PdfCard
                    key={page.key}
                    id={page.key}
                    title={page.fileName}
                    previewUrl={page.previewUrl.startsWith('http') ? page.previewUrl : `${BASE_URL}${page.previewUrl}`}
                    pageNumber={page.pageNumber}
                    totalPages={page.totalPages}
                    isSelected={page.isSelected}
                    onSelectionChange={(isSelected) =>
                        onPageSelectionChange(page.key, isSelected)
                    }
                    onZoom={() => onPageZoom(page.key)}
                    onRotate={() => onPageRotate(page.key, (page.rotation || 0) + 90)}
                    onDuplicate={() => onPageDuplicate(page.key, index)}
                    onDelete={() => onPageDelete(page.key)}
                    showToolbox={true}
                    showRotationIcon={false}
                    showDeleteIcon={true}
                    imageRotation={page.rotation || 0}
                    onImageRotate={(rotation) => onPageRotate(page.key, rotation)}
                    className="h-full"
                />
            ))}
        </div>
    );
};

export default PdfSplitGrid;
