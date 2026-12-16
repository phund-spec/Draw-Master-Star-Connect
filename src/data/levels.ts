export type DifficultyTier =
  | 'Dễ'
  | 'Trung Bình'
  | 'Thử Thách'
  | 'Cao Thủ'
  | 'Huyền Thoại';

export interface StarNode {
  x: number; // Normalized [0..1]
  y: number; // Normalized [0..1]
}

export type EdgePair = [number, number];

export interface ConstellationLevel {
  id: number;
  name: string;
  englishName: string;
  difficulty: DifficultyTier;
  stars: StarNode[];
  edges: EdgePair[];
  solutionPath: number[];
}

export function edgeKey(a: number, b: number): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function buildPentagramStars(): StarNode[] {
  const cx = 0.5;
  const cy = 0.52;
  const outerR = 0.37;
  const innerR = 0.155;
  const stars: StarNode[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (-90 + i * 36) * (Math.PI / 180);
    const r = i % 2 === 0 ? outerR : innerR;
    stars.push({
      x: Number((cx + r * Math.cos(angle)).toFixed(4)),
      y: Number((cy + r * Math.sin(angle)).toFixed(4)),
    });
  }
  return stars;
}

function buildPolygonStars(
  count: number,
  radius: number,
  offsetDeg = -90,
  cx = 0.5,
  cy = 0.5
): StarNode[] {
  const stars: StarNode[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (offsetDeg + (i * 360) / count) * (Math.PI / 180);
    stars.push({
      x: Number((cx + radius * Math.cos(angle)).toFixed(4)),
      y: Number((cy + radius * Math.sin(angle)).toFixed(4)),
    });
  }
  return stars;
}

