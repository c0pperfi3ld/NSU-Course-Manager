import React, { useMemo, useRef, useState, useEffect } from 'react';
import { NSU_BUILDINGS, parseRoom } from '../utils/constants';

/* ───────────────────────────────────────────────────────────────
   NSU building visuals — accurate to North South University
   (Bashundhara, Dhaka). Two long rectangular academic towers
   (SAC, NAC) flank a sky bridge at the 5th floor. The library
   is a central low-rise with a dome.
   ─────────────────────────────────────────────────────────────── */
const BUILDING_VISUALS = {
  SAC: {
    width: 260, depth: 100, baseHeight: 32, floorHeight: 50,
    color: '#1e3a8a', accentColor: '#3b82f6',
    glassColor: '#3b82f6', glassHighlight: '#93c5fd', glassDim: '#1e40af',
    roof: '#0f172a', topAccent: '#1e40af',
    hasAntenna: true, antennaColor: '#94a3b8',
    name: 'South Academic Complex',
    subtitle: '10-story academic tower',
  },
  NAC: {
    width: 240, depth: 100, baseHeight: 32, floorHeight: 50,
    color: '#0c1e3f', accentColor: '#0ea5e9',
    glassColor: '#0ea5e9', glassHighlight: '#38bdf8', glassDim: '#0c4a6e',
    roof: '#020617', topAccent: '#0c4a6e',
    hasAntenna: true, antennaColor: '#94a3b8',
    name: 'North Academic Complex',
    subtitle: 'Newer tower · linked to SAC',
  },
  LIB: {
    width: 220, depth: 140, baseHeight: 30, floorHeight: 48,
    color: '#7c2d12', accentColor: '#9a3412',
    glassColor: '#ea580c', glassHighlight: '#fdba74', glassDim: '#7c2d12',
    roof: '#431407', topAccent: '#7c2d12',
    hasDome: true,
    name: 'Library Building',
    subtitle: 'Central library & study hub',
  },
  ADM: {
    width: 170, depth: 80, baseHeight: 26, floorHeight: 44,
    color: '#374151', accentColor: '#4b5563',
    glassColor: '#6b7280', glassHighlight: '#d1d5db', glassDim: '#1f2937',
    roof: '#1f2937', topAccent: '#374151',
    hasAntenna: false,
    name: 'Administrative Building',
    subtitle: 'Registrar & offices',
  },
  PL: {
    width: 150, depth: 150, baseHeight: 24, floorHeight: 40,
    color: '#581c87', accentColor: '#6b21a8',
    glassColor: '#a855f7', glassHighlight: '#d8b4fe', glassDim: '#3b0764',
    roof: '#3b0764', topAccent: '#581c87',
    hasAntenna: false,
    name: 'Plaza',
    subtitle: 'Student plaza',
  },
  SC: {
    width: 200, depth: 110, baseHeight: 26, floorHeight: 44,
    color: '#155e75', accentColor: '#0e7490',
    glassColor: '#0891b2', glassHighlight: '#67e8f9', glassDim: '#083344',
    roof: '#083344', topAccent: '#155e75',
    hasAntenna: true, antennaColor: '#94a3b8',
    name: 'Student Center',
    subtitle: 'Clubs & activities',
  },
  GH: {
    width: 170, depth: 140, baseHeight: 24, floorHeight: 40,
    color: '#365314', accentColor: '#4d7c0f',
    glassColor: '#65a30d', glassHighlight: '#bef264', glassDim: '#1a2e05',
    roof: '#1a2e05', topAccent: '#365314',
    hasDome: true,
    name: 'Gymnasium Hall',
    subtitle: 'Sports & fitness',
  },
};

const ISO_X = Math.cos(Math.PI / 6);
const ISO_Y = Math.sin(Math.PI / 6);
const BRIDGE_FLOOR = 5;

function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/**
 * Compute the Y position of a given floor (from the ground, in viewBox units)
 * for a building with the given visual.
 */
function floorY(visual, floor) {
  return visual.baseHeight + (visual.floors - floor) * visual.floorHeight;
}

/**
 * One isometric NSU building rendered as a single SVG.
 * The geometry is identical for every building — colors/details come from
 * the `visual` object so the silhouette stays consistent across the campus.
 */
function Building3D({ buildingKey, visual, rooms, highlightedRoom, onHoverRoom, dimmed = false }) {
  const { width, depth, baseHeight, floorHeight, color, accentColor, glassColor, glassHighlight, glassDim, roof, topAccent, hasAntenna, hasDome, antennaColor, name, subtitle } = visual;
  const building = NSU_BUILDINGS[buildingKey];
  const totalFloors = building?.floors || 5;
  const enrichedVisual = { ...visual, floors: totalFloors };
  const totalHeight = baseHeight + totalFloors * floorHeight;
  const topY = -depth * ISO_Y;

  const roomsByFloor = useMemo(() => {
    const map = {};
    for (const r of rooms) {
      const parsed = parseRoom(r);
      if (!parsed || parsed.building !== buildingKey) continue;
      if (!map[parsed.floor]) map[parsed.floor] = [];
      if (!map[parsed.floor].includes(r)) map[parsed.floor].push(r);
    }
    return map;
  }, [rooms, buildingKey]);

  const windowsPerFloor = 8;
  const margin = 14;
  const windowSpacing = 2;
  const winAreaW = width - margin * 2;
  const windowWidth = (winAreaW - (windowsPerFloor - 1) * windowSpacing) / windowsPerFloor;
  const windowHeight = 22;
  const winTopMargin = 10;

  const litWindows = useMemo(() => {
    const lit = {};
    for (let f = 0; f < totalFloors; f++) {
      lit[f] = [];
      for (let w = 0; w < windowsPerFloor; w++) {
        const seed = buildingKey.charCodeAt(0) * 1000 + f * 13 + w * 7;
        lit[f].push(seededRandom(seed) > 0.5);
      }
    }
    return lit;
  }, [buildingKey, totalFloors]);

  const frontFace = `${-width / 2},0 ${width / 2},0 ${width / 2},${totalHeight} ${-width / 2},${totalHeight}`;
  const rightFace = `${width / 2},0 ${width / 2 + depth * ISO_X},${topY} ${width / 2 + depth * ISO_X},${totalHeight + topY} ${width / 2},${totalHeight}`;
  const topFace = `${-width / 2},0 ${width / 2},0 ${width / 2 + depth * ISO_X},${topY} ${-width / 2 + depth * ISO_X},${topY}`;
  const baseFace = `${-width / 2 - 6},${totalHeight + 6} ${width / 2 + 6},${totalHeight + 6} ${width / 2 + 6 + depth * ISO_X},${totalHeight + 6 + topY} ${-width / 2 - 6 + depth * ISO_X},${totalHeight + 6 + topY} ${-width / 2 - 6},${totalHeight + 6}`;

  const padding = 60;
  const svgWidth = width + depth * ISO_X + padding * 2;
  const svgHeight = totalHeight + Math.abs(topY) + padding * 2 + 20;

  const hasAnyRoom = Object.values(roomsByFloor).some(arr => arr.length > 0);

  return (
    <div
      className={`nsu-3d-building ${dimmed ? 'dimmed' : ''} ${hasAnyRoom ? 'has-rooms' : ''}`}
      data-building={buildingKey}
    >
      <svg
        viewBox={`${-width / 2 - padding} ${-padding - 10} ${svgWidth} ${svgHeight}`}
        width="100%"
        height="400"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id={`front-${buildingKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.95" />
            <stop offset="50%" stopColor={color} stopOpacity="0.85" />
            <stop offset="100%" stopColor={color} stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id={`right-${buildingKey}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={roof} stopOpacity="0.95" />
            <stop offset="100%" stopColor={roof} stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id={`top-${buildingKey}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={topAccent} stopOpacity="0.98" />
            <stop offset="100%" stopColor={roof} stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id={`glass-lit-${buildingKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={glassHighlight} stopOpacity="1" />
            <stop offset="40%" stopColor={glassColor} stopOpacity="0.85" />
            <stop offset="100%" stopColor={glassColor} stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id={`glass-dark-${buildingKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={glassDim} stopOpacity="0.7" />
            <stop offset="100%" stopColor={glassDim} stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id={`base-grad-${buildingKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f2937" />
            <stop offset="100%" stopColor="#070b14" />
          </linearGradient>
          <radialGradient id={`shadow-${buildingKey}`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="rgba(0,0,0,0.55)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id={`floor-strip-${buildingKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.55" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <ellipse
          cx={depth * ISO_X / 2}
          cy={totalHeight + 8}
          rx={width / 2 + depth * ISO_X + 18}
          ry={Math.abs(topY) + 10}
          fill={`url(#shadow-${buildingKey})`}
        />

        {/* Foundation / base platform */}
        <polygon points={baseFace} fill={`url(#base-grad-${buildingKey})`} stroke="#000" strokeWidth="0.5" />
        <polygon
          points={`${-width / 2 - 6},${totalHeight - 6} ${width / 2 + 6},${totalHeight - 6} ${width / 2 + 6 + depth * ISO_X},${totalHeight - 6 + topY} ${-width / 2 - 6 + depth * ISO_X},${totalHeight - 6 + topY}`}
          fill={accentColor}
          opacity="0.55"
        />

        {/* Main entrance / lobby (front face) */}
        <rect x={-12} y={totalHeight - 32} width={24} height={26} fill={accentColor} stroke={roof} strokeWidth="0.5" />
        <rect x={-10} y={totalHeight - 30} width={20} height={22} fill={glassColor} opacity="0.6" />
        <line x1={0} y1={totalHeight - 30} x2={0} y2={totalHeight - 8} stroke={roof} strokeWidth="0.5" opacity="0.7" />

        {/* Roof top face */}
        <polygon points={topFace} fill={`url(#top-${buildingKey})`} stroke={roof} strokeWidth="1.5" />

        {/* Rooftop HVAC units (more of them for detail) */}
        {Array.from({ length: 3 }).map((_, i) => {
          const hx = -width / 2 + 30 + i * 50;
          return (
            <g key={`hvac-${i}`}>
              <polygon
                points={`${hx},-4 ${hx + 26},-4 ${hx + 26 + 14 * ISO_X},${-4 - 14 * ISO_Y} ${hx + 14 * ISO_X},${-4 - 14 * ISO_Y}`}
                fill="#475569"
                stroke="#1e293b"
                strokeWidth="0.5"
              />
              <rect x={hx + 4} y={-3} width="18" height="2" fill="#1e293b" />
            </g>
          );
        })}

        {/* Antenna (NSU SAC & NAC have rooftop antennas) */}
        {hasAntenna && (
          <g>
            <line x1={0} y1={0} x2={0} y2={-50} stroke={antennaColor || '#94a3b8'} strokeWidth="1.5" />
            <circle cx={0} cy={-50} r="3" fill="#ef4444" />
            <line x1={-8} y1={-30} x2={8} y2={-30} stroke={antennaColor || '#94a3b8'} strokeWidth="1" />
            <line x1={-6} y1={-20} x2={6} y2={-20} stroke={antennaColor || '#94a3b8'} strokeWidth="1" />
          </g>
        )}

        {/* Library dome */}
        {hasDome && (
          <g>
            <ellipse cx={0} cy={0} rx={width * 0.25} ry={depth * 0.25} fill={topAccent} opacity="0.9" />
            <ellipse cx={0} cy={-2} rx={width * 0.2} ry={depth * 0.2} fill={color} opacity="0.7" />
          </g>
        )}

        {/* Floor band along front face */}
        <line x1={-width / 2} y1={0} x2={width / 2} y2={0} stroke={accentColor} strokeWidth="2.5" opacity="0.85" />

        {/* Right (side) face with its own windows for the 3D depth */}
        <polygon points={rightFace} fill={`url(#right-${buildingKey})`} stroke={roof} strokeWidth="1.5" />
        {Array.from({ length: totalFloors }, (_, floorIdx) => {
          const floor = floorIdx + 1;
          const floorY = baseHeight + (totalFloors - floor) * floorHeight + (floorHeight - 18) / 2;
          return (
            <g key={`r-${floor}`} opacity="0.75">
              {[0, 1, 2].map(i => {
                const wx = width / 2 + 16 + i * 32;
                const wy = floorY + topY;
                return (
                  <rect
                    key={i}
                    x={wx}
                    y={wy}
                    width={24}
                    height={18}
                    fill={`url(#glass-lit-${buildingKey})`}
                    opacity="0.55"
                    stroke={roof}
                    strokeWidth="0.5"
                    rx="0.5"
                  />
                );
              })}
            </g>
          );
        })}

        {/* Front face (where rooms are) */}
        <polygon points={frontFace} fill={`url(#front-${buildingKey})`} stroke={color} strokeWidth="2" />

        {/* Vertical pilasters (architectural detail) */}
        {Array.from({ length: windowsPerFloor + 1 }, (_, i) => {
          const x = -width / 2 + margin + i * (windowWidth + windowSpacing);
          return (
            <line
              key={`col-${i}`}
              x1={x}
              y1={baseHeight}
              x2={x}
              y2={totalHeight}
              stroke={accentColor}
              strokeWidth="0.8"
              opacity="0.3"
            />
          );
        })}

        {/* Horizontal floor slabs */}
        {Array.from({ length: totalFloors + 1 }, (_, i) => {
          const y = baseHeight + i * floorHeight;
          return (
            <line
              key={`floor-${i}`}
              x1={-width / 2}
              y1={y}
              x2={width / 2}
              y2={y}
              stroke={accentColor}
              strokeWidth="0.7"
              opacity="0.35"
            />
          );
        })}

        {/* Per-floor rooms: only first 4 windows are clickable rooms (01-04) per NSU convention */}
        {Array.from({ length: totalFloors }, (_, floorIdx) => {
          const floor = floorIdx + 1;
          const floorYPos = baseHeight + (totalFloors - floor) * floorHeight + winTopMargin;
          const floorRooms = roomsByFloor[floor] || [];
          return (
            <g key={floor}>
              {floorRooms.length > 0 && (
                <g>
                  <rect
                    x={-width / 2 - 32}
                    y={floorYPos - 4}
                    width={26}
                    height={windowHeight + 8}
                    fill={accentColor}
                    opacity="0.75"
                    rx="2"
                  />
                  <text
                    x={-width / 2 - 19}
                    y={floorYPos + windowHeight / 2 + 4}
                    fill="#fff"
                    fontSize="11"
                    fontWeight="800"
                    textAnchor="middle"
                    fontFamily="'JetBrains Mono', monospace"
                    style={{ pointerEvents: 'none' }}
                  >
                    F{floor}
                  </text>
                </g>
              )}

              {Array.from({ length: windowsPerFloor }, (_, roomIdx) => {
                if (roomIdx >= 4) return null;
                const roomNum = (roomIdx + 1).toString().padStart(2, '0');
                const fullRoom = `${buildingKey} ${floor}${roomNum}`;
                const isHighlighted = highlightedRoom === fullRoom;
                const hasRoom = floorRooms.includes(fullRoom);
                const winX = -width / 2 + margin + roomIdx * (windowWidth + windowSpacing) + 4;
                return (
                  <g
                    key={roomIdx}
                    onMouseEnter={() => onHoverRoom && onHoverRoom(fullRoom)}
                    onMouseLeave={() => onHoverRoom && onHoverRoom(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    <rect
                      x={winX}
                      y={floorYPos}
                      width={windowWidth - 8}
                      height={windowHeight}
                      fill={isHighlighted
                        ? glassHighlight
                        : (hasRoom
                          ? `url(#glass-lit-${buildingKey})`
                          : '#0a0f1a')}
                      stroke={isHighlighted ? '#fff' : (hasRoom ? glassColor : '#1e293b')}
                      strokeWidth={isHighlighted ? 2.5 : (hasRoom ? 1.2 : 0.7)}
                      opacity={hasRoom || isHighlighted ? 1 : 0.5}
                      rx="1.5"
                    />
                    {(hasRoom || isHighlighted) && (
                      <>
                        <line
                          x1={winX + (windowWidth - 8) / 2}
                          y1={floorYPos + 2}
                          x2={winX + (windowWidth - 8) / 2}
                          y2={floorYPos + windowHeight - 2}
                          stroke={accentColor}
                          strokeWidth="0.6"
                          opacity="0.6"
                        />
                        <line
                          x1={winX + 2}
                          y1={floorYPos + windowHeight / 2}
                          x2={winX + windowWidth - 10}
                          y2={floorYPos + windowHeight / 2}
                          stroke={accentColor}
                          strokeWidth="0.6"
                          opacity="0.6"
                        />
                        {hasRoom && (
                          <polygon
                            points={`${winX + 2},${floorYPos + 2} ${winX + (windowWidth - 8) * 0.5},${floorYPos + 2} ${winX + 2},${floorYPos + windowHeight * 0.5}`}
                            fill="rgba(255,255,255,0.3)"
                          />
                        )}
                      </>
                    )}
                    {isHighlighted && (
                      <>
                        <rect
                          x={winX - 5}
                          y={floorYPos - 5}
                          width={windowWidth - 2}
                          height={windowHeight + 10}
                          fill="none"
                          stroke={glassHighlight}
                          strokeWidth="3"
                          opacity="0.95"
                          rx="4"
                        />
                        <rect
                          x={winX - 5}
                          y={floorYPos - 5}
                          width={windowWidth - 2}
                          height={windowHeight + 10}
                          fill={glassHighlight}
                          opacity="0.22"
                          rx="4"
                        />
                        <text
                          x={winX + (windowWidth - 8) / 2}
                          y={floorYPos - 9}
                          fill={glassHighlight}
                          fontSize="10"
                          fontWeight="800"
                          textAnchor="middle"
                          fontFamily="'JetBrains Mono', monospace"
                          style={{ filter: 'drop-shadow(0 0 4px currentColor)' }}
                        >
                          {fullRoom}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Building label — bigger, modern, with glow */}
        <g>
          <text
            x={-width / 2}
            y={-padding / 2 - 10}
            fill={glassHighlight}
            fontSize="18"
            fontWeight="800"
            textAnchor="start"
            fontFamily="'Inter', sans-serif"
            letterSpacing="0.18em"
            style={{ filter: `drop-shadow(0 0 8px ${glassHighlight})` }}
          >
            {buildingKey}
          </text>
          <text
            x={-width / 2}
            y={-padding / 2 + 8}
            fill="#cbd5e1"
            fontSize="9"
            fontWeight="500"
            textAnchor="start"
            fontFamily="'Inter', sans-serif"
            letterSpacing="0.04em"
          >
            {name}
          </text>
          {subtitle && (
            <text
              x={-width / 2}
              y={-padding / 2 + 22}
              fill="#94a3b8"
              fontSize="8"
              fontWeight="400"
              fontStyle="italic"
              textAnchor="start"
              fontFamily="'Inter', sans-serif"
            >
              {subtitle}
            </text>
          )}
          <text
            x={-width / 2}
            y={-padding / 2 + 36}
            fill="#64748b"
            fontSize="8"
            fontWeight="600"
            textAnchor="start"
            fontFamily="'JetBrains Mono', monospace"
            letterSpacing="0.06em"
          >
            {totalFloors} floors · {buildingKey}
            {Object.keys(roomsByFloor).length > 0 && ` · ${Object.values(roomsByFloor).reduce((a, b) => a + b.length, 0)} room${Object.values(roomsByFloor).reduce((a, b) => a + b.length, 0) === 1 ? '' : 's'}`}
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Sky bridge connecting SAC and NAC at the 5th floor — a hallmark
 * of NSU's campus. Drawn as a horizontal glass tunnel with vertical
 * struts. The bridge is rendered as an absolutely positioned SVG
 * spanning the gap between the two buildings.
 */
function SkyBridge({ rect }) {
  if (!rect) return null;
  const { left, top, width, height } = rect;
  return (
    <div
      className="nsu-3d-bridge"
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${width}px`,
        height: `${height}px`,
      }}
    >
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <linearGradient id="bridge-glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#64748b" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#1e293b" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="bridge-top-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id="bridge-bottom-shade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        {/* Bridge top (roof of tunnel) */}
        <rect x="2" y="20" width="96" height="10" fill="url(#bridge-top-shade)" stroke="#1e293b" strokeWidth="0.4" rx="1" />
        {/* Bridge glass walls (front and back) */}
        <rect x="2" y="30" width="96" height="32" fill="url(#bridge-glass)" stroke="#475569" strokeWidth="0.4" rx="1" opacity="0.92" />
        {/* Bridge underside (bottom of tunnel) */}
        <rect x="2" y="62" width="96" height="10" fill="url(#bridge-bottom-shade)" stroke="#0f172a" strokeWidth="0.4" rx="1" />
        {/* Window strips on the bridge (3 stripes) */}
        <rect x="4" y="34" width="92" height="6" fill="#3b82f6" opacity="0.45" />
        <rect x="4" y="42" width="92" height="6" fill="#0ea5e9" opacity="0.45" />
        <rect x="4" y="50" width="92" height="6" fill="#1e40af" opacity="0.45" />
        {/* Vertical mullions */}
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={6 + i * 11} y1="30" x2={6 + i * 11} y2="62" stroke="#0f172a" strokeWidth="0.5" opacity="0.85" />
        ))}
        {/* Horizontal mullions */}
        <line x1="2" y1="30" x2="98" y2="30" stroke="#0f172a" strokeWidth="0.4" opacity="0.7" />
        <line x1="2" y1="40" x2="98" y2="40" stroke="#0f172a" strokeWidth="0.3" opacity="0.5" />
        <line x1="2" y1="52" x2="98" y2="52" stroke="#0f172a" strokeWidth="0.3" opacity="0.5" />
        <line x1="2" y1="62" x2="98" y2="62" stroke="#0f172a" strokeWidth="0.4" opacity="0.7" />
        {/* Bridge label */}
        <text x="50" y="14" fill="#94a3b8" fontSize="6" fontWeight="600" textAnchor="middle" fontFamily="'Inter', sans-serif" letterSpacing="0.16em">
          SKY BRIDGE · 5F
        </text>
      </svg>
    </div>
  );
}

export default function NSUBuilding3D({ rooms, allRooms, highlightedRoom, onHoverRoom, roomHistory }) {
  // Auto-detect which buildings to show
  const buildingKeys = useMemo(() => {
    const fromRooms = new Set();
    const sourceRooms = allRooms || rooms || [];
    for (const r of sourceRooms) {
      const parsed = parseRoom(r);
      if (parsed && parsed.building && BUILDING_VISUALS[parsed.building]) {
        fromRooms.add(parsed.building);
      }
    }
    // Always show the three major NSU buildings
    fromRooms.add('SAC');
    fromRooms.add('NAC');
    fromRooms.add('LIB');
    return Array.from(fromRooms);
  }, [rooms, allRooms]);

  const sourceRooms = allRooms || rooms || [];

  // Compute the history of classes for a room
  const roomHistoryData = (room) => {
    if (!room || !roomHistory) return [];
    return roomHistory.filter(s => s.room === room);
  };

  if (sourceRooms.length === 0) {
    return (
      <div className="nsu-3d-empty">
        <div className="nsu-3d-empty-icon">🏢</div>
        <div className="nsu-3d-empty-title">NSU 3D Campus Map</div>
        <div className="nsu-3d-empty-text">
          Add class sessions with valid NSU room codes (e.g. "SAC 301", "NAC 405", "LIB 201") to see them on the 3D building map.
        </div>
        <div className="nsu-3d-empty-legend">
          <strong>NSU Buildings:</strong>
          {Object.keys(NSU_BUILDINGS).filter(b => BUILDING_VISUALS[b]).map(b => (
            <span key={b} className="nsu-3d-empty-legend-item">
              <strong>{b}</strong> — {NSU_BUILDINGS[b].name}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // The user requested SAC, NAC, LIB in one row, one after another.
  const mainKeyOrder = ['SAC', 'NAC', 'LIB'];
  const mainKeys = mainKeyOrder.filter(b => buildingKeys.includes(b));
  const otherKeysRaw = buildingKeys.filter(b => !mainKeyOrder.includes(b));
  const otherKeyOrder = ['ADM', 'PL', 'SC', 'GH'];
  const otherKeys = otherKeyOrder.filter(b => otherKeysRaw.includes(b));
  const showBridge = mainKeys.includes('SAC') && mainKeys.includes('NAC');

  // Measure SAC and NAC so the sky bridge can sit in the actual gap
  // between them, not over the buildings. The 5th-floor Y is computed
  // from each building's height and the SVG viewBox math so it lines
  // up regardless of the rendered size.
  const pairRef = useRef(null);
  const [bridgeRect, setBridgeRect] = useState(null);

  useEffect(() => {
    if (!showBridge || !pairRef.current) {
      setBridgeRect(null);
      return;
    }
    const measure = () => {
      const pair = pairRef.current;
      if (!pair) return;
      const sac = pair.querySelector('.nsu-3d-building[data-building="SAC"]');
      const nac = pair.querySelector('.nsu-3d-building[data-building="NAC"]');
      if (!sac || !nac) {
        setBridgeRect(null);
        return;
      }
      const pairRect = pair.getBoundingClientRect();
      const sacRect = sac.getBoundingClientRect();
      const nacRect = nac.getBoundingClientRect();

      // 5th-floor Y in each building's rendered SVG. Both buildings
      // use the same formula: (baseHeight + (floors-5) * floorHeight) / totalHeight
      // scaled by the SVG's rendered size, plus the top padding.
      const fifthFloorY = (visual) => {
        const floors = NSU_BUILDINGS[visual].floors;
        const baseHeight = BUILDING_VISUALS[visual].baseHeight;
        const floorHeight = BUILDING_VISUALS[visual].floorHeight;
        const totalHeight = baseHeight + floors * floorHeight;
        const svgHeight = totalHeight + BUILDING_VISUALS[visual].depth * Math.sin(Math.PI / 6) + 60 * 2 + 20;
        const padding = 60;
        // Ratio of (5th-floor top) within the SVG element
        const viewBoxY = baseHeight + (floors - 5) * floorHeight;
        const ratio = (viewBoxY + padding + 10) / svgHeight;
        // ratio is fraction of SVG height; SVG height is 400px
        return ratio * 400;
      };
      const sac5Y = fifthFloorY('SAC');
      const nac5Y = fifthFloorY('NAC');
      // Use the lower (larger pixel Y) so the bridge reaches both 5th floors
      const bridgeTopY = Math.max(sac5Y, nac5Y);
      const bridgeHeight = 16;

      const leftBuilding = nacRect.left < sacRect.left ? nacRect : sacRect;
      const rightBuilding = nacRect.left < sacRect.left ? sacRect : nacRect;

      setBridgeRect({
        left: leftBuilding.right - pairRect.left,
        top: bridgeTopY,
        width: Math.max(20, rightBuilding.left - leftBuilding.right),
        height: bridgeHeight,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    // Re-measure after a frame in case SVG hasn't fully laid out yet
    const raf = requestAnimationFrame(measure);
    return () => {
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(raf);
    };
  }, [showBridge, mainKeys.join('|')]);

  return (
    <div className="nsu-3d-stage">
      <div className="nsu-3d-sky">
        <svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <defs>
            <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(99, 102, 241, 0.08)" />
              <stop offset="100%" stopColor="rgba(15, 23, 42, 0)" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#sky-grad)" />
        </svg>
      </div>

      <div className="nsu-3d-ground">
        <svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <defs>
            <pattern id="ground-grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
            </pattern>
            <radialGradient id="ground-fade" cx="50%" cy="100%" r="60%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
            <radialGradient id="ground-vignette" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="rgba(0,0,0,0)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.3)" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#ground-grid)" />
          <rect width="100%" height="100%" fill="url(#ground-fade)" />
          <rect width="100%" height="100%" fill="url(#ground-vignette)" />
        </svg>
        <div className="nsu-3d-ground-label">NSU Campus · Bashundhara, Dhaka</div>
        <div className="nsu-3d-compass">N ↑</div>
      </div>

      {/* Main tower pair: SAC and NAC with sky bridge */}
      {mainKeys.length > 0 && (
        <div className="nsu-3d-tower-pair" ref={pairRef}>
          {mainKeys.map(bKey => {
            const matchingRooms = sourceRooms.filter(r => {
              const parsed = parseRoom(r);
              return parsed && parsed.building === bKey;
            });
            const hasRooms = matchingRooms.length > 0;
            return (
              <Building3D
                key={bKey}
                buildingKey={bKey}
                visual={BUILDING_VISUALS[bKey]}
                rooms={matchingRooms}
                highlightedRoom={highlightedRoom}
                onHoverRoom={onHoverRoom}
                dimmed={!hasRooms}
              />
            );
          })}
          {showBridge && <SkyBridge rect={bridgeRect} />}
        </div>
      )}

      {/* Other buildings (LIB, ADM, PL, SC, GH) */}
      {otherKeys.length > 0 && (
        <div className="nsu-3d-buildings">
          {otherKeys.map(bKey => {
            const matchingRooms = sourceRooms.filter(r => {
              const parsed = parseRoom(r);
              return parsed && parsed.building === bKey;
            });
            const hasRooms = matchingRooms.length > 0;
            return (
              <Building3D
                key={bKey}
                buildingKey={bKey}
                visual={BUILDING_VISUALS[bKey]}
                rooms={matchingRooms}
                highlightedRoom={highlightedRoom}
                onHoverRoom={onHoverRoom}
                dimmed={!hasRooms}
              />
            );
          })}
        </div>
      )}

      {/* Hover info popup */}
      {highlightedRoom && (
        <div className="nsu-room-info-popup" style={{ maxHeight: 'none', overflow: 'visible' }}>
          <div className="nsu-room-info-header">
            <span className="nsu-room-info-title">🏢 {highlightedRoom}</span>
            <span className="nsu-room-info-subtitle">
              {(() => {
                const parsed = parseRoom(highlightedRoom);
                if (!parsed || !parsed.building) return '';
                const b = NSU_BUILDINGS[parsed.building];
                return `${b?.name || parsed.building} · Floor ${parsed.floor}`;
              })()}
            </span>
          </div>
          {(() => {
            const history = roomHistoryData(highlightedRoom);
            if (history.length === 0) {
              return <div className="nsu-room-info-empty">No past classes in this room yet.</div>;
            }
            // Deduplicate by courseId to show unique courses
            const seen = new Set();
            const unique = history.filter(s => {
              if (!s.courseId || seen.has(s.courseId)) return false;
              seen.add(s.courseId);
              return true;
            });
            return (
              <div className="nsu-room-info-list" style={{ maxHeight: 'none', overflow: 'visible' }}>
                <div className="nsu-room-info-section-label">
                  Courses in this room ({unique.length}):
                </div>
                {unique.map(s => (
                  <div key={`${s.semester}-${s.courseId}`} className="nsu-room-info-item" style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', padding: '0.35rem 0', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                        {s.courseCode || '—'}
                      </div>
                      {s.percentage !== null ? (
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: s.grade === 'A' || s.grade === 'A-' ? 'var(--success)' : s.grade === 'F' ? 'var(--danger)' : 'var(--accent-primary)', background: 'rgba(167, 139, 250, 0.12)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                          {s.percentage.toFixed(1)}% · {s.grade}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>In Progress</div>
                      )}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-secondary)' }}>{s.courseTitle}</div>
                    <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      <span>📅 {s.semester}</span>
                      <span>🕐 {s.day} {s.startTime && s.endTime ? `${s.startTime}–${s.endTime}` : ''}</span>
                      {s.status && <span style={{ textTransform: 'capitalize' }}>📌 {s.status}</span>}
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      <div className="nsu-3d-legend">
        {buildingKeys.map(bKey => {
          const b = NSU_BUILDINGS[bKey];
          const v = BUILDING_VISUALS[bKey];
          const matchingCount = sourceRooms.filter(r => {
            const parsed = parseRoom(r);
            return parsed && parsed.building === bKey;
          }).length;
          return (
            <div key={bKey} className="nsu-3d-legend-item" style={{ '--legend-color': v.glassColor }}>
              <span className="nsu-3d-legend-dot" style={{ background: v.color }} />
              <span><strong>{bKey}</strong> · {b.name}</span>
              <span className="nsu-3d-legend-floors">
                {matchingCount > 0 ? `${matchingCount} room${matchingCount === 1 ? '' : 's'}` : 'no rooms'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
