import { Card, CardContent } from "@/components/ui/card";
import { FileText, Globe, Shield, Lock, Server, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: FileText,
    title: "Convert Any File", 
    description: "FreeConvert supports more than 1500 file conversions. You can convert videos, images, audio files, or e-books. There are tons of Advanced Options to fine-tune your conversions."
  },
  {
    icon: Globe,
    title: "Works Anywhere",
    description: "FreeConvert is an online file converter. So it works on Windows, Mac, Linux, or any mobile device. All major browsers are supported. Simply upload a file and select a target format."
  },
  {
    icon: Shield,
    title: "Privacy Guaranteed", 
    description: "We know that file security and privacy are important to you. That is why we use 256-bit SSL encryption when transferring files and automatically delete them after a few hours."
  }
];

const securityFeatures = [
  {
    icon: Lock,
    title: "SSL/TLS Encryption",
    description: "End-to-end encryption"
  },
  {
    icon: Server,
    title: "Secured Data Centers", 
    description: "Enterprise-grade security"
  },
  {
    icon: UserCheck,
    title: "Access Control and Authentication",
    description: "Robust authentication"
  }
];

export const FeatureSection = () => {
  return (
    <section className="py-16">
      <div className="container px-4">
        {/* Main Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="text-center hover:shadow-elegant transition-all duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 mx-auto mb-6 bg-gradient-primary rounded-full flex items-center justify-center">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Security Section */}
        <div className="bg-gradient-subtle rounded-lg p-8 mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Your Data, Our Priority</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              At FreeConvert, we go beyond just converting files—we protect them. Our robust security framework ensures that your data is always safe, whether you're converting an image, video, or document. With advanced encryption, secure data centers, and vigilant monitoring, we've covered every aspect of your data's safety.
            </p>
            <Button variant="link" className="mt-4">
              Learn more about our commitment to security
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {securityFeatures.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-primary rounded-lg p-8 text-white">
          <h3 className="text-2xl font-bold mb-4">
            Want to convert large files without a queue or Ads?
          </h3>
          <Button variant="secondary" size="lg">
            Upgrade Now
          </Button>
        </div>
      </div>
    </section>
  );
};