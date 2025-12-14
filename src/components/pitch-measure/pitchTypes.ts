// Pitch type configurations for different sports fields

export interface PitchConfig {
  id: string;
  name: string;
  icon: string; // Emoji or icon name
  dimensions: {
    width: number;  // in meters (shorter side)
    height: number; // in meters (longer side)
  };
  type: 'football' | 'hockey';
}

// Football pitch (Platz 6) - Default soccer field dimensions
export const PLATZ_6: PitchConfig = {
  id: 'platz6',
  name: 'Platz 6',
  icon: '⚽',
  dimensions: {
    width: 60,
    height: 90
  },
  type: 'football'
};

// Field Hockey pitch (Wanne) - Official FIH dimensions
export const WANNE: PitchConfig = {
  id: 'wanne',
  name: 'Wanne',
  icon: '🏑',
  dimensions: {
    width: 55.00,  // 60 yards
    height: 91.40  // 100 yards
  },
  type: 'hockey'
};

// Hockey-specific measurements (in meters)
export const HOCKEY_MEASUREMENTS = {
  fieldWidth: 55.00,
  fieldHeight: 91.40,
  quarterLineDistance: 22.90,    // from goal line
  circleRadius: 14.63,           // Schusskreis
  penaltySpotDistance: 6.475,    // 7m-Punkt from goal line center
  goalWidth: 3.66,
  goalDepth: 0.91,               // from diagram
  penaltyCornerMark: 9.14,       // from corner (Strafecke)
  penaltyCornerDistance: 4.57,   // secondary mark
  flagPostDistance: 4.55,        // from corner
  centerCircleWidth: 2.00,       // center line marking width
};

// Football-specific measurements (in meters)
export const FOOTBALL_MEASUREMENTS = {
  penaltyWidth: 40.32,
  penaltyDepth: 16.5,
  goalAreaWidth: 18.32,
  goalAreaDepth: 5.5,
  penaltySpotDist: 11,
  goalWidth: 7.32,
  centerCircleRadius: 9.15,
  cornerArcRadius: 1,
  penaltyArcRadius: 9.15,
};

export const PITCH_TYPES: PitchConfig[] = [PLATZ_6, WANNE];
