import React, { useEffect, useRef } from 'react';

interface BodyProps {
    className?: string;
    onClick?: (muscleId: string) => void;
    selectedMuscleId?: string | null;
}

export const SideHip: React.FC<BodyProps> = ({ className, onClick, selectedMuscleId }) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const handleClick = (e: React.MouseEvent) => {
        const group = (e.target as Element).closest('g');
        if (group && group.id && onClick) {
            onClick(group.id);
        }
    };

    useEffect(() => {
        if (!containerRef.current) return;

        const allGroups = containerRef.current.querySelectorAll('g.selected');
        allGroups.forEach(g => g.classList.remove('selected'));

        if (selectedMuscleId) {
            const selectedGroup = containerRef.current.querySelector(`g#${selectedMuscleId}`);
            if (selectedGroup) {
                selectedGroup.classList.add('selected');
            }
        }
    }, [selectedMuscleId]);

    return (
        <div ref={containerRef} className={className} onClick={handleClick}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" className="w-full h-auto">
                {/* Body outline - leg and torso silhouette */}
                <g id="body-outline" className="body-map__model">
                    {/* Torso/spine area */}
                    <path
                        d="M140,20 C145,20 150,25 152,40 L155,80 C156,100 155,120 153,140 L150,180 C148,200 145,220 140,240"
                        fill="none"
                        stroke="#484a68"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    {/* Front of thigh */}
                    <path
                        d="M170,240 C175,260 178,290 180,320 L182,360 C183,375 183,390 182,400"
                        fill="none"
                        stroke="#484a68"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    {/* Back of thigh */}
                    <path
                        d="M120,240 C115,260 112,290 110,320 L108,360 C107,375 107,390 108,400"
                        fill="none"
                        stroke="#484a68"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                </g>

                {/* Gluteus Maximus - largest, most posterior */}
                <g id="gluteus-maximus" className="cursor-pointer transition-colors duration-200 text-muted-foreground/10 hover:text-primary/50 active:text-primary">
                    <path
                        d="M125,160 
                           C115,165 105,175 100,190 
                           C95,210 98,230 105,248 
                           C112,265 125,275 140,280 
                           C150,283 160,282 168,275 
                           C175,268 178,255 175,240 
                           C172,220 165,200 155,185 
                           C145,170 135,162 125,160 Z"
                        fill="currentColor"
                    />
                </g>

                {/* Gluteus Medius - fan-shaped, lateral */}
                <g id="gluteus-medius" className="cursor-pointer transition-colors duration-200 text-muted-foreground/10 hover:text-primary/50 active:text-primary">
                    <path
                        d="M145,130 
                           C155,132 168,140 178,155 
                           C185,168 188,183 185,198 
                           C182,210 175,218 165,222 
                           C155,225 145,222 138,215 
                           C130,205 128,190 132,175 
                           C136,158 142,140 145,130 Z"
                        fill="currentColor"
                    />
                </g>

                {/* Tensor Fasciae Latae - anterior/lateral */}
                <g id="tensor-fasciae-latae" className="cursor-pointer transition-colors duration-200 text-muted-foreground/10 hover:text-primary/50 active:text-primary">
                    <path
                        d="M178,155 
                           C188,160 195,172 198,188 
                           C200,205 198,225 192,245 
                           C188,260 182,275 175,285 
                           C170,290 165,288 165,280 
                           C166,265 170,245 175,225 
                           C180,205 182,185 180,170 
                           C179,162 178,157 178,155 Z"
                        fill="currentColor"
                    />
                </g>

                {/* IT Band - runs down lateral thigh */}
                <g id="it-band" className="cursor-pointer transition-colors duration-200 text-muted-foreground/10 hover:text-primary/50 active:text-primary">
                    <path
                        d="M192,245 
                           C195,260 197,280 198,300 
                           C199,320 199,340 198,360 
                           C197,375 196,390 195,400 
                           L188,400 
                           C189,390 190,375 190,360 
                           C190,340 189,320 187,300 
                           C185,280 183,265 180,250 
                           C185,248 189,246 192,245 Z"
                        fill="currentColor"
                    />
                </g>

                {/* Piriformis - deep external rotator */}
                <g id="piriformis" className="cursor-pointer transition-colors duration-200 text-muted-foreground/10 hover:text-primary/50 active:text-primary">
                    <path
                        d="M130,175 
                           C138,170 148,168 158,172 
                           C165,175 170,182 168,190 
                           C166,198 158,202 148,200 
                           C138,198 128,192 125,185 
                           C123,180 126,176 130,175 Z"
                        fill="currentColor"
                    />
                </g>
            </svg>
        </div>
    );
};
