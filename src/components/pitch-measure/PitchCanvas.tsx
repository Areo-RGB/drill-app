import React, { useRef, useState, useEffect } from 'react';
import { type Point, type LineSegment, type FieldDimensions } from './types';
import { IconRuler } from '@tabler/icons-react';

interface PitchCanvasProps {
  lines: LineSegment[];
  onLinesChange: (lines: LineSegment[]) => void;
  dimensions: FieldDimensions;
}

interface TransformState {
  x: number;
  y: number;
  k: number;
}

export const PitchCanvas: React.FC<PitchCanvasProps> = ({ lines, onLinesChange, dimensions }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<SVGGElement>(null);

  const [transform, setTransform] = useState<TransformState>({ x: 0, y: 0, k: 1 });
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point | null>(null);

  const pointerMap = useRef<Map<number, Point>>(new Map());
  const prevPinchDiff = useRef<number | null>(null);
  const prevPinchCenter = useRef<Point | null>(null);
  const isPanning = useRef(false);

  useEffect(() => {
    if (containerRef.current) {
      const { clientWidth, clientHeight } = containerRef.current;
      const padding = 40;
      const scaleX = (clientWidth - padding * 2) / dimensions.width;
      const scaleY = (clientHeight - padding * 2) / dimensions.height;
      const scale = Math.min(scaleX, scaleY);

      setTransform({
        x: (clientWidth - dimensions.width * scale) / 2,
        y: (clientHeight - dimensions.height * scale) / 2,
        k: scale
      });
    }
  }, [dimensions]);

  const getSVGPoint = (clientX: number, clientY: number): Point => {
    if (!contentRef.current) return { x: 0, y: 0 };
    const CTM = contentRef.current.getScreenCTM();
    if (!CTM) return { x: 0, y: 0 };

    let x = (clientX - CTM.e) / CTM.a;
    let y = (clientY - CTM.f) / CTM.d;

    const SNAP_THRESHOLD = 5;

    if (Math.abs(x) < SNAP_THRESHOLD) x = 0;
    if (Math.abs(x - dimensions.width) < SNAP_THRESHOLD) x = dimensions.width;
    if (Math.abs(y) < SNAP_THRESHOLD) y = 0;
    if (Math.abs(y - dimensions.height) < SNAP_THRESHOLD) y = dimensions.height;

    return {
      x: Math.max(0, Math.min(dimensions.width, x)),
      y: Math.max(0, Math.min(dimensions.height, y))
    };
  };

  const calculateSnappedPoint = (start: Point, current: Point): Point => {
    const dx = Math.abs(current.x - start.x);
    const dy = Math.abs(current.y - start.y);

    if (dx > dy) {
      return { x: current.x, y: start.y };
    } else {
      return { x: start.x, y: current.y };
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (isDrawing) return;

    const zoomIntensity = 0.002;
    const delta = -e.deltaY;
    const scaleFactor = Math.exp(delta * zoomIntensity);

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const cursorX = e.clientX - rect.left;
    const cursorY = e.clientY - rect.top;

    setTransform((prev: TransformState) => {
      const newK = Math.max(0.1, Math.min(50, prev.k * scaleFactor));
      const newX = cursorX - (cursorX - prev.x) * (newK / prev.k);
      const newY = cursorY - (cursorY - prev.y) * (newK / prev.k);
      return { x: newX, y: newY, k: newK };
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerMap.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pointers = Array.from(pointerMap.current.values());

    if (e.button === 1 || e.button === 2 || pointers.length === 2) {
      isPanning.current = true;
      setIsDrawing(false);
      setStartPoint(null);
      setCurrentPoint(null);

      if (pointers.length === 2) {
        const p1 = pointers[0];
        const p2 = pointers[1];
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        prevPinchDiff.current = dist;
        prevPinchCenter.current = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      }
      return;
    }

    if (pointers.length === 1 && e.button === 0 && !isPanning.current) {
      const point = getSVGPoint(e.clientX, e.clientY);
      setStartPoint(point);
      setCurrentPoint(point);
      setIsDrawing(true);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    pointerMap.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pointers = Array.from(pointerMap.current.values());

    if (pointers.length === 2) {
      const p1 = pointers[0];
      const p2 = pointers[1];
      const curDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const curCenter = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };

      if (prevPinchDiff.current !== null && prevPinchCenter.current !== null) {
        const dx = curCenter.x - prevPinchCenter.current.x;
        const dy = curCenter.y - prevPinchCenter.current.y;
        const scaleFactor = curDist / prevPinchDiff.current;

        setTransform((prev: TransformState) => {
          const newK = Math.max(0.1, Math.min(50, prev.k * scaleFactor));
          const newX = curCenter.x - (curCenter.x - prev.x) * scaleFactor + dx;
          const newY = curCenter.y - (curCenter.y - prev.y) * scaleFactor + dy;
          return { x: newX, y: newY, k: newK };
        });
      }

      prevPinchDiff.current = curDist;
      prevPinchCenter.current = curCenter;
      return;
    }

    if (isPanning.current && pointers.length === 1) {
      const dx = e.movementX;
      const dy = e.movementY;
      setTransform((prev: TransformState) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      return;
    }

    if (isDrawing && startPoint) {
      const rawPoint = getSVGPoint(e.clientX, e.clientY);
      const snapped = calculateSnappedPoint(startPoint, rawPoint);
      setCurrentPoint(snapped);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    pointerMap.current.delete(e.pointerId);

    if (pointerMap.current.size === 0) {
      isPanning.current = false;
      prevPinchDiff.current = null;
      prevPinchCenter.current = null;
    }

    if (isDrawing && startPoint && currentPoint) {
      const dist = Math.sqrt(
        Math.pow(currentPoint.x - startPoint.x, 2) +
        Math.pow(currentPoint.y - startPoint.y, 2)
      );

      if (dist > 0.1) {
        const orientation = startPoint.y === currentPoint.y ? 'horizontal' : 'vertical';
        const newLine: LineSegment = {
          id: Math.random().toString(36).substr(2, 9),
          start: startPoint,
          end: currentPoint,
          length: dist,
          orientation,
          timestamp: Date.now()
        };
        onLinesChange([...lines, newLine]);
      }
      setIsDrawing(false);
      setStartPoint(null);
      setCurrentPoint(null);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const renderDraftLine = () => {
    if (!isDrawing || !startPoint || !currentPoint) return null;

    const length = Math.sqrt(
      Math.pow(currentPoint.x - startPoint.x, 2) +
      Math.pow(currentPoint.y - startPoint.y, 2)
    );

    const midX = (startPoint.x + currentPoint.x) / 2;
    const midY = (startPoint.y + currentPoint.y) / 2;
    const fontSize = 2;

    return (
      <g>
        <line
          x1={startPoint.x}
          y1={startPoint.y}
          x2={currentPoint.x}
          y2={currentPoint.y}
          stroke="white"
          strokeWidth="0.5"
          strokeDasharray="1 0.5"
          className="animate-pulse"
        />
        <rect
          x={midX - 3}
          y={midY - 2.5}
          width="6"
          height="5"
          rx="1"
          fill="rgba(0,0,0,0.7)"
        />
        <text
          x={midX}
          y={midY}
          fill="white"
          fontSize={fontSize}
          textAnchor="middle"
          dominantBaseline="middle"
          className="font-mono font-bold"
        >
          {length.toFixed(1)}m
        </text>
      </g>
    );
  };

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;
  const penaltyWidth = 40.32;
  const penaltyDepth = 16.5;
  const penaltyX = centerX - (penaltyWidth / 2);
  const goalAreaWidth = 18.32;
  const goalAreaDepth = 5.5;
  const goalAreaX = centerX - (goalAreaWidth / 2);
  const penaltySpotDist = 11;
  const arcDx = 7.31;
  const arcStartX = centerX - arcDx;
  const arcEndX = centerX + arcDx;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-slate-900 overflow-hidden touch-none"
      onWheel={handleWheel}
      onContextMenu={handleContextMenu}
    >
      <svg
        className="w-full h-full block cursor-crosshair"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <g
          ref={contentRef}
          transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}
        >
          <defs>
            <pattern id="grass" width="60" height="10" patternUnits="userSpaceOnUse">
              <rect width="60" height="5" fill="#2e8b57" />
              <rect y="5" width="60" height="5" fill="#287a4d" />
            </pattern>
            <marker id="arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4 L1,2 z" fill="#fbbf24" />
            </marker>
            <marker id="circle" markerWidth="3" markerHeight="3" refX="1.5" refY="1.5">
              <circle cx="1.5" cy="1.5" r="1" fill="#fbbf24" />
            </marker>
          </defs>
          <rect x="-500" y="-500" width={dimensions.width + 1000} height={dimensions.height + 1000} fill="#1a1a1a" opacity="0" />
          <rect width={dimensions.width} height={dimensions.height} fill="url(#grass)" />

          <g stroke="rgba(255,255,255,0.7)" strokeWidth="0.4" fill="none">
            <rect x="0" y="0" width={dimensions.width} height={dimensions.height} />
            <line x1="0" y1={centerY} x2={dimensions.width} y2={centerY} />
            <circle cx={centerX} cy={centerY} r="9.15" />
            <circle cx={centerX} cy={centerY} r="0.3" fill="rgba(255,255,255,0.7)" />

            <rect x={penaltyX} y="0" width={penaltyWidth} height={penaltyDepth} />
            <rect x={goalAreaX} y="0" width={goalAreaWidth} height={goalAreaDepth} />
            <circle cx={centerX} cy={penaltySpotDist} r="0.3" fill="rgba(255,255,255,0.7)" />
            <path d={`M ${arcStartX} ${penaltyDepth} A 9.15 9.15 0 0 0 ${arcEndX} ${penaltyDepth}`} />

            <rect x={penaltyX} y={dimensions.height - penaltyDepth} width={penaltyWidth} height={penaltyDepth} />
            <rect x={goalAreaX} y={dimensions.height - goalAreaDepth} width={goalAreaWidth} height={goalAreaDepth} />
            <circle cx={centerX} cy={dimensions.height - penaltySpotDist} r="0.3" fill="rgba(255,255,255,0.7)" />
            <path d={`M ${arcStartX} ${dimensions.height - penaltyDepth} A 9.15 9.15 0 0 1 ${arcEndX} ${dimensions.height - penaltyDepth}`} />

            <path d="M 0 1 A 1 1 0 0 0 1 0" />
            <path d={`M ${dimensions.width - 1} 0 A 1 1 0 0 0 ${dimensions.width} 1`} />
            <path d={`M ${dimensions.width} ${dimensions.height - 1} A 1 1 0 0 0 ${dimensions.width - 1} ${dimensions.height}`} />
            <path d={`M 1 ${dimensions.height} A 1 1 0 0 0 0 ${dimensions.height - 1}`} />

            <path d={`M ${centerX - 3.66} 0 L ${centerX - 3.66} -1 L ${centerX + 3.66} -1 L ${centerX + 3.66} 0`} strokeWidth="0.5" />
            <path d={`M ${centerX - 3.66} ${dimensions.height} L ${centerX - 3.66} ${dimensions.height + 1} L ${centerX + 3.66} ${dimensions.height + 1} L ${centerX + 3.66} ${dimensions.height}`} strokeWidth="0.5" />
          </g>

          {lines.map((line) => {
            const midX = (line.start.x + line.end.x) / 2;
            const midY = (line.start.y + line.end.y) / 2;
            return (
              <g key={line.id}>
                <line
                  x1={line.start.x}
                  y1={line.start.y}
                  x2={line.end.x}
                  y2={line.end.y}
                  stroke="black"
                  strokeWidth="0.8"
                  opacity="0.3"
                />
                <line
                  x1={line.start.x}
                  y1={line.start.y}
                  x2={line.end.x}
                  y2={line.end.y}
                  stroke="#fbbf24"
                  strokeWidth="0.4"
                  markerEnd="url(#arrow)"
                  markerStart="url(#circle)"
                />
                <rect
                  x={midX - 2.5}
                  y={midY - 1.5}
                  width="5"
                  height="3"
                  rx="0.5"
                  fill="white"
                  opacity="0.9"
                />
                <text
                  x={midX}
                  y={midY}
                  fill="black"
                  fontSize="1.5"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-bold font-mono"
                >
                  {line.length.toFixed(1)}
                </text>
              </g>
            );
          })}

          {renderDraftLine()}
        </g>
      </svg>

      {lines.length === 0 && !isDrawing && transform.k === 1 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-black/50 backdrop-blur-sm text-white px-6 py-4 rounded-xl flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <IconRuler className="w-8 h-8 mb-2 text-yellow-400" />
            <p className="text-lg font-medium">Click & Drag to measure</p>
            <p className="text-sm text-gray-300">Wheel or Pinch to Zoom • Right-click to Pan</p>
          </div>
        </div>
      )}
    </div>
  );
};