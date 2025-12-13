import { Link, useLocation } from "react-router-dom";
import { Home, Activity, User, Video } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/mobility", icon: Activity, label: "Mobility" },
    { to: "/anatomy", icon: User, label: "Anatomy" },
    { to: "/videos", icon: Video, label: "Videos" },
];

export function BottomNav() {
    const location = useLocation();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/80 backdrop-blur-xl border-t border-border/50 pb-[env(safe-area-inset-bottom)]">
            <div className="flex items-center justify-around h-16">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.to;
                    const Icon = item.icon;

                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={cn(
                                "flex flex-col items-center justify-center gap-1 px-4 py-2 min-w-[64px] min-h-[44px] rounded-xl transition-all duration-200",
                                isActive
                                    ? "text-primary bg-primary/10"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50 active:scale-95"
                            )}
                        >
                            <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
