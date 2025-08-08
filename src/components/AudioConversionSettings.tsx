import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useWidthSync } from "@/hooks/useWidthSync";
import { Separator } from "@/components/ui/separator";
import { TimeField } from "@/components/ui/time-field";

interface AudioConversionPayload {
  tasks: {
    import: { operation: string };
    convert: {
      operation: string;
      input: string;
      input_format: string;
      output_format: string;
      options: {
        audio_codec: string;
        audio_filter_volume: number;
        audio_filter_fade_in: boolean;
        audio_filter_fade_out: boolean;
        audio_filter_reverse: boolean;
        cut_start: string;
        cut_end: string;
      };
    };
    "export-url": {
      operation: string;
      input: string[];
    };
  };
}

interface AudioConversionSettingsProps {
  inputFormat?: string;
  outputFormat?: string;
  onApply?: (payload: any) => void;
  showApply?: boolean;
  showHeader?: boolean;
}

export const AudioConversionSettings: React.FC<AudioConversionSettingsProps> = ({
  inputFormat = "mp3",
  outputFormat = "wav",
  onApply,
  showApply = true,
  showHeader = true
}) => {
  const { ref } = useWidthSync('audio-conversion-settings', true);
  const [audioCodec, setAudioCodec] = useState("auto");
  const [volume, setVolume] = useState([100]);
  const [fadeIn, setFadeIn] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [trimStart, setTrimStart] = useState("00:00:00.00");
  const [trimEnd, setTrimEnd] = useState("00:00:00.00");

  const audioCodecs = [
    { value: "auto", label: "Auto" },
    { value: "aac", label: "AAC" },
    { value: "libopus", label: "Libopus" },
    { value: "libvorbis", label: "Libvorbis" },
    { value: "mp2", label: "MP2" },
    { value: "mp3", label: "MP3" },
    { value: "he-aac-v1", label: "High-Efficiency AAC V1" },
    { value: "he-aac-v2", label: "High-Efficiency AAC V2" },
    { value: "fdk-aac", label: "Fraunhofer FDK AAC" },
    { value: "ac3", label: "AC3" },
    { value: "dts", label: "DTS" },
    { value: "copy", label: "Copy" }
  ];

  const validateTimeFormat = (time: string) => {
    const timeRegex = /^(\d{2}):(\d{2}):(\d{2})\.(\d{2})$/;
    return timeRegex.test(time);
  };

  const buildPayload = (): AudioConversionPayload => {
    return {
      tasks: {
        import: { operation: "import/upload" },
        convert: {
          operation: "convert",
          input: "import",
          input_format: inputFormat,
          output_format: outputFormat,
          options: {
            audio_codec: audioCodec,
            audio_filter_volume: volume[0],
            audio_filter_fade_in: fadeIn,
            audio_filter_fade_out: fadeOut,
            audio_filter_reverse: reverse,
            cut_start: trimStart,
            cut_end: trimEnd
          }
        },
        "export-url": {
          operation: "export/url",
          input: ["convert"]
        }
      }
    };
  };

  const handleApply = () => {
    const payload = buildPayload();
    console.log("Audio Conversion Payload:", JSON.stringify(payload, null, 2));
    onApply?.(payload);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card ref={ref} className="w-full">
        {showHeader && (
          <CardHeader>
            <CardTitle>Audio Conversion Settings</CardTitle>
          </CardHeader>
        )}
        <CardContent className="space-y-6">
          {/* Audio Codec */}
          <div className="space-y-2">
            <Label htmlFor="audio-codec">Audio Codec</Label>
            <Select value={audioCodec} onValueChange={setAudioCodec}>
              <SelectTrigger>
                <SelectValue placeholder="Select audio codec" />
              </SelectTrigger>
              <SelectContent>
                {audioCodecs.map((codec) => (
                  <SelectItem key={codec.value} value={codec.value}>
                    {codec.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Volume Control */}
          <div className="space-y-3">
            <Label>Adjust Volume: {volume[0]}%</Label>
            <Slider
              value={volume}
              onValueChange={setVolume}
              max={200}
              min={0}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>0%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
          </div>

          <Separator />

          {/* Audio Effects */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Audio Effects</Label>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="fade-in" 
                checked={fadeIn} 
                onCheckedChange={(checked) => setFadeIn(checked === true)}
              />
              <Label htmlFor="fade-in">Fade In Audio</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="fade-out" 
                checked={fadeOut} 
                onCheckedChange={(checked) => setFadeOut(checked === true)}
              />
              <Label htmlFor="fade-out">Fade Out Audio</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="reverse" 
                checked={reverse} 
                onCheckedChange={(checked) => setReverse(checked === true)}
              />
              <Label htmlFor="reverse">Reverse Audio</Label>
            </div>
          </div>

          <Separator />

          {/* Trim Settings */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Trim Settings</Label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="trim-start">Trim Start (HH:MM:SS.MS)</Label>
                <TimeField
                  id="trim-start"
                  value={trimStart}
                  onChange={setTrimStart}
                  placeholder="00:00:00.00"
                />
                {!validateTimeFormat(trimStart) && trimStart !== "00:00:00.00" && (
                  <p className="text-sm text-destructive">Invalid time format</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="trim-end">Trim End (HH:MM:SS.MS)</Label>
                <TimeField
                  id="trim-end"
                  value={trimEnd}
                  onChange={setTrimEnd}
                  placeholder="00:00:00.00"
                />
                {!validateTimeFormat(trimEnd) && trimEnd !== "00:00:00.00" && (
                  <p className="text-sm text-destructive">Invalid time format</p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Apply Button */}
          {showApply && (
            <Button onClick={handleApply} className="w-full">
              Apply Audio Settings
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
};