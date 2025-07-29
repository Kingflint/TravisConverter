import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, ExternalLink } from "lucide-react";

export const AWSCredentialsSetup = () => {
  return (
    <Card className="max-w-2xl mx-auto mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="w-5 h-5" />
          AWS Configuration Required
        </CardTitle>
        <CardDescription>
          Configure your AWS credentials to enable file conversion and storage.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            Your AWS credentials are stored securely and used only for file conversion operations.
          </AlertDescription>
        </Alert>
        
        <div className="space-y-2">
          <h4 className="font-medium">Required AWS Permissions:</h4>
          <ul className="text-sm text-muted-foreground space-y-1 ml-4">
            <li>• S3 bucket access to 'freeconvert-rmh' in us-east-1</li>
            <li>• PutObject, GetObject, DeleteObject permissions</li>
            <li>• Upload and download file operations</li>
          </ul>
        </div>
        
        <div className="pt-4">
          <p className="text-sm text-muted-foreground mb-3">
            Need help finding your AWS credentials? Visit the AWS Console:
          </p>
          <a
            href="https://console.aws.amazon.com/iam/home#/security_credentials"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            AWS Security Credentials
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
};