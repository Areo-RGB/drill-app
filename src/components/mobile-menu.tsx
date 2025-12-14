import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconMenu2, IconX, IconHome, IconStretching, IconUser, IconVideo, IconRuler, IconMail } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const menuItems = [
    { to: "/", icon: IconHome, label: "Home" },
    { to: "/pitch-measure", icon: IconRuler, label: "Pitch Measure" },
    { to: "/mobility", icon: IconStretching, label: "Mobility" },
    { to: "/anatomy", icon: IconUser, label: "Anatomy" },
    { to: "/videos", icon: IconVideo, label: "Videos" },
    { to: "/contact", icon: IconMail, label: "Contact" },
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
                <IconMenu2 className="h-5 w-5" />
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
                    "fixed top-0 left-0 z-[100] h-full w-72 border-r border-white/10 shadow-2xl transition-transform duration-300 ease-out md:hidden isolate",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
                style={{
                    backgroundColor: '#0a0a14',
                    opacity: 1,
                    paddingTop: 'env(safe-area-inset-top)',
                    paddingBottom: 'env(safe-area-inset-bottom)'
                }}
            >
                {/* Solid background layer */}
                <div className="absolute inset-0 bg-[#0a0a14]" style={{ backgroundColor: '#0a0a14' }} />

                {/* Content layer */}
                <div className="relative z-10 h-full flex flex-col">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-4 border-b border-white/10" style={{ backgroundColor: '#0a0a14' }}>
                        <span className="text-lg font-bold text-white">Drill App</span>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-center h-10 w-10 rounded-lg hover:bg-white/10 active:scale-95 transition-all"
                            aria-label="Close menu"
                        >
                            <IconX className="h-5 w-5 text-white" />
                        </button>
                    </div>

                    {/* Menu Items */}
                    <nav className="p-4 space-y-1 flex-1" style={{ backgroundColor: '#0a0a14' }}>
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
                                            ? "bg-primary/20 text-primary"
                                            : "text-gray-300 hover:bg-white/10 hover:text-white active:scale-[0.98]"
                                    )}
                                >
                                    <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </>
    );
}
