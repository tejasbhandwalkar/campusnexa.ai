import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CampusStructure } from '@/types/campus';

export type CameraPresetKey = 'overview' | 'entrance' | 'leftWing' | 'rightWing' | 'courtyard';

export const CAMERA_PRESETS: Record<
  CameraPresetKey,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  overview: { pos: [-10.5, 9.8, 18.5], target: [0.2, 2.1, -1.4], label: 'Aerial Overview' },
  entrance: { pos: [0.5, 4.6, 8.8], target: [2.4, 3.0, -4.0], label: 'Main Entrance & Board' },
  leftWing: { pos: [1.5, 5.2, 9.5], target: [-10.0, 2.1, 0.8], label: 'Left Wing (2-Floor)' },
  rightWing: { pos: [-1.5, 5.5, 8.6], target: [9.4, 2.7, -0.1], label: 'Right Wing (3-Floor)' },
  courtyard: { pos: [-14.0, 4.8, 12.2], target: [0.8, 1.8, -1.2], label: 'Courtyard Lawn' },
};

function createSignboardTexture(primaryLine: string, secondaryLine: string, compact = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = compact ? 512 : 1024;
  canvas.height = compact ? 128 : 192;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Authentic DYPCOEI Royal Blue background
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#173A9E');
    grad.addColorStop(0.5, '#1E46B8');
    grad.addColorStop(1, '#14338C');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle crisp white border
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = compact ? 5 : 7;
    ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

    // Gold/Amber accent bar inside top
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(24, compact ? 16 : 20, canvas.width - 48, compact ? 4 : 5);

    // Primary text
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = compact ? '700 28px Inter, Arial, sans-serif' : '700 32px Georgia, Times New Roman, serif';
    ctx.fillText(primaryLine, canvas.width / 2, compact ? 56 : 80, canvas.width - 56);

    // Secondary text
    ctx.fillStyle = '#DBEAFE';
    ctx.font = compact ? '600 18px Inter, Arial, sans-serif' : '600 22px Inter, Arial, sans-serif';
    ctx.fillText(secondaryLine, canvas.width / 2, compact ? 92 : 132, canvas.width - 56);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

interface BuildingMaterialPalette {
  wall: THREE.MeshStandardMaterial;
  roofSlab: THREE.MeshStandardMaterial;
  frameTrim: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  darkRecess: THREE.MeshStandardMaterial;
  podiumStone: THREE.MeshStandardMaterial;
  podiumStep: THREE.MeshStandardMaterial;
  walkway: THREE.MeshStandardMaterial;
  lawn: THREE.MeshStandardMaterial;
  hedge: THREE.MeshStandardMaterial;
  concreteColumn: THREE.MeshStandardMaterial;
}

function createPalette(): BuildingMaterialPalette {
  return {
    // Authentic burnt terracotta / vermilion-orange exterior from reference photo
    wall: new THREE.MeshStandardMaterial({
      color: '#D94426',
      roughness: 0.72,
      metalness: 0.05,
    }),
    roofSlab: new THREE.MeshStandardMaterial({
      color: '#D4DCE6',
      roughness: 0.85,
      metalness: 0.05,
    }),
    frameTrim: new THREE.MeshStandardMaterial({
      color: '#E2E8F0',
      roughness: 0.45,
      metalness: 0.2,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: '#162742',
      emissive: '#0F2B4C',
      emissiveIntensity: 0.35,
      roughness: 0.14,
      metalness: 0.78,
    }),
    darkRecess: new THREE.MeshStandardMaterial({
      color: '#0F172A',
      roughness: 0.7,
    }),
    podiumStone: new THREE.MeshStandardMaterial({
      color: '#525C6E',
      roughness: 0.8,
      metalness: 0.08,
    }),
    podiumStep: new THREE.MeshStandardMaterial({
      color: '#94A3B8',
      roughness: 0.75,
    }),
    walkway: new THREE.MeshStandardMaterial({
      color: '#A77458',
      roughness: 0.88,
    }),
    lawn: new THREE.MeshStandardMaterial({
      color: '#21633E',
      roughness: 0.94,
    }),
    hedge: new THREE.MeshStandardMaterial({
      color: '#1B7344',
      roughness: 0.86,
    }),
    concreteColumn: new THREE.MeshStandardMaterial({
      color: '#CBD5E1',
      roughness: 0.82,
    }),
  };
}

function addWindowBay(
  parent: THREE.Group,
  palette: BuildingMaterialPalette,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  panes = 3,
  facingSign = 1
) {
  const bay = new THREE.Group();
  bay.position.set(x, y, z);

  // Light-grey concrete surround
  const outer = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.12), palette.frameTrim);
  outer.castShadow = true;
  outer.receiveShadow = true;
  bay.add(outer);

  // Tinted dark reflective glass
  const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, h - 0.04, 0.15), palette.glass);
  glass.position.z = facingSign * 0.015;
  bay.add(glass);

  // Vertical mullions splitting bay into 2 or 3 panes
  for (let i = 1; i < panes; i++) {
    const mx = -w / 2 + (w / panes) * i;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055, h, 0.17), palette.frameTrim);
    mullion.position.set(mx, 0, facingSign * 0.02);
    bay.add(mullion);
  }

  // Horizontal sill accent underneath window
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.08, 0.2), palette.frameTrim);
  sill.position.set(0, -h / 2 - 0.06, facingSign * 0.04);
  bay.add(sill);

  parent.add(bay);
}