// First 12 handcrafted signature levels
const HANDCRAFTED_LEVELS: ConstellationLevel[] = [
  {
    id: 1,
    name: 'Cánh Diều Nhỏ',
    englishName: 'Little Kite',
    difficulty: 'Dễ',
    stars: [
      { x: 0.5, y: 0.16 },
      { x: 0.78, y: 0.45 },
      { x: 0.5, y: 0.84 },
      { x: 0.22, y: 0.45 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 2],
    ],
    solutionPath: [0, 1, 2, 3, 0, 2],
  },
  {
    id: 2,
    name: 'Mái Nhà Thiên Hà',
    englishName: 'Starlight Cabin',
    difficulty: 'Dễ',
    stars: [
      { x: 0.5, y: 0.15 },
      { x: 0.76, y: 0.42 },
      { x: 0.72, y: 0.82 },
      { x: 0.28, y: 0.82 },
      { x: 0.24, y: 0.42 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [1, 4],
    ],
    solutionPath: [1, 0, 4, 1, 2, 3, 4],
  },
  {
    id: 3,
    name: 'Ngôi Sao Đêm',
    englishName: 'Celestial Star',
    difficulty: 'Dễ',
    stars: buildPentagramStars(),
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
      [8, 9],
      [0, 9],
    ],
    solutionPath: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0],
  },
  {
    id: 4,
    name: 'Đồng Hồ Cát',
    englishName: 'Cosmic Hourglass',
    difficulty: 'Dễ',
    stars: [
      { x: 0.24, y: 0.2 },
      { x: 0.76, y: 0.2 },
      { x: 0.5, y: 0.5 },
      { x: 0.24, y: 0.8 },
      { x: 0.76, y: 0.8 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 4],
    ],
    solutionPath: [0, 1, 2, 3, 4, 2, 0],
  },
  {
    id: 5,
    name: 'Thư Gửi Vũ Trụ',
    englishName: 'Star Envelope',
    difficulty: 'Trung Bình',
    stars: [
      { x: 0.5, y: 0.16 },
      { x: 0.8, y: 0.42 },
      { x: 0.8, y: 0.82 },
      { x: 0.2, y: 0.82 },
      { x: 0.2, y: 0.42 },
    ],
    edges: [
      [0, 1],
      [0, 4],
      [1, 4],
      [1, 2],
      [2, 3],
      [3, 4],
      [1, 3],
      [2, 4],
    ],
    solutionPath: [2, 3, 4, 0, 1, 4, 2, 1, 3],
  },
  {
    id: 6,
    name: 'Vương Miện Thiên Hậu',
    englishName: 'Cassiopeia Crown',
    difficulty: 'Trung Bình',
    stars: [
      { x: 0.14, y: 0.44 },
      { x: 0.32, y: 0.76 },
      { x: 0.5, y: 0.5 },
      { x: 0.68, y: 0.76 },
      { x: 0.86, y: 0.44 },
      { x: 0.5, y: 0.2 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [0, 5],
      [4, 5],
      [1, 5],
      [3, 5],
    ],
    solutionPath: [1, 0, 5, 4, 3, 5, 1, 2, 3],
  },
  {
    id: 7,
    name: 'Tinh Cầu Lục Giác',
    englishName: 'Hexa Prism',
    difficulty: 'Trung Bình',
    stars: [
      ...buildPolygonStars(6, 0.36, -90, 0.5, 0.5),
      { x: 0.5, y: 0.5 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [0, 5],
      [0, 2],
      [2, 4],
      [0, 4],
      [0, 6],
      [3, 6],
    ],
    solutionPath: [0, 1, 2, 0, 5, 4, 2, 3, 4, 0, 6, 3],
  },
  {
    id: 8,
    name: 'Bướm Đêm Tinh Vân',
    englishName: 'Nebula Butterfly',
    difficulty: 'Trung Bình',
    stars: [
      { x: 0.5, y: 0.5 },
      { x: 0.18, y: 0.22 },
      { x: 0.14, y: 0.5 },
      { x: 0.22, y: 0.78 },
      { x: 0.82, y: 0.22 },
      { x: 0.86, y: 0.5 },
      { x: 0.78, y: 0.78 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 3],
      [0, 2],
      [0, 4],
      [4, 5],
      [5, 6],
      [0, 6],
      [0, 5],
    ],
    solutionPath: [2, 1, 0, 3, 2, 0, 4, 5, 6, 0, 5],
  },
  {
    id: 9,
    name: 'Đèn Lồng Trăng Rằm',
    englishName: 'Starlight Lantern',
    difficulty: 'Trung Bình',
    stars: [
      { x: 0.5, y: 0.12 },
      { x: 0.26, y: 0.3 },
      { x: 0.74, y: 0.3 },
      { x: 0.2, y: 0.52 },
      { x: 0.8, y: 0.52 },
      { x: 0.28, y: 0.74 },
      { x: 0.72, y: 0.74 },
      { x: 0.5, y: 0.9 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [1, 4],
      [2, 3],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [5, 7],
      [6, 7],
    ],
    solutionPath: [5, 7, 6, 4, 2, 0, 1, 2, 3, 1, 4, 3, 5, 6],
  },
  {
    id: 10,
    name: 'Bát Quái Tinh Tú',
    englishName: 'Octagon Compass',
    difficulty: 'Thử Thách',
    stars: buildPolygonStars(8, 0.37, -90, 0.5, 0.5),
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [0, 7],
      [0, 2],
      [2, 4],
      [4, 6],
      [0, 6],
    ],
    solutionPath: [0, 1, 2, 4, 3, 2, 0, 7, 6, 5, 4, 6, 0],
  },
  {
    id: 11,
    name: 'Cung Song Tử',
    englishName: 'Gemini Twins',
    difficulty: 'Thử Thách',
    stars: [
      { x: 0.3, y: 0.18 },
      { x: 0.32, y: 0.4 },
      { x: 0.32, y: 0.64 },
      { x: 0.24, y: 0.86 },
      { x: 0.14, y: 0.52 },
      { x: 0.7, y: 0.18 },
      { x: 0.68, y: 0.4 },
      { x: 0.68, y: 0.64 },
      { x: 0.76, y: 0.86 },
      { x: 0.86, y: 0.52 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 4],
      [2, 4],
      [0, 5],
      [1, 6],
      [2, 7],
      [5, 6],
      [6, 7],
      [7, 8],
      [6, 9],
      [7, 9],
    ],
    solutionPath: [3, 2, 4, 1, 0, 5, 6, 1, 2, 7, 6, 9, 7, 8],
  },
  {
    id: 12,
    name: 'Hoa Đăng Thiên Hà',
    englishName: 'Galaxy Mandala',
    difficulty: 'Thử Thách',
    stars: [
      ...buildPolygonStars(6, 0.39, -90, 0.5, 0.5),
      ...buildPolygonStars(6, 0.19, -90, 0.5, 0.5),
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [0, 5],
      [6, 7],
      [7, 8],
      [8, 9],
      [9, 10],
      [10, 11],
      [6, 11],
      [0, 6],
      [2, 6],
      [2, 8],
      [4, 8],
      [4, 10],
      [0, 10],
    ],
    solutionPath: [0, 1, 2, 3, 4, 5, 0, 6, 7, 8, 9, 10, 11, 6, 2, 8, 4, 10, 0],
  },
];

// Deterministic PRNG for procedural 200-level campaign generation
function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pointToSegmentDist(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-8) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return Math.hypot(px - projX, py - projY);
}

