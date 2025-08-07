import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Settings, Info, RotateCcw, ChevronDown } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';

export interface ExtractionOptions {
    extractionMethod: 'all' | 'odd' | 'even' | 'manual' | 'range';
    mergeOutput: boolean;
    compressionLevel: 'none' | 'low' | 'medium' | 'high';
    pageRange?: string;
    selectedPages?: number[];
}

interface ExtractionControlsProps {
    options: ExtractionOptions;
    onOptionsChange: (options: ExtractionOptions) => void;
    totalPages?: number;
    selectedPageCount?: number;
    className?: string;
}

const ExtractionControls: React.FC<ExtractionControlsProps> = ({
    options,
    onOptionsChange,
    totalPages = 0,
    selectedPageCount = 0,
    className = ''
}) => {
    const [isOpen, setIsOpen] = useState(true);

    const handleExtractionMethodChange = (method: string) => {
        onOptionsChange({
            ...options,
            extractionMethod: method as ExtractionOptions['extractionMethod']
        });
    };

    const handleMergeOutputChange = (checked: boolean) => {
        onOptionsChange({
            ...options,
            mergeOutput: checked
        });
    };

    const handleCompressionLevelChange = (level: string) => {
        onOptionsChange({
            ...options,
            compressionLevel: level as ExtractionOptions['compressionLevel']
        });
    };

    const handleResetAll = () => {
        onOptionsChange({
            extractionMethod: 'all',
            mergeOutput: false,
            compressionLevel: 'none'
        });
    };

    const getExtractionMethodLabel = (method: string) => {
        switch (method) {
            case 'all': return 'Extract All Pages';
            case 'odd': return 'Extract Odd Pages';
            case 'even': return 'Extract Even Pages';
            case 'manual': return 'Manual Selection';
            case 'range': return 'Page Range';
            default: return 'Extract All Pages';
        }
    };

    const getCompressionLevelLabel = (level: string) => {
        switch (level) {
            case 'none': return 'No Compression';
            case 'low': return 'Low Compression';
            case 'medium': return 'Medium Compression';
            case 'high': return 'High Compression';
            default: return 'No Compression';
        }
    };

    const getOutputFileCount = () => {
        if (options.mergeOutput) return 1;

        switch (options.extractionMethod) {
            case 'all': return totalPages;
            case 'odd': return Math.ceil(totalPages / 2);
            case 'even': return Math.floor(totalPages / 2);
            case 'manual': return selectedPageCount;
            case 'range': return selectedPageCount;
            default: return totalPages;
        }
    };

    return (
        <div className={`space-y-4 ${className}`}>
            {/* Extract Pages Section */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                        <Settings className="w-4 h-4" />
                        Extract Pages
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Extraction Method</Label>
                        <Select value={options.extractionMethod} onValueChange={handleExtractionMethodChange}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select extraction method" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Extract All Pages</SelectItem>
                                <SelectItem value="odd">Extract Odd Pages</SelectItem>
                                <SelectItem value="even">Extract Even Pages</SelectItem>
                                <SelectItem value="manual">Manual Selection</SelectItem>
                                <SelectItem value="range">Page Range</SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                            Select which pages to extract using quick options, such as All, Odd, or Even pages.
                            You can also click thumbnails to choose pages manually.
                        </p>
                    </div>

                    {/* Information Banner */}
                    <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <Info className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-red-800">
                            <p className="font-medium">Selected pages will be converted into separate PDF files.</p>
                            <p className="mt-1">
                                <Badge variant="secondary" className="bg-red-100 text-red-800">
                                    {getOutputFileCount()} PDF{getOutputFileCount() !== 1 ? 's' : ''} will be created
                                </Badge>
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Merge (Optional) Section */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                        <Settings className="w-4 h-4" />
                        Merge (Optional)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Merge Output Files</Label>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="merge-output"
                                checked={options.mergeOutput}
                                onCheckedChange={handleMergeOutputChange}
                            />
                            <Label htmlFor="merge-output" className="text-sm font-normal">
                                Merge all files into one PDF
                            </Label>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Enable this option to combine all uploaded and modified files into a single PDF upon export.
                            If unchecked, each file will be exported separately.
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Compress (Optional) Section */}
            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base font-medium">
                        <Settings className="w-4 h-4" />
                        Compress (Optional)
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Compression level</Label>
                        <Select value={options.compressionLevel} onValueChange={handleCompressionLevelChange}>
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select compression level" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="none">No Compression</SelectItem>
                                <SelectItem value="low">Low Compression</SelectItem>
                                <SelectItem value="medium">Medium Compression</SelectItem>
                                <SelectItem value="high">High Compression</SelectItem>
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                            Select the desired compression level: No Compression for original quality, High for maximum
                            compression and smaller size, Medium for a balance between quality and size, or Low for
                            minimal compression and higher quality.
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* Bottom Controls */}
            <div className="flex justify-end gap-2 pt-4">
                <Button
                    variant="outline"
                    onClick={handleResetAll}
                    className="border-red-500 text-red-600 hover:bg-red-50"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset all options
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            className="border-red-500 text-red-600 hover:bg-red-50"
                        >
                            <ChevronDown className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={handleResetAll}>
                            Reset to defaults
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Save as preset
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            Load preset
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
};

export default ExtractionControls;
