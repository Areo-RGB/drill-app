import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PitchCanvas } from '@/components/pitch-measure/PitchCanvas';
import { type LineSegment } from '@/components/pitch-measure/types';
import { PITCH_TYPES, type PitchConfig } from '@/components/pitch-measure/pitchTypes';
import { ModeToggle } from '@/components/mode-toggle';
import { MobileMenu } from '@/components/mobile-menu';
import { IconRuler, IconTrash, IconArrowBackUp, IconGripVertical, IconMagnet, IconBallFootball, IconBallTennis } from '@tabler/icons-react';

export function PitchMeasurePage() {
  const [lines, setLines] = useState<LineSegment[]>([]);
  const [selectedPitch, setSelectedPitch] = useState<PitchConfig>(PITCH_TYPES[0]);
  const [snapEnabled, setSnapEnabled] = useState(true);

  // Draggable overlay state
  const [overlayPosition, setOverlayPosition] = useState({ x: 16, y: 16 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const overlayRef = useRef<HTMLDivElement>(null);

  const totalDistance = lines.reduce((acc, line) => acc + line.length, 0);

  const handleClear = useCallback(() => {
    if (lines.length > 0 && confirm('Are you sure you want to clear all measurements?')) {
      setLines([]);
    }
  }, [lines.length]);

  const handleUndo = useCallback(() => {
    setLines(prev => prev.slice(0, -1));
  }, []);

  const handlePitchChange = useCallback((pitch: PitchConfig) => {
    if (pitch.id !== selectedPitch.id) {
      // Clear measurements when changing pitch
      if (lines.length > 0) {
        if (confirm('Switching pitch will clear all measurements. Continue?')) {
          setLines([]);
          setSelectedPitch(pitch);
        }
      } else {
        setSelectedPitch(pitch);
      }
    }
  }, [selectedPitch.id, lines.length]);

  // Drag handlers
  const handleDragStart = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsDragging(true);

    const rect = overlayRef.current?.getBoundingClientRect();
    if (rect) {
      dragOffset.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handleDragMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    e.stopPropagation();
    e.preventDefault();

    const newX = e.clientX - dragOffset.current.x;
    const newY = e.clientY - dragOffset.current.y;

    // Keep within viewport bounds
    const maxX = window.innerWidth - (overlayRef.current?.offsetWidth || 200);
    const maxY = window.innerHeight - (overlayRef.current?.offsetHeight || 100);

    setOverlayPosition({
      x: Math.max(0, Math.min(maxX, newX)),
      y: Math.max(0, Math.min(maxY, newY))
    });
  }, [isDragging]);

  const handleDragEnd = useCallback((e: React.PointerEvent) => {
    e.stopPropagation();
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  }, []);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-background overflow-hidden">
      {/* Main Full Screen Canvas */}
      <PitchCanvas
        lines={lines}
        onLinesChange={setLines}
        dimensions={selectedPitch.dimensions}
        pitchType={selectedPitch.type}
        snapEnabled={snapEnabled}
      />

      {/* Header Overlay */}
      <header className="absolute top-0 left-0 right-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="px-4 py-3 flex items-center justify-between">
          <MobileMenu />
          <Link to="/" className="text-lg font-bold text-foreground">
            Drill App
          </Link>
          <ModeToggle />
        </div>
      </header>

      {/* Draggable Stats Overlay */}
      <div
        ref={overlayRef}
        className={`absolute z-20 touch-none select-none ${isDragging ? 'cursor-grabbing' : ''}`}
        style={{
          left: overlayPosition.x,
          top: overlayPosition.y,
          transform: isDragging ? 'scale(1.02)' : 'scale(1)',
          transition: isDragging ? 'none' : 'transform 0.15s ease-out'
        }}
      >
        <Card className="min-w-[140px] bg-card/90 backdrop-blur-xl border-border shadow-2xl">
          {/* Drag Handle */}
          <div
            className="flex items-center justify-center py-1.5 cursor-grab active:cursor-grabbing border-b border-border hover:bg-muted/50 transition-colors rounded-t-xl"
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
          >
            <IconGripVertical className="w-4 h-4 text-muted-foreground" />
          </div>

          <CardContent className="p-3">
            {/* Pitch Type Switcher & Snap - Row */}
            <div className="flex gap-1.5 mb-3">
              {PITCH_TYPES.map((pitch) => (
                <button
                  key={pitch.id}
                  onClick={() => handlePitchChange(pitch)}
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm
                    ${selectedPitch.id === pitch.id
                      ? 'bg-primary text-primary-foreground shadow-md scale-105'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground hover:scale-105'}
                  `}
                  title={pitch.name}
                >
                  {pitch.type === 'football' ? <IconBallFootball className="w-5 h-5" /> : <IconBallTennis className="w-5 h-5" />}
                </button>
              ))}

              <div className="w-px bg-border mx-1" />

              <button
                onClick={() => setSnapEnabled(!snapEnabled)}
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-sm
                  ${snapEnabled
                    ? 'bg-green-600 text-white shadow-md scale-105'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground hover:scale-105'}
                `}
                title={snapEnabled ? 'Snap ON' : 'Snap OFF'}
              >
                <IconMagnet className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 justify-center pt-1">
              <IconRuler className="w-5 h-5 text-primary" />
              <div className="text-3xl font-sans font-bold text-foreground tracking-tight">
                {totalDistance.toFixed(2)}
              </div>
              <span className="text-sm text-muted-foreground font-medium self-end mb-1">m</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Floating Controls - Bottom Center */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
        <Button
          onClick={handleUndo}
          disabled={lines.length === 0}
          variant="secondary"
          size="lg"
          className="flex items-center gap-2 backdrop-blur-md rounded-full shadow-lg"
        >
          <IconArrowBackUp className="w-5 h-5" />
          Undo
        </Button>

        <Button
          onClick={handleClear}
          disabled={lines.length === 0}
          variant="destructive"
          size="lg"
          className="flex items-center gap-2 backdrop-blur-md rounded-full shadow-lg"
        >
          <IconTrash className="w-5 h-5" />
          Clear
        </Button>
      </div>
    </div>
  );
}