function addParapetAndPosts(
  parent: THREE.Group,
  palette: BuildingMaterialPalette,
  w: number,
  h: number,
  d: number,
  postCountX: number
) {
  const parapetH = 0.42;
  const wallT = 0.22;

  // Flat roof slab
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, 0.12, d - 0.1), palette.roofSlab);
  slab.position.set(0, h + 0.03, 0);
  slab.receiveShadow = true;
  parent.add(slab);

  // Front, Back, Left, Right parapet walls
  const frontP = new THREE.Mesh(new THREE.BoxGeometry(w, parapetH, wallT), palette.wall);
  frontP.position.set(0, h + parapetH / 2, d / 2 - wallT / 2);
  frontP.castShadow = true;
  parent.add(frontP);

  const backP = new THREE.Mesh(new THREE.BoxGeometry(w, parapetH, wallT), palette.wall);
  backP.position.set(0, h + parapetH / 2, -d / 2 + wallT / 2);
  backP.castShadow = true;
  parent.add(backP);

  const leftP = new THREE.Mesh(new THREE.BoxGeometry(wallT, parapetH, d), palette.wall);
  leftP.position.set(-w / 2 + wallT / 2, h + parapetH / 2, 0);
  leftP.castShadow = true;
  parent.add(leftP);

  const rightP = new THREE.Mesh(new THREE.BoxGeometry(wallT, parapetH, d), palette.wall);
  rightP.position.set(w / 2 - wallT / 2, h + parapetH / 2, 0);
  rightP.castShadow = true;
  parent.add(rightP);

  // Signature raised square parapet posts along front and back
  for (let i = 0; i < postCountX; i++) {
    const px = -w / 2 + 0.25 + ((w - 0.5) * i) / Math.max(1, postCountX - 1);
    for (const pz of [d / 2 - 0.18, -d / 2 + 0.18]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.64, 0.36), palette.wall);
      post.position.set(px, h + 0.32, pz);
      post.castShadow = true;
      parent.add(post);
    }
  }
}

export interface SingleBuildingSceneController {
  setPreset: (preset: CameraPresetKey) => void;
  setSelectedCode: (code: string | null) => void;
  setScrollProgress: (progress: number) => void;
  dispose: () => void;
}

