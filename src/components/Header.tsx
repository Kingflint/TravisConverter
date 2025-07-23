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
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">F</span>
            </div>
            <span className="font-bold text-xl text-primary">FreeConvert</span>
          </div>

          {/* Navigation */}
          <MegaMenu />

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