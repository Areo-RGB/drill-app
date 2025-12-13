export interface Point {
  x: number;
  y: number;
}

export interface LineSegment {
  id: string;
  start: Point;
  end: Point;
  length: number;
  orientation: 'horizontal' | 'vertical';
  timestamp: number;
}

export interface FieldDimensions {
  width: number;
  height: number;
}