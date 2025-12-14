import { Link, useLocation } from "react-router-dom";
import { IconHome, IconStretching, IconUser, IconVideo } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

const navItems = [
    { to: "/", icon: IconHome, label: "Home" },
    { to: "/mobility", icon: IconStretching, label: "Mobility" },
    { to: "/anatomy", icon: IconUser, label: "Anatomy" },
    { to: "/videos", icon: IconVideo, label: "Videos" },
];

export function BottomNav() {
    const location = useLocation();

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-white/5"
            style={{
                paddingBottom: 'env(safe-area-inset-bottom)',
                backgroundColor: '#0a0a14'
            }}
        >
            <div className="flex items-center justify-around h-14">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.to;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={cn(
                                "flex flex-col items-center justify-center gap-0.5 py-2 px-4 transition-colors duration-200",
                                isActive
                                    ? "text-amber-400"
                                    : "text-gray-500 active:text-gray-400"
                            )}
                        >
                            <Icon className="h-5 w-5" />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
