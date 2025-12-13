import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Home, Activity, User, Video, Ruler, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/pitch-measure", icon: Ruler, label: "Pitch Measure" },
    { to: "/mobility", icon: Activity, label: "Mobility" },
    { to: "/anatomy", icon: User, label: "Anatomy" },
    { to: "/videos", icon: Video, label: "Videos" },
    { to: "/contact", icon: Mail, label: "Contact" },
];

export function MobileMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    return (
        <>
            {/* Hamburger Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="md:hidden flex items-center justify-center h-10 w-10 rounded-lg hover:bg-muted active:scale-95 transition-all"
                aria-label="Open menu"
            >
                <Menu className="h-5 w-5" />
            </button>

            {/* Overlay */}
            <div
                className={cn(
                    "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 md:hidden",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={() => setIsOpen(false)}
            />

            {/* Slide-out Drawer */}
            <div
                className={cn(
                    "fixed top-0 left-0 z-50 h-full w-72 border-r border-border/50 shadow-2xl transition-transform duration-300 ease-out md:hidden",
                    "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
                style={{ backgroundColor: '#0f0f1a' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-4 border-b border-border/50">
                    <span className="text-lg font-bold">Drill App</span>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center h-10 w-10 rounded-lg hover:bg-muted active:scale-95 transition-all"
                        aria-label="Close menu"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Menu Items */}
                <nav className="p-4 space-y-1">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.to;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.to}
                                to={item.to}
                                onClick={() => setIsOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all min-h-[48px]",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]"
                                )}
                            >
                                <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </>
    );
}
