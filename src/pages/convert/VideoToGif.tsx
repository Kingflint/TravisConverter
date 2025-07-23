import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { Upload, Download, Video, Play, Shield, Zap } from "lucide-react";

const VideoToGif = () => {
  const { toast } = useToast();
  const [files, setFiles] = useState<any[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Video className="w-4 h-4 mr-1" />Video → GIF
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Video to GIF Converter</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Best tool to convert Video to GIF animations online, for free.
          </p>
        </div>
        
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="border-2 border-dashed rounded-lg p-12 text-center">
              <Upload className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">Choose Files</h3>
              <Button size="lg">Upload Videos</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-6">
          <Card><CardContent className="p-6 text-center">
            <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold mb-2">Easy to Use</h3>
          </CardContent></Card>
          <Card><CardContent className="p-6 text-center">
            <Play className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold mb-2">Best Quality</h3>
          </CardContent></Card>
          <Card><CardContent className="p-6 text-center">
            <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
            <h3 className="font-semibold mb-2">Free & Secure</h3>
          </CardContent></Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default VideoToGif;