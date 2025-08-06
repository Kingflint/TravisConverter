import React, { useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { ZoomIn, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PdfCardProps {
    id: string;
    title: string;
    previewUrl?: string;
    pageNumber?: number;
    totalPages?: number;
    isSelected?: boolean;
    onSelectionChange?: (isSelected: boolean) => void;
    onZoom?: () => void;
    onRotate?: () => void;
    className?: string;
    showPageNumber?: boolean;
    showToolbox?: boolean;
}

export const PdfCard: React.FC<PdfCardProps> = ({
    id,
    title,
    previewUrl,
    pageNumber,
    totalPages,
    isSelected = false,
    onSelectionChange,
    onZoom,
    onRotate,
    className,
    showPageNumber = true,
    showToolbox = true,
}) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            className={cn(
                "relative group rounded-xl shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200 overflow-hidden",
                isSelected ? "bg-red-50" : "bg-white",
                className
            )}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Selection Checkbox - Top Left */}
            {onSelectionChange && (
                <div className="absolute top-3 left-3 z-20">
                    <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => onSelectionChange(checked as boolean)}
                        className="bg-white/90 backdrop-blur-sm border-gray-300 hover:border-blue-500 w-5 h-5"
                    />
                </div>
            )}

            {/* Floating Toolbox - Top Right (on hover) */}
            {showToolbox && isHovered && (
                <div className="absolute top-2 right-3 z-30 flex gap-1">
                    {onZoom && (
                        <Button
                            variant="secondary"
                            size="icon"
                            className="w-8 h-8 bg-white/90 backdrop-blur-sm hover:bg-white shadow-md border border-gray-200"
                            onClick={(e) => {
                                e.stopPropagation();
                                onZoom();
                            }}
                        >
                            <ZoomIn className="w-4 h-4 text-gray-700" />
                        </Button>
                    )}
                    {onRotate && (
                        <Button
                            variant="secondary"
                            size="icon"
                            className="w-8 h-8 bg-white/90 backdrop-blur-sm hover:bg-white shadow-md border border-gray-200"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRotate();
                            }}
                        >
                            <RotateCw className="w-4 h-4 text-gray-700" />
                        </Button>
                    )}
                </div>
            )}

            {/* Preview Image Container */}
            <div className="p-4 pt-12">
                <div className="aspect-[3/4] bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden relative group">
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt={title}
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center p-4">
                            <div className="w-12 h-16 bg-gray-200 rounded-lg flex items-center justify-center mb-2">
                                <svg
                                    className="w-6 h-6 text-gray-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                </svg>
                            </div>
                            <span className="text-xs text-gray-500">{title}</span>
                        </div>
                    )}
                </div>

                {/* Title and Page Number - Left and Right */}
                <div className="mt-3">
                    <div className="flex items-center justify-between bg-red-50 rounded-lg px-3 py-2 border border-red-200">
                        <h3 className="text-sm font-medium text-red-900 truncate flex-1">
                            {title}
                        </h3>
                        {pageNumber && (
                            <span className="text-xs text-red-700 font-medium ml-2 flex-shrink-0">
                                {pageNumber}{totalPages && `/${totalPages}`}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PdfCard; 