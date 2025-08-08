import { Header } from "@/components/Header";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Footer } from "@/components/Footer";
import { SEOHead } from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, BookOpen, Zap, Upload, Download, Settings, Webhook, Shield, FileText, Globe, CheckCircle } from "lucide-react";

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
  const features = [
    {
      icon: <Settings className="w-6 h-6" />,
      title: `${config.category} Workflows`,
      description: "Automated processing workflows with customizable parameters and batch operations."
    },
    {
      icon: <Webhook className="w-6 h-6" />,
      title: "Webhook Support",
      description: "Real-time notifications when your conversion jobs are complete."
    },
    {
      icon: <Upload className="w-6 h-6" />,
      title: "Import From Anywhere",
      description: "Support for URLs, cloud storage, and direct file uploads."
    },
    {
      icon: <BookOpen className="w-6 h-6" />,
      title: "Well-documented",
      description: "Comprehensive API documentation with examples and SDKs."
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "File Security",
      description: "Enterprise-grade security with automatic file deletion after processing."
    },
    {
      icon: <Settings className="w-6 h-6" />,
      title: "Advanced Options",
      description: "Fine-tune output quality, format settings, and processing parameters."
    },
    {
      icon: <Download className="w-6 h-6" />,
      title: "Export to Anywhere",
      description: "Download directly or export to cloud storage services."
    },
    {
      icon: <CheckCircle className="w-6 h-6" />,
      title: "Proven & Reliable",
      description: "99.9% uptime with millions of files processed monthly."
    }
  ];

  const securityFeatures = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: "SSL/TLS Encryption",
      description: "All data transferred using industry-standard encryption protocols."
    },
    {
      icon: <Globe className="w-8 h-8" />,
      title: "Secured Data Centers",
      description: "SOC 2 compliant infrastructure with 24/7 monitoring and protection."
    },
    {
      icon: <FileText className="w-8 h-8" />,
      title: "Access Control",
      description: "Role-based permissions and API key management for enterprise security."
    }
  ];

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
        
        {/* Hero Section */}
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {config.icon}
                API Documentation
              </Badge>
              <h1 className="text-4xl md:text-5xl font-bold mb-6">{config.title}</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
                {config.description}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg">Try Job Builder</Button>
                <Button variant="outline" size="lg">Read Docs</Button>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Trust Row */}
        <section className="py-12 border-b">
          <div className="container px-4">
            <p className="text-center text-muted-foreground mb-8">Trusted by millions of users worldwide</p>
            <div className="flex justify-center items-center gap-8 opacity-60">
              <div className="text-2xl font-bold">Microsoft</div>
              <div className="text-2xl font-bold">Google</div>
              <div className="text-2xl font-bold">Amazon</div>
              <div className="text-2xl font-bold">Apple</div>
            </div>
          </div>
        </section>

        {/* Code Workflow Section */}
        <section className="py-16">
          <div className="container px-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-bold mb-8">Simple Integration</h2>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">1</div>
                    <div>
                      <h3 className="font-semibold mb-2">Import</h3>
                      <p className="text-muted-foreground">Upload files from your device or import from a URL.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">2</div>
                    <div>
                      <h3 className="font-semibold mb-2">Convert</h3>
                      <p className="text-muted-foreground">Process files with customizable settings and options.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">3</div>
                    <div>
                      <h3 className="font-semibold mb-2">Export</h3>
                      <p className="text-muted-foreground">Download results or export to your preferred destination.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">4</div>
                    <div>
                      <h3 className="font-semibold mb-2">Explore All Features</h3>
                      <p className="text-muted-foreground">Access advanced options and workflow automation.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div>
                <div className="bg-muted rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Code className="w-5 h-5" />
                    <span className="font-semibold">API Example</span>
                  </div>
                  <pre className="text-sm overflow-x-auto">
                    <code>{`curl -X POST https://api.freeconvert.com/v1/process/import/upload \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: multipart/form-data" \\
  -F "file=@input.${config.category.split(' ')[0].toLowerCase()}" \\
  -F "output_format=${config.category.split(' ')[2]?.toLowerCase() || 'output'}"

# Response
{
  "data": {
    "id": "task_abc123",
    "status": "processing",
    "download_url": "https://api.freeconvert.com/v1/process/download/abc123"
  }
}`}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-16 bg-muted/30">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Powerful API Features</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Everything you need to integrate file conversion into your applications
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="text-primary mb-4">{feature.icon}</div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Security Panel */}
        <section className="py-16">
          <div className="container px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Your Data, Our Priority</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Enterprise-grade security with industry-leading compliance standards
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {securityFeatures.map((feature, index) => (
                <div key={index} className="text-center">
                  <div className="text-primary mb-4 flex justify-center">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-16 bg-gradient-subtle">
          <div className="container px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">World-class File Conversion Without The Complexity</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              Join thousands of developers who trust our API for their file conversion needs
            </p>
            <Button size="lg">View Pricing</Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};