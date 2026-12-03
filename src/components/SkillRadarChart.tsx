import { FiveSkillAverage } from '../lib/learningHelpers';

interface SkillRadarChartProps {
  skills: FiveSkillAverage[];
  hasAttempts: boolean;
}

/**
 * Clean, beginner-friendly SVG Radar Chart displaying the 5 Prompt Gym skills:
 * Clarity, Context, Constraints, Format, and Goal Fit (each scored 0-20).
 */
export function SkillRadarChart({ skills, hasAttempts }: SkillRadarChartProps) {
  const size = 280;
  const center = size / 2;
  const maxRadius = 86;
  const levels = [0.25, 0.5, 0.75, 1]; // Concentric grid rings (25%, 50%, 75%, 100%)

  // Helper to convert (index, normalizedValue 0..1) into (x, y) SVG coordinates
  const getPoint = (index: number, valueRatio: number) => {
    const angle = (Math.PI * 2 * index) / skills.length - Math.PI / 2; // Start at 12 o'clock
    const r = maxRadius * valueRatio;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Polygon points for the learner's 5-skill profile
  const dataPoints = skills.map((skill, idx) => {
    const ratio = Math.max(0.08, skill.scoreOutOf100 / 100);
    return getPoint(idx, hasAttempts ? ratio : 0.08);
  });

  const dataPolygonString = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="5-skill radar chart showing Clarity, Context, Constraints, Format, and Goal Fit"
        className="w-full max-w-[270px]"
      >
        <defs>
          <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id="radarStroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>

        {/* Concentric pentagon grid rings */}
        {levels.map((ratio) => {
          const ringPoints = skills
            .map((_, idx) => {
              const pt = getPoint(idx, ratio);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ratio}
              points={ringPoints}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />
          );
        })}

        {/* Radial spoke lines from center to each skill vertex */}
        {skills.map((_, idx) => {
          const outer = getPoint(idx, 1);
          return (
            <line
              key={idx}
              x1={center}
              y1={center}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          );
        })}

        {/* Learner skill polygon */}
        <polygon
          points={dataPolygonString}
          fill="url(#radarFill)"
          stroke="url(#radarStroke)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Vertex dots */}
        {hasAttempts &&
          dataPoints.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#22d3ee"
              stroke="#090714"
              strokeWidth="1.5"
            />
          ))}

        {/* Axis labels + numeric score */}
        {skills.map((skill, idx) => {
          const labelPt = getPoint(idx, 1.28);
          const textAnchor =
            Math.abs(labelPt.x - center) < 10
              ? 'middle'
              : labelPt.x > center
              ? 'start'
              : 'end';

          return (
            <g key={skill.key}>
              <text
                x={labelPt.x}
                y={labelPt.y - 3}
                textAnchor={textAnchor}
                fill="#e2e8f0"
                fontSize="11"
                fontWeight="600"
              >
                {skill.label}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + 10}
                textAnchor={textAnchor}
                fill="#22d3ee"
                fontSize="10"
                fontWeight="600"
              >
                {hasAttempts ? `${skill.scoreOutOf20}/20` : '0/20'}
              </text>
            </g>
          );
        })}
      </svg>

      {!hasAttempts && (
        <p className="mt-1 text-center text-xs text-slate-400">
          Complete 1 challenge to populate your 5-skill radar profile.
        </p>
      )}
    </div>
  );
}
