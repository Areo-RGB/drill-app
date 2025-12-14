import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FrontBody } from './FrontBody';
import { BackBody } from './BackBody';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

export const Anatomy = () => {
    const navigate = useNavigate();
    const [selectedMuscle, setSelectedMuscle] = useState<string | null>(null);
    const [selectedMuscleId, setSelectedMuscleId] = useState<string | null>(null);
    const [view, setView] = useState<'front' | 'back'>('front');

    // Zoom and pan state
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const lastTouchDistance = useRef<number | null>(null);

    const MIN_SCALE = 0.5;
    const MAX_SCALE = 4;

    // Muscle breakdown data - maps muscle IDs to their component muscles
    const muscleBreakdown: Record<string, string[]> = {
        'inner-thigh': ['Adductor Magnus', 'Adductor Longus', 'Adductor Brevis', 'Gracilis', 'Pectineus'],
        'outer-quadricep': ['Vastus Lateralis'],
        'inner-quadricep': ['Vastus Medialis'],
        'rectus-femoris': ['Rectus Femoris'],
        'upper-pectoralis': ['Pectoralis Major (Clavicular Head)'],
        'mid-lower-pectoralis': ['Pectoralis Major (Sternal Head)', 'Pectoralis Minor'],
        'anterior-deltoid': ['Anterior Deltoid'],
        'lateral-deltoid': ['Lateral Deltoid'],
        'posterior-deltoid': ['Posterior Deltoid'],
        'long-head-bicep': ['Biceps Brachii (Long Head)'],
        'short-head-bicep': ['Biceps Brachii (Short Head)'],
        'long-head-triceps': ['Triceps Brachii (Long Head)'],
        'lateral-head-triceps': ['Triceps Brachii (Lateral Head)'],
        'medial-head-triceps': ['Triceps Brachii (Medial Head)'],
        'upper-trapezius': ['Upper Trapezius'],
        'traps-middle': ['Middle Trapezius'],
        'lower-trapezius': ['Lower Trapezius'],
        'lats': ['Latissimus Dorsi'],
        'upper-abdominals': ['Rectus Abdominis (Upper)'],
        'lower-abdominals': ['Rectus Abdominis (Lower)'],
        'obliques': ['External Obliques', 'Internal Obliques'],
        'lowerback': ['Erector Spinae', 'Quadratus Lumborum'],
        'gluteus-maximus': ['Gluteus Maximus'],
        'gluteus-medius': ['Gluteus Medius', 'Gluteus Minimus'],
        'lateral-hamstrings': ['Biceps Femoris'],
        'medial-hamstrings': ['Semitendinosus', 'Semimembranosus'],
        'gastrocnemius': ['Gastrocnemius (Medial Head)', 'Gastrocnemius (Lateral Head)'],
        'soleus': ['Soleus'],
        'tibialis': ['Tibialis Anterior'],
        'wrist-flexors': ['Flexor Carpi Radialis', 'Flexor Carpi Ulnaris', 'Palmaris Longus'],
        'wrist-extensors': ['Extensor Carpi Radialis', 'Extensor Carpi Ulnaris'],
        'neck': ['Sternocleidomastoid', 'Scalenes', 'Levator Scapulae'],
        'groin': ['Hip Flexors', 'Iliopsoas'],
        'feet': ['Plantar Fascia', 'Intrinsic Foot Muscles'],
        'hands': ['Thenar Muscles', 'Hypothenar Muscles', 'Intrinsic Hand Muscles'],

    };

    const handleMuscleClick = (id: string) => {
        const formattedId = id.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
        console.log("Selected muscle:", id);
        setSelectedMuscle(formattedId);
        setSelectedMuscleId(id);
    };

    // Zoom controls
    const zoomIn = () => setScale(prev => Math.min(prev * 1.3, MAX_SCALE));
    const zoomOut = () => setScale(prev => Math.max(prev / 1.3, MIN_SCALE));
    const resetZoom = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    // Mouse wheel zoom
    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        setScale(prev => Math.min(Math.max(prev * delta, MIN_SCALE), MAX_SCALE));
    }, []);

    // Mouse drag for panning
    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale > 1) {
            setIsDragging(true);
            setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging && scale > 1) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    // Touch handlers for mobile pinch-to-zoom and drag
    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            const distance = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            lastTouchDistance.current = distance;
        } else if (e.touches.length === 1 && scale > 1) {
            setIsDragging(true);
            setDragStart({
                x: e.touches[0].clientX - position.x,
                y: e.touches[0].clientY - position.y
            });
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.touches.length === 2 && lastTouchDistance.current !== null) {
            e.preventDefault();
            const distance = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            const delta = distance / lastTouchDistance.current;
            setScale(prev => Math.min(Math.max(prev * delta, MIN_SCALE), MAX_SCALE));
            lastTouchDistance.current = distance;
        } else if (e.touches.length === 1 && isDragging && scale > 1) {
            setPosition({
                x: e.touches[0].clientX - dragStart.x,
                y: e.touches[0].clientY - dragStart.y
            });
        }
    };

    const handleTouchEnd = () => {
        lastTouchDistance.current = null;
        setIsDragging(false);
    };

    return (
        <Card className="w-full max-w-4xl mx-auto border-none shadow-none bg-transparent">
            <CardHeader className="pb-4">
                <CardTitle className="text-2xl font-bold">Muscle Anatomy</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-1 w-full flex flex-col items-center">
                    <div className="w-full max-w-[400px] flex bg-muted rounded-t-xl p-1 gap-1">
                        <Button
                            variant={view === 'front' ? 'default' : 'ghost'}
                            onClick={() => setView('front')}
                            className="flex-1 h-12 rounded-lg"
                        >
                            Front
                        </Button>
                        <Button
                            variant={view === 'back' ? 'default' : 'ghost'}
                            onClick={() => setView('back')}
                            className="flex-1 h-12 rounded-lg"
                        >
                            Back
                        </Button>
                    </div>
                    <div
                        ref={containerRef}
                        className="w-full max-w-[400px] bg-card rounded-b-xl border border-t-0 shadow-sm min-h-[500px] flex items-center justify-center relative overflow-hidden touch-none"
                        onWheel={handleWheel}
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                        style={{ cursor: scale > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
                    >
                        <div
                            className="w-full p-4"
                            style={{
                                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                                transformOrigin: 'center center',
                                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                            }}
                        >
                            {view === 'front' ? (
                                <FrontBody
                                    className="w-full h-auto text-muted-foreground/20"
                                    onClick={handleMuscleClick}
                                    selectedMuscleId={selectedMuscleId}
                                />
                            ) : (
                                <BackBody
                                    className="w-full h-auto text-muted-foreground/20"
                                    onClick={handleMuscleClick}
                                    selectedMuscleId={selectedMuscleId}
                                />
                            )}
                        </div>

                        {/* Zoom controls */}
                        <div className="absolute bottom-3 right-3 flex gap-1 bg-background/80 backdrop-blur-sm rounded-lg p-1 shadow-md border">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={zoomOut}
                                disabled={scale <= MIN_SCALE}
                            >
                                <ZoomOut className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={resetZoom}
                                disabled={scale === 1 && position.x === 0 && position.y === 0}
                            >
                                <RotateCcw className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={zoomIn}
                                disabled={scale >= MAX_SCALE}
                            >
                                <ZoomIn className="h-4 w-4" />
                            </Button>
                        </div>

                        {/* Zoom level indicator */}
                        {scale !== 1 && (
                            <div className="absolute top-3 left-3 bg-background/80 backdrop-blur-sm rounded-md px-2 py-1 text-xs font-medium shadow-sm border">
                                {Math.round(scale * 100)}%
                            </div>
                        )}
                    </div>
                </div>

                <div className="w-full md:w-64 space-y-4">
                    <div className="bg-card rounded-xl border p-6 shadow-sm">
                        <h3 className="text-sm font-medium text-muted-foreground mb-2">Selected Muscle</h3>
                        {selectedMuscle ? (
                            <div className="space-y-3">
                                <p className="text-2xl font-bold text-primary">{selectedMuscle}</p>

                                {/* Muscle breakdown */}
                                {muscleBreakdown[selectedMuscleId || ''] && (
                                    <div className="space-y-1.5">
                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Main Muscles</p>
                                        <ul className="space-y-1">
                                            {muscleBreakdown[selectedMuscleId || ''].map((muscle, idx) => (
                                                <li key={idx} className="text-sm text-foreground flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-primary/60"></span>
                                                    {muscle}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <p className="text-sm text-muted-foreground">
                                    Select exercises targeting the {selectedMuscle.toLowerCase()}.
                                </p>
                                <Button
                                    className="w-full mt-2"
                                    onClick={() => {
                                        const muscleId = selectedMuscle.toLowerCase().replace(/ /g, '-');
                                        navigate(`/exercises/${muscleId}`);
                                    }}
                                >
                                    View Exercises
                                </Button>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground/50">
                                <p>Click on a muscle group to see details</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
