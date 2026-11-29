import type { MuscleGroupId } from '../types';

interface MiniMuscleMapProps {
  primary: MuscleGroupId[];
  secondary?: MuscleGroupId[];
  height?: number;
}

export function MiniMuscleMap({ primary, secondary = [], height = 78 }: MiniMuscleMapProps) {
  const pSet = new Set(primary);
  const sSet = new Set(secondary);

  const fill = (id: MuscleGroupId) => {
    if (pSet.has(id)) return '#059669';
    if (sSet.has(id)) return '#0284c7';
    return '#cbd5e1';
  };

  const opacity = (id: MuscleGroupId) => {
    if (pSet.has(id)) return 0.95;
    if (sSet.has(id)) return 0.72;
    return 0.85;
  };

  const p = (id: MuscleGroupId) => ({
    fill: fill(id),
    fillOpacity: opacity(id),
    stroke: '#ffffff',
    strokeWidth: 1.5,
  });

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 6px',
        borderRadius: 10,
        background: 'rgba(15, 23, 42, 0.055)',
        border: '1px solid rgba(15, 23, 42, 0.12)',
        flexShrink: 0,
      }}
      title="Targeted muscles (green = primary, blue = secondary)"
    >
      {/* Mini Front Silhouette */}
      <svg viewBox="0 0 120 225" style={{ blockSize: height, inlineSize: 'auto' }}>
        <circle cx="60" cy="18" r="10" fill="#cbd5e1" />
        {/* Traps */}
        <path {...p('traps')} d="M48,32 L72,32 L78,42 L42,42 Z" />
        {/* Delts */}
        <path {...p('front-delts')} d="M32,42 L43,42 L40,58 L30,54 Z" />
        <path {...p('front-delts')} d="M88,42 L77,42 L80,58 L90,54 Z" />
        <path {...p('side-delts')} d="M27,44 L32,42 L30,58 L25,54 Z" />
        <path {...p('side-delts')} d="M93,44 L88,42 L90,58 L95,54 Z" />
        {/* Chest */}
        <path {...p('chest')} d="M42,44 L59,46 L59,68 L40,64 Z" />
        <path {...p('chest')} d="M78,44 L61,46 L61,68 L80,64 Z" />
        {/* Biceps & Forearms */}
        <path {...p('biceps')} d="M27,59 L38,60 L35,86 L24,84 Z" />
        <path {...p('biceps')} d="M93,59 L82,60 L85,86 L96,84 Z" />
        <path {...p('forearms')} d="M23,88 L34,89 L26,116 L17,114 Z" />
        <path {...p('forearms')} d="M97,88 L86,89 L94,116 L103,114 Z" />
        {/* Abs & Obliques */}
        <rect {...p('abs')} x="50" y="70" width="20" height="44" rx="4" />
        <path {...p('obliques')} d="M41,68 L49,70 L49,106 L41,100 Z" />
        <path {...p('obliques')} d="M79,68 L71,70 L71,106 L79,100 Z" />
        {/* Quads */}
        <path {...p('quads')} d="M40,116 L58,118 L56,166 L42,165 Z" />
        <path {...p('quads')} d="M80,116 L62,118 L64,166 L78,165 Z" />
        {/* Calves */}
        <path {...p('calves')} d="M42,170 L55,170 L52,216 L44,216 Z" />
        <path {...p('calves')} d="M78,170 L65,170 L68,216 L76,216 Z" />
      </svg>

      {/* Mini Back Silhouette */}
      <svg viewBox="0 0 120 225" style={{ blockSize: height, inlineSize: 'auto' }}>
        <circle cx="60" cy="18" r="10" fill="#cbd5e1" />
        {/* Traps */}
        <path {...p('traps')} d="M50,32 L70,32 L78,44 L60,60 L42,44 Z" />
        {/* Rear Delts */}
        <path {...p('rear-delts')} d="M30,42 L42,44 L40,58 L28,56 Z" />
        <path {...p('rear-delts')} d="M90,42 L78,44 L80,58 L92,56 Z" />
        {/* Upper Back */}
        <path {...p('upper-back')} d="M44,48 L76,48 L74,74 L46,74 Z" />
        {/* Lats */}
        <path {...p('lats')} d="M36,60 L46,74 L52,94 L40,94 Z" />
        <path {...p('lats')} d="M84,60 L74,74 L68,94 L80,94 Z" />
        {/* Lower Back */}
        <rect {...p('lower-back')} x="50" y="76" width="20" height="28" rx="3" />
        {/* Triceps & Forearms */}
        <path {...p('triceps')} d="M27,59 L38,60 L35,86 L24,84 Z" />
        <path {...p('triceps')} d="M93,59 L82,60 L85,86 L96,84 Z" />
        <path {...p('forearms')} d="M23,88 L34,89 L26,116 L17,114 Z" />
        <path {...p('forearms')} d="M97,88 L86,89 L94,116 L103,114 Z" />
        {/* Glutes */}
        <path {...p('glutes')} d="M40,104 L59,104 L59,130 L40,124 Z" />
        <path {...p('glutes')} d="M80,104 L61,104 L61,130 L80,124 Z" />
        {/* Hamstrings */}
        <path {...p('hamstrings')} d="M41,130 L58,130 L56,168 L43,167 Z" />
        <path {...p('hamstrings')} d="M79,130 L62,130 L64,168 L77,167 Z" />
        {/* Calves */}
        <path {...p('calves')} d="M42,170 L55,170 L52,216 L44,216 Z" />
        <path {...p('calves')} d="M78,170 L65,170 L68,216 L76,216 Z" />
      </svg>
    </div>
  );
}
