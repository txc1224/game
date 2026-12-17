import type { Kind } from '../game/rules';

const SIZE = 64;

function Sausage() {
  return (
    <g transform="rotate(-28 32 32)">
      <rect x="10" y="25" width="44" height="14" rx="7" fill="#a8321f" />
      <rect x="14" y="28" width="30" height="3" rx="1.5" fill="#d9614a" />
      <path d="M10 32l-5-3v6zM54 32l5-3v6z" fill="#7a1d12" />
    </g>
  );
}

function Shrimp() {
  return (
    <g>
      <path
        d="M44 20a15 15 0 1 0 0 25"
        fill="none"
        stroke="#e8703a"
        strokeLinecap="round"
        strokeWidth="11"
      />
      <path
        d="M30 22.5v7M23.5 27l4 5M21 34h7M23.5 41l4-5"
        stroke="#f5a77c"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path d="M44 15l9-4-3 9 3 8-9-4z" fill="#d4552a" />
      <circle cx="44" cy="19" r="1.6" fill="#3b2412" />
    </g>
  );
}

function Lettuce() {
  return (
    <g>
      <ellipse cx="24" cy="30" rx="12" ry="17" fill="#4f9e33" />
      <ellipse cx="40" cy="28" rx="12" ry="17" fill="#6cbf45" />
      <ellipse cx="32" cy="34" rx="11" ry="16" fill="#8fd45f" />
      <path
        d="M32 18v32M22 24l4 20M42 22l-4 20"
        stroke="#e9f7d8"
        strokeLinecap="round"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}

function Mushroom() {
  return (
    <g>
      <path d="M10 34a22 17 0 0 1 44 0z" fill="#c69a6a" />
      <rect x="10" y="31" width="44" height="4" rx="2" fill="#8c6240" />
      <path
        d="M26 34h12l2 16a3 3 0 0 1-3 3h-10a3 3 0 0 1-3-3z"
        fill="#f3e4c4"
      />
    </g>
  );
}

function Fish() {
  return (
    <g transform="rotate(-12 32 32)">
      <rect x="12" y="22" width="40" height="22" rx="5" fill="#efb3aa" />
      <path
        d="M20 22v22M28 22v22M36 22v22M44 22v22"
        stroke="#fbd9d2"
        strokeWidth="2.5"
      />
      <rect x="12" y="22" width="40" height="5" rx="2.5" fill="#d98a84" />
    </g>
  );
}

function Luncheon() {
  return (
    <g>
      <rect x="14" y="14" width="36" height="36" rx="6" fill="#e0847b" />
      <rect x="20" y="20" width="24" height="24" rx="4" fill="#f2aaa2" />
      <path d="M22 22l20 20" stroke="#fbd9d2" strokeWidth="2" />
    </g>
  );
}

function Chicken() {
  return (
    <g>
      <ellipse cx="26" cy="38" rx="15" ry="12" transform="rotate(-35 26 38)" fill="#b5652a" />
      <ellipse cx="22" cy="42" rx="7" ry="4" transform="rotate(-35 22 42)" fill="#d98a48" />
      <rect x="34" y="20" width="20" height="6" rx="3" transform="rotate(-35 44 23)" fill="#f6eedb" />
      <circle cx="50" cy="12" r="4" fill="#f6eedb" />
      <circle cx="56" cy="18" r="4" fill="#f6eedb" />
    </g>
  );
}

function Tofu() {
  return (
    <g>
      <path d="M14 26l18-9 18 9-18 9z" fill="#fffdf5" />
      <path d="M14 26v14l18 9V35z" fill="#e9e1cf" />
      <path d="M50 26v14l-18 9V35z" fill="#f4efe2" />
    </g>
  );
}

function Duckblood() {
  return (
    <g>
      <path d="M12 30l14-7 14 7-14 7z" fill="#a92a3a" />
      <path d="M12 30v12l14 7V37z" fill="#741322" />
      <path d="M40 30v12l-14 7V37z" fill="#8c1d2d" />
      <path d="M28 22l14-7 14 7-14 7z" fill="#c03a4a" />
      <path d="M28 22v12l14 7V29z" fill="#741322" />
      <path d="M56 22v12l-14 7V29z" fill="#8c1d2d" />
    </g>
  );
}

const SHAPES: Record<Kind, () => JSX.Element> = {
  sausage: Sausage,
  shrimp: Shrimp,
  lettuce: Lettuce,
  mushroom: Mushroom,
  fish: Fish,
  luncheon: Luncheon,
  chicken: Chicken,
  tofu: Tofu,
  duckblood: Duckblood,
};

export function Ingredient({ kind }: { kind: Kind }) {
  const Shape = SHAPES[kind];
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" focusable="false">
      <Shape />
    </svg>
  );
}

export function Hotpot({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 170"
      aria-hidden="true"
      focusable="false"
    >
      {/* 炉架和火 */}
      <rect x="40" y="132" width="120" height="14" rx="4" fill="#2b2b2e" />
      <path
        d="M70 136q6-16 12 0q6-18 12 0q6-16 12 0q6-18 12 0q6-16 12 0"
        fill="none"
        stroke="#f28a1f"
        strokeLinecap="round"
        strokeWidth="5"
      />
      {/* 锅体 */}
      <circle cx="100" cy="82" r="74" fill="#1f1f22" />
      <circle cx="100" cy="80" r="66" fill="#f5eddb" />
      <path
        d="M100 14a66 66 0 0 1 0 132a33 33 0 0 1 0-66a33 33 0 0 0 0-66z"
        fill="#d8321f"
      />
      <path
        d="M100 14a66 66 0 0 1 0 132a33 33 0 0 1 0-66a33 33 0 0 0 0-66z"
        fill="none"
        stroke="#b0210f"
        strokeWidth="1.5"
      />
      {/* 红汤里的辣椒和花椒 */}
      <g fill="#f7b32b">
        <rect x="58" y="58" width="14" height="4" rx="2" transform="rotate(30 65 60)" />
        <rect x="48" y="96" width="14" height="4" rx="2" transform="rotate(-25 55 98)" />
        <rect x="76" y="112" width="14" height="4" rx="2" transform="rotate(15 83 114)" />
      </g>
      <circle cx="70" cy="78" r="2.4" fill="#7a1d12" />
      <circle cx="60" cy="108" r="2.4" fill="#7a1d12" />
      {/* 白汤里的葱段和蘑菇片 */}
      <g fill="#9bcf62">
        <rect x="128" y="52" width="16" height="5" rx="2.5" transform="rotate(-20 136 54)" />
        <rect x="132" y="104" width="16" height="5" rx="2.5" transform="rotate(25 140 106)" />
      </g>
      <ellipse cx="120" cy="80" rx="7" ry="4" fill="#d9bd93" />
      <ellipse cx="138" cy="72" rx="6" ry="3.5" fill="#e4cda8" />
      {/* 锅耳 */}
      <rect x="18" y="72" width="18" height="16" rx="4" fill="#1f1f22" />
      <rect x="164" y="72" width="18" height="16" rx="4" fill="#1f1f22" />
    </svg>
  );
}
