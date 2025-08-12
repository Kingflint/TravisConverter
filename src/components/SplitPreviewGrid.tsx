import React from 'react';
import { BASE_URL } from '@/services/backendConversionService';
import { PdfCard } from '@/components/ui/pdf-card';
import { PdfPage } from '@/utils/PdfFileManager';

interface SplitPreviewGridProps {
    splitPreview: Array<{ id: string, pages: PdfPage[], title: string }>;
    onPageSelectionChange: (key: string, isSelected: boolean) => void;
    onPageRotate: (key: string, rotation: number) => void;
    onPageDuplicate: (key: string, index: number) => void;
    onPageDelete: (key: string) => void;
    onPageZoom: (key: string) => void;
}

export const SplitPreviewGrid: React.FC<SplitPreviewGridProps> = ({
    splitPreview,
    onPageSelectionChange,
    onPageRotate,
    onPageDuplicate,
    onPageDelete,
    onPageZoom,
}) => {
    if (splitPreview.length === 0) {
        return (
            <div className="text-center py-12">
                <div className="text-gray-500">
                    <p className="text-lg font-medium">No split preview available</p>
                    <p className="text-sm">Upload PDF files and select a split mode to see preview</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {splitPreview.map((splitDoc) => (
                <div key={splitDoc.id} className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">{splitDoc.title}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {splitDoc.pages.map((page, index) => (
                            <PdfCard
                                key={page.key}
                                id={page.key}
                                title={page.fileName}
                                previewUrl={page.previewUrl.startsWith('http') ? page.previewUrl : `${BASE_URL}${page.previewUrl}`}
                                pageNumber={page.pageNumber}
                                totalPages={page.totalPages}
                                isSelected={page.isSelected}
                                onSelectionChange={(isSelected) => onPageSelectionChange(page.key, isSelected)}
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
                </div>
            ))}
        </div>
    );
};

export default SplitPreviewGrid;
