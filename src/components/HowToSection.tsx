import { Card, CardContent } from "@/components/ui/card";
import { FileUp, Settings, Download } from "lucide-react";

interface HowToSectionProps {
  type: 'video' | 'audio' | 'image' | 'document';
}

export const HowToSection = ({ type }: HowToSectionProps) => {
  const getTitle = () => {
    switch (type) {
      case 'video': return 'How to convert videos?';
      case 'audio': return 'How to Convert Audio?';
      case 'image': return 'How to Convert Images?';
      case 'document': return 'How to Convert a Document?';
      default: return 'How to Convert Files?';
    }
  };

  const getStepText = () => {
    switch (type) {
      case 'video': return 'Select a target video format from the "Convert To" drop-down list';
      case 'audio': return 'Select a target audio format from the "Convert To" drop-down list';
      case 'image': return 'Select a target image format from the "Convert To" drop-down list';
      case 'document': return 'Select a target document format from the "Convert To" drop-down list';
      default: return 'Select a target format from the "Convert To" drop-down list';
    }
  };

  return (
    <section className="py-16">
      <div className="container px-4">
        <h2 className="text-3xl font-bold text-center mb-12">{getTitle()}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                <FileUp className="w-8 h-8 text-primary" />
              </div>
              <div className="text-lg font-semibold mb-2">1</div>
              <p className="text-muted-foreground">
                Click the <strong>"Choose Files"</strong> button to upload your files
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                <Settings className="w-8 h-8 text-primary" />
              </div>
              <div className="text-lg font-semibold mb-2">2</div>
              <p className="text-muted-foreground">
                {getStepText()}
              </p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-16 h-16 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                <Download className="w-8 h-8 text-primary" />
              </div>
              <div className="text-lg font-semibold mb-2">3</div>
              <p className="text-muted-foreground">
                Click on the blue <strong>"Convert"</strong> button to start the conversion
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};