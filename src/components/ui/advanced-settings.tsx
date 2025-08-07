import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronUp, ChevronDown, Settings, ChevronDown as ChevronDownIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AdvancedSettingsProps {
    className?: string;
    onApplyToAll?: (settings: AdvancedSettingsData) => void;
    defaultSettings?: Partial<AdvancedSettingsData>;
}

export interface AdvancedSettingsData {
    resizeOutput: string;
    password: string;
}

export const AdvancedSettings: React.FC<AdvancedSettingsProps> = ({
    className,
    onApplyToAll,
    defaultSettings = {}
}) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [settings, setSettings] = useState<AdvancedSettingsData>({
        resizeOutput: defaultSettings.resizeOutput || 'Keep original size',
        password: defaultSettings.password || ''
    });

    const handleSettingChange = (key: keyof AdvancedSettingsData, value: string) => {
        setSettings(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const handleApplyToAll = () => {
        onApplyToAll?.(settings);
    };

    return (
        <div className={cn("bg-white rounded-lg shadow-md border border-gray-200", className)}>
            {/* Header */}
            <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-gray-600" />
                    <h3 className="text-lg font-semibold text-gray-900">
                        Advanced settings (optional)
                    </h3>
                </div>
                {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-600" />
                ) : (
                    <ChevronDown className="w-5 h-5 text-gray-600" />
                )}
            </div>

            {/* Content */}
            {isExpanded && (
                <div className="px-4 pb-4 space-y-6">
                    {/* Image Options Section */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-4">
                            <Settings className="w-4 h-4 text-gray-600" />
                            <h4 className="font-medium text-gray-900">Image Options</h4>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <Label htmlFor="resize-output" className="text-sm font-medium text-gray-700">
                                    Resize Output Image
                                </Label>
                                <Select
                                    value={settings.resizeOutput}
                                    onValueChange={(value) => handleSettingChange('resizeOutput', value)}
                                >
                                    <SelectTrigger className="mt-1">
                                        <SelectValue />
                                        <ChevronDownIcon className="w-4 h-4 text-gray-400" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Keep original size">Keep original size</SelectItem>
                                        <SelectItem value="Resize to width">Resize to width</SelectItem>
                                        <SelectItem value="Resize to height">Resize to height</SelectItem>
                                        <SelectItem value="Resize to fit">Resize to fit</SelectItem>
                                        <SelectItem value="Resize to fill">Resize to fill</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-gray-500 mt-1">
                                    Choose a method if you want to resize the output image.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Document Options Section */}
                    <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-4">
                            <Settings className="w-4 h-4 text-gray-600" />
                            <h4 className="font-medium text-gray-900">Document Options</h4>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                                    Password (optional)
                                </Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={settings.password}
                                    onChange={(e) => handleSettingChange('password', e.target.value)}
                                    placeholder="Enter password"
                                    className="mt-1"
                                    maxLength={255}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Password to open the source file (Maximum 255 characters).
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Apply to All Files Button */}
                    <div className="flex justify-end">
                        <Button
                            onClick={handleApplyToAll}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                        >
                            <span>Apply to All Files</span>
                            <div className="w-px h-4 bg-white/20"></div>
                            <ChevronDownIcon className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdvancedSettings; 