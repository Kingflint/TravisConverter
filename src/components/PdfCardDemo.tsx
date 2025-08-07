import React, { useState } from 'react';
import { PdfCard } from '@/components/ui/pdf-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

const PdfCardDemo = () => {
    const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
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
            totalPages: 5,
        },
        {
            id: '2',
            title: 'Table of Contents',
            previewUrl: 'https://via.placeholder.com/300x400/10B981/FFFFFF?text=TOC',
            pageNumber: 2,
            totalPages: 5,
        },
        {
            id: '3',
            title: 'Introduction',
            previewUrl: 'https://via.placeholder.com/300x400/F59E0B/FFFFFF?text=Intro',
            pageNumber: 3,
            totalPages: 5,
        },
        {
            id: '4',
            title: 'Main Content',
            previewUrl: 'https://via.placeholder.com/300x400/EF4444/FFFFFF?text=Content',
            pageNumber: 4,
            totalPages: 5,
        },
        {
            id: '5',
            title: 'References',
            previewUrl: 'https://via.placeholder.com/300x400/8B5CF6/FFFFFF?text=Refs',
            pageNumber: 5,
            totalPages: 5,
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

    return (
        <div className="container mx-auto p-6 space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
                <h1 className="text-3xl font-bold text-gray-900">PDF Card Component Demo</h1>
                <p className="text-gray-600 max-w-2xl mx-auto">
                    A reusable rounded rectangle UI component for PDF tools with selection, preview, floating toolbox, and image rotation features.
                </p>
                <div className="flex justify-center gap-4">
                    <Button onClick={handleSelectAll} variant="outline">
                        Select All
                    </Button>
                    <Button onClick={handleSelectNone} variant="outline">
                        Select None
                    </Button>
                    <Button onClick={resetAllRotations} variant="outline">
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
                    <CardTitle>Component Controls</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center space-x-2">
                        <Switch
                            id="rotation-icon"
                            checked={showRotationIcon}
                            onCheckedChange={setShowRotationIcon}
                        />
                        <Label htmlFor="rotation-icon">Show Rotation Icon Overlay</Label>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                        When enabled, hover over cards to see the rotation icon in the center. Click it to rotate the preview image.
                    </p>
                </CardContent>
            </Card>

            {/* PDF Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {samplePdfPages.map((page) => (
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
                ))}
            </div>

            {/* Instructions */}
            <Card>
                <CardHeader>
                    <CardTitle>How to Use</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div>
                            <h4 className="font-semibold mb-2">Selection</h4>
                            <p className="text-sm text-gray-600">
                                Click the checkbox in the top-left corner of each card to select/deselect pages.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Toolbox Actions</h4>
                            <p className="text-sm text-gray-600">
                                Hover over cards to see the floating toolbox with zoom and rotate buttons in the top-right corner.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Image Rotation</h4>
                            <p className="text-sm text-gray-600">
                                When rotation icon overlay is enabled, hover over cards to see a rotation button in the center.
                                Click it to rotate the preview image by 90° increments. The rotation state is maintained per card.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Bulk Actions</h4>
                            <p className="text-sm text-gray-600">
                                Use the "Select All", "Select None", and "Reset Rotations" buttons to perform bulk operations.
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
                            <h4 className="font-semibold">Visual Selection</h4>
                            <p className="text-sm text-gray-600">
                                Checkbox selection with visual feedback and bulk selection options.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Floating Toolbox</h4>
                            <p className="text-sm text-gray-600">
                                Hover-activated toolbox with zoom and rotate actions.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Image Rotation</h4>
                            <p className="text-sm text-gray-600">
                                Click-to-rotate functionality with smooth transitions and state persistence.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Responsive Design</h4>
                            <p className="text-sm text-gray-600">
                                Adapts to different screen sizes with responsive grid layouts.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Smooth Animations</h4>
                            <p className="text-sm text-gray-600">
                                Hover effects, transitions, and loading states for enhanced UX.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <h4 className="font-semibold">Customizable</h4>
                            <p className="text-sm text-gray-600">
                                Configurable options for showing/hiding features and custom styling.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default PdfCardDemo; 