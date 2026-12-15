import { useId } from "react";
import { hashSeed } from "../../lib/avatar";

const PALETTE = [
  { body: "#1F6F5B", accent: "#F4C95F", face: "#F7F3E8" },
  { body: "#C45C26", accent: "#2C3E50", face: "#FFF6EB" },
  { body: "#2F5D8A", accent: "#E8B86D", face: "#F3F7FB" },
  { body: "#5C6B4A", accent: "#D9843B", face: "#F5F2E9" },
  { body: "#6B4F71", accent: "#F0A07C", face: "#FBF5F8" },
  { body: "#3D5A5B", accent: "#E0A890", face: "#F2F7F7" },
  { body: "#8B4513", accent: "#87A878", face: "#FFF8F0" },
  { body: "#1B4332", accent: "#D4A373", face: "#F8F5F0" },
];

function traitsFromSeed(seedInput) {
  const seed =
    typeof seedInput === "number" ? seedInput >>> 0 : hashSeed(seedInput);
  return {
    seed,
    palette: PALETTE[seed % PALETTE.length],
    body: seed % 4,
    eyes: (seed >>> 3) % 4,
    antenna: (seed >>> 5) % 3,
    accessory: (seed >>> 7) % 5,
    mouth: (seed >>> 9) % 3,
    tilt: ((seed >>> 11) % 7) - 3,
  };
}

function Body({ kind, fill }) {
  if (kind === 1) {
    return (
      <rect x="18" y="28" width="44" height="42" rx="14" fill={fill} />
    );
  }
  if (kind === 2) {
    return <ellipse cx="40" cy="50" rx="24" ry="28" fill={fill} />;
  }
  if (kind === 3) {
    return (
      <path
        d="M40 22 L62 40 L54 68 L26 68 L18 40 Z"
        fill={fill}
      />
    );
  }
  return <circle cx="40" cy="48" r="26" fill={fill} />;
}

/**
 * Friendly robot/creature mascot — deterministic from seed, no network.
 */
function CharacterAvatar({
  seed = 0,
  size = 40,
  className = "",
  title = "Avatar",
}) {
  const reactId = useId().replace(/:/g, "");
  const t = traitsFromSeed(seed);
  const { body: bodyColor, accent, face } = t.palette;
  const eyeY = t.body === 3 ? 42 : 44;
  const eyeSpread = t.eyes === 3 ? 9 : 11;
  const glowId = `glow-${reactId}-${t.seed}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`shrink-0 ${className}`.trim()}
      role="img"
      aria-label={title}
      style={{ transform: `rotate(${t.tilt}deg)` }}
    >
      <defs>
        <radialGradient id={glowId} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor={face} stopOpacity="0.9" />
          <stop offset="100%" stopColor={bodyColor} stopOpacity="0.15" />
        </radialGradient>
      </defs>

      <circle cx="40" cy="40" r="38" fill={`url(#${glowId})`} opacity="0.35" />

      {t.antenna >= 1 && (
        <g>
          <line
            x1="40"
            y1="22"
            x2="40"
            y2="10"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="40" cy="8" r="3.5" fill={accent} />
        </g>
      )}
      {t.antenna === 2 && (
        <g>
          <line
            x1="28"
            y1="26"
            x2="18"
            y2="14"
            stroke={accent}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="16" cy="12" r="2.5" fill={face} stroke={accent} strokeWidth="1.5" />
        </g>
      )}

      <g>
        <Body kind={t.body} fill={bodyColor} />
        {/* face plate */}
        <ellipse cx="40" cy="48" rx="16" ry="14" fill={face} opacity="0.92" />

        {/* eyes */}
        {t.eyes === 0 && (
          <>
            <circle cx={40 - eyeSpread} cy={eyeY} r="3.2" fill={accent} />
            <circle cx={40 + eyeSpread} cy={eyeY} r="3.2" fill={accent} />
          </>
        )}
        {t.eyes === 1 && (
          <>
            <ellipse cx={40 - eyeSpread} cy={eyeY} rx="4" ry="3" fill="#1a1a1a" />
            <ellipse cx={40 + eyeSpread} cy={eyeY} rx="4" ry="3" fill="#1a1a1a" />
            <circle cx={40 - eyeSpread + 1} cy={eyeY - 0.5} r="1.2" fill="#fff" />
            <circle cx={40 + eyeSpread + 1} cy={eyeY - 0.5} r="1.2" fill="#fff" />
          </>
        )}
        {t.eyes === 2 && (
          <>
            <path
              d={`M${40 - eyeSpread - 4} ${eyeY} Q${40 - eyeSpread} ${eyeY - 4} ${40 - eyeSpread + 4} ${eyeY}`}
              stroke="#1a1a1a"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx={40 + eyeSpread} cy={eyeY} r="3.5" fill="#1a1a1a" />
            <circle cx={40 + eyeSpread + 1} cy={eyeY - 1} r="1.1" fill="#fff" />
          </>
        )}
        {t.eyes === 3 && (
          <>
            <rect
              x={40 - eyeSpread - 4}
              y={eyeY - 3}
              width="8"
              height="6"
              rx="2"
              fill="#1a1a1a"
            />
            <rect
              x={40 + eyeSpread - 4}
              y={eyeY - 3}
              width="8"
              height="6"
              rx="2"
              fill="#1a1a1a"
            />
            <rect
              x={40 - eyeSpread - 2}
              y={eyeY - 1}
              width="3"
              height="2"
              fill={accent}
            />
            <rect
              x={40 + eyeSpread - 2}
              y={eyeY - 1}
              width="3"
              height="2"
              fill={accent}
            />
          </>
        )}

        {/* mouth */}
        {t.mouth === 0 && (
          <path
            d="M32 54 Q40 60 48 54"
            stroke="#1a1a1a"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        )}
        {t.mouth === 1 && (
          <line
            x1="33"
            y1="55"
            x2="47"
            y2="55"
            stroke="#1a1a1a"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
        {t.mouth === 2 && (
          <ellipse cx="40" cy="55" rx="5" ry="3" fill="#1a1a1a" opacity="0.75" />
        )}
      </g>

      {/* accessories */}
      {t.accessory === 1 && (
        <path
          d="M24 36 Q40 28 56 36"
          stroke={accent}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {t.accessory === 2 && (
        <g>
          <circle cx="40" cy="34" r="3" fill={accent} />
          <line x1="40" y1="37" x2="40" y2="42" stroke={accent} strokeWidth="2" />
        </g>
      )}
      {t.accessory === 3 && (
        <path
          d="M22 58 Q40 72 58 58"
          stroke={accent}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      )}
      {t.accessory === 4 && (
        <g opacity="0.9">
          <rect x="26" y="40" width="28" height="4" rx="1" fill={accent} />
          <circle cx={40 - eyeSpread} cy={eyeY} r="5" fill="none" stroke={accent} strokeWidth="1.5" />
          <circle cx={40 + eyeSpread} cy={eyeY} r="5" fill="none" stroke={accent} strokeWidth="1.5" />
        </g>
      )}

      {/* feet / base */}
      <ellipse cx="32" cy="72" rx="6" ry="3" fill={bodyColor} opacity="0.85" />
      <ellipse cx="48" cy="72" rx="6" ry="3" fill={bodyColor} opacity="0.85" />
    </svg>
  );
}

export default CharacterAvatar;
export { traitsFromSeed };
