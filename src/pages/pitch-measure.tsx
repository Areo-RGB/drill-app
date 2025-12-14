import { useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PitchCanvas } from '@/components/pitch-measure/PitchCanvas';
import { type LineSegment } from '@/components/pitch-measure/types';
import { PITCH_TYPES, type PitchConfig } from '@/components/pitch-measure/pitchTypes';
import { ModeToggle } from '@/components/mode-toggle';
import { MobileMenu } from '@/components/mobile-menu';
import { IconRuler, IconTrash, IconArrowBackUp, IconGripVertical, IconMagnet } from '@tabler/icons-react';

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
    <div className="fixed inset-0 w-screen h-screen bg-slate-950 overflow-hidden">
      {/* Main Full Screen Canvas */}
      <PitchCanvas
        lines={lines}
        onLinesChange={setLines}
        dimensions={selectedPitch.dimensions}
        pitchType={selectedPitch.type}
        snapEnabled={snapEnabled}
      />

      {/* Header Overlay */}
      <header className="absolute top-0 left-0 right-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-white/10">
        <div className="px-4 py-3 flex items-center justify-between">
          <MobileMenu />
          <Link to="/" className="text-lg font-bold text-white">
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
        <Card className="min-w-[180px] bg-slate-900/90 backdrop-blur-xl border-white/10 shadow-2xl">
          {/* Drag Handle */}
          <div
            className="flex items-center justify-center py-1.5 cursor-grab active:cursor-grabbing border-b border-white/5 hover:bg-white/5 transition-colors rounded-t-xl"
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
          >
            <IconGripVertical className="w-4 h-4 text-slate-500" />
          </div>

          <CardContent className="p-4 pt-3">
            {/* Pitch Type Switcher */}
            <div className="flex gap-1.5 mb-3">
              {PITCH_TYPES.map((pitch) => (
                <button
                  key={pitch.id}
                  onClick={() => handlePitchChange(pitch)}
                  className={`
                    flex-1 px-2 py-1.5 rounded-lg text-sm font-medium transition-all
                    flex items-center justify-center gap-1.5
                    ${selectedPitch.id === pitch.id
                      ? 'bg-green-600/80 text-white shadow-lg'
                      : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-slate-200'}
                  `}
                  title={`${pitch.name} (${pitch.dimensions.width}×${pitch.dimensions.height}m)`}
                >
                  <span className="text-base">{pitch.icon}</span>
                  <span className="text-xs">{pitch.name}</span>
                </button>
              ))}
            </div>

            {/* Snap Toggle */}
            <button
              onClick={() => setSnapEnabled(!snapEnabled)}
              className={`
                w-full px-2 py-1.5 rounded-lg text-xs font-medium transition-all mb-3
                flex items-center justify-center gap-1.5
                ${snapEnabled
                  ? 'bg-amber-600/80 text-white shadow-lg'
                  : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-slate-200'}
              `}
              title={snapEnabled ? 'Snap to landmarks enabled' : 'Snap to landmarks disabled'}
            >
              <IconMagnet className="w-3.5 h-3.5" />
              <span>Snap {snapEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
              <IconRuler className="w-4 h-4 text-green-500" />
              <span>Total Distance</span>
            </div>
            <div className="text-5xl font-sans font-bold text-white tracking-tight">
              {totalDistance.toFixed(2)}
              <span className="text-xl text-slate-500 ml-2 font-medium">m</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Floating Controls - Bottom Center */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
        <Button
          onClick={handleUndo}
          disabled={lines.length === 0}
          variant="outline"
          size="lg"
          className="flex items-center gap-2 bg-slate-800/90 hover:bg-slate-700/90 border-white/10 text-white backdrop-blur-md rounded-full"
        >
          <IconArrowBackUp className="w-5 h-5" />
          Undo
        </Button>

        <Button
          onClick={handleClear}
          disabled={lines.length === 0}
          variant="outline"
          size="lg"
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border-red-500/20 backdrop-blur-md rounded-full"
        >
          <IconTrash className="w-5 h-5" />
          Clear
        </Button>
      </div>
    </div>
  );
}