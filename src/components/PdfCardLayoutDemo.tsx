import React, { useState } from 'react';
import { PdfCard } from '@/components/ui/pdf-card';
import {
    PdfCardLayout,
    PdfCardLayoutCompact,
    PdfCardLayoutWide,
    PdfCardLayoutMobile,
    PdfCardContainer,
    PdfCardLayoutSkeleton,
    PdfCardLayoutEmpty
} from '@/components/ui/pdf-card-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
    Grid,
    Grid3X3,
    LayoutGrid,
    Smartphone,
    Monitor,
    Settings,
    FileText,
    Plus,
    Loader2,
    RotateCw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const PdfCardLayoutDemo = () => {
    const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
    const [layoutType, setLayoutType] = useState<'default' | 'compact' | 'wide' | 'mobile'>('default');
    const [columns, setColumns] = useState<1 | 2 | 3 | 4 | 5 | 6>(4);
    const [gap, setGap] = useState<'sm' | 'md' | 'lg' | 'xl'>('md');
    const [padding, setPadding] = useState<'none' | 'sm' | 'md' | 'lg'>('md');
    const [showGridLines, setShowGridLines] = useState(false);
    const [animateOnLoad, setAnimateOnLoad] = useState(true);
    const [showSkeleton, setShowSkeleton] = useState(false);
    const [showEmpty, setShowEmpty] = useState(false);
    const [showRotationIcon, setShowRotationIcon] = useState(true);
    const [imageRotations, setImageRotations] = useState<Record<string, number>>({});
    const { toast } = useToast();

    // Sample data for demonstration
    const samplePdfPages = [
        {
            id: '1',
            title: 'Document Cover',
            previewUrl: 'https://via.placeholder.com/300x400/4F46E5/FFFFFF?text=Cover',
            pageNumber: 1,
            totalPages: 8,
        },
        {
            id: '2',
            title: 'Table of Contents',
            previewUrl: 'https://via.placeholder.com/300x400/10B981/FFFFFF?text=TOC',
            pageNumber: 2,
            totalPages: 8,
        },
        {
            id: '3',
            title: 'Introduction',
            previewUrl: 'https://via.placeholder.com/300x400/F59E0B/FFFFFF?text=Intro',
            pageNumber: 3,
            totalPages: 8,
        },
        {
            id: '4',
            title: 'Main Content',
            previewUrl: 'https://via.placeholder.com/300x400/EF4444/FFFFFF?text=Content',
            pageNumber: 4,
            totalPages: 8,
        },
        {
            id: '5',
            title: 'Chapter 1',
            previewUrl: 'https://via.placeholder.com/300x400/8B5CF6/FFFFFF?text=Ch1',
            pageNumber: 5,
            totalPages: 8,
        },
        {
            id: '6',
            title: 'Chapter 2',
            previewUrl: 'https://via.placeholder.com/300x400/EC4899/FFFFFF?text=Ch2',
            pageNumber: 6,
            totalPages: 8,
        },
        {
            id: '7',
            title: 'Appendix',
            previewUrl: 'https://via.placeholder.com/300x400/14B8A6/FFFFFF?text=App',
            pageNumber: 7,
            totalPages: 8,
        },
        {
            id: '8',
            title: 'References',
            previewUrl: 'https://via.placeholder.com/300x400/6366F1/FFFFFF?text=Refs',
            pageNumber: 8,
            totalPages: 8,
        },
    ];

    const handleSelectionChange = (id: string, isSelected: boolean) => {
        const newSelected = new Set(selectedCards);
        if (isSelected) {
            newSelected.add(id);
        } else {
            newSelected.delete(id);
        }
        setSelectedCards(newSelected);
    };

    const handleZoom = (id: string) => {
        toast({
            title: 'Zoom Action',
            description: `Zooming in on page ${id}`,
        });
    };

    const handleRotate = (id: string) => {
        toast({
            title: 'Rotate Action',
            description: `Rotating page ${id}`,
        });
    };

    const handleImageRotate = (id: string, rotation: number) => {
        setImageRotations(prev => ({
            ...prev,
            [id]: rotation
        }));
        toast({
            title: 'Image Rotated',
            description: `Page ${id} rotated to ${rotation}°`,
        });
    };

    const handleSelectAll = () => {
        setSelectedCards(new Set(samplePdfPages.map(page => page.id)));
    };

    const handleSelectNone = () => {
        setSelectedCards(new Set());
    };

    const resetAllRotations = () => {
        setImageRotations({});
        toast({
            title: 'Rotations Reset',
            description: 'All image rotations have been reset to 0°',
        });
    };

    const renderLayout = () => {
        if (showSkeleton) {
            return <PdfCardLayoutSkeleton count={8} columns={columns} />;
        }

        if (showEmpty) {
            return (
                <PdfCardLayoutEmpty
                    title="No PDF pages available"
                    description="Upload a PDF document to see pages here."
                    icon={<FileText className="w-12 h-12" />}
                    action={
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Upload PDF
                        </Button>
                    }
                />
            );
        }

        const cards = samplePdfPages.map((page) => (
            <PdfCard
                key={page.id}
                id={page.id}
                title={page.title}
                previewUrl={page.previewUrl}
                pageNumber={page.pageNumber}
                totalPages={page.totalPages}
                isSelected={selectedCards.has(page.id)}
                onSelectionChange={(isSelected) => handleSelectionChange(page.id, isSelected)}
                onZoom={() => handleZoom(page.id)}
                onRotate={() => handleRotate(page.id)}
                showRotationIcon={showRotationIcon}
                imageRotation={imageRotations[page.id] || 0}
                onImageRotate={(rotation) => handleImageRotate(page.id, rotation)}
                showDeleteIcon={false}
            />
        ));

        switch (layoutType) {
            case 'compact':
                return <PdfCardLayoutCompact>{cards}</PdfCardLayoutCompact>;
            case 'wide':
                return <PdfCardLayoutWide>{cards}</PdfCardLayoutWide>;
            case 'mobile':
                return <PdfCardLayoutMobile>{cards}</PdfCardLayoutMobile>;
            default:
                return (
                    <PdfCardLayout
                        columns={columns}
                        gap={gap}
                        padding={padding}
                        showGridLines={showGridLines}
                        animateOnLoad={animateOnLoad}
                    >
                        {cards}
                    </PdfCardLayout>
                );
        }
    };

    return (
        <div className="container mx-auto p-6 space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold text-gray-900">PDF Card Layout Component Demo</h1>
                <p className="text-gray-600 max-w-3xl mx-auto">
                    A flexible, responsive grid layout component for organizing PDF cards with customizable columns, gaps, padding, animations, and image rotation features.
                </p>
                <div className="flex justify-center gap-4">
                    <Button onClick={handleSelectAll} variant="outline">
                        Select All
                    </Button>
                    <Button onClick={handleSelectNone} variant="outline">
                        Select None
                    </Button>
                    <Button onClick={resetAllRotations} variant="outline">
                        <RotateCw className="w-4 h-4 mr-2" />
                        Reset Rotations
                    </Button>
                    <Badge variant="secondary">
                        Selected: {selectedCards.size} of {samplePdfPages.length}
                    </Badge>
                </div>
            </div>

            {/* Controls */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Layout Controls
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Layout Type */}
                        <div className="space-y-2">
                            <Label>Layout Type</Label>
                            <Select value={layoutType} onValueChange={(value: any) => setLayoutType(value)}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="default">
                                        <div className="flex items-center gap-2">
                                            <Grid className="w-4 h-4" />
                                            Default
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="compact">
                                        <div className="flex items-center gap-2">
                                            <Grid3X3 className="w-4 h-4" />
                                            Compact
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="wide">
                                        <div className="flex items-center gap-2">
                                            <Monitor className="w-4 h-4" />
                                            Wide
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="mobile">
                                        <div className="flex items-center gap-2">
                                            <Smartphone className="w-4 h-4" />
                                            Mobile
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Columns */}
                        <div className="space-y-2">
                            <Label>Columns</Label>
                            <Select
                                value={columns.toString()}
                                onValueChange={(value) => setColumns(parseInt(value) as any)}
                                disabled={layoutType !== 'default'}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[1, 2, 3, 4, 5, 6].map(num => (
                                        <SelectItem key={num} value={num.toString()}>
                                            {num} {num === 1 ? 'Column' : 'Columns'}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Gap */}
                        <div className="space-y-2">
                            <Label>Gap</Label>
                            <Select
                                value={gap}
                                onValueChange={(value: any) => setGap(value)}
                                disabled={layoutType !== 'default'}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sm">Small</SelectItem>
                                    <SelectItem value="md">Medium</SelectItem>
                                    <SelectItem value="lg">Large</SelectItem>
                                    <SelectItem value="xl">Extra Large</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Padding */}
                        <div className="space-y-2">
                            <Label>Padding</Label>
                            <Select
                                value={padding}
                                onValueChange={(value: any) => setPadding(value)}
                                disabled={layoutType !== 'default'}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    <SelectItem value="sm">Small</SelectItem>
                                    <SelectItem value="md">Medium</SelectItem>
                                    <SelectItem value="lg">Large</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Toggle Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="grid-lines"
                                checked={showGridLines}
                                onCheckedChange={setShowGridLines}
                                disabled={layoutType !== 'default'}
                            />
                            <Label htmlFor="grid-lines">Show Grid Lines</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="animate"
                                checked={animateOnLoad}
                                onCheckedChange={setAnimateOnLoad}
                            />
                            <Label htmlFor="animate">Animate on Load</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="rotation-icon"
                                checked={showRotationIcon}
                                onCheckedChange={setShowRotationIcon}
                            />
                            <Label htmlFor="rotation-icon">Show Rotation Icon</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Switch
                                id="skeleton"
                                checked={showSkeleton}
                                onCheckedChange={setShowSkeleton}
                            />
                            <Label htmlFor="skeleton">Show Skeleton</Label>
                        </div>
                    </div>

                    {/* Demo Controls */}
                    <div className="flex gap-4 mt-6">
                        <Button
                            variant="outline"
                            onClick={() => setShowEmpty(!showEmpty)}
                            disabled={showSkeleton}
                        >
                            {showEmpty ? 'Show Cards' : 'Show Empty State'}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowSkeleton(true);
                                setTimeout(() => setShowSkeleton(false), 2000);
                            }}
                            disabled={showEmpty}
                        >
                            <Loader2 className="w-4 h-4 mr-2" />
                            Test Loading
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Layout Demo */}
            <PdfCardContainer
                title="PDF Card Layout Demo"
                description="Interactive demonstration of the PDF card layout component with different configurations and image rotation features."
                showHeader={true}
            >
                {renderLayout()}
            </PdfCardContainer>

            {/* Instructions */}
            <Card>
                <CardHeader>
                    <CardTitle>How to Use</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-2">Layout Configuration</h4>
                            <p className="text-sm text-gray-600">
                                Use the controls above to customize the layout type, columns, gaps, and padding.
                                Different layout types (Default, Compact, Wide, Mobile) provide pre-configured settings.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Image Rotation</h4>
                            <p className="text-sm text-gray-600">
                                Enable "Show Rotation Icon" to display rotation buttons on hover. Click the rotation icon
                                in the center of each card to rotate the preview image by 90° increments. Use "Reset Rotations"
                                to clear all rotation states.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Interactive Features</h4>
                            <p className="text-sm text-gray-600">
                                Hover over cards to see the floating toolbox and rotation icon. Select cards using checkboxes
                                and perform bulk operations with the action buttons.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Features */}
            <Card>
                <CardHeader>
                    <CardTitle>Component Features</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <h4 className="font-semibold">Responsive Design</h4>
                            <p className="text-sm text-gray-600">
                                Automatically adapts to different screen sizes with responsive breakpoints.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Flexible Configuration</h4>
                            <p className="text-sm text-gray-600">
                                Customize columns, gaps, padding, and animations to match your design needs.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Pre-built Variants</h4>
                            <p className="text-sm text-gray-600">
                                Compact, wide, and mobile layouts for common use cases.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Image Rotation</h4>
                            <p className="text-sm text-gray-600">
                                Click-to-rotate functionality with smooth transitions and state persistence.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Loading States</h4>
                            <p className="text-sm text-gray-600">
                                Built-in skeleton loading component for better UX.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Empty States</h4>
                            <p className="text-sm text-gray-600">
                                Customizable empty state component with actions.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default PdfCardLayoutDemo;
