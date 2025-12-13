
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Play } from "lucide-react";

interface DrillCardProps {
    title: string;
    videoUrl: string;
    thumbnailUrl?: string;
}

export function DrillCard({ title, videoUrl, thumbnailUrl }: DrillCardProps) {
    const [isPlaying, setIsPlaying] = useState(false);
    const poster = thumbnailUrl || videoUrl.replace(/\.[^/.]+$/, ".jpg");

    if (isPlaying) {
        return (
            <Card className="aspect-video w-full overflow-hidden rounded-xl border-0 bg-black shadow-md">
                <video
                    src={videoUrl}
                    className="h-full w-full object-cover"
                    style={{ objectFit: "cover" }}
                    controls
                    autoPlay
                    playsInline
                    muted
                />
            </Card>
        );
    }

    return (
        <Card
            className="group relative aspect-video w-full overflow-hidden rounded-xl border-0 bg-muted shadow-md transition-all duration-300 hover:shadow-xl hover:ring-2 hover:ring-primary/20 cursor-pointer"
            onClick={() => setIsPlaying(true)}
        >
            {/* Background Image with Zoom Effect */}
            <div className="absolute inset-0 h-full w-full">
                <img
                    src={poster}
                    alt={title}
                    className="h-full w-full object-cover object-center transition-transform duration-500 will-change-transform group-hover:scale-110"
                />
                {/* Gradient Overlay for Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-70" />
            </div>

            {/* Play Button Overlay - Centered & Glassy */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 scale-90">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transition-transform duration-300 hover:scale-110 group-active:scale-95 shadow-lg border border-white/30">
                    <Play className="h-5 w-5 fill-white text-white ml-0.5" />
                </div>
            </div>

            {/* Content - Bottom Aligned */}
            <div className="absolute bottom-0 left-0 right-0 p-4 transform transition-transform duration-300 translate-y-1 group-hover:translate-y-0">
                <h3 className="line-clamp-2 text-lg font-bold leading-tight text-white drop-shadow-sm">
                    {title}
                </h3>
            </div>

            {/* Top Badge (Optional visual flair) */}
            <div className="absolute top-3 right-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md border border-white/10 opacity-70">
                Video
            </div>
        </Card>
    );
}