export function mountSingleCollegeBuildingScene(
  container: HTMLElement,
  options: {
    structures: CampusStructure[];
    initialSelectedCode?: string | null;
    initialPreset?: CameraPresetKey;
    interactive?: boolean;
    reducedMotion?: boolean;
    onSelectStructure?: (structure: CampusStructure) => void;
  }
): SingleBuildingSceneController {
  const {
    structures,
    initialSelectedCode = 'MAIN',
    initialPreset = 'overview',
    interactive = false,
    reducedMotion = false,
    onSelectStructure,
  } = options;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#060B17');
  scene.fog = new THREE.Fog('#060B17', 34, 72);

  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);
  const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 140);
  const startPreset = CAMERA_PRESETS[initialPreset] || CAMERA_PRESETS.overview;
  camera.position.set(...startPreset.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.enablePan = interactive;
  controls.enableZoom = interactive;
  controls.enableRotate = interactive;
  controls.minDistance = 7.5;
  controls.maxDistance = 38;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.target.set(...startPreset.target);
  controls.update();

  // Architectural Daylight + Midnight Ambient Contrast Lighting
  const hemiLight = new THREE.HemisphereLight('#BFDBFE', '#0F172A', 1.05);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFF5E8', 2.05);
  sunLight.position.set(-16, 22, 18);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -18;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight('#60A5FA', 0.6);
  fillLight.position.set(16, 10, -14);
  scene.add(fillLight);

  const courtyardGlow = new THREE.PointLight('#22D3EE', 0.85, 24);
  courtyardGlow.position.set(0, 3.5, 2.2);
  scene.add(courtyardGlow);

  const palette = createPalette();
  const root = new THREE.Group();
  scene.add(root);

  // Subtle architectural base plinth holding the single building & courtyard
  const plinthBase = new THREE.Mesh(
    new THREE.BoxGeometry(31, 0.5, 22),
    new THREE.MeshStandardMaterial({ color: '#0B1325', roughness: 0.78, metalness: 0.2 })
  );
  plinthBase.position.set(0, -0.26, 0.6);
  plinthBase.receiveShadow = true;
  root.add(plinthBase);

  const plinthRim = new THREE.Mesh(
    new THREE.BoxGeometry(31.25, 0.08, 22.25),
    new THREE.MeshStandardMaterial({
      color: '#22D3EE',
      emissive: '#22D3EE',
      emissiveIntensity: 0.45,
    })
  );
  plinthRim.position.set(0, -0.05, 0.6);
  root.add(plinthRim);

  // Lush Green Courtyard Lawn
  const lawnMesh = new THREE.Mesh(new THREE.BoxGeometry(29.8, 0.08, 20.8), palette.lawn);
  lawnMesh.position.set(0, 0.02, 0.6);
  lawnMesh.receiveShadow = true;
  root.add(lawnMesh);

  // Interactive wing groups & highlight rings
  const wingGroups = new Map<string, THREE.Group>();
  const highlightMeshes = new Map<string, THREE.Mesh>();

  function registerWing(code: string, group: THREE.Group, highlight: THREE.Mesh) {
    group.traverse((obj) => {
      obj.userData.structureCode = code;
    });
    wingGroups.set(code, group);
    highlightMeshes.set(code, highlight);
    root.add(group);
  }

  // ---------------------------------------------------------------------------
  // 1. MAIN CENTRAL ENTRANCE BLOCK (3 Floors + Royal Blue Name Board + Podium)
  // ---------------------------------------------------------------------------
  const mainGroup = new THREE.Group();
  mainGroup.position.set(2.4, 0, -4.4);
  mainGroup.rotation.y = -0.17;

  const mw = 10.6;
  const mh = 5.75;
  const md = 4.0;

  // Plinth & Main Volume
  const mainPlinth = new THREE.Mesh(new THREE.BoxGeometry(mw + 0.4, 0.24, md + 0.4), palette.podiumStep);
  mainPlinth.position.y = 0.12;
  mainPlinth.receiveShadow = true;
  mainGroup.add(mainPlinth);

  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), palette.wall);
  mainBody.position.y = mh / 2 + 0.2;
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  mainGroup.add(mainBody);

  // Vertical Terracotta Pilasters on Front Facade
  for (const px of [-4.9, -2.35, 2.35, 4.9]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, mh, 0.18), palette.wall);
    pilaster.position.set(px, mh / 2 + 0.2, md / 2 + 0.08);
    pilaster.castShadow = true;
    mainGroup.add(pilaster);
  }

  // Ground Entrance Glazed Double Doorway + Canopy
  const entranceFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.72, 0.22), palette.frameTrim);
  entranceFrame.position.set(0, 1.06, md / 2 + 0.04);
  mainGroup.add(entranceFrame);

  const entranceGlass = new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.54, 0.24), palette.glass);
  entranceGlass.position.set(0, 1.04, md / 2 + 0.06);
  mainGroup.add(entranceGlass);

  for (const mx of [-0.6, 0, 0.6]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.54, 0.27), palette.frameTrim);
    div.position.set(mx, 1.04, md / 2 + 0.06);
    mainGroup.add(div);
  }

  const entranceCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.85), palette.frameTrim);
  entranceCanopy.position.set(0, 1.96, md / 2 + 0.35);
  entranceCanopy.castShadow = true;
  mainGroup.add(entranceCanopy);

  // Ground Floor Flanking Windows
  addWindowBay(mainGroup, palette, -3.65, 1.15, md / 2, 1.75, 1.15, 2);
  addWindowBay(mainGroup, palette, 3.65, 1.15, md / 2, 1.75, 1.15, 2);

  // 1st Floor (Middle Level) Windows — 4 bays
  for (const wx of [-3.65, -1.25, 1.25, 3.65]) {
    addWindowBay(mainGroup, palette, wx, 2.95, md / 2, 1.75, 1.15, 3);
  }

  // 2nd Floor (Upper Level) Windows — 4 bays
  for (const wx of [-3.65, -1.25, 1.25, 3.65]) {
    addWindowBay(mainGroup, palette, wx, 4.55, md / 2, 1.75, 1.05, 3);
  }

  // Back facade windows for 360 orbit realism
  for (const wy of [1.2, 2.95, 4.55]) {
    for (const wx of [-3.3, 0, 3.3]) {
      addWindowBay(mainGroup, palette, wx, wy, -md / 2, 1.9, 1.05, 2, -1);
    }
  }

  // Royal Blue College Name Board mounted prominently on the Central Block fascia
  const mainBoardTex = createSignboardTexture(
    'DR. D. Y. PATIL COLLEGE OF ENGINEERING & INNOVATION',
    'VARALE, TALEGAON, PUNE  •  DYPCOEI'
  );
  const mainBoardBack = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.96, 0.14), palette.frameTrim);
  mainBoardBack.position.set(0, 5.56, md / 2 + 0.12);
  mainBoardBack.castShadow = true;
  mainGroup.add(mainBoardBack);

  const mainBoardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(6.32, 0.84),
    new THREE.MeshStandardMaterial({
      map: mainBoardTex,
      roughness: 0.32,
      emissive: '#1E40AF',
      emissiveMap: mainBoardTex,
      emissiveIntensity: 0.35,
    })
  );
  mainBoardFace.position.set(0, 5.56, md / 2 + 0.2);
  mainGroup.add(mainBoardFace);

  addParapetAndPosts(mainGroup, palette, mw, mh + 0.2, md, 6);

  // Foreground Hedges along Central Block
  for (const hx of [-3.9, 3.9]) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.45, 0.55), palette.hedge);
    hedge.position.set(hx, 0.24, md / 2 + 0.45);
    hedge.castShadow = true;
    mainGroup.add(hedge);
  }

  const mainHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(mw + 0.65, 0.08, md + 0.65),
    new THREE.MeshBasicMaterial({ color: '#22D3EE', transparent: true, opacity: 0.0 })
  );
  mainHighlight.position.y = 0.06;
  mainGroup.add(mainHighlight);
  registerWing('MAIN', mainGroup, mainHighlight);

  // ---------------------------------------------------------------------------
  // 2. CENTER-LEFT ACADEMIC CORE CONNECTOR WING (3 Floors, angled C-arc)
  // ---------------------------------------------------------------------------
  const connGroup = new THREE.Group();
  connGroup.position.set(-5.2, 0, -4.3);
  connGroup.rotation.y = 0.22;

  const cw = 7.4;
  const ch = 5.65;
  const cd = 3.9;

  const connPlinth = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.3, 0.24, cd + 0.3), palette.podiumStep);
  connPlinth.position.y = 0.12;
  connGroup.add(connPlinth);

  const connBody = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), palette.wall);
  connBody.position.y = ch / 2 + 0.2;
  connBody.castShadow = true;
  connBody.receiveShadow = true;
  connGroup.add(connBody);

  for (const px of [-3.4, -1.15, 1.15, 3.4]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, ch, 0.16), palette.wall);
    pilaster.position.set(px, ch / 2 + 0.2, cd / 2 + 0.07);
    connGroup.add(pilaster);
  }

  // 3 Floors of Rhythmic Windows (Front & Back)
  for (const wy of [1.15, 2.9, 4.6]) {
    for (const wx of [-2.28, 0, 2.28]) {
      addWindowBay(connGroup, palette, wx, wy, cd / 2, 1.65, 1.12, 3);
      addWindowBay(connGroup, palette, wx, wy, -cd / 2, 1.65, 1.12, 2, -1);
    }
  }

  addParapetAndPosts(connGroup, palette, cw, ch + 0.2, cd, 5);

  const connHedge = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.8, 0.42, 0.5), palette.hedge);
  connHedge.position.set(0, 0.23, cd / 2 + 0.42);
  connGroup.add(connHedge);

  const connHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(cw + 0.5, 0.08, cd + 0.5),
    new THREE.MeshBasicMaterial({ color: '#8B5CF6', transparent: true, opacity: 0.0 })
  );
  connHighlight.position.y = 0.06;
  connGroup.add(connHighlight);
  registerWing('CORE', connGroup, connHighlight);

  // ---------------------------------------------------------------------------
  // 3. LEFT ENGINEERING WING (2 Floors + Rooftop Column Stubs + Secondary Blue Board)
  // ---------------------------------------------------------------------------
  const leftGroup = new THREE.Group();
  leftGroup.position.set(-10.1, 0, 0.65);
  leftGroup.rotation.y = 1.28;

  const lw = 10.6;
  const lh = 3.95; // 2 floors matching photo!
  const ld = 3.8;

  const leftPlinth = new THREE.Mesh(new THREE.BoxGeometry(lw + 0.35, 0.24, ld + 0.35), palette.podiumStep);
  leftPlinth.position.y = 0.12;
  leftGroup.add(leftPlinth);

  const leftBody = new THREE.Mesh(new THREE.BoxGeometry(lw, lh, ld), palette.wall);
  leftBody.position.y = lh / 2 + 0.2;
  leftBody.castShadow = true;
  leftBody.receiveShadow = true;
  leftGroup.add(leftBody);

  // Secondary Entrance in Center of Left Wing
  const leftDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.5, 0.2), palette.frameTrim);
  leftDoorFrame.position.set(0.2, 0.96, ld / 2 + 0.04);
  leftGroup.add(leftDoorFrame);

  const leftDoorGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.32, 0.22), palette.glass);
  leftDoorGlass.position.set(0.2, 0.94, ld / 2 + 0.06);
  leftGroup.add(leftDoorGlass);

  // Secondary Royal Blue Signage directly over Left Wing Entrance (visible in photo!)
  const leftBoardTex = createSignboardTexture('DYPCOEI • FIRST YEAR WING', 'ENGINEERING & STUDENT HELPDESK', true);
  const leftBoardBack = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.56, 0.12), palette.frameTrim);
  leftBoardBack.position.set(0.2, 2.02, ld / 2 + 0.12);
  leftGroup.add(leftBoardBack);

  const leftBoardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.58, 0.48),
    new THREE.MeshStandardMaterial({
      map: leftBoardTex,
      roughness: 0.35,
      emissive: '#1E40AF',
      emissiveMap: leftBoardTex,
      emissiveIntensity: 0.3,
    })
  );
  leftBoardFace.position.set(0.2, 2.02, ld / 2 + 0.19);
  leftGroup.add(leftBoardFace);

  // 2 Floors of Left Wing Windows
  for (const wx of [-3.8, -1.75, 2.1, 4.05]) {
    addWindowBay(leftGroup, palette, wx, 1.15, ld / 2, 1.55, 1.12, 2);
  }
  for (const wx of [-3.8, -1.75, 0.2, 2.1, 4.05]) {
    addWindowBay(leftGroup, palette, wx, 3.0, ld / 2, 1.55, 1.15, 3);
    addWindowBay(leftGroup, palette, wx, 3.0, -ld / 2, 1.55, 1.1, 2, -1);
  }
  for (const wx of [-3.6, 0, 3.6]) {
    addWindowBay(leftGroup, palette, wx, 1.15, -ld / 2, 1.75, 1.1, 2, -1);
  }

  addParapetAndPosts(leftGroup, palette, lw, lh + 0.2, ld, 6);

  // Characteristic Exposed Concrete Rooftop Column Stubs on Left Wing (matching photo!)
  for (let i = 0; i < 5; i++) {
    const cx = -3.8 + i * 1.9;
    for (const cz of [-1.05, 0.95]) {
      const stub = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, 0.24), palette.concreteColumn);
      stub.position.set(cx, lh + 0.65, cz);
      stub.castShadow = true;
      leftGroup.add(stub);
    }
  }

  // Left Wing Hedges
  for (const hx of [-2.8, 3.2]) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.44, 0.52), palette.hedge);
    hedge.position.set(hx, 0.24, ld / 2 + 0.44);
    leftGroup.add(hedge);
  }

  const leftHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(lw + 0.55, 0.08, ld + 0.55),
    new THREE.MeshBasicMaterial({ color: '#3B82F6', transparent: true, opacity: 0.0 })
  );
  leftHighlight.position.y = 0.06;
  leftGroup.add(leftHighlight);
  registerWing('LEFT', leftGroup, leftHighlight);

  // ---------------------------------------------------------------------------
  // 4. RIGHT INNOVATION & LABS WING (3 Floors, angled forward-right)
  // ---------------------------------------------------------------------------
  const rightGroup = new THREE.Group();
  rightGroup.position.set(9.45, 0, -0.35);
  rightGroup.rotation.y = -1.04;

  const rw = 8.8;
  const rh = 5.65;
  const rd = 3.85;

  const rightPlinth = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.35, 0.24, rd + 0.35), palette.podiumStep);
  rightPlinth.position.y = 0.12;
  rightGroup.add(rightPlinth);

  const rightBody = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), palette.wall);
  rightBody.position.y = rh / 2 + 0.2;
  rightBody.castShadow = true;
  rightBody.receiveShadow = true;
  rightGroup.add(rightBody);

  for (const px of [-4.0, -1.35, 1.35, 4.0]) {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, rh, 0.16), palette.wall);
    pilaster.position.set(px, rh / 2 + 0.2, rd / 2 + 0.07);
    rightGroup.add(pilaster);
  }

  for (const wy of [1.15, 2.9, 4.6]) {
    for (const wx of [-2.68, 0, 2.68]) {
      addWindowBay(rightGroup, palette, wx, wy, rd / 2, 1.85, 1.12, 3);
      addWindowBay(rightGroup, palette, wx, wy, -rd / 2, 1.85, 1.12, 2, -1);
    }
  }
  // End gable windows facing viewer on front-right edge
  for (const wy of [1.15, 2.9, 4.6]) {
    const endBay = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 1.85), palette.frameTrim);
    endBay.position.set(rw / 2 + 0.02, wy, 0);
    rightGroup.add(endBay);
    const endGlass = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 1.65), palette.glass);
    endGlass.position.set(rw / 2 + 0.03, wy, 0);
    rightGroup.add(endGlass);
  }

  addParapetAndPosts(rightGroup, palette, rw, rh + 0.2, rd, 5);

  const rightHedge = new THREE.Mesh(new THREE.BoxGeometry(rw - 0.8, 0.44, 0.52), palette.hedge);
  rightHedge.position.set(0, 0.24, rd / 2 + 0.44);
  rightGroup.add(rightHedge);

  const rightHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(rw + 0.55, 0.08, rd + 0.55),
    new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.0 })
  );
  rightHighlight.position.y = 0.06;
  rightGroup.add(rightHighlight);
  registerWing('EAST', rightGroup, rightHighlight);

  // ---------------------------------------------------------------------------
  // 5. CENTRAL COURTYARD PODIUM STAGE & PAVED PERIMETER WALKWAY
  // ---------------------------------------------------------------------------
  const courtGroup = new THREE.Group();

  // Raised Stone Event Stage right in front of Main Entrance (seen in photo!)
  const stageTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 3.0), palette.podiumStone);
  stageTop.position.set(1.9, 0.22, -0.7);
  stageTop.rotation.y = -0.17;
  stageTop.castShadow = true;
  stageTop.receiveShadow = true;
  courtGroup.add(stageTop);

  const stageStep1 = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.18, 3.45), palette.podiumStep);
  stageStep1.position.set(1.9, 0.1, -0.68);
  stageStep1.rotation.y = -0.17;
  stageStep1.receiveShadow = true;
  courtGroup.add(stageStep1);

  // Sandstone / Terracotta Courtyard Walkway Paths hugging the building wings
  const mainWalk = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.06, 1.9), palette.walkway);
  mainWalk.position.set(-0.2, 0.06, -1.65);
  mainWalk.rotation.y = -0.04;
  mainWalk.receiveShadow = true;
  courtGroup.add(mainWalk);

  const leftWalk = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 11.4), palette.walkway);
  leftWalk.position.set(-7.6, 0.06, 1.3);
  leftWalk.rotation.y = 0.28;
  leftWalk.receiveShadow = true;
  courtGroup.add(leftWalk);

  const rightWalk = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 9.2), palette.walkway);
  rightWalk.position.set(6.9, 0.06, 0.6);
  rightWalk.rotation.y = -0.45;
  rightWalk.receiveShadow = true;
  courtGroup.add(rightWalk);

  // Subtle courtyard perimeter bollard lights
  for (const [bx, bz] of [
    [-5.8, 1.6],
    [-2.0, 2.2],
    [2.4, 2.2],
    [5.6, 1.5],
  ]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 8), palette.concreteColumn);
    pole.position.set(bx, 0.45, bz);
    pole.castShadow = true;
    courtGroup.add(pole);

    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#67E8F9', emissive: '#22D3EE', emissiveIntensity: 1.5 })
    );
    lamp.position.set(bx, 0.94, bz);
    courtGroup.add(lamp);
  }

  const courtHighlight = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 0.06, 3.8),
    new THREE.MeshBasicMaterial({ color: '#10B981', transparent: true, opacity: 0.0 })
  );
  courtHighlight.position.set(1.9, 0.45, -0.7);
  courtHighlight.rotation.y = -0.17;
  courtGroup.add(courtHighlight);
  registerWing('COURT', courtGroup, courtHighlight);

  // ---------------------------------------------------------------------------
  // SELECTION, HOVER RAYCASTING & CAMERA TRANSITIONS
  // ---------------------------------------------------------------------------
  let activeCode: string | null = initialSelectedCode;
  let scrollProgress = 0;
  let activePreset = CAMERA_PRESETS[initialPreset] || CAMERA_PRESETS.overview;
  let isTransitioning = false;
  const desiredPos = new THREE.Vector3(...activePreset.pos);
  const desiredTarget = new THREE.Vector3(...activePreset.target);

  function refreshHighlights(hoveredCode: string | null = null) {
    for (const [code, mesh] of highlightMeshes.entries()) {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (code === activeCode) {
        mat.opacity = 0.65;
      } else if (code === hoveredCode) {
        mat.opacity = 0.35;
      } else {
        mat.opacity = 0.0;
      }
    }
  }
  refreshHighlights();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos: { x: number; y: number } | null = null;
  let hoveredCode: string | null = null;

  const updatePointer = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!onSelectStructure) return;
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(Array.from(wingGroups.values()), true);
    const code = hits[0]?.object?.userData?.structureCode as string | undefined;
    if (code !== hoveredCode) {
      hoveredCode = code || null;
      renderer.domElement.style.cursor = hoveredCode ? 'pointer' : interactive ? 'grab' : 'default';
      refreshHighlights(hoveredCode);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    isTransitioning = false; // Yield camera control immediately on user drag
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!pointerDownPos || !onSelectStructure) return;
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    pointerDownPos = null;
    if (dist > 6) return; // Ignore orbit drags
    updatePointer(e);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(Array.from(wingGroups.values()), true);
    const code = hits[0]?.object?.userData?.structureCode as string | undefined;
    if (code) {
      const found = structures.find((s) => s.code === code);
      if (found) {
        activeCode = found.code;
        refreshHighlights(hoveredCode);
        onSelectStructure(found);
      }
    }
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  const resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0];
    if (!entry) return;
    const w = Math.max(1, entry.contentRect.width);
    const h = Math.max(1, entry.contentRect.height);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
  resizeObserver.observe(container);

  let rafId = 0;
  const clock = new THREE.Clock();

  const animate = () => {
    rafId = window.requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    if (!interactive) {
      const driftX = reducedMotion ? 0 : Math.sin(elapsed * 0.22) * 1.6;
      const driftZ = reducedMotion ? 0 : Math.cos(elapsed * 0.18) * 1.1;
      desiredPos.set(
        activePreset.pos[0] + driftX,
        activePreset.pos[1] + scrollProgress * 3.2,
        activePreset.pos[2] - scrollProgress * 2.6 + driftZ
      );
      camera.position.lerp(desiredPos, 0.04);
      controls.target.lerp(desiredTarget, 0.05);
    } else if (isTransitioning) {
      camera.position.lerp(desiredPos, 0.075);
      controls.target.lerp(desiredTarget, 0.085);
      if (camera.position.distanceTo(desiredPos) < 0.08 && controls.target.distanceTo(desiredTarget) < 0.05) {
        isTransitioning = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  };
  animate();

  return {
    setPreset(presetKey: CameraPresetKey) {
      activePreset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.overview;
      desiredPos.set(...activePreset.pos);
      desiredTarget.set(...activePreset.target);
      isTransitioning = true;
    },
    setSelectedCode(code: string | null) {
      activeCode = code;
      refreshHighlights(hoveredCode);
    },
    setScrollProgress(progress: number) {
      scrollProgress = progress;
    },
    dispose() {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            m.dispose();
          }
        }
      });
      mainBoardTex.dispose();
      leftBoardTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
