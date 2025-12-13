import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { NavigationMenu, NavigationMenuList, NavigationMenuItem } from "@/components/ui/navigation-menu";
import { ModeToggle } from "@/components/mode-toggle";
import { BottomNav } from "@/components/bottom-nav";
import { MobileMenu } from "@/components/mobile-menu";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col pt-[env(safe-area-inset-top)]">
      <header className="border-b sticky top-0 z-40 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          {/* Mobile: Hamburger Menu */}
          <MobileMenu />
          
          {/* Desktop: Navigation Menu */}
          <NavigationMenu className="hidden md:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <Link to="/" className="text-lg font-bold hover:bg-muted focus:bg-muted rounded-md px-2.5 py-1.5 transition-all inline-flex h-9 items-center justify-center outline-none">
                  Drill App
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/pitch-measure" className="bg-background hover:bg-muted focus:bg-muted rounded-md px-2.5 py-1.5 text-sm font-medium transition-all inline-flex h-9 items-center justify-center outline-none">
                  Pitch-Measure
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/mobility" className="bg-background hover:bg-muted focus:bg-muted rounded-md px-2.5 py-1.5 text-sm font-medium transition-all inline-flex h-9 items-center justify-center outline-none">
                  Mobility
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/anatomy" className="bg-background hover:bg-muted focus:bg-muted rounded-md px-2.5 py-1.5 text-sm font-medium transition-all inline-flex h-9 items-center justify-center outline-none">
                  Anatomy
                </Link>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <Link to="/videos" className="bg-background hover:bg-muted focus:bg-muted rounded-md px-2.5 py-1.5 text-sm font-medium transition-all inline-flex h-9 items-center justify-center outline-none">
                  Videos
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* Mobile: Logo (centered) */}
          <Link to="/" className="md:hidden text-lg font-bold">
            Drill App
          </Link>

          <ModeToggle />
        </div>
      </header>
      <main className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      <footer className="border-t py-4 hidden md:block">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2024 Drill App. All rights reserved.
        </div>
      </footer>
      <BottomNav />
    </div>
  );
}