import { useState, useCallback } from 'react';
import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PitchCanvas } from '@/components/pitch-measure/PitchCanvas';
import { type LineSegment } from '@/components/pitch-measure/types';
import { IconRuler, IconTrash, IconArrowBackUp } from '@tabler/icons-react';

const PITCH_DIMENSIONS = {
  width: 60,
  height: 90
};

export function PitchMeasurePage() {
  const [lines, setLines] = useState<LineSegment[]>([]);

  const totalDistance = lines.reduce((acc, line) => acc + line.length, 0);

  const handleClear = useCallback(() => {
    if (lines.length > 0 && confirm('Are you sure you want to clear all measurements?')) {
      setLines([]);
    }
  }, [lines.length]);

  const handleUndo = useCallback(() => {
    setLines(prev => prev.slice(0, -1));
  }, []);

  return (
    <Layout>
      <div className="relative h-screen w-full bg-slate-950 overflow-hidden">
        {/* Main Full Screen Canvas */}
        <PitchCanvas
          lines={lines}
          onLinesChange={setLines}
          dimensions={PITCH_DIMENSIONS}
        />

        {/* Stats Overlay - Top Left */}
        <div className="absolute top-4 left-4 md:top-8 md:left-8 z-20 pointer-events-none">
          <Card className="min-w-[180px] bg-slate-900/90 backdrop-blur-xl border-white/10 shadow-2xl">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">
                <IconRuler className="w-4 h-4 text-green-500" />
                <span>Total Distance</span>
              </div>
              <div className="text-5xl font-mono font-bold text-white tracking-tight">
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
    </Layout>
  );
}