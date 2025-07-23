import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDown, Search, User } from "lucide-react";

export const Header = () => {
  return (
    <header className="border-b bg-background sticky top-0 z-50">
      <div className="container px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="font-bold text-xl text-primary">FreeConvert</span>
          </div>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center space-x-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center text-foreground hover:text-primary">
                  Convert <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-background border shadow-elegant">
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/video-converter" className="w-full">Video Converter</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/audio-converter" className="w-full">Audio Converter</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/image-converter" className="w-full">Image Converter</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/document-converter" className="w-full">Document Converter</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/archive-converter" className="w-full">Archive Converter</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/unit-converter" className="w-full">Unit Converter</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center text-foreground hover:text-primary">
                  Compress <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48 bg-background border shadow-elegant">
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/compress-pdf" className="w-full">Compress PDF</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/compress-image" className="w-full">Compress Image</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/compress-video" className="w-full">Compress Video</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center text-foreground hover:text-primary">
                  Tools <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-48 bg-background border shadow-elegant">
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/collage-maker" className="w-full">Collage Maker</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/image-resizer" className="w-full">Image Resizer</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/crop-image" className="w-full">Crop Image</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/color-picker" className="w-full">Color Picker</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center text-foreground hover:text-primary">
                  API <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-52 bg-background border shadow-elegant">
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/api/docs" className="w-full">API Documentation</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/api/keys" className="w-full">API Keys</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/api/pricing" className="w-full">API Pricing</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/api/status" className="w-full">API Status</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" className="text-foreground hover:text-primary">
              <a href="/pricing">Pricing</a>
            </Button>
          </nav>

          {/* Right side */}
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" className="hidden md:flex">
              <Search className="h-4 w-4" />
            </Button>
            
            {/* Account Dropdown for logged out users */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="flex items-center space-x-1">
                  <User className="h-4 w-4" />
                  <span className="hidden md:inline">My Account</span>
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-background border shadow-elegant">
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/auth/login" className="w-full">Log In</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/pricing" className="w-full">Sign Up</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/account/billing-plan" className="w-full">Billing Plan</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/account/tasks" className="w-full">Tasks</a>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-muted">
                  <a href="/account/api-keys" className="w-full">API Keys</a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <a href="/pricing">Sign Up</a>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};