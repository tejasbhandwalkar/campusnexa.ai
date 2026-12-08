import React, { useEffect, useRef, useState } from 'react';
import { Building2, Layers, MapPin } from 'lucide-react';
import { type CampusStructure } from '@/types/campus';
import { mountSingleCollegeBuildingScene, type CameraPresetKey, type SingleBuildingSceneController } from '@/three/CampusScene3D';

// --- src/three/CampusFallback2D.tsx ---
interface CampusFallback2DProps {
  structures: CampusStructure[];
  selectedCode?: string | null;
  onSelectStructure?: (structure: CampusStructure) => void;
  title?: string;
}

export const CampusFallback2D: React.FC<CampusFallback2DProps> = ({
  structures,
  selectedCode,
  onSelectStructure,
  title = 'Single College Building — Courtyard Blueprint',
}) => {
  const active = structures.find((s) => s.code === selectedCode) || structures[0];

  return (
    <div className="relative w-full h-full min-h-[340px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#060B17] via-[#0B152C] to-[#0E1E3F] border border-cyanx-400/20 p-4 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2 z-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyanx-300 bg-[#0F1B34]/90 border border-cyanx-400/30 px-2.5 py-1 rounded-full">
          <Layers className="w-3.5 h-3.5" /> {title}
        </span>
        {active && (
          <span className="text-xs text-slate-300 bg-[#0F1B34]/85 px-2.5 py-1 rounded-full border border-slate-700/70">
            Selected Wing: <strong className="text-white">{active.name}</strong>
          </span>
        )}
      </div>

      {/* Single C-Shaped College Building Top-Down Architectural Schematic */}
      <svg
        viewBox="0 0 800 420"
        className="w-full h-full max-h-[300px] my-2 select-none"
        role="img"
        aria-label="Single College Building Architectural Courtyard Plan"
      >
        <defs>
          <pattern id="gridPattern" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#1E3A5F" strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>
        </defs>

        <rect width="800" height="420" rx="16" fill="url(#gridPattern)" />

        {/* Central Courtyard Lawn */}
        <path
          d="M 195 140 L 605 140 L 665 340 L 145 340 Z"
          fill="#165B38"
          fillOpacity="0.42"
          stroke="#22C55E"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* Perimeter Sandstone Walkway */}
        <path
          d="M 185 155 L 250 120 L 580 125 L 650 280"
          stroke="#C28B6B"
          strokeWidth="12"
          strokeOpacity="0.35"
          strokeLinecap="round"
          fill="none"
        />

        {/* Single Interconnected Building Footprint Outline */}
        <g stroke="#D94426" strokeWidth="2.2" fill="#D94426" fillOpacity="0.22">
          {/* Left 2-Floor Engineering Wing */}
          <polygon points="105,310 155,130 220,146 172,324" />
          {/* Academic Core Connector Wing */}
          <polygon points="175,112 340,72 356,136 192,174" />
          {/* Main Central Entrance Block */}
          <polygon points="350,68 595,86 588,154 344,136" />
          {/* Right Innovation Wing */}
          <polygon points="602,94 700,260 642,294 544,128" />
        </g>

        {/* Royal Blue Signage & Entrance Podium Indicators */}
        <rect x="425" y="136" width="110" height="12" rx="3" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="1" />
        <rect x="432" y="152" width="96" height="36" rx="4" fill="#475569" stroke="#94A3B8" strokeWidth="1" />
        <text x="480" y="174" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontWeight="600">
          ENTRANCE PODIUM
        </text>

        {/* Interactive Wing Pins */}
        {structures.map((s) => {
          const x = (s.mapX / 100) * 760 + 20;
          const y = (s.mapY / 100) * 360 + 28;
          const isSelected = active?.code === s.code;
          return (
            <g
              key={s.id}
              onClick={() => onSelectStructure?.(s)}
              className="cursor-pointer"
            >
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 24 : 18}
                fill={s.accentColor}
                fillOpacity={isSelected ? 0.28 : 0.14}
                stroke={s.accentColor}
                strokeWidth={isSelected ? 2.5 : 1.4}
              />
              <rect
                x={x - 22}
                y={y - 10}
                width="44"
                height="20"
                rx="5"
                fill="#0F1B34"
                stroke={s.accentColor}
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={y + 3}
                textAnchor="middle"
                fill="#F8FAFC"
                fontSize="8.5"
                fontWeight="700"
                fontFamily="Space Grotesk, sans-serif"
              >
                {s.code}
              </text>
              <text
                x={x}
                y={y + 30}
                textAnchor="middle"
                fill="#E2E8F0"
                fontSize="10"
                fontWeight="600"
              >
                {s.name}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <div className="z-10 flex flex-wrap items-center justify-between gap-2 bg-[#0B1325]/90 border border-slate-700/70 rounded-xl px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-slate-200">
            <Building2 className="w-4 h-4 text-cyanx-400 shrink-0" />
            <span>
              <strong className="text-white">{active.name}</strong> — {active.description}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-cyanx-300 font-medium shrink-0">
            <MapPin className="w-3.5 h-3.5" /> {active.zone}
          </span>
        </div>
      )}
    </div>
  );
};

// --- src/three/HeroCampusCanvas.tsx ---
function detectWebGL(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface HeroCampusCanvasProps {
  structures: CampusStructure[];
  selectedCode?: string | null;
  onSelectStructure?: (structure: CampusStructure) => void;
  preset?: CameraPresetKey;
  scrollProgress?: number;
  interactive?: boolean;
  showLabels?: boolean;
  issueCountsByBuilding?: Record<string, number>;
  className?: string;
}

export const HeroCampusCanvas: React.FC<HeroCampusCanvasProps> = ({
  structures,
  selectedCode = 'MAIN',
  onSelectStructure,
  preset = 'overview',
  scrollProgress = 0,
  interactive = false,
  className = 'w-full h-full',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SingleBuildingSceneController | null>(null);
  const structuresRef = useRef(structures);
  structuresRef.current = structures;

  const onSelectRef = useRef(onSelectStructure);
  onSelectRef.current = onSelectStructure;

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (!detectWebGL()) {
      setWebglFailed(true);
      return;
    }

    const el = mountRef.current;
    if (!el) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

    let controller: SingleBuildingSceneController | null = null;
    try {
      controller = mountSingleCollegeBuildingScene(el, {
        structures: structuresRef.current,
        initialSelectedCode: selectedCode,
        initialPreset: preset,
        interactive,
        reducedMotion,
        onSelectStructure: (s) => onSelectRef.current?.(s),
      });
      controllerRef.current = controller;

      const canvas = el.querySelector('canvas');
      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setWebglFailed(true);
      };
      canvas?.addEventListener('webglcontextlost', handleContextLost);

      return () => {
        canvas?.removeEventListener('webglcontextlost', handleContextLost);
        controller?.dispose();
        controllerRef.current = null;
      };
    } catch {
      controller?.dispose();
      setWebglFailed(true);
    }
    // Mount WebGL scene once per interaction mode; updates flow via controller methods below
  }, [interactive]);

  useEffect(() => {
    controllerRef.current?.setPreset(preset);
  }, [preset]);

  useEffect(() => {
    controllerRef.current?.setSelectedCode(selectedCode ?? null);
  }, [selectedCode]);

  useEffect(() => {
    controllerRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  if (webglFailed) {
    return (
      <div className={className}>
        <CampusFallback2D
          structures={structures}
          selectedCode={selectedCode}
          onSelectStructure={onSelectStructure}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className={className}
      aria-label="3D Single College Building Model (Dr. D. Y. Patil College of Engineering and Innovation)"
    />
  );
};