function edgePassesThroughAnyStar(
  stars: StarNode[],
  u: number,
  v: number
): boolean {
  const a = stars[u];
  const b = stars[v];
  for (let i = 0; i < stars.length; i++) {
    if (i === u || i === v) continue;
    if (pointToSegmentDist(stars[i].x, stars[i].y, a.x, a.y, b.x, b.y) < 0.052) {
      return true;
    }
  }
  return false;
}

function normalizeStars(rawStars: StarNode[]): StarNode[] {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const s of rawStars) {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.y < minY) minY = s.y;
    if (s.y > maxY) maxY = s.y;
  }
  const spanX = Math.max(0.1, maxX - minX);
  const spanY = Math.max(0.1, maxY - minY);
  const scale = 0.74 / Math.max(spanX, spanY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  return rawStars.map((s) => ({
    x: Number((0.5 + (s.x - cx) * scale).toFixed(4)),
    y: Number((0.5 + (s.y - cy) * scale).toFixed(4)),
  }));
}

function isConnectedGraph(nodeCount: number, edgeSet: Set<string>): boolean {
  if (nodeCount === 0) return false;
  const adj = new Map<number, number[]>();
  for (let i = 0; i < nodeCount; i++) adj.set(i, []);
  for (const k of edgeSet) {
    const [aStr, bStr] = k.split('-');
    const a = Number(aStr);
    const b = Number(bStr);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }
  const visited = new Set<number>([0]);
  const q = [0];
  while (q.length > 0) {
    const u = q.shift()!;
    for (const v of adj.get(u) ?? []) {
      if (!visited.has(v)) {
        visited.add(v);
        q.push(v);
      }
    }
  }
  return visited.size === nodeCount;
}

function getDegrees(nodeCount: number, edgeSet: Set<string>): number[] {
  const deg = new Array<number>(nodeCount).fill(0);
  for (const k of edgeSet) {
    const [aStr, bStr] = k.split('-');
    deg[Number(aStr)]++;
    deg[Number(bStr)]++;
  }
  return deg;
}

function solveHierholzer(nodeCount: number, edges: EdgePair[]): number[] | null {
  const adj = new Map<number, { to: number; key: string }[]>();
  for (let i = 0; i < nodeCount; i++) adj.set(i, []);
  for (const [a, b] of edges) {
    const k = edgeKey(a, b);
    adj.get(a)!.push({ to: b, key: k });
    adj.get(b)!.push({ to: a, key: k });
  }

  let oddCount = 0;
  let start = 0;
  for (let i = 0; i < nodeCount; i++) {
    const d = adj.get(i)!.length;
    if (d === 0) return null;
    if (d % 2 === 1) {
      oddCount++;
      if (oddCount === 1) start = i;
    }
  }

  if (oddCount !== 0 && oddCount !== 2) return null;

  const usedEdges = new Set<string>();
  const stack: number[] = [start];
  const circuit: number[] = [];

  while (stack.length > 0) {
    const u = stack[stack.length - 1];
    const list = adj.get(u)!;
    while (list.length > 0 && usedEdges.has(list[list.length - 1].key)) {
      list.pop();
    }
    if (list.length > 0) {
      const next = list.pop()!;
      usedEdges.add(next.key);
      stack.push(next.to);
    } else {
      circuit.push(stack.pop()!);
    }
  }

  const path = circuit.reverse();
  if (path.length !== edges.length + 1) return null;
  return path;
}

interface LayoutBlueprint {
  stars: StarNode[];
  candidateEdges: EdgePair[];
  backboneEdges: EdgePair[];
}

