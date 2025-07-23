import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Smartphone } from "lucide-react";

export const MobileAppSection = () => {
  return (
    <Card className="bg-gradient-subtle border-0 shadow-elegant">
      <CardContent className="p-8">
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-primary" />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold mb-2">Get it on Mobile</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Convert images directly on your mobile device using our Android Image Converter or iOS Image Converter.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button variant="outline" size="lg" className="flex items-center space-x-2 w-full sm:w-auto">
              <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">G</span>
              </div>
              <div className="text-left">
                <div className="text-xs text-muted-foreground">Google Play</div>
                <div className="font-semibold">Image Converter App</div>
              </div>
            </Button>
            
            <Button variant="outline" size="lg" className="flex items-center space-x-2 w-full sm:w-auto">
              <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">🍎</span>
              </div>
              <div className="text-left">
                <div className="text-xs text-muted-foreground">Apple App Store</div>
                <div className="font-semibold">Image Converter App</div>
              </div>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};