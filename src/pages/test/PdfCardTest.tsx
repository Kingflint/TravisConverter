import React, { useState } from 'react';
import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { SEOHead } from '@/components/SEOHead';
import { Footer } from "@/components/Footer";
import { PdfCard } from '@/components/ui/pdf-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
    ZoomIn,
    RotateCw,
    Eye,
    EyeOff,
    Settings,
    Palette,
    CheckSquare,
    Square
} from 'lucide-react';

const PdfCardTest = () => {
    const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
    const [showPreview, setShowPreview] = useState(true);
    const [showPageNumbers, setShowPageNumbers] = useState(true);
    const [showToolbox, setShowToolbox] = useState(true);
    const [gridColumns, setGridColumns] = useState('4');
    const [customBorderColor, setCustomBorderColor] = useState('blue');
    const [zoomLevel, setZoomLevel] = useState<Record<string, number>>({});
    const [rotation, setRotation] = useState<Record<string, number>>({});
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
            previewUrl: 'https://via.placeholder.com/300x400/8B5CF6/FFFFFF?text=Chapter+1',
            pageNumber: 5,
            totalPages: 8,
        },
        {
            id: '6',
            title: 'Chapter 2',
            previewUrl: 'https://via.placeholder.com/300x400/EC4899/FFFFFF?text=Chapter+2',
            pageNumber: 6,
            totalPages: 8,
        },
        {
            id: '7',
            title: 'References',
            previewUrl: 'https://via.placeholder.com/300x400/14B8A6/FFFFFF?text=Refs',
            pageNumber: 7,
            totalPages: 8,
        },
        {
            id: '8',
            title: 'Index',
            previewUrl: 'https://via.placeholder.com/300x400/6366F1/FFFFFF?text=Index',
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
        const currentZoom = zoomLevel[id] || 1;
        const newZoom = currentZoom >= 2 ? 1 : currentZoom + 0.5;
        setZoomLevel(prev => ({ ...prev, [id]: newZoom }));

        toast({
            title: "Zoom Action",
            description: `Zoom level: ${newZoom}x for page ${id}`,
        });
    };

    const handleRotate = (id: string) => {
        const currentRotation = rotation[id] || 0;
        const newRotation = (currentRotation + 90) % 360;
        setRotation(prev => ({ ...prev, [id]: newRotation }));

        toast({
            title: "Rotate Action",
            description: `Rotated ${newRotation}° for page ${id}`,
        });
    };

    const handleSelectAll = () => {
        setSelectedCards(new Set(samplePdfPages.map(page => page.id)));
    };

    const handleSelectNone = () => {
        setSelectedCards(new Set());
    };

    const handleSelectEven = () => {
        const evenPages = samplePdfPages
            .filter(page => page.pageNumber % 2 === 0)
            .map(page => page.id);
        setSelectedCards(new Set(evenPages));
    };

    const handleSelectOdd = () => {
        const oddPages = samplePdfPages
            .filter(page => page.pageNumber % 2 === 1)
            .map(page => page.id);
        setSelectedCards(new Set(oddPages));
    };

    const getGridClass = () => {
        switch (gridColumns) {
            case '1': return 'grid-cols-1';
            case '2': return 'grid-cols-1 sm:grid-cols-2';
            case '3': return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
            case '4': return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
            case '5': return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5';
            case '6': return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6';
            default: return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';
        }
    };

    const getBorderColorClass = () => {
        switch (customBorderColor) {
            case 'blue': return 'border-blue-200 hover:border-blue-400';
            case 'green': return 'border-green-200 hover:border-green-400';
            case 'purple': return 'border-purple-200 hover:border-purple-400';
            case 'red': return 'border-red-200 hover:border-red-400';
            case 'yellow': return 'border-yellow-200 hover:border-yellow-400';
            default: return 'border-gray-200 hover:border-gray-400';
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <SEOHead
                title="PDF Card Component Test"
                description="Test and explore the PDF Card component with various configurations and interactive features."
            />
            <Header />

            <main>
                <div className="container px-4">
                    <Breadcrumb items={[{ label: "Test" }, { label: "PDF Card Component" }]} />
                </div>

                <section className="py-16 bg-gradient-subtle">
                    <div className="container px-4">
                        <div className="max-w-7xl mx-auto">
                            {/* Header */}
                            <div className="text-center mb-12">
                                <h1 className="text-4xl md:text-5xl font-bold mb-6">PDF Card Component Test</h1>
                                <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                                    Interactive test page for the PDF Card component. Explore different configurations,
                                    test selection functionality, and see the floating toolbox in action.
                                </p>
                            </div>

                            <Tabs defaultValue="demo" className="space-y-6">
                                <TabsList className="grid w-full grid-cols-3">
                                    <TabsTrigger value="demo">Demo</TabsTrigger>
                                    <TabsTrigger value="settings">Settings</TabsTrigger>
                                    <TabsTrigger value="documentation">Documentation</TabsTrigger>
                                </TabsList>

                                <TabsContent value="demo" className="space-y-6">
                                    {/* Controls */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2">
                                                <Settings className="w-5 h-5" />
                                                Interactive Controls
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                <div className="flex items-center space-x-2">
                                                    <Switch
                                                        checked={showPreview}
                                                        onCheckedChange={setShowPreview}
                                                    />
                                                    <Label className="flex items-center gap-2">
                                                        {showPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                                        Show Preview
                                                    </Label>
                                                </div>

                                                <div className="flex items-center space-x-2">
                                                    <Switch
                                                        checked={showPageNumbers}
                                                        onCheckedChange={setShowPageNumbers}
                                                    />
                                                    <Label>Show Page Numbers</Label>
                                                </div>

                                                <div className="flex items-center space-x-2">
                                                    <Switch
                                                        checked={showToolbox}
                                                        onCheckedChange={setShowToolbox}
                                                    />
                                                    <Label>Show Toolbox</Label>
                                                </div>

                                                <div className="flex items-center space-x-2">
                                                    <Badge variant="secondary">
                                                        Selected: {selectedCards.size} of {samplePdfPages.length}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2 mt-4">
                                                <Button onClick={handleSelectAll} variant="outline" size="sm">
                                                    <CheckSquare className="w-4 h-4 mr-2" />
                                                    Select All
                                                </Button>
                                                <Button onClick={handleSelectNone} variant="outline" size="sm">
                                                    <Square className="w-4 h-4 mr-2" />
                                                    Select None
                                                </Button>
                                                <Button onClick={handleSelectEven} variant="outline" size="sm">
                                                    Select Even
                                                </Button>
                                                <Button onClick={handleSelectOdd} variant="outline" size="sm">
                                                    Select Odd
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* PDF Cards Grid */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>PDF Cards Demo</CardTitle>
                                            <p className="text-sm text-muted-foreground">
                                                Hover over cards to see the floating toolbox. Click checkboxes to select pages.
                                            </p>
                                        </CardHeader>
                                        <CardContent>
                                            <div className={`grid ${getGridClass()} gap-4`}>
                                                {samplePdfPages.map((page) => (
                                                    <PdfCard
                                                        key={page.id}
                                                        id={page.id}
                                                        title={page.title}
                                                        previewUrl={showPreview ? page.previewUrl : undefined}
                                                        pageNumber={showPageNumbers ? page.pageNumber : undefined}
                                                        totalPages={showPageNumbers ? page.totalPages : undefined}
                                                        isSelected={selectedCards.has(page.id)}
                                                        onSelectionChange={(isSelected) => handleSelectionChange(page.id, isSelected)}
                                                        onZoom={showToolbox ? () => handleZoom(page.id) : undefined}
                                                        onRotate={showToolbox ? () => handleRotate(page.id) : undefined}
                                                        showPageNumber={showPageNumbers}
                                                        showToolbox={showToolbox}
                                                        showRotationIcon={false}
                                                        showDeleteIcon={false}
                                                        className={getBorderColorClass()}
                                                    />
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>

                                <TabsContent value="settings" className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        {/* Display Settings */}
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Eye className="w-5 h-5" />
                                                    Display Settings
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label>Grid Columns</Label>
                                                    <Select value={gridColumns} onValueChange={setGridColumns}>
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="1">1 Column</SelectItem>
                                                            <SelectItem value="2">2 Columns</SelectItem>
                                                            <SelectItem value="3">3 Columns</SelectItem>
                                                            <SelectItem value="4">4 Columns (Default)</SelectItem>
                                                            <SelectItem value="5">5 Columns</SelectItem>
                                                            <SelectItem value="6">6 Columns</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>

                                                <div className="space-y-2">
                                                    <Label>Border Color</Label>
                                                    <Select value={customBorderColor} onValueChange={setCustomBorderColor}>
                                                        <SelectTrigger>
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="blue">Blue</SelectItem>
                                                            <SelectItem value="green">Green</SelectItem>
                                                            <SelectItem value="purple">Purple</SelectItem>
                                                            <SelectItem value="red">Red</SelectItem>
                                                            <SelectItem value="yellow">Yellow</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </CardContent>
                                        </Card>

                                        {/* Component Features */}
                                        <Card>
                                            <CardHeader>
                                                <CardTitle className="flex items-center gap-2">
                                                    <Palette className="w-5 h-5" />
                                                    Component Features
                                                </CardTitle>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <h4 className="font-semibold">Core Features</h4>
                                                        <ul className="text-sm text-muted-foreground space-y-1">
                                                            <li>• Rounded rectangle card with subtle shadow</li>
                                                            <li>• Checkbox for selection in top-left corner</li>
                                                            <li>• Preview image with 3:4 aspect ratio</li>
                                                            <li>• Title text below the image</li>
                                                            <li>• Page number badge in top-right corner</li>
                                                        </ul>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <h4 className="font-semibold">Interactive Features</h4>
                                                        <ul className="text-sm text-muted-foreground space-y-1">
                                                            <li>• Floating toolbox on hover</li>
                                                            <li>• Zoom in icon with hover effects</li>
                                                            <li>• Rotate icon with hover effects</li>
                                                            <li>• Selection state with visual feedback</li>
                                                            <li>• Responsive design</li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </TabsContent>

                                <TabsContent value="documentation" className="space-y-6">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Component Props</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="border-b">
                                                            <th className="text-left p-2">Prop</th>
                                                            <th className="text-left p-2">Type</th>
                                                            <th className="text-left p-2">Default</th>
                                                            <th className="text-left p-2">Description</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">id</td>
                                                            <td className="p-2">string</td>
                                                            <td className="p-2">-</td>
                                                            <td className="p-2">Unique identifier for the card</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">title</td>
                                                            <td className="p-2">string</td>
                                                            <td className="p-2">-</td>
                                                            <td className="p-2">Title text displayed below the image</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">previewUrl</td>
                                                            <td className="p-2">string?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">URL for the preview image</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">pageNumber</td>
                                                            <td className="p-2">number?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">Page number to display in badge</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">totalPages</td>
                                                            <td className="p-2">number?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">Total pages for display (e.g., "1/5")</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">isSelected</td>
                                                            <td className="p-2">boolean</td>
                                                            <td className="p-2">false</td>
                                                            <td className="p-2">Whether the card is selected</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">onSelectionChange</td>
                                                            <td className="p-2">function?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">Callback when selection changes</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">onZoom</td>
                                                            <td className="p-2">function?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">Callback when zoom button is clicked</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">onRotate</td>
                                                            <td className="p-2">function?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">Callback when rotate button is clicked</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">className</td>
                                                            <td className="p-2">string?</td>
                                                            <td className="p-2">undefined</td>
                                                            <td className="p-2">Additional CSS classes</td>
                                                        </tr>
                                                        <tr className="border-b">
                                                            <td className="p-2 font-mono">showPageNumber</td>
                                                            <td className="p-2">boolean</td>
                                                            <td className="p-2">true</td>
                                                            <td className="p-2">Whether to show the page number badge</td>
                                                        </tr>
                                                        <tr>
                                                            <td className="p-2 font-mono">showToolbox</td>
                                                            <td className="p-2">boolean</td>
                                                            <td className="p-2">true</td>
                                                            <td className="p-2">Whether to show the floating toolbox</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </TabsContent>
                            </Tabs>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default PdfCardTest; 