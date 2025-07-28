import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FeatureSection } from "@/components/FeatureSection";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, BookOpen, Zap } from "lucide-react";

interface APIConfig {
  title: string;
  description: string;
  category: string;
  icon?: React.ReactNode;
  endpoints?: string[];
}

interface APITemplateProps {
  config: APIConfig;
}

export const APITemplate = ({ config }: APITemplateProps) => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title={config.title}
        description={config.description}
        keywords={`${config.category} API, file conversion API, developer tools, REST API, integration`}
      />
      <Header />
      
      <main>
        <div className="container px-4">
          <Breadcrumb items={[{ label: "API" }, { label: config.title }]} />
        </div>
        
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {config.icon}
                API Documentation
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">{config.title}</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                {config.description}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Quick Start
                  </CardTitle>
                  <CardDescription>
                    Get started with our API in minutes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-muted rounded-lg p-4 font-mono text-sm">
                    <code>
                      curl -X POST https://api.freeconvert.com/v1/{config.category.toLowerCase()} \<br/>
                      &nbsp;&nbsp;-H "Authorization: Bearer YOUR_API_KEY" \<br/>
                      &nbsp;&nbsp;-F "file=@example.jpg"
                    </code>
                  </div>
                  <Button className="mt-4 w-full">
                    Get API Key
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Documentation
                  </CardTitle>
                  <CardDescription>
                    Complete API reference and examples
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm">
                    <li>• Authentication & API Keys</li>
                    <li>• Request/Response Format</li>
                    <li>• Error Handling</li>
                    <li>• Rate Limits & Quotas</li>
                    <li>• SDKs & Libraries</li>
                  </ul>
                  <Button variant="outline" className="mt-4 w-full">
                    View Documentation
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="text-xl font-semibold mb-4">High Performance</h3>
                <p className="text-muted-foreground">
                  Fast, reliable API with 99.9% uptime and global CDN distribution.
                </p>
              </div>
              
              <div className="text-center">
                <Code className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="text-xl font-semibold mb-4">Developer Friendly</h3>
                <p className="text-muted-foreground">
                  RESTful API with comprehensive documentation and multiple SDKs.
                </p>
              </div>
              
              <div className="text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="text-xl font-semibold mb-4">Extensive Support</h3>
                <p className="text-muted-foreground">
                  24/7 developer support with detailed guides and code examples.
                </p>
              </div>
            </div>
          </div>
        </section>

        <FeatureSection />
      </main>

      <Footer />
    </div>
  );
};