import { Card, CardContent } from "@/components/ui/card";
import { FileUp, Settings, Download } from "lucide-react";

interface HowToCompressSectionProps {
  type: 'video' | 'audio' | 'image' | 'document';
}

export const HowToCompressSection = ({ type }: HowToCompressSectionProps) => {
  const getTitle = () => {
    switch (type) {
      case 'video': return 'How to compress videos?';
      case 'audio': return 'How to compress audio?';
      case 'image': return 'How to compress images?';
      case 'document': return 'How to compress documents?';
      default: return 'How to compress files?';
    }
  };

  const getStepText = () => {
    switch (type) {
      case 'video': return 'Adjust video compression settings to reduce file size';
      case 'audio': return 'Adjust audio compression settings to reduce file size';
      case 'image': return 'Adjust image compression settings to reduce file size';
      case 'document': return 'Adjust document compression settings to reduce file size';
      default: return 'Adjust compression settings to reduce file size';
    }
  };

  const getButtonText = () => {
    switch (type) {
      case 'video': return 'Compress';
      case 'audio': return 'Compress';
      case 'image': return 'Compress';
      case 'document': return 'Compress';
      default: return 'Compress';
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
                Click on the <strong>"{getButtonText()}"</strong> button to start compression
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}; 