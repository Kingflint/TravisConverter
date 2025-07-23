import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDown, Search, User } from "lucide-react";
import { MegaMenu } from "./MegaMenu";

export const Header = () => {
  return (
    <header className="border-b bg-background sticky top-0 z-50">
      <div className="container px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">F</span>
            </div>
            <span className="font-bold text-xl text-foreground">FreeConvert</span>
          </div>

          {/* Navigation */}
          <MegaMenu />

          {/* Right side */}
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="hidden md:flex p-2">
              <Search className="h-4 w-4" />
            </Button>
            
            <Button variant="ghost" size="sm" className="text-foreground hover:text-primary">
              Log In
            </Button>

            <Button size="sm" className="bg-primary hover:bg-primary-hover text-primary-foreground px-6">
              Sign Up
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};