function buildArchetypeBlueprint(
  archetype: number,
  targetStars: number,
  rng: () => number
): LayoutBlueprint {
  const stars: StarNode[] = [];
  const candidateSet = new Set<string>();
  const backboneSet = new Set<string>();

  const addCandidate = (a: number, b: number, isBackbone = false) => {
    if (a === b) return;
    const k = edgeKey(a, b);
    candidateSet.add(k);
    if (isBackbone) backboneSet.add(k);
  };

  if (archetype === 0) {
    // Wheel + Selective Chords (1 center + n-1 outer ring)
    const ringCount = Math.max(4, targetStars - 1);
    const rot = -90 + rng() * 36;
    for (let i = 0; i < ringCount; i++) {
      const ang = ((rot + (i * 360) / ringCount) * Math.PI) / 180;
      const rad = 0.36 + (i % 2 === 0 ? 0.03 : -0.02);
      stars.push({
        x: 0.5 + rad * Math.cos(ang),
        y: 0.5 + rad * Math.sin(ang),
      });
    }
    const center = ringCount;
    stars.push({ x: 0.5, y: 0.5 });

    for (let i = 0; i < ringCount; i++) {
      addCandidate(i, (i + 1) % ringCount, true);
      addCandidate(i, center, i % 2 === 0);
      if (ringCount >= 6) {
        addCandidate(i, (i + 2) % ringCount, false);
      }
    }
  } else if (archetype === 1) {
    // Concentric Twin Rings / Mandala
    const outerCount = Math.max(4, Math.ceil(targetStars / 2));
    const innerCount = Math.max(3, targetStars - outerCount);
    const rot = -90 + rng() * 30;
    const innerRot = rot + (rng() > 0.5 ? 180 / outerCount : 0);

    for (let i = 0; i < outerCount; i++) {
      const ang = ((rot + (i * 360) / outerCount) * Math.PI) / 180;
      stars.push({ x: 0.5 + 0.39 * Math.cos(ang), y: 0.5 + 0.39 * Math.sin(ang) });
    }
    for (let i = 0; i < innerCount; i++) {
      const ang = ((innerRot + (i * 360) / innerCount) * Math.PI) / 180;
      stars.push({ x: 0.5 + 0.19 * Math.cos(ang), y: 0.5 + 0.19 * Math.sin(ang) });
    }

    for (let i = 0; i < outerCount; i++) {
      addCandidate(i, (i + 1) % outerCount, true);
    }
    for (let i = 0; i < innerCount; i++) {
      addCandidate(outerCount + i, outerCount + ((i + 1) % innerCount), true);
    }
    for (let i = 0; i < outerCount; i++) {
      const mapped = outerCount + Math.floor((i * innerCount) / outerCount);
      const nextMapped = outerCount + ((Math.floor((i * innerCount) / outerCount) + 1) % innerCount);
      addCandidate(i, mapped, i === 0);
      addCandidate(i, nextMapped, false);
    }
  } else if (archetype === 2) {
    // Curved Constellation Lattice (cols x rows with subtle arc warp)
    const cols = targetStars >= 11 ? 4 : 3;
    const rows = Math.max(2, Math.round(targetStars / cols));
    const arcStrength = (rng() - 0.5) * 0.09;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const nx = 0.16 + (c / (cols - 1)) * 0.68;
        const nyBase = 0.18 + (r / (rows - 1)) * 0.64;
        const curve = Math.sin((c / (cols - 1)) * Math.PI) * arcStrength;
        stars.push({ x: nx, y: nyBase + curve });
      }
    }

    const idx = (r: number, c: number) => r * cols + c;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (c + 1 < cols) addCandidate(idx(r, c), idx(r, c + 1), true);
        if (r + 1 < rows) addCandidate(idx(r, c), idx(r + 1, c), c === 0 || c === cols - 1);
        if (r + 1 < rows && c + 1 < cols) addCandidate(idx(r, c), idx(r + 1, c + 1), false);
        if (r + 1 < rows && c - 1 >= 0) addCandidate(idx(r, c), idx(r + 1, c - 1), false);
      }
    }
  } else if (archetype === 3) {
    // Symmetrical Twin Wings / Butterfly / Vessel
    const wingRows = Math.max(3, Math.floor((targetStars - 1) / 2));
    const hasTail = targetStars % 2 === 0;
    // Center spine star(s)
    stars.push({ x: 0.5, y: 0.48 }); // 0: heart
    if (hasTail) {
      stars.push({ x: 0.5, y: 0.84 }); // 1: bottom anchor
    }
    const baseOffset = stars.length;

    for (let i = 0; i < wingRows; i++) {
      const t = wingRows === 1 ? 0.5 : i / (wingRows - 1);
      const y = 0.18 + t * 0.62;
      const spread = 0.24 + Math.sin(t * Math.PI) * 0.14 + (rng() * 0.04);
      stars.push({ x: 0.5 - spread, y });
      stars.push({ x: 0.5 + spread, y });
    }

    for (let i = 0; i < wingRows; i++) {
      const L = baseOffset + i * 2;
      const R = baseOffset + i * 2 + 1;
      addCandidate(0, L, i === 0);
      addCandidate(0, R, i === 0);
      if (i === 0 || i === wingRows - 1) {
        addCandidate(L, R, false);
      }
      if (i + 1 < wingRows) {
        const nextL = baseOffset + (i + 1) * 2;
        const nextR = baseOffset + (i + 1) * 2 + 1;
        addCandidate(L, nextL, true);
        addCandidate(R, nextR, true);
      }
    }
    if (hasTail) {
      const lastL = baseOffset + (wingRows - 1) * 2;
      const lastR = baseOffset + (wingRows - 1) * 2 + 1;
      addCandidate(1, lastL, true);
      addCandidate(1, lastR, true);
      addCandidate(0, 1, false);
    }
  } else if (archetype === 4) {
    // Star-Skip Polygon Web (outer ring + step-2 & step-3 star chords)
    const count = Math.max(6, targetStars);
    const rot = -90 + rng() * 24;
    for (let i = 0; i < count; i++) {
      const ang = ((rot + (i * 360) / count) * Math.PI) / 180;
      const wobble = i % 2 === 0 ? 0.39 : 0.31;
      stars.push({
        x: 0.5 + wobble * Math.cos(ang),
        y: 0.5 + wobble * Math.sin(ang),
      });
    }
    for (let i = 0; i < count; i++) {
      addCandidate(i, (i + 1) % count, true);
      addCandidate(i, (i + 2) % count, false);
      if (count >= 8) {
        addCandidate(i, (i + 3) % count, false);
      }
    }
  } else {
    // Crown & Crescent Constellation Arc (upper arc + lower arc + zigzag bridge)
    const topCount = Math.ceil(targetStars / 2);
    const botCount = targetStars - topCount;
    for (let i = 0; i < topCount; i++) {
      const t = topCount === 1 ? 0.5 : i / (topCount - 1);
      const x = 0.14 + t * 0.72;
      const y = 0.34 - Math.sin(t * Math.PI) * 0.18;
      stars.push({ x, y });
    }
    for (let i = 0; i < botCount; i++) {
      const t = botCount === 1 ? 0.5 : i / (botCount - 1);
      const x = 0.18 + t * 0.64;
      const y = 0.66 + Math.sin(t * Math.PI) * 0.18;
      stars.push({ x, y });
    }

    for (let i = 0; i + 1 < topCount; i++) {
      addCandidate(i, i + 1, true);
    }
    for (let i = 0; i + 1 < botCount; i++) {
      addCandidate(topCount + i, topCount + i + 1, true);
    }
    for (let i = 0; i < topCount; i++) {
      const bIdx = topCount + Math.min(botCount - 1, Math.floor((i * botCount) / topCount));
      addCandidate(i, bIdx, i === 0 || i === topCount - 1);
      if (bIdx + 1 < topCount + botCount) {
        addCandidate(i, bIdx + 1, false);
      }
    }
  }

  const normalized = normalizeStars(stars);

  // Filter out any candidate edge that passes directly through an unrelated star
  const filterEdge = (k: string): boolean => {
    const [aStr, bStr] = k.split('-');
    return !edgePassesThroughAnyStar(normalized, Number(aStr), Number(bStr));
  };

  const toPair = (k: string): EdgePair => {
    const [a, b] = k.split('-').map(Number);
    return a < b ? [a, b] : [b, a];
  };

  const candidateEdges = Array.from(candidateSet).filter(filterEdge).map(toPair);
  const backboneEdges = Array.from(backboneSet).filter(filterEdge).map(toPair);

  return { stars: normalized, candidateEdges, backboneEdges };
}

function repairEulerianAndSolve(
  stars: StarNode[],
  candidateEdges: EdgePair[],
  backboneEdges: EdgePair[],
  targetEdges: number,
  wantTwoOdd: boolean,
  rng: () => number
): { edges: EdgePair[]; solutionPath: number[] } | null {
  const n = stars.length;
  const edgeSet = new Set<string>();
  const candKeys = candidateEdges.map(([a, b]) => edgeKey(a, b));

  // Start with backbone edges so the silhouette is clean and connected
  for (const [a, b] of backboneEdges) {
    edgeSet.add(edgeKey(a, b));
  }

  // Ensure initial connectivity using candidate edges
  for (const k of candKeys) {
    if (isConnectedGraph(n, edgeSet)) break;
    edgeSet.add(k);
  }
  if (!isConnectedGraph(n, edgeSet)) return null;

  // Shuffle remaining candidates and add up toward targetEdges
  const remaining = candKeys.filter((k) => !edgeSet.has(k));
  for (let i = remaining.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
  }
  for (const k of remaining) {
    if (edgeSet.size >= targetEdges) break;
    edgeSet.add(k);
  }

  // Also gather all geometrically clean extra edges between any pair of nodes for parity repair
  const allCleanPairs: string[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (!edgePassesThroughAnyStar(stars, i, j)) {
        const dist = Math.hypot(stars[i].x - stars[j].x, stars[i].y - stars[j].y);
        if (dist <= 0.68) {
          allCleanPairs.push(edgeKey(i, j));
        }
      }
    }
  }

  // Repair odd-degree vertices until oddCount is 0 or 2
  const desiredOdd = wantTwoOdd ? 2 : 0;
  for (let iter = 0; iter < 40; iter++) {
    const deg = getDegrees(n, edgeSet);
    const odds: number[] = [];
    for (let i = 0; i < n; i++) {
      if (deg[i] % 2 === 1) odds.push(i);
    }

    if (odds.length === 0 || (wantTwoOdd && odds.length === 2)) {
      break;
    }

    // If we have 2 odd vertices and want 0, or >2 odd vertices, try pairing two odds
    let fixed = false;

    // 1. Try adding a direct candidate edge between two odd vertices
    for (let i = 0; i < odds.length && !fixed; i++) {
      for (let j = i + 1; j < odds.length && !fixed; j++) {
        const k = edgeKey(odds[i], odds[j]);
        if (!edgeSet.has(k) && candKeys.includes(k)) {
          edgeSet.add(k);
          fixed = true;
        }
      }
    }

    // 2. Try removing a non-bridge edge between two odd vertices
    if (!fixed && edgeSet.size > n) {
      for (let i = 0; i < odds.length && !fixed; i++) {
        for (let j = i + 1; j < odds.length && !fixed; j++) {
          const k = edgeKey(odds[i], odds[j]);
          if (edgeSet.has(k)) {
            edgeSet.delete(k);
            if (isConnectedGraph(n, edgeSet)) {
              fixed = true;
            } else {
              edgeSet.add(k);
            }
          }
        }
      }
    }

    // 3. Try adding a direct clean geometric edge between two odd vertices
    if (!fixed) {
      for (let i = 0; i < odds.length && !fixed; i++) {
        for (let j = i + 1; j < odds.length && !fixed; j++) {
          const k = edgeKey(odds[i], odds[j]);
          if (!edgeSet.has(k) && allCleanPairs.includes(k)) {
            edgeSet.add(k);
            fixed = true;
          }
        }
      }
    }

    // 4. Two-hop parity shift through an intermediate vertex
    if (!fixed && odds.length >= 2) {
      const u = odds[0];
      const v = odds[1];
      for (let mid = 0; mid < n && !fixed; mid++) {
        if (mid === u || mid === v) continue;
        const k1 = edgeKey(u, mid);
        const k2 = edgeKey(v, mid);
        if (!edgeSet.has(k1) && !edgeSet.has(k2) && allCleanPairs.includes(k1) && allCleanPairs.includes(k2)) {
          edgeSet.add(k1);
          edgeSet.add(k2);
          fixed = true;
        }
      }
    }

    // 5. Fallback: toggle an edge to reduce odd count or shift parity
    if (!fixed) {
      if (odds.length === desiredOdd) break;
      const u = odds[0];
      for (let v = 0; v < n && !fixed; v++) {
        if (v === u) continue;
        const k = edgeKey(u, v);
        if (!edgeSet.has(k)) {
          edgeSet.add(k);
          fixed = true;
        }
      }
    }

    if (!fixed) break;
  }

  if (!isConnectedGraph(n, edgeSet)) return null;

  const finalEdges: EdgePair[] = Array.from(edgeSet).map((k) => {
    const [a, b] = k.split('-').map(Number);
    return a < b ? [a, b] : [b, a];
  });

  const solutionPath = solveHierholzer(n, finalEdges);
  if (!solutionPath) return null;

  return { edges: finalEdges, solutionPath };
}

const NAME_PREFIXES = [
  'Tinh Vân',
  'Ngân Hà',
  'Thiên Hà',
  'Chòm Sao',
  'Ánh Dương',
  'Cực Quang',
  'Nguyệt Quế',
  'Bắc Đẩu',
  'Nam Tào',
  'Kim Tinh',
  'Hải Vương',
  'Sao Băng',
  'Vũ Trụ',
  'Hòa Âm',
  'Lưu Ly',
  'Hoàng Đạo',
  'Thiên Cầm',
  'Thiên Nga',
  'Phi Mã',
  'Nhật Thực',
];

const NAME_SUFFIXES = [
  'Bình Minh',
  'Huyền Ảo',
  'Rực Rỡ',
  'Pha Lê',
  'Mộng Mơ',
  'Tĩnh Lặng',
  'Bất Tận',
  'Vĩnh Cửu',
  'Ngọc Bích',
  'Vàng Son',
  'Thiên Thanh',
  'Hồng Ngọc',
  'Tia Chớp',
  'Dải Lụa',
  'Vương Miện',
  'La Bàn',
  'Cung Đàn',
  'Giai Điệu',
  'Thủy Triều',
  'Chân Trời',
];

function getPacingParams(levelId: number): {
  difficulty: DifficultyTier;
  targetStars: number;
  targetEdges: number;
  wantTwoOdd: boolean;
} {
  // Smooth 5-chapter progression across levels 13..200
  if (levelId <= 40) {
    // Chapter 1: Khởi Nguyên (4–8 stars, 6–12 edges)
    const progress = (levelId - 13) / 27;
    return {
      difficulty: 'Dễ',
      targetStars: Math.round(5 + progress * 3),
      targetEdges: Math.round(7 + progress * 5),
      wantTwoOdd: levelId % 2 === 0,
    };
  }
  if (levelId <= 80) {
    // Chapter 2: Vũ Điệu Ngân Hà (7–10 stars, 10–16 edges)
    const progress = (levelId - 41) / 39;
    return {
      difficulty: 'Trung Bình',
      targetStars: Math.round(7 + progress * 3),
      targetEdges: Math.round(10 + progress * 6),
      wantTwoOdd: levelId % 3 !== 0,
    };
  }
  if (levelId <= 120) {
    // Chapter 3: Giao Hưởng Chòm Sao (8–12 stars, 14–21 edges)
    const progress = (levelId - 81) / 39;
    return {
      difficulty: 'Thử Thách',
      targetStars: Math.round(8 + progress * 4),
      targetEdges: Math.round(14 + progress * 7),
      wantTwoOdd: levelId % 4 !== 0,
    };
  }
  if (levelId <= 160) {
    // Chapter 4: Ma Trận Ánh Sáng (10–14 stars, 18–26 edges)
    const progress = (levelId - 121) / 39;
    return {
      difficulty: 'Cao Thủ',
      targetStars: Math.round(10 + progress * 4),
      targetEdges: Math.round(18 + progress * 8),
      wantTwoOdd: levelId % 5 !== 0,
    };
  }
  // Chapter 5: Đỉnh Cao Thiên Hà (12–16 stars, 22–32 edges)
  const progress = (levelId - 161) / 39;
  return {
    difficulty: 'Huyền Thoại',
    targetStars: Math.round(12 + progress * 4),
    targetEdges: Math.round(22 + progress * 10),
    wantTwoOdd: levelId !== 200 && levelId % 3 !== 0,
  };
}

function generateCampaignLevels(totalCount: number): ConstellationLevel[] {
  const result: ConstellationLevel[] = [...HANDCRAFTED_LEVELS];
  const seenSignatures = new Set<string>();

  for (const lvl of result) {
    const sig = `${lvl.stars.length}|${lvl.edges.map(([a, b]) => edgeKey(a, b)).sort().join(',')}`;
    seenSignatures.add(sig);
  }

  for (let id = HANDCRAFTED_LEVELS.length + 1; id <= totalCount; id++) {
    const pacing = getPacingParams(id);
    let generated: ConstellationLevel | null = null;

    for (let attempt = 0; attempt < 40; attempt++) {
      const rng = mulberry32(id * 9973 + attempt * 7919 + 42);
      const archetype = (id + attempt) % 6;
      const starJitter = attempt > 10 ? (attempt % 3) - 1 : 0;
      const targetStars = Math.max(5, Math.min(16, pacing.targetStars + starJitter));

      const blueprint = buildArchetypeBlueprint(archetype, targetStars, rng);
      if (blueprint.stars.length < 4 || blueprint.candidateEdges.length < 4) continue;

      const solved = repairEulerianAndSolve(
        blueprint.stars,
        blueprint.candidateEdges,
        blueprint.backboneEdges,
        pacing.targetEdges,
        pacing.wantTwoOdd,
        rng
      );

      if (!solved) continue;

      const sig = `${blueprint.stars.length}|${solved.edges
        .map(([a, b]) => edgeKey(a, b))
        .sort()
        .join(',')}`;

      if (seenSignatures.has(sig) && attempt < 25) continue;
      seenSignatures.add(sig);

      const prefix = NAME_PREFIXES[(id * 7 + archetype) % NAME_PREFIXES.length];
      const suffix = NAME_SUFFIXES[(id * 13 + Math.floor(id / 10)) % NAME_SUFFIXES.length];
      const name = id === totalCount ? 'Đại Tinh Tú Vĩnh Hằng' : `${prefix} ${suffix}`;

      generated = {
        id,
        name,
        englishName: `Constellation ${id}`,
        difficulty: pacing.difficulty,
        stars: blueprint.stars,
        edges: solved.edges,
        solutionPath: solved.solutionPath,
      };
      break;
    }

    if (!generated) {
      // Safe deterministic fallback using a guaranteed cyclic star-mandala
      const stars = buildPolygonStars(pacing.targetStars, 0.37, -90);
      const edges: EdgePair[] = [];
      const solutionPath: number[] = [];
      for (let i = 0; i < stars.length; i++) {
        edges.push([Math.min(i, (i + 1) % stars.length), Math.max(i, (i + 1) % stars.length)]);
        solutionPath.push(i);
      }
      solutionPath.push(0);
      generated = {
        id,
        name: `Vòng Sao ${id}`,
        englishName: `Ring ${id}`,
        difficulty: pacing.difficulty,
        stars,
        edges,
        solutionPath,
      };
    }

    result.push(generated);
  }

  return result;
}

export const LEVELS: ConstellationLevel[] = generateCampaignLevels(200);

/**
 * Given the level and the player's current stroke path, computes a hint:
 * - If no star selected yet: returns `{ fromStar, toStar }` from `solutionPath[0] -> solutionPath[1]`.
 * - If currently at `currentTip`, runs a Fleury Eulerian check over remaining edges from `currentTip`.
 * - If `currentTip` is stuck, returns `{ needsUndo: true }`.
 */
export function computeNextHint(
  level: ConstellationLevel,
  path: number[]
): { fromStar: number; toStar: number } | { needsUndo: true } | null {
  if (path.length === 0) {
    return {
      fromStar: level.solutionPath[0],
      toStar: level.solutionPath[1],
    };
  }

  const usedEdges = new Set<string>();
  for (let i = 0; i < path.length - 1; i++) {
    usedEdges.add(edgeKey(path[i], path[i + 1]));
  }

  if (usedEdges.size >= level.edges.length) {
    return null;
  }

  const remainingEdges = level.edges.filter(([a, b]) => !usedEdges.has(edgeKey(a, b)));
  const currentTip = path[path.length - 1];

  const adj = new Map<number, number[]>();
  for (const [a, b] of remainingEdges) {
    if (!adj.has(a)) adj.set(a, []);
    if (!adj.has(b)) adj.set(b, []);
    adj.get(a)!.push(b);
    adj.get(b)!.push(a);
  }

  const neighbors = adj.get(currentTip);
  if (!neighbors || neighbors.length === 0) {
    return { needsUndo: true };
  }

  const oddVertices: number[] = [];
  for (const [v, list] of adj.entries()) {
    if (list.length % 2 === 1) oddVertices.push(v);
  }

  const visited = new Set<number>([currentTip]);
  const queue = [currentTip];
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const w of adj.get(u) ?? []) {
      if (!visited.has(w)) {
        visited.add(w);
        queue.push(w);
      }
    }
  }
  for (const [a, b] of remainingEdges) {
    if (!visited.has(a) || !visited.has(b)) {
      return { needsUndo: true };
    }
  }

  const validStart =
    oddVertices.length === 0 ||
    (oddVertices.length === 2 && oddVertices.includes(currentTip));

  if (!validStart) {
    return { needsUndo: true };
  }

  for (const nextStar of neighbors) {
    if (neighbors.length === 1) {
      return { fromStar: currentTip, toStar: nextStar };
    }
    const testAdj = new Map<number, number[]>();
    for (const [a, b] of remainingEdges) {
      if (edgeKey(a, b) === edgeKey(currentTip, nextStar)) continue;
      if (!testAdj.has(a)) testAdj.set(a, []);
      if (!testAdj.has(b)) testAdj.set(b, []);
      testAdj.get(a)!.push(b);
      testAdj.get(b)!.push(a);
    }
    const vis = new Set<number>([nextStar]);
    const q = [nextStar];
    while (q.length > 0) {
      const u = q.shift()!;
      for (const w of testAdj.get(u) ?? []) {
        if (!vis.has(w)) {
          vis.add(w);
          q.push(w);
        }
      }
    }
    let allReachable = true;
    for (const [a, b] of remainingEdges) {
      if (edgeKey(a, b) === edgeKey(currentTip, nextStar)) continue;
      if (!vis.has(a) || !vis.has(b)) {
        allReachable = false;
        break;
      }
    }
    if (allReachable) {
      return { fromStar: currentTip, toStar: nextStar };
    }
  }

  return { fromStar: currentTip, toStar: neighbors[0] };
}
