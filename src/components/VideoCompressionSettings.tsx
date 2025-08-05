import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useWidthSync } from "@/hooks/useWidthSync";

interface VideoCompressionSettingsProps {
  settings: any;
  onSettingsChange: (settings: any) => void;
}

export const VideoCompressionSettings = ({ settings, onSettingsChange }: VideoCompressionSettingsProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { ref } = useWidthSync('video-compression-settings', isOpen);

  const updateSetting = (key: string, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full max-w-4xl mx-auto mt-6">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          Advanced settings (optional)
          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-4">
        <div ref={ref} className="border rounded-lg p-6 bg-card">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4">Advanced Compression Settings</h3>
          </div>
          
          <div className="space-y-6">
            {/* Video Quality Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="video-codec">Video Codec</Label>
                <Select value={settings.videoCodec || 'h264'} onValueChange={(value) => updateSetting('videoCodec', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select video codec" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="h264">H.264 (MP4)</SelectItem>
                    <SelectItem value="h265">H.265 (HEVC)</SelectItem>
                    <SelectItem value="vp8">VP8 (WebM)</SelectItem>
                    <SelectItem value="vp9">VP9 (WebM)</SelectItem>
                    <SelectItem value="av1">AV1</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resolution">Resolution</Label>
                <Select value={settings.resolution || '1920x1080'} onValueChange={(value) => updateSetting('resolution', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select resolution" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="640x480">640x480 (SD)</SelectItem>
                    <SelectItem value="1280x720">1280x720 (HD)</SelectItem>
                    <SelectItem value="1920x1080">1920x1080 (Full HD)</SelectItem>
                    <SelectItem value="2560x1440">2560x1440 (QHD)</SelectItem>
                    <SelectItem value="3840x2160">3840x2160 (4K)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Bitrate and Quality */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Video Bitrate: {settings.videoBitrate || 2000} kbps</Label>
                <Slider
                  value={[settings.videoBitrate || 2000]}
                  onValueChange={(value) => updateSetting('videoBitrate', value[0])}
                  max={20000}
                  min={500}
                  step={100}
                  className="w-full"
                />
                <p className="text-sm text-muted-foreground">
                  Higher bitrate means better quality but larger file size
                </p>
              </div>

              <div className="space-y-2">
                <Label>Compression Level: {settings.compressionLevel || 23}</Label>
                <Slider
                  value={[settings.compressionLevel || 23]}
                  onValueChange={(value) => updateSetting('compressionLevel', value[0])}
                  max={51}
                  min={0}
                  step={1}
                  className="w-full"
                />
                <p className="text-sm text-muted-foreground">
                  Lower values = better quality, higher values = smaller file size (CRF scale)
                </p>
              </div>
            </div>

            {/* Frame Rate */}
            <div className="space-y-2">
              <Label htmlFor="frame-rate">Frame Rate (FPS)</Label>
              <Select value={settings.frameRate || 'original'} onValueChange={(value) => updateSetting('frameRate', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select frame rate" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="original">Keep Original</SelectItem>
                  <SelectItem value="24">24 FPS</SelectItem>
                  <SelectItem value="25">25 FPS</SelectItem>
                  <SelectItem value="30">30 FPS</SelectItem>
                  <SelectItem value="60">60 FPS</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Audio Settings */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="remove-audio"
                  checked={settings.removeAudio || false}
                  onCheckedChange={(checked) => updateSetting('removeAudio', checked)}
                />
                <Label htmlFor="remove-audio">Remove Audio Track</Label>
              </div>

              {!settings.removeAudio && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="audio-codec">Audio Codec</Label>
                    <Select value={settings.audioCodec || 'aac'} onValueChange={(value) => updateSetting('audioCodec', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select audio codec" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="aac">AAC</SelectItem>
                        <SelectItem value="mp3">MP3</SelectItem>
                        <SelectItem value="opus">Opus</SelectItem>
                        <SelectItem value="vorbis">Vorbis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Audio Bitrate: {settings.audioBitrate || 128} kbps</Label>
                    <Slider
                      value={[settings.audioBitrate || 128]}
                      onValueChange={(value) => updateSetting('audioBitrate', value[0])}
                      max={320}
                      min={64}
                      step={32}
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Advanced Options */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="two-pass"
                  checked={settings.twoPassEncoding || false}
                  onCheckedChange={(checked) => updateSetting('twoPassEncoding', checked)}
                />
                <Label htmlFor="two-pass">Two-Pass Encoding</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Slower encoding but better quality and more predictable file size
              </p>

              <div className="flex items-center space-x-2">
                <Switch
                  id="optimize-web"
                  checked={settings.optimizeForWeb || false}
                  onCheckedChange={(checked) => updateSetting('optimizeForWeb', checked)}
                />
                <Label htmlFor="optimize-web">Optimize for Web Playback</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Move metadata to the beginning of the file for faster streaming
              </p>
            </div>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}; 