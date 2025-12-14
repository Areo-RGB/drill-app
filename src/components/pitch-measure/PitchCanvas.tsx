import React, { useRef, useState, useEffect } from 'react';
import { type Point, type LineSegment, type FieldDimensions } from './types';
import { IconRuler } from '@tabler/icons-react';
import { FOOTBALL_MEASUREMENTS, HOCKEY_MEASUREMENTS } from './pitchTypes';

interface PitchCanvasProps {
  lines: LineSegment[];
  onLinesChange: (lines: LineSegment[]) => void;
  dimensions: FieldDimensions;
  pitchType: 'football' | 'hockey';
  snapEnabled: boolean;
}

interface TransformState {
  x: number;
  y: number;
  k: number;
}

export const PitchCanvas: React.FC<PitchCanvasProps> = ({ lines, onLinesChange, dimensions, pitchType, snapEnabled }) => {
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

    // If snapping is disabled, just clamp to field bounds
    if (!snapEnabled) {
      return {
        x: Math.max(0, Math.min(dimensions.width, x)),
        y: Math.max(0, Math.min(dimensions.height, y))
      };
    }

    const SNAP_THRESHOLD = 2; // Snap threshold in meters

    // Known pitch landmarks for accurate measurements
    const centerX = dimensions.width / 2;
    const centerY = dimensions.height / 2;

    // Build array of snap points based on pitch type
    let snapPoints: Point[] = [
      // Common: Corners
      { x: 0, y: 0 },
      { x: dimensions.width, y: 0 },
      { x: 0, y: dimensions.height },
      { x: dimensions.width, y: dimensions.height },

      // Common: Center
      { x: centerX, y: centerY },

      // Common: Halfway line ends
      { x: 0, y: centerY },
      { x: dimensions.width, y: centerY },
    ];

    let snapLines: { x: number[], y: number[] };

    if (pitchType === 'hockey') {
      // Hockey-specific measurements
      const quarterLineDistance = HOCKEY_MEASUREMENTS.quarterLineDistance; // 22.90m
      const circleRadius = HOCKEY_MEASUREMENTS.circleRadius; // 14.63m
      const hockeyPenaltySpot = HOCKEY_MEASUREMENTS.penaltySpotDistance; // 6.475m
      const penaltyCornerMark = HOCKEY_MEASUREMENTS.penaltyCornerMark; // 9.14m
      const hockeyGoalWidth = HOCKEY_MEASUREMENTS.goalWidth; // 3.66m
      const halfField = dimensions.height / 2; // 45.70m

      snapPoints = snapPoints.concat([
        // Quarter line intersections (22.90m from goals)
        { x: 0, y: quarterLineDistance },
        { x: dimensions.width, y: quarterLineDistance },
        { x: centerX, y: quarterLineDistance },
        { x: 0, y: dimensions.height - quarterLineDistance },
        { x: dimensions.width, y: dimensions.height - quarterLineDistance },
        { x: centerX, y: dimensions.height - quarterLineDistance },

        // Shooting circle points (14.63m radius)
        { x: centerX - circleRadius, y: 0 },
        { x: centerX + circleRadius, y: 0 },
        { x: centerX - circleRadius, y: dimensions.height },
        { x: centerX + circleRadius, y: dimensions.height },

        // Penalty spots (6.475m from goal line)
        { x: centerX, y: hockeyPenaltySpot },
        { x: centerX, y: dimensions.height - hockeyPenaltySpot },

        // Penalty corner marks (9.14m from corners)
        { x: penaltyCornerMark, y: 0 },
        { x: dimensions.width - penaltyCornerMark, y: 0 },
        { x: penaltyCornerMark, y: dimensions.height },
        { x: dimensions.width - penaltyCornerMark, y: dimensions.height },

        // Goal posts (3.66m wide)
        { x: centerX - hockeyGoalWidth / 2, y: 0 },
        { x: centerX + hockeyGoalWidth / 2, y: 0 },
        { x: centerX - hockeyGoalWidth / 2, y: dimensions.height },
        { x: centerX + hockeyGoalWidth / 2, y: dimensions.height },

        // === CALCULATED/DERIVED POINTS ===

        // Quarter line corners (intersection with sidelines)
        { x: 0, y: quarterLineDistance },
        { x: dimensions.width, y: quarterLineDistance },

        // Shooting circle at quarter line intersection
        { x: centerX - circleRadius, y: quarterLineDistance },
        { x: centerX + circleRadius, y: quarterLineDistance },
        { x: centerX - circleRadius, y: dimensions.height - quarterLineDistance },
        { x: centerX + circleRadius, y: dimensions.height - quarterLineDistance },

        // Points along shooting circle arc (at key angles: 45°, 90°)
        // Top circle arc points
        { x: centerX - circleRadius * Math.cos(Math.PI / 4), y: circleRadius * Math.sin(Math.PI / 4) },
        { x: centerX + circleRadius * Math.cos(Math.PI / 4), y: circleRadius * Math.sin(Math.PI / 4) },
        { x: centerX, y: circleRadius }, // Top of arc
        // Bottom circle arc points
        { x: centerX - circleRadius * Math.cos(Math.PI / 4), y: dimensions.height - circleRadius * Math.sin(Math.PI / 4) },
        { x: centerX + circleRadius * Math.cos(Math.PI / 4), y: dimensions.height - circleRadius * Math.sin(Math.PI / 4) },
        { x: centerX, y: dimensions.height - circleRadius }, // Bottom of arc

        // Midpoints of field sections
        { x: centerX, y: quarterLineDistance / 2 }, // Mid between goal and quarter
        { x: centerX, y: halfField - quarterLineDistance / 2 }, // Mid between quarter and center
        { x: centerX, y: halfField + quarterLineDistance / 2 }, // Mid between center and quarter
        { x: centerX, y: dimensions.height - quarterLineDistance / 2 }, // Mid between quarter and goal

        // Sideline quarter points (useful for positioning)
        { x: dimensions.width / 4, y: 0 },
        { x: dimensions.width * 3 / 4, y: 0 },
        { x: dimensions.width / 4, y: dimensions.height },
        { x: dimensions.width * 3 / 4, y: dimensions.height },
        { x: dimensions.width / 4, y: centerY },
        { x: dimensions.width * 3 / 4, y: centerY },

        // Penalty corner area (intersection of 9.14m mark with circle)
        { x: penaltyCornerMark, y: quarterLineDistance },
        { x: dimensions.width - penaltyCornerMark, y: quarterLineDistance },
        { x: penaltyCornerMark, y: dimensions.height - quarterLineDistance },
        { x: dimensions.width - penaltyCornerMark, y: dimensions.height - quarterLineDistance },
      ]);

      snapLines = {
        x: [0, dimensions.width, centerX,
          centerX - circleRadius, centerX + circleRadius,
          centerX - hockeyGoalWidth / 2, centerX + hockeyGoalWidth / 2,
          penaltyCornerMark, dimensions.width - penaltyCornerMark,
          dimensions.width / 4, dimensions.width * 3 / 4],
        y: [0, dimensions.height, centerY,
          quarterLineDistance, dimensions.height - quarterLineDistance,
          hockeyPenaltySpot, dimensions.height - hockeyPenaltySpot,
          circleRadius, dimensions.height - circleRadius,
          quarterLineDistance / 2, dimensions.height - quarterLineDistance / 2]
      };
    } else {
      // Football-specific measurements
      const cornerArcRadius = FOOTBALL_MEASUREMENTS.cornerArcRadius; // 1m
      const centerCircleRadius = FOOTBALL_MEASUREMENTS.centerCircleRadius; // 9.15m
      const penaltyWidth = FOOTBALL_MEASUREMENTS.penaltyWidth; // 40.32m
      const penaltyDepth = FOOTBALL_MEASUREMENTS.penaltyDepth; // 16.5m
      const goalAreaWidth = FOOTBALL_MEASUREMENTS.goalAreaWidth; // 18.32m
      const goalAreaDepth = FOOTBALL_MEASUREMENTS.goalAreaDepth; // 5.5m
      const penaltySpotDist = FOOTBALL_MEASUREMENTS.penaltySpotDist; // 11m
      const goalWidth = FOOTBALL_MEASUREMENTS.goalWidth; // 7.32m
      const penaltyArcRadius = FOOTBALL_MEASUREMENTS.penaltyArcRadius; // 9.15m

      // Use precise calculation for arc intersection
      // x^2 + (16.5 - 11)^2 = 9.15^2  => x^2 + 5.5^2 = 9.15^2
      const arcIntersectX = Math.sqrt(Math.pow(9.15, 2) - Math.pow(5.5, 2)); // ~7.3125

      snapPoints = snapPoints.concat([
        // Corner arc endpoints (1m radius)
        { x: cornerArcRadius, y: 0 },
        { x: 0, y: cornerArcRadius },
        { x: dimensions.width - cornerArcRadius, y: 0 },
        { x: dimensions.width, y: cornerArcRadius },
        { x: cornerArcRadius, y: dimensions.height },
        { x: 0, y: dimensions.height - cornerArcRadius },
        { x: dimensions.width - cornerArcRadius, y: dimensions.height },
        { x: dimensions.width, y: dimensions.height - cornerArcRadius },

        // Center circle points (9.15m radius)
        { x: centerX - centerCircleRadius, y: centerY },
        { x: centerX + centerCircleRadius, y: centerY },
        { x: centerX, y: centerY - centerCircleRadius },
        { x: centerX, y: centerY + centerCircleRadius },

        // Penalty area - top
        { x: centerX - penaltyWidth / 2, y: 0 },
        { x: centerX + penaltyWidth / 2, y: 0 },
        { x: centerX - penaltyWidth / 2, y: penaltyDepth },
        { x: centerX + penaltyWidth / 2, y: penaltyDepth },

        // Penalty area - bottom
        { x: centerX - penaltyWidth / 2, y: dimensions.height },
        { x: centerX + penaltyWidth / 2, y: dimensions.height },
        { x: centerX - penaltyWidth / 2, y: dimensions.height - penaltyDepth },
        { x: centerX + penaltyWidth / 2, y: dimensions.height - penaltyDepth },

        // Goal area - top
        { x: centerX - goalAreaWidth / 2, y: 0 },
        { x: centerX + goalAreaWidth / 2, y: 0 },
        { x: centerX - goalAreaWidth / 2, y: goalAreaDepth },
        { x: centerX + goalAreaWidth / 2, y: goalAreaDepth },

        // Goal area - bottom
        { x: centerX - goalAreaWidth / 2, y: dimensions.height },
        { x: centerX + goalAreaWidth / 2, y: dimensions.height },
        { x: centerX - goalAreaWidth / 2, y: dimensions.height - goalAreaDepth },
        { x: centerX + goalAreaWidth / 2, y: dimensions.height - goalAreaDepth },

        // Penalty spots (11m)
        { x: centerX, y: penaltySpotDist },
        { x: centerX, y: dimensions.height - penaltySpotDist },

        // Goal posts (7.32m wide)
        { x: centerX - goalWidth / 2, y: 0 },
        { x: centerX + goalWidth / 2, y: 0 },
        { x: centerX - goalWidth / 2, y: dimensions.height },
        { x: centerX + goalWidth / 2, y: dimensions.height },

        // === CALCULATED/DERIVED POINTS ===

        // Center circle at 45° angles (diagonal points)
        { x: centerX - centerCircleRadius * Math.cos(Math.PI / 4), y: centerY - centerCircleRadius * Math.sin(Math.PI / 4) },
        { x: centerX + centerCircleRadius * Math.cos(Math.PI / 4), y: centerY - centerCircleRadius * Math.sin(Math.PI / 4) },
        { x: centerX - centerCircleRadius * Math.cos(Math.PI / 4), y: centerY + centerCircleRadius * Math.sin(Math.PI / 4) },
        { x: centerX + centerCircleRadius * Math.cos(Math.PI / 4), y: centerY + centerCircleRadius * Math.sin(Math.PI / 4) },

        // Penalty arc intersection with penalty box (D arc endpoints) - [USER REQUESTED]
        // Top penalty area
        { x: centerX - arcIntersectX, y: penaltyDepth },
        { x: centerX + arcIntersectX, y: penaltyDepth },
        // Bottom penalty area
        { x: centerX - arcIntersectX, y: dimensions.height - penaltyDepth },
        { x: centerX + arcIntersectX, y: dimensions.height - penaltyDepth },

        // Top of penalty arc (furthest point from goal)
        { x: centerX, y: penaltySpotDist + penaltyArcRadius },
        { x: centerX, y: dimensions.height - penaltySpotDist - penaltyArcRadius },

        // Penalty box midpoints
        { x: centerX, y: penaltyDepth / 2 }, // Mid of top penalty area
        { x: centerX, y: dimensions.height - penaltyDepth / 2 }, // Mid of bottom penalty area
        { x: centerX - penaltyWidth / 4, y: penaltyDepth },
        { x: centerX + penaltyWidth / 4, y: penaltyDepth },
        { x: centerX - penaltyWidth / 4, y: dimensions.height - penaltyDepth },
        { x: centerX + penaltyWidth / 4, y: dimensions.height - penaltyDepth },

        // Goal area midpoints
        { x: centerX, y: goalAreaDepth },
        { x: centerX, y: dimensions.height - goalAreaDepth },

        // Intersection of penalty box with center of field (width-wise)
        { x: centerX - penaltyWidth / 2, y: centerY },
        { x: centerX + penaltyWidth / 2, y: centerY },

        // Field thirds (useful for tactical positioning)
        { x: 0, y: dimensions.height / 3 },
        { x: dimensions.width, y: dimensions.height / 3 },
        { x: centerX, y: dimensions.height / 3 },
        { x: 0, y: dimensions.height * 2 / 3 },
        { x: dimensions.width, y: dimensions.height * 2 / 3 },
        { x: centerX, y: dimensions.height * 2 / 3 },

        // Field quarter widths
        { x: dimensions.width / 4, y: 0 },
        { x: dimensions.width * 3 / 4, y: 0 },
        { x: dimensions.width / 4, y: dimensions.height },
        { x: dimensions.width * 3 / 4, y: dimensions.height },
        { x: dimensions.width / 4, y: centerY },
        { x: dimensions.width * 3 / 4, y: centerY },

        // 6-yard box corners (common reference)
        { x: centerX - goalAreaWidth / 2, y: goalAreaDepth },
        { x: centerX + goalAreaWidth / 2, y: goalAreaDepth },
        { x: centerX - goalAreaWidth / 2, y: dimensions.height - goalAreaDepth },
        { x: centerX + goalAreaWidth / 2, y: dimensions.height - goalAreaDepth },

        // Corner arc 45° point (midpoint of arc curve)
        { x: cornerArcRadius * Math.cos(Math.PI / 4), y: cornerArcRadius * Math.sin(Math.PI / 4) },
        { x: dimensions.width - cornerArcRadius * Math.cos(Math.PI / 4), y: cornerArcRadius * Math.sin(Math.PI / 4) },
        { x: cornerArcRadius * Math.cos(Math.PI / 4), y: dimensions.height - cornerArcRadius * Math.sin(Math.PI / 4) },
        { x: dimensions.width - cornerArcRadius * Math.cos(Math.PI / 4), y: dimensions.height - cornerArcRadius * Math.sin(Math.PI / 4) },
      ]);

      snapLines = {
        x: [0, dimensions.width, centerX,
          centerX - penaltyWidth / 2, centerX + penaltyWidth / 2,
          centerX - goalAreaWidth / 2, centerX + goalAreaWidth / 2,
          centerX - goalWidth / 2, centerX + goalWidth / 2,
          dimensions.width / 4, dimensions.width * 3 / 4,
          centerX - arcIntersectX, centerX + arcIntersectX],
        y: [0, dimensions.height, centerY,
          penaltyDepth, dimensions.height - penaltyDepth,
          goalAreaDepth, dimensions.height - goalAreaDepth,
          penaltySpotDist, dimensions.height - penaltySpotDist,
          penaltySpotDist + penaltyArcRadius, dimensions.height - penaltySpotDist - penaltyArcRadius,
          dimensions.height / 3, dimensions.height * 2 / 3]
      };
    }

    // === DYNAMIC ANCHORS FROM EXISTING MEASUREMENTS ===
    // Add endpoints, midpoints, and line positions from already-drawn lines
    for (const L of lines) {
      // Endpoints
      snapPoints.push(
        { x: L.start.x, y: L.start.y },
        { x: L.end.x, y: L.end.y },
      );
      // Midpoint
      snapPoints.push({
        x: (L.start.x + L.end.x) / 2,
        y: (L.start.y + L.end.y) / 2
      });
      // Treat measured lines as snap-lines for alignment
      if (L.orientation === 'vertical') {
        snapLines.x.push(L.start.x);
      } else {
        snapLines.y.push(L.start.y);
      }
    }

    // === EXTRA FRACTIONS (1/6, 1/3, 2/3, 5/6) ===
    const fractions = [1 / 6, 1 / 3, 2 / 3, 5 / 6];
    for (const f of fractions) {
      const xf = dimensions.width * f;
      const yf = dimensions.height * f;
      // Add as snap lines
      snapLines.x.push(xf);
      snapLines.y.push(yf);
      // Key intersection points
      snapPoints.push(
        { x: xf, y: 0 },
        { x: xf, y: centerY },
        { x: xf, y: dimensions.height },
        { x: 0, y: yf },
        { x: centerX, y: yf },
        { x: dimensions.width, y: yf },
      );
    }

    // Find nearest snap point
    let nearestDist = SNAP_THRESHOLD;
    let snappedX = x;
    let snappedY = y;

    for (const pt of snapPoints) {
      const dist = Math.hypot(x - pt.x, y - pt.y);
      if (dist < nearestDist) {
        nearestDist = dist;
        snappedX = pt.x;
        snappedY = pt.y;
      }
    }

    // Check if we should snap to a line instead (if not already snapped to a point)
    if (nearestDist >= SNAP_THRESHOLD) {
      for (const lineX of snapLines.x) {
        if (Math.abs(x - lineX) < SNAP_THRESHOLD) {
          snappedX = lineX;
          break;
        }
      }
      for (const lineY of snapLines.y) {
        if (Math.abs(y - lineY) < SNAP_THRESHOLD) {
          snappedY = lineY;
          break;
        }
      }
    }

    return {
      x: Math.max(0, Math.min(dimensions.width, snappedX)),
      y: Math.max(0, Math.min(dimensions.height, snappedY))
    };
  };

  const calculateSnappedPoint = (start: Point, current: Point): Point => {
    const dx = current.x - start.x;
    const dy = current.y - start.y;
    const len = Math.hypot(dx, dy);

    if (len < 0.1) return current; // Too close, no snapping

    // Normalize direction
    const ux = dx / len;
    const uy = dy / len;

    // Allowed angles: 0° (right), 45°, 90° (up), 135°, 180°, 225°, 270°, 315°
    const angles = [0, 45, 90, 135, 180, 225, 270, 315];
    let bestAngle = 0;
    let bestDot = -1;

    for (const a of angles) {
      const rad = (a * Math.PI) / 180;
      const ax = Math.cos(rad);
      const ay = Math.sin(rad);
      const dot = ux * ax + uy * ay; // Cosine similarity
      if (dot > bestDot) {
        bestDot = dot;
        bestAngle = a;
      }
    }

    // Project onto the best angle direction
    const rad = (bestAngle * Math.PI) / 180;
    const ax = Math.cos(rad);
    const ay = Math.sin(rad);
    const proj = dx * ax + dy * ay; // Projection length

    return {
      x: start.x + proj * ax,
      y: start.y + proj * ay
    };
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

  // Football measurements
  const penaltyWidth = FOOTBALL_MEASUREMENTS.penaltyWidth;
  const penaltyDepth = FOOTBALL_MEASUREMENTS.penaltyDepth;
  const penaltyX = centerX - (penaltyWidth / 2);
  const goalAreaWidth = FOOTBALL_MEASUREMENTS.goalAreaWidth;
  const goalAreaDepth = FOOTBALL_MEASUREMENTS.goalAreaDepth;
  const goalAreaX = centerX - (goalAreaWidth / 2);
  const penaltySpotDist = FOOTBALL_MEASUREMENTS.penaltySpotDist;
  const arcDx = 7.31;
  const arcStartX = centerX - arcDx;
  const arcEndX = centerX + arcDx;

  // Hockey measurements
  const quarterLineDistance = HOCKEY_MEASUREMENTS.quarterLineDistance;
  const circleRadius = HOCKEY_MEASUREMENTS.circleRadius;
  const hockeyGoalWidth = HOCKEY_MEASUREMENTS.goalWidth;
  const hockeyPenaltySpot = HOCKEY_MEASUREMENTS.penaltySpotDistance;
  const penaltyCornerMark = HOCKEY_MEASUREMENTS.penaltyCornerMark;

  // Render football field markings
  const renderFootballField = () => (
    <g stroke="#ffffff" strokeWidth="0.4" fill="none" opacity="0.7">
      <rect x="0" y="0" width={dimensions.width} height={dimensions.height} />
      <line x1="0" y1={centerY} x2={dimensions.width} y2={centerY} />
      <circle cx={centerX} cy={centerY} r="9.15" />
      <circle cx={centerX} cy={centerY} r="0.3" fill="#ffffff" />

      <rect x={penaltyX} y="0" width={penaltyWidth} height={penaltyDepth} />
      <rect x={goalAreaX} y="0" width={goalAreaWidth} height={goalAreaDepth} />
      <circle cx={centerX} cy={penaltySpotDist} r="0.3" fill="#ffffff" />
      <path d={`M ${arcStartX} ${penaltyDepth} A 9.15 9.15 0 0 0 ${arcEndX} ${penaltyDepth}`} />

      <rect x={penaltyX} y={dimensions.height - penaltyDepth} width={penaltyWidth} height={penaltyDepth} />
      <rect x={goalAreaX} y={dimensions.height - goalAreaDepth} width={goalAreaWidth} height={goalAreaDepth} />
      <circle cx={centerX} cy={dimensions.height - penaltySpotDist} r="0.3" fill="#ffffff" />
      <path d={`M ${arcStartX} ${dimensions.height - penaltyDepth} A 9.15 9.15 0 0 1 ${arcEndX} ${dimensions.height - penaltyDepth}`} />

      <path d="M 0 1 A 1 1 0 0 0 1 0" />
      <path d={`M ${dimensions.width - 1} 0 A 1 1 0 0 0 ${dimensions.width} 1`} />
      <path d={`M ${dimensions.width} ${dimensions.height - 1} A 1 1 0 0 0 ${dimensions.width - 1} ${dimensions.height}`} />
      <path d={`M 1 ${dimensions.height} A 1 1 0 0 0 0 ${dimensions.height - 1}`} />

      <path d={`M ${centerX - 3.66} 0 L ${centerX - 3.66} -1 L ${centerX + 3.66} -1 L ${centerX + 3.66} 0`} strokeWidth="0.5" />
      <path d={`M ${centerX - 3.66} ${dimensions.height} L ${centerX - 3.66} ${dimensions.height + 1} L ${centerX + 3.66} ${dimensions.height + 1} L ${centerX + 3.66} ${dimensions.height}`} strokeWidth="0.5" />
    </g>
  );

  // Render hockey field markings (Feldhockey-Spielfeld)
  const renderHockeyField = () => (
    <g stroke="#ffffff" strokeWidth="0.4" fill="none" opacity="0.7">
      {/* Field outline */}
      <rect x="0" y="0" width={dimensions.width} height={dimensions.height} />

      {/* Center line (Mittellinie) */}
      <line x1="0" y1={centerY} x2={dimensions.width} y2={centerY} />
      <circle cx={centerX} cy={centerY} r="0.3" fill="#ffffff" />

      {/* Quarter lines (Viertellinien) - 22.90m from goal lines */}
      <line x1="0" y1={quarterLineDistance} x2={dimensions.width} y2={quarterLineDistance} strokeDasharray="1 0.5" />
      <line x1="0" y1={dimensions.height - quarterLineDistance} x2={dimensions.width} y2={dimensions.height - quarterLineDistance} strokeDasharray="1 0.5" />

      {/* Shooting circles (Schusskreis) - 14.63m radius semicircles */}
      {/* Top circle */}
      <path d={`M ${centerX - circleRadius} 0 A ${circleRadius} ${circleRadius} 0 0 0 ${centerX + circleRadius} 0`} />
      <line x1={centerX - circleRadius} y1="0" x2={centerX - circleRadius} y2={circleRadius * 0.3} />
      <line x1={centerX + circleRadius} y1="0" x2={centerX + circleRadius} y2={circleRadius * 0.3} />

      {/* Bottom circle */}
      <path d={`M ${centerX - circleRadius} ${dimensions.height} A ${circleRadius} ${circleRadius} 0 0 1 ${centerX + circleRadius} ${dimensions.height}`} />
      <line x1={centerX - circleRadius} y1={dimensions.height} x2={centerX - circleRadius} y2={dimensions.height - circleRadius * 0.3} />
      <line x1={centerX + circleRadius} y1={dimensions.height} x2={centerX + circleRadius} y2={dimensions.height - circleRadius * 0.3} />

      {/* Penalty spots (7m-Punkt / Strafstoßpunkt) - 6.475m from goal center */}
      <circle cx={centerX} cy={hockeyPenaltySpot} r="0.2" fill="rgba(255,255,255,0.7)" />
      <circle cx={centerX} cy={dimensions.height - hockeyPenaltySpot} r="0.2" fill="rgba(255,255,255,0.7)" />

      {/* Penalty corner marks (Strafecke) - 9.14m from corners */}
      <line x1={penaltyCornerMark} y1="0" x2={penaltyCornerMark} y2="0.5" />
      <line x1={dimensions.width - penaltyCornerMark} y1="0" x2={dimensions.width - penaltyCornerMark} y2="0.5" />
      <line x1={penaltyCornerMark} y1={dimensions.height} x2={penaltyCornerMark} y2={dimensions.height - 0.5} />
      <line x1={dimensions.width - penaltyCornerMark} y1={dimensions.height} x2={dimensions.width - penaltyCornerMark} y2={dimensions.height - 0.5} />

      {/* Goals (3.66m wide) */}
      <path d={`M ${centerX - hockeyGoalWidth / 2} 0 L ${centerX - hockeyGoalWidth / 2} -0.91 L ${centerX + hockeyGoalWidth / 2} -0.91 L ${centerX + hockeyGoalWidth / 2} 0`} strokeWidth="0.5" />
      <path d={`M ${centerX - hockeyGoalWidth / 2} ${dimensions.height} L ${centerX - hockeyGoalWidth / 2} ${dimensions.height + 0.91} L ${centerX + hockeyGoalWidth / 2} ${dimensions.height + 0.91} L ${centerX + hockeyGoalWidth / 2} ${dimensions.height}`} strokeWidth="0.5" />
    </g>
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-background overflow-hidden touch-none"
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
              <rect width="60" height="5" fill={pitchType === 'hockey' ? '#1e6b3a' : '#2e8b57'} />
              <rect y="5" width="60" height="5" fill={pitchType === 'hockey' ? '#185f32' : '#287a4d'} />
            </pattern>
            <marker id="arrow" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
              <path d="M0,0 L4,2 L0,4 L1,2 z" fill="#fbbf24" />
            </marker>
            <marker id="circle" markerWidth="3" markerHeight="3" refX="1.5" refY="1.5">
              <circle cx="1.5" cy="1.5" r="1" fill="#fbbf24" />
            </marker>
          </defs>
          <rect x="-500" y="-500" width={dimensions.width + 1000} height={dimensions.height + 1000} fill="#1a1a1a" opacity="0" />
          <rect x="-2" y="-2" width={dimensions.width + 4} height={dimensions.height + 4} fill="url(#grass)" />

          {pitchType === 'football' ? renderFootballField() : renderHockeyField()}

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