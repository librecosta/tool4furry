import {
  BackSide, Box3, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, MOUSE, NeutralToneMapping, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ArtworkSize } from './artwork';
import { hardwareColors, type BadgeSide, type Finish, type HardwareColor,
  type HardwareType, type LanyardSide } from './badge-document';
import { badgeGeometry, badgeHardware, lanyardGeometry } from './geometry';
import type { BadgeSurface } from './badge-outline';
import { badgeBumpMap, bumpTileMm, finishPresets } from './surface-finishes';

export const cameraViews = ['front', 'back', 'focus', 'full'] as const;
export type CameraView = (typeof cameraViews)[number];
export type CameraMode = 'rotate' | 'pan';

const lightingPresets = {
  studio: { ambient: 0.65, key: 0.76, keyPosition: [-170, 280, 260], fill: 0.5, fillPosition: [130, 180, -190], environment: 0.73 },
  soft: { ambient: 1.02, key: 0.49, keyPosition: [-85, 185, 340], fill: 0.49, fillPosition: [85, 185, -340], environment: 0.55 },
  side: { ambient: 0.38, key: 1.55, keyPosition: [-440, 75, 130], fill: 0.24, fillPosition: [160, 130, -225], environment: 0.91 },
} as const;
export const sceneBackgrounds = { light: '#e5e7eb', gray: '#777982', dark: '#2d2e34' } as const;
export type BadgeObservation = Readonly<{
  lighting: keyof typeof lightingPresets;
  background: keyof typeof sceneBackgrounds;
}>;
export const initialObservation: BadgeObservation = { lighting: 'studio', background: 'dark' };

const directions: Record<CameraView, Vector3> = {
  front: new Vector3(0, 0, 1),
  back: new Vector3(0, 0, -1),
  focus: new Vector3(0.38, 0.12, 1),
  full: new Vector3(0.22, 0.04, 1),
};
const hardwareDirection = new Vector3(0.8, 0.18, 1);

function cameraFrame(camera: PerspectiveCamera, minDistance: number) {
  return { camera, minDistance, target: new Vector3(), center: new Vector3(), distance: 0, bounds: new Box3() };
}

function artworkTexture(canvas: HTMLCanvasElement, anisotropy: number) {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

function workshopEnvironment(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color().setScalar(0.26);
  const panel = new PlaneGeometry(1, 1);
  // Off-axis softboxes appear as localized reflections as the badge rotates.
  const softboxes = [
    { position: [-6.2, -1.4, 10], width: 4.6, height: 7.8, intensity: 5.2 },
    { position: [5.5, -0.2, -10], width: 4.2, height: 7, intensity: 3.8 },
    { position: [0.4, 9, 1], width: 9, height: 5, intensity: 2.2 },
  ] as const;
  const panels = softboxes.map(({ position: [x, y, z], width, height, intensity }) => {
    const light = new Mesh(panel, new MeshBasicMaterial({ color: new Color().setScalar(intensity) }));
    light.position.set(x, y, z);
    light.scale.set(width, height, 1);
    light.lookAt(0, 0, 0);
    return light;
  });
  room.add(...panels);
  const generator = new PMREMGenerator(renderer);
  try {
    return generator.fromScene(room, 0.045);
  } finally {
    generator.dispose();
    panel.dispose();
    panels.forEach(light => light.material.dispose());
  }
}

function distanceToFit(box: Box3, center: Vector3, direction: Vector3, camera: PerspectiveCamera) {
  const horizontal = new Vector3().crossVectors(camera.up, direction).normalize();
  const vertical = new Vector3().crossVectors(direction, horizontal);
  const halfHeight = Math.tan(camera.fov * Math.PI / 360);
  const halfWidth = halfHeight * camera.aspect;
  const offset = new Vector3();
  let distance = 0;
  for (const x of [box.min.x, box.max.x])
    for (const y of [box.min.y, box.max.y])
      for (const z of [box.min.z, box.max.z]) {
        offset.set(x, y, z).sub(center);
        const radius = Math.max(Math.abs(offset.dot(horizontal)) / halfWidth,
          Math.abs(offset.dot(vertical)) / halfHeight);
        distance = Math.max(distance, offset.dot(direction) + 1.16 * radius);
      }
  return distance;
}

export function createBadgeScene(viewport: HTMLElement, canvases: Record<BadgeSide | LanyardSide, HTMLCanvasElement>,
  onContextLost: () => void, onViewport: (size: ArtworkSize) => void) {
  const renderer = new WebGLRenderer({ alpha: false, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  let environment;
  try {
    environment = workshopEnvironment(renderer);
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }

  const scene = new Scene();
  const background = new Color(sceneBackgrounds[initialObservation.background]);
  scene.background = background;
  scene.environment = environment.texture;
  const ambient = new HemisphereLight('#f9f9ff', '#aaa4ab');
  const key = new DirectionalLight('#fffaf6');
  const fill = new DirectionalLight('#eef0ff');
  scene.add(ambient, key, fill);

  function applyLighting(light: BadgeObservation['lighting']) {
    const settings = lightingPresets[light];
    ambient.intensity = settings.ambient;
    key.intensity = settings.key;
    key.position.fromArray(settings.keyPosition);
    fill.intensity = settings.fill;
    fill.position.fromArray(settings.fillPosition);
    scene.environmentIntensity = settings.environment;
  }

  applyLighting(initialObservation.lighting);

  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const front = new MeshPhysicalMaterial();
  const back = new MeshPhysicalMaterial();
  const edge = new MeshPhysicalMaterial({ color: '#c8c5cd' });
  const bumpMaps = { frosted: badgeBumpMap('frosted'), grain: badgeBumpMap('grain') };
  const metal = new MeshStandardMaterial({ color: hardwareColors.silver, metalness: 0.9, roughness: 0.3 });
  const print = new MeshStandardMaterial({ roughness: 0.88 });
  const fabric = new MeshStandardMaterial({ side: BackSide, roughness: 0.88 });
  const printed = { front, back, outer: print, inner: fabric };
  const textureSizes: Partial<Record<keyof typeof printed, string>> = {};
  const camera = new PerspectiveCamera(36, 1, 0.5, 5000);
  const controls = new OrbitControls(camera, renderer.domElement);
  const productFrame = cameraFrame(camera, 18);
  const hardwareFrame = cameraFrame(camera.clone(), 5);
  // Let the viewport stylesheet own the cursor in both interaction modes.
  renderer.domElement.style.removeProperty('cursor');
  controls.minPolarAngle = 0.03;
  controls.maxPolarAngle = Math.PI - 0.03;
  controls.minDistance = 18;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  viewport.append(renderer.domElement);

  const attachment = new Group();
  const hardware = new Group();
  attachment.add(hardware);
  scene.add(attachment);
  let badge: Mesh | undefined;
  let ribbon: Mesh | undefined;
  const lanyardAnchor = new Vector3();
  let reuseOuter = false;
  let lanyardVisible = true;
  let inspectingHardware = false;
  let view: CameraView = 'focus';
  let pendingFrame: number | undefined;
  let contextLost = false;
  let active = true;
  let viewportSize: ArtworkSize | undefined;
  const badgeBounds = new Box3();
  const fullBounds = new Box3();
  const hardwareBounds = new Box3();
  const activeFrame = () => inspectingHardware ? hardwareFrame : productFrame;

  function invalidate() {
    if (pendingFrame !== undefined || contextLost || !active) return;
    pendingFrame = requestAnimationFrame(() => {
      pendingFrame = undefined;
      renderer.render(scene, activeFrame().camera);
    });
  }

  function syncControls(framing: ReturnType<typeof cameraFrame>) {
    controls.object = framing.camera;
    controls.target.copy(framing.target);
    controls.minDistance = framing.minDistance;
    controls.maxDistance = framing.distance ? framing.distance * 4 : Infinity;
    controls.update();
  }

  function frame(framing: ReturnType<typeof cameraFrame>, preservePose = false) {
    const isHardware = framing === hardwareFrame;
    const bounds = isHardware ? hardwareBounds : view === 'full' ? fullBounds : badgeBounds;
    if (bounds.isEmpty()) return;
    // Measure pan from the former fit center so resizing keeps the user's framing offset.
    const offset = preservePose && framing.distance ? framing.camera.position.clone().sub(framing.target) : undefined;
    const zoom = offset ? offset.length() / framing.distance : 1;
    const pan = offset ? framing.target.clone().sub(framing.center) : undefined;
    const direction = (offset ?? (isHardware ? hardwareDirection : directions[view]).clone()).normalize();
    framing.bounds.copy(bounds);
    bounds.getCenter(framing.center);
    framing.distance = distanceToFit(bounds, framing.center, direction, framing.camera);
    framing.target.copy(framing.center);
    if (pan) framing.target.add(pan);
    const distance = Math.max(framing.minDistance, Math.min(framing.distance * 4, framing.distance * zoom));
    framing.camera.position.copy(framing.target).addScaledVector(direction, distance);
    if (framing === activeFrame()) syncControls(framing);
    else framing.camera.lookAt(framing.target);
    invalidate();
  }

  function cameraChanged() {
    activeFrame().target.copy(controls.target);
    invalidate();
  }

  function applyVisibility(hardwareOnly: boolean) {
    if (badge) badge.visible = !hardwareOnly;
    if (ribbon) ribbon.visible = !hardwareOnly;
    attachment.visible = hardwareOnly || lanyardVisible;
  }

  function updateBounds() {
    badgeBounds.makeEmpty();
    fullBounds.makeEmpty();
    if (!badge) return;
    badgeBounds.setFromObject(badge);
    attachment.updateMatrixWorld(true);
    hardwareBounds.setFromObject(hardware);
    if (lanyardVisible) badgeBounds.union(hardwareBounds);
    fullBounds.copy(badgeBounds);
    if (lanyardVisible && ribbon) fullBounds.expandByObject(ribbon);
    const bounds = view === 'full' ? fullBounds : badgeBounds;
    if (!bounds.equals(productFrame.bounds)) frame(productFrame, true);
    if (!hardwareBounds.equals(hardwareFrame.bounds)) frame(hardwareFrame, true);
    invalidate();
  }

  function resize() {
    if (contextLost) return;
    const { clientWidth: width, clientHeight: height } = viewport;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    const sizeChanged = viewportSize?.width !== width || viewportSize.height !== height;
    const ratioChanged = renderer.getPixelRatio() !== ratio;
    if (!sizeChanged && !ratioChanged) return;
    if (ratioChanged) renderer.setPixelRatio(ratio);
    if (sizeChanged) {
      renderer.setSize(width, height, false);
      viewportSize = { width, height };
      onViewport(viewportSize);
    }
    const aspect = width / height;
    for (const framing of [productFrame, hardwareFrame]) {
      if (framing.camera.aspect === aspect) continue;
      framing.camera.aspect = aspect;
      framing.camera.updateProjectionMatrix();
      if (framing.distance) frame(framing, true);
    }
    invalidate();
  }

  function loseContext() {
    contextLost = true;
    if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame);
    pendingFrame = undefined;
    onContextLost();
  }

  function clearHardware() {
    hardware.traverse(object => { if (object instanceof Mesh) object.geometry.dispose(); });
    hardware.clear();
  }

  function syncSharedPrint() {
    if (!reuseOuter || !print.map) return;
    // A second UV channel requires a separate texture wrapper, but copies share the canvas and GPU source.
    if (fabric.map?.source !== print.map.source) {
      fabric.map?.dispose();
      fabric.map = print.map.clone();
      fabric.map.channel = 1;
      fabric.needsUpdate = true;
    }
    fabric.map.repeat.copy(print.map.repeat);
    fabric.map.needsUpdate = true;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(viewport);
  controls.addEventListener('change', cameraChanged);
  renderer.domElement.addEventListener('webglcontextlost', loseContext);
  resize();

  return {
    capture({ width, height }: ArtworkSize) {
      if (contextLost || renderer.getContext().isContextLost()) throw new Error('WebGL is unavailable.');
      const size = renderer.getSize(new Vector2());
      const ratio = renderer.getPixelRatio();
      const output = document.createElement('canvas');
      output.width = width;
      output.height = height;
      try {
        const context = output.getContext('2d', { alpha: false });
        if (!context) throw new Error('Canvas 2D is unavailable.');
        applyVisibility(false);
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        renderer.render(scene, camera);
        // Copy in the same task before the default framebuffer is discarded.
        context.drawImage(renderer.domElement, 0, 0);
        return output;
      } catch (error) {
        output.width = output.height = 0;
        throw error;
      } finally {
        applyVisibility(inspectingHardware);
        renderer.setSize(size.x, size.y, false);
        renderer.setPixelRatio(ratio);
        invalidate();
      }
    },
    setActive(next: boolean) {
      if (active === next) return;
      active = next;
      controls.enabled = next;
      if (active) {
        resize();
        invalidate();
      } else if (pendingFrame !== undefined) {
        cancelAnimationFrame(pendingFrame);
        pendingFrame = undefined;
      }
    },
    setPhysical(surface: BadgeSurface, thickness: number) {
      if (badge) {
        scene.remove(badge);
        badge.geometry.dispose();
      }
      badge = new Mesh(badgeGeometry(surface, thickness), [front, back, edge]);
      scene.add(badge);
      applyVisibility(inspectingHardware);
      for (const texture of Object.values(bumpMaps)) texture.repeat.set(surface.width / bumpTileMm, surface.height / bumpTileMm);
      attachment.position.set(surface.hole.x, surface.height / 2 - surface.hole.topInset, 0);
      updateBounds();
    },
    setLanyardShape(width: number, length: number) {
      if (ribbon) {
        attachment.remove(ribbon);
        ribbon.geometry.dispose();
      }
      ribbon = new Mesh(lanyardGeometry(width, length), [print, fabric]);
      ribbon.position.copy(lanyardAnchor);
      attachment.add(ribbon);
      applyVisibility(inspectingHardware);
      updateBounds();
    },
    setHardware(width: number, type: HardwareType, topInset: number) {
      clearHardware();
      const next = badgeHardware(width, type, topInset, metal);
      hardware.add(next.group);
      lanyardAnchor.copy(next.lanyardAnchor);
      ribbon?.position.copy(lanyardAnchor);
      updateBounds();
    },
    setHardwareColor(color: HardwareColor) {
      metal.color.set(hardwareColors[color]);
      invalidate();
    },
    setInsideReuse(reuse: boolean) {
      if (reuseOuter === reuse) return;
      reuseOuter = reuse;
      fabric.map?.dispose();
      fabric.map = null;
      fabric.needsUpdate = true;
      delete textureSizes.inner;
      syncSharedPrint();
      invalidate();
    },
    setLanyardVisible(visible: boolean) {
      lanyardVisible = visible;
      applyVisibility(inspectingHardware);
      updateBounds();
    },
    setFinish(finish: Finish) {
      const preset = finishPresets[finish];
      const bump = preset.bump ? bumpMaps[preset.bump] : null;
      for (const material of [front, back, edge]) {
        material.roughness = preset.roughness;
        material.clearcoat = preset.clearcoat;
        material.clearcoatRoughness = preset.clearcoatRoughness;
        material.specularIntensity = preset.specularIntensity ?? 1;
        // The cap UVs follow the physical size. The unprinted cut edge
        // keeps its own UVs and the finish's roughness.
        const map = material === edge ? null : bump;
        if (material.bumpMap !== map) {
          material.bumpMap = map;
          material.needsUpdate = true;
        }
        material.bumpScale = map ? preset.bumpScale : 0;
      }
      invalidate();
    },
    setLighting(light: BadgeObservation['lighting']) {
      applyLighting(light);
      invalidate();
    },
    setBackground(color: BadgeObservation['background']) {
      background.set(sceneBackgrounds[color]);
      invalidate();
    },
    updateArtwork(side: BadgeSide | LanyardSide, period = 1) {
      if (reuseOuter && side === 'inner') return;
      const canvas = canvases[side];
      const material = printed[side];
      const ribbonSide = side === 'inner' || side === 'outer';
      const size = `${canvas.width}x${canvas.height}`;
      if (!material.map || textureSizes[side] !== size) {
        material.map?.dispose();
        material.map = artworkTexture(canvas, anisotropy);
        if (ribbonSide) {
          material.map.wrapS = RepeatWrapping;
          material.map.channel = side === 'inner' ? 1 : 0;
        }
        material.needsUpdate = true;
        textureSizes[side] = size;
      } else {
        material.map.needsUpdate = true;
      }
      if (ribbonSide) material.map.repeat.x = 1 / period;
      if (side === 'outer') syncSharedPrint();
      invalidate();
    },
    setView(next: CameraView) {
      view = next;
      frame(productFrame);
    },
    setHardwarePreview(next: boolean) {
      if (inspectingHardware === next) return;
      inspectingHardware = next;
      applyVisibility(next);
      syncControls(activeFrame());
      invalidate();
    },
    resetHardwareView() {
      frame(hardwareFrame);
    },
    setMode(mode: CameraMode) {
      controls.mouseButtons.LEFT = mode === 'pan' ? MOUSE.PAN : MOUSE.ROTATE;
    },
    dispose() {
      if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame);
      resizeObserver.disconnect();
      controls.removeEventListener('change', cameraChanged);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', loseContext);
      badge?.geometry.dispose();
      ribbon?.geometry.dispose();
      clearHardware();
      for (const material of [front, back, edge, metal, print, fabric]) material.dispose();
      Object.values(printed).forEach(material => material.map?.dispose());
      Object.values(bumpMaps).forEach(texture => texture.dispose());
      environment.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

export type BadgeScene = ReturnType<typeof createBadgeScene>;
