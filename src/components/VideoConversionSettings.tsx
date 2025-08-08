import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload } from "lucide-react";
import { useWidthSync } from "@/hooks/useWidthSync";
import { TimeField } from "@/components/ui/time-field";

interface VideoConversionPayload {
  tasks: {
    import: { operation: string };
    convert: {
      operation: string;
      input: string;
      input_format: string;
      output_format: string;
      options: {
        video_codec: string;
        adjust_video_settings: string;
        video_filter_flip: string;
        video_filter_rotate: string;
        video_fps: string;
        audio_codec: string;
        audio_filter_volume: number;
        audio_filter_fade_in: boolean;
        audio_filter_fade_out: boolean;
        video_audio_remove: boolean;
        subtitle_add: string;
        subtitle_mode: string;
        cut_start: string;
        cut_end: string;
        video_crop_width?: number;
        video_crop_height?: number;
        video_crop_x?: number;
        video_crop_y?: number;
      };
    };
    "export-url": {
      operation: string;
      input: string[];
    };
  };
}

interface VideoConversionSettingsProps {
  inputFormat?: string;
  outputFormat?: string;
  onApply?: (payload: VideoConversionPayload) => void;
  showApply?: boolean;
  showHeader?: boolean;
}

export const VideoConversionSettings = ({ 
  inputFormat = "mp4", 
  outputFormat = "mov",
  onApply,
  showApply = true,
  showHeader = true
}: VideoConversionSettingsProps) => {
  const { ref } = useWidthSync('video-conversion-settings', true);
  // Video Options
  const [videoCodec, setVideoCodec] = useState("auto");
  const [resizeVideo, setResizeVideo] = useState("no-change");
  const [frameRate, setFrameRate] = useState("no-change");
  const [rotate, setRotate] = useState("none");
  const [flip, setFlip] = useState("no-change");

  // Audio Options
  const [audioCodec, setAudioCodec] = useState("auto");
  const [volume, setVolume] = useState([100]);
  const [fadeIn, setFadeIn] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [removeAudio, setRemoveAudio] = useState(false);

  // Subtitle Settings
  const [addSubtitle, setAddSubtitle] = useState("upload");
  const [subtitleMode, setSubtitleMode] = useState("hard");
  const [subtitleFile, setSubtitleFile] = useState<File | null>(null);

  // Trim Settings
  const [trimStart, setTrimStart] = useState("00:00:00.00");
  const [trimEnd, setTrimEnd] = useState("00:00:00.00");

  // Resolution Settings
  const [resolution, setResolution] = useState("");

  // Crop Settings
  const [cropWidth, setCropWidth] = useState("");
  const [cropHeight, setCropHeight] = useState("");
  const [cropX, setCropX] = useState("");
  const [cropY, setCropY] = useState("");

  const videoCodecs = [
    { value: "auto", label: "Auto" },
    { value: "vp9", label: "VP9" },
    { value: "h264", label: "H.264" },
    { value: "copy", label: "Copy" }
  ];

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

  const resizeOptions = [
    { value: "no-change", label: "No change" },
    { value: "change-resolution", label: "Change Resolution" },
    { value: "change-aspect-ratio", label: "Change Aspect Ratio" },
    { value: "fit", label: "Fit" },
    { value: "max", label: "Max" },
    { value: "crop", label: "Crop" },
    { value: "scale", label: "Scale" },
    { value: "pad", label: "Pad" }
  ];

  const frameRateOptions = [
    { value: "no-change", label: "No change" },
    { value: "1", label: "1 fps" },
    { value: "2", label: "2 fps" },
    { value: "5", label: "5 fps" },
    { value: "10", label: "10 fps" },
    { value: "12", label: "12 fps" },
    { value: "15", label: "15 fps" },
    { value: "20", label: "20 fps" },
    { value: "23.976", label: "23.976 fps (NTSC)" },
    { value: "25", label: "25 fps (PAL)" },
    { value: "29.97", label: "29.97 fps (NTSC)" },
    { value: "50", label: "50 fps (PAL)" },
    { value: "59.94", label: "59.94 fps (NTSC)" }
  ];

  const rotateOptions = [
    { value: "none", label: "None" },
    { value: "90", label: "90°" },
    { value: "180", label: "180°" },
    { value: "270", label: "270°" }
  ];

  const flipOptions = [
    { value: "no-change", label: "No change" },
    { value: "horizontal", label: "Flip horizontally" },
    { value: "vertical", label: "Flip vertically" }
  ];

  const subtitleAddOptions = [
    { value: "upload", label: "Upload" },
    { value: "none", label: "None" },
    { value: "copy", label: "Copy" }
  ];

  const subtitleModeOptions = [
    { value: "hard", label: "Hard" },
    { value: "soft", label: "Soft" }
  ];

  const validateTimeFormat = (time: string) => {
    const timeRegex = /^(\d{2}):(\d{2}):(\d{2})\.(\d{2})$/;
    return timeRegex.test(time);
  };

  const buildPayload = (): VideoConversionPayload => {
    const options: any = {
      video_codec: videoCodec,
      adjust_video_settings: resizeVideo,
      video_filter_flip: flip,
      video_filter_rotate: rotate,
      video_fps: frameRate,
      audio_codec: audioCodec,
      audio_filter_volume: volume[0],
      audio_filter_fade_in: fadeIn,
      audio_filter_fade_out: fadeOut,
      video_audio_remove: removeAudio,
      subtitle_add: addSubtitle,
      subtitle_mode: subtitleMode,
      cut_start: trimStart,
      cut_end: trimEnd
    };

    // Add resolution if specified
    if (resolution && (resizeVideo === "change-resolution" || resizeVideo === "change-aspect-ratio")) {
      options.resolution = resolution;
    }

    // Add crop settings if specified
    if (cropWidth) options.video_crop_width = parseInt(cropWidth);
    if (cropHeight) options.video_crop_height = parseInt(cropHeight);
    if (cropX) options.video_crop_x = parseInt(cropX);
    if (cropY) options.video_crop_y = parseInt(cropY);

    return {
      tasks: {
        import: { operation: "import/upload" },
        convert: {
          operation: "convert",
          input: "import",
          input_format: inputFormat,
          output_format: outputFormat,
          options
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
    console.log("Video Conversion Payload:", JSON.stringify(payload, null, 2));
    onApply?.(payload);
  };

  const handleSubtitleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSubtitleFile(file);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card ref={ref} className="w-full">
      {showHeader && (
        <CardHeader>
        <CardTitle>Video Conversion Settings</CardTitle>
      </CardHeader>
      )}
      <CardContent>
        <Tabs defaultValue="video" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="video">Video</TabsTrigger>
            <TabsTrigger value="audio">Audio</TabsTrigger>
            <TabsTrigger value="subtitles">Subtitles</TabsTrigger>
            <TabsTrigger value="crop">Crop & Trim</TabsTrigger>
          </TabsList>

          {/* Video Options Tab */}
          <TabsContent value="video" className="space-y-6">
            <div className="space-y-4">
              <Label className="text-base font-medium">Video Options</Label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="video-codec">Video Codec</Label>
                  <Select value={videoCodec} onValueChange={setVideoCodec}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {videoCodecs.map((codec) => (
                        <SelectItem key={codec.value} value={codec.value}>
                          {codec.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                 <div className="space-y-2">
                   <Label htmlFor="resize-video">Resize Video</Label>
                   <Select value={resizeVideo} onValueChange={setResizeVideo}>
                     <SelectTrigger>
                       <SelectValue />
                     </SelectTrigger>
                     <SelectContent>
                       {resizeOptions.map((option) => (
                         <SelectItem key={option.value} value={option.value}>
                           {option.label}
                         </SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                 </div>

                 {(resizeVideo === "change-resolution" || resizeVideo === "change-aspect-ratio") && (
                   <div className="space-y-2">
                     <Label htmlFor="resolution">Resolution</Label>
                     <Input
                       id="resolution"
                       value={resolution}
                       onChange={(e) => setResolution(e.target.value)}
                       placeholder="e.g. 1920x1080"
                     />
                   </div>
                 )}

                <div className="space-y-2">
                  <Label htmlFor="frame-rate">Frame Rate</Label>
                  <Select value={frameRate} onValueChange={setFrameRate}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {frameRateOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rotate">Rotate</Label>
                  <Select value={rotate} onValueChange={setRotate}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {rotateOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="flip">Flip</Label>
                  <Select value={flip} onValueChange={setFlip}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {flipOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Audio Options Tab */}
          <TabsContent value="audio" className="space-y-6">
            <div className="space-y-4">
              <Label className="text-base font-medium">Audio Options</Label>
              
              <div className="space-y-2">
                <Label htmlFor="audio-codec">Audio Codec</Label>
                <Select value={audioCodec} onValueChange={setAudioCodec}>
                  <SelectTrigger>
                    <SelectValue />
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

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="fade-in-video" 
                    checked={fadeIn} 
                    onCheckedChange={(checked) => setFadeIn(checked === true)}
                  />
                  <Label htmlFor="fade-in-video">Fade In Audio</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="fade-out-video" 
                    checked={fadeOut} 
                    onCheckedChange={(checked) => setFadeOut(checked === true)}
                  />
                  <Label htmlFor="fade-out-video">Fade Out Audio</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="remove-audio" 
                    checked={removeAudio} 
                    onCheckedChange={(checked) => setRemoveAudio(checked === true)}
                  />
                  <Label htmlFor="remove-audio">Remove Audio</Label>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Subtitles Tab */}
          <TabsContent value="subtitles" className="space-y-6">
            <div className="space-y-4">
              <Label className="text-base font-medium">Subtitle Settings</Label>
              
              <div className="space-y-2">
                <Label htmlFor="add-subtitle">Add Subtitle</Label>
                <Select value={addSubtitle} onValueChange={setAddSubtitle}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {subtitleAddOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {addSubtitle === "upload" && (
                <div className="space-y-2">
                  <Label htmlFor="subtitle-file">Upload Subtitles</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="subtitle-file"
                      type="file"
                      accept=".srt,.vtt,.ass,.ssa"
                      onChange={handleSubtitleFileChange}
                      className="flex-1"
                    />
                    <Upload className="w-4 h-4" />
                  </div>
                  {subtitleFile && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {subtitleFile.name}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="subtitle-mode">Subtitle Mode</Label>
                <Select value={subtitleMode} onValueChange={setSubtitleMode}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {subtitleModeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          {/* Crop & Trim Tab */}
          <TabsContent value="crop" className="space-y-6">
            <div className="space-y-4">
              <Label className="text-base font-medium">Video Crop Settings</Label>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="crop-width">Width</Label>
                  <Input
                    id="crop-width"
                    value={cropWidth}
                    onChange={(e) => setCropWidth(e.target.value)}
                    placeholder="e.g. 1920"
                    type="number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="crop-height">Height</Label>
                  <Input
                    id="crop-height"
                    value={cropHeight}
                    onChange={(e) => setCropHeight(e.target.value)}
                    placeholder="e.g. 1080"
                    type="number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="crop-x">Position X</Label>
                  <Input
                    id="crop-x"
                    value={cropX}
                    onChange={(e) => setCropX(e.target.value)}
                    placeholder="e.g. 0"
                    type="number"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="crop-y">Position Y</Label>
                  <Input
                    id="crop-y"
                    value={cropY}
                    onChange={(e) => setCropY(e.target.value)}
                    placeholder="e.g. 0"
                    type="number"
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <Label className="text-base font-medium">Trim Settings</Label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trim-start-video">Trim Start (HH:MM:SS.MS)</Label>
                  <TimeField
                    id="trim-start-video"
                    value={trimStart}
                    onChange={setTrimStart}
                    placeholder="00:00:00.00"
                  />
                  {!validateTimeFormat(trimStart) && trimStart !== "00:00:00.00" && (
                    <p className="text-sm text-destructive">Invalid time format</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="trim-end-video">Trim End (HH:MM:SS.MS)</Label>
                  <TimeField
                    id="trim-end-video"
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
          </TabsContent>
        </Tabs>

        <Separator className="my-6" />

        {/* Apply Button */}
        {showApply && (
          <Button onClick={handleApply} className="w-full">
            Apply Video Settings
          </Button>
        )}
      </CardContent>
    </Card>
    </div>
  );
};