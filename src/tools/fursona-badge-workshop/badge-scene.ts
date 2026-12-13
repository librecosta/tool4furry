import {
  Box3, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight,
  MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MOUSE, NeutralToneMapping, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ArtworkSize } from './artwork';
import type { BadgePhysical, BadgeSide, Finish, HardwareColor, HardwareType, LanyardSide } from './badge-document';
import { badgeHardware, badgePivotHeight, createHardwareMaterials } from './badge-hardware';
import { createFabricMaterials } from './fabric-material';
import { badgeGeometry, lanyardGeometry } from './geometry';
import type { BadgeSurface } from './badge-outline';
import { createSurfaceMaps, edgeFinishPresets, finishPresets, surfaceTileMm } from './surface-finishes';

export const cameraViews = ['front', 'back', 'focus', 'full'] as const;
export type CameraView = (typeof cameraViews)[number];
export type LanyardCameraView = 'focus' | 'full';
export type CameraMode = 'rotate' | 'pan';

const lightingPresets = {
  studio: { ambient: 0.67, key: 0.73, keyPosition: [-170, 280, 260], fill: 0.60, fillPosition: [130, 180, -190], environment: 0.65 },
  soft: { ambient: 1.08, key: 0.44, keyPosition: [-85, 185, 340], fill: 0.46, fillPosition: [85, 185, -340], environment: 0.37 },
  side: { ambient: 0.38, key: 0.98, keyPosition: [-340, 90, 185], fill: 0.25, fillPosition: [160, 130, -225], environment: 0.60 },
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
const lanyardFocusDirection = new Vector3(0.58, 0.12, 1);
const lanyardFocusAboveBar = 24;
const badgeSubstrate = '#eeebe5';
export const badgeSwingLimits = { pitch: 0.038, roll: 0.054 } as const;
const springDecay = 5.4 / 2;
const pitchFrequency = Math.sqrt(44 - springDecay ** 2);
const rollFrequency = Math.sqrt(42 - springDecay ** 2);

function stepSwingAxis(angle: number, velocity: number, frequency: number, limit: number, seconds: number) {
  const phase = frequency * seconds;
  const decay = Math.exp(-springDecay * seconds);
  const cosine = Math.cos(phase), sine = Math.sin(phase);
  const amplitude = (velocity + springDecay * angle) / frequency;
  const next = decay * (angle * cosine + amplitude * sine);
  if (Math.abs(next) >= limit) return [Math.sign(next) * limit, 0] as const;
  return [next, decay * frequency * (-angle * sine + amplitude * cosine) - springDecay * next] as const;
}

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
  room.background = new Color().setScalar(0.22);
  const panel = new PlaneGeometry(1, 1);
  // Raise the panels out of the resting face views. They reflect as the badge turns.
  const softboxes = [
    { position: [-6.2, 2.7, 10], width: 4.6, height: 6.6, intensity: 4.6 },
    { position: [5.5, 2.1, -10], width: 4.2, height: 6.0, intensity: 3.7 },
    { position: [0.4, 9, 1], width: 9, height: 5, intensity: 2.2 },
    // Narrow neutral strips add definition to reflected highlights on either cap.
    { position: [-2.8, 3.8, 10], width: 0.9, height: 4.5, intensity: 5.3 },
    { position: [2.3, 3.6, -10], width: 0.9, height: 4.3, intensity: 4.5 },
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

function distanceToFit(box: Box3, center: Vector3, direction: Vector3, camera: PerspectiveCamera,
  usableWidth: number, usableHeight: number) {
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
        const radius = Math.max(Math.abs(offset.dot(horizontal)) / (halfWidth * usableWidth),
          Math.abs(offset.dot(vertical)) / (halfHeight * usableHeight));
        distance = Math.max(distance, offset.dot(direction) + radius);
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
  const edge = new MeshPhysicalMaterial({ color: badgeSubstrate });
  const surfaceMaps: Partial<Record<Parameters<typeof createSurfaceMaps>[0], ReturnType<typeof createSurfaceMaps>>> = {};
  const surfaceRepeat = new Vector2(1, 1);
  const metal = createHardwareMaterials();
  const { outer, inner, maps: fabricMaps } = createFabricMaterials(anisotropy);
  const printed = { front, back, outer, inner };
  const textureSizes: Partial<Record<keyof typeof printed, string>> = {};
  const camera = new PerspectiveCamera(36, 1, 0.5, 5000);
  const controls = new OrbitControls(camera, renderer.domElement);
  const productFrame = cameraFrame(camera, 18);
  const lanyardFrame = cameraFrame(camera.clone(), 5);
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
  const hanger = new Group();
  scene.add(attachment, hanger);
  let badge: Mesh | undefined;
  let ribbon: Mesh | undefined;
  const lanyardAnchor = new Vector3();
  let reuseOuter = false;
  let lanyardVisible = true;
  let inspectingLanyard = false;
  let view: CameraView = 'focus';
  let lanyardView: LanyardCameraView = 'focus';
  let pendingFrame: number | undefined;
  let contextLost = false;
  let active = true;
  let viewportSize: ArtworkSize | undefined;
  const badgeBounds = new Box3();
  const fullBounds = new Box3();
  const hardwareBounds = new Box3();
  const lanyardFocusBounds = new Box3();
  const ribbonFocusBounds = new Box3();
  const placedRibbonFocus = new Box3();
  const lanyardBounds = new Box3();
  const activeFrame = () => inspectingLanyard ? lanyardFrame : productFrame;
  const productViewBounds = () => view === 'full' ? fullBounds : badgeBounds;
  const lanyardViewBounds = () => lanyardView === 'full' ? lanyardBounds : lanyardFocusBounds;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const swingVelocity = new Vector2();
  let swingTime: number | undefined;
  let dragging = false;
  let syncingControls = false;
  const lastAim = new Vector3(), lastTarget = new Vector3();
  const aim = new Vector3(), pan = new Vector3(), right = new Vector3(), up = new Vector3();

  function stopSwing() {
    swingTime = undefined;
    swingVelocity.set(0, 0);
    hanger.rotation.set(0, 0, 0);
  }

  function kick(pitch: number, roll: number) {
    if (!active || inspectingLanyard || !lanyardVisible || reducedMotion.matches) return;
    if (Math.abs(pitch) + Math.abs(roll) < 0.0001) return;
    swingVelocity.x = MathUtils.clamp(swingVelocity.x + pitch, -0.37, 0.37);
    swingVelocity.y = MathUtils.clamp(swingVelocity.y + roll, -0.52, 0.52);
    swingTime ??= performance.now();
    invalidate();
  }

  function advanceSwing(now: number) {
    if (swingTime === undefined) return false;
    const step = Math.max(0, (now - swingTime) / 1000);
    swingTime = Math.max(now, swingTime);
    const angle = hanger.rotation;
    // Evaluate the damped spring over the real elapsed time, even after a slow frame.
    const [pitch, pitchSpeed] = stepSwingAxis(angle.x, swingVelocity.x, pitchFrequency, badgeSwingLimits.pitch, step);
    const [roll, rollSpeed] = stepSwingAxis(angle.z, swingVelocity.y, rollFrequency, badgeSwingLimits.roll, step);
    angle.set(pitch, 0, roll);
    swingVelocity.set(pitchSpeed, rollSpeed);
    if (swingVelocity.lengthSq() > 0.003 ** 2 || Math.abs(angle.x) + Math.abs(angle.z) > 0.0005) return true;
    stopSwing();
    return false;
  }

  function motionPreferenceChanged() {
    if (reducedMotion.matches) {
      stopSwing();
      invalidate();
    }
  }

  function invalidate() {
    if (pendingFrame !== undefined || contextLost || !active) return;
    pendingFrame = requestAnimationFrame(now => {
      pendingFrame = undefined;
      const swinging = advanceSwing(now);
      renderer.render(scene, activeFrame().camera);
      if (swinging) invalidate();
    });
  }

  function syncControls(framing: ReturnType<typeof cameraFrame>) {
    syncingControls = true;
    controls.object = framing.camera;
    controls.target.copy(framing.target);
    controls.minDistance = framing.minDistance;
    controls.maxDistance = framing.distance ? framing.distance * 4 : Infinity;
    controls.update();
    syncingControls = false;
    if (dragging) rememberGesturePose();
  }

  function frame(framing: ReturnType<typeof cameraFrame>, preservePose = false) {
    const isLanyard = framing === lanyardFrame;
    const bounds = isLanyard ? lanyardViewBounds() : productViewBounds();
    if (bounds.isEmpty()) return;
    // Measure pan from the former fit center so resizing keeps the user's framing offset.
    const offset = preservePose && framing.distance ? framing.camera.position.clone().sub(framing.target) : undefined;
    const zoom = offset ? offset.length() / framing.distance : 1;
    const pan = offset ? framing.target.clone().sub(framing.center) : undefined;
    const lanyardFocus = isLanyard && lanyardView === 'focus';
    const defaultDirection = lanyardFocus ? lanyardFocusDirection : directions[isLanyard ? 'full' : view];
    const direction = (offset ?? defaultDirection.clone()).normalize();
    framing.bounds.copy(bounds);
    bounds.getCenter(framing.center);
    // Fit the model between the existing control rails in narrow work areas.
    const size = viewportSize;
    const compact = size && size.width <= 576;
    const usableWidth = compact ? Math.max(0.4, 1 - 112 / size.width) : 1 / 1.16;
    const usableHeight = compact ? Math.max(0.5, 1 - 128 / size.height) : 1 / 1.16;
    framing.distance = distanceToFit(bounds, framing.center, direction, framing.camera, usableWidth, usableHeight);
    framing.target.copy(framing.center);
    if (pan) framing.target.add(pan);
    const distance = Math.max(framing.minDistance, Math.min(framing.distance * 4, framing.distance * zoom));
    framing.camera.position.copy(framing.target).addScaledVector(direction, distance);
    if (framing === activeFrame()) syncControls(framing);
    else framing.camera.lookAt(framing.target);
    invalidate();
  }

  function cameraChanged() {
    if (dragging && !syncingControls) {
      aim.subVectors(camera.position, controls.target).normalize();
      pan.subVectors(controls.target, lastTarget).multiplyScalar(1 / Math.max(1, controls.getDistance()));
      right.set(1, 0, 0).applyQuaternion(camera.quaternion);
      up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      lastAim.subVectors(aim, lastAim);
      kick(0.9 * lastAim.dot(up) + 2.4 * pan.dot(up), -1.3 * lastAim.dot(right) - 3.2 * pan.dot(right));
      lastAim.copy(aim);
      lastTarget.copy(controls.target);
    }
    activeFrame().target.copy(controls.target);
    invalidate();
  }

  function rememberGesturePose() {
    lastAim.subVectors(camera.position, controls.target).normalize();
    lastTarget.copy(controls.target);
  }

  function beginObservation() {
    dragging = !inspectingLanyard;
    if (dragging) rememberGesturePose();
  }

  function endObservation() { dragging = false; }

  function applyVisibility(lanyardOnly: boolean) {
    if (badge) badge.visible = !lanyardOnly;
    attachment.visible = lanyardOnly || lanyardVisible;
  }

  function updateBounds() {
    badgeBounds.makeEmpty();
    fullBounds.makeEmpty();
    if (!badge) return;
    // Frame the product around the resting pose while the card is moving.
    badgeBounds.copy(badge.geometry.boundingBox!);
    attachment.updateMatrixWorld(true);
    hardwareBounds.setFromObject(hardware);
    lanyardBounds.copy(hardwareBounds);
    lanyardFocusBounds.copy(hardwareBounds);
    if (ribbon) {
      lanyardBounds.expandByObject(ribbon);
      lanyardFocusBounds.union(placedRibbonFocus.copy(ribbonFocusBounds).applyMatrix4(ribbon.matrixWorld));
    }
    if (lanyardVisible) {
      const badgeLink = hardware.getObjectByName('Badge link');
      if (badgeLink) {
        // Leave breathing room above the link while keeping the card as the focal point.
        const headroom = (badgeBounds.max.y - badgeBounds.min.y) * 0.10;
        badgeBounds.expandByObject(badgeLink);
        badgeBounds.max.y = Math.min(hardwareBounds.max.y, badgeBounds.max.y + headroom);
      }
    }
    fullBounds.copy(badgeBounds);
    if (lanyardVisible) fullBounds.union(lanyardBounds);
    if (!productViewBounds().equals(productFrame.bounds)) frame(productFrame, true);
    if (!lanyardViewBounds().equals(lanyardFrame.bounds)) frame(lanyardFrame, true);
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
    for (const framing of [productFrame, lanyardFrame]) {
      if (framing.camera.aspect !== aspect) {
        framing.camera.aspect = aspect;
        framing.camera.updateProjectionMatrix();
      }
      if (sizeChanged && framing.distance) frame(framing, true);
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
    if (!reuseOuter || !outer.map) return;
    // A second UV channel requires a separate texture wrapper, but copies share the canvas and GPU source.
    if (inner.map?.source !== outer.map.source) {
      inner.map?.dispose();
      inner.map = outer.map.clone();
      inner.map.channel = 1;
      inner.needsUpdate = true;
    }
    inner.map.repeat.copy(outer.map.repeat);
    inner.map.needsUpdate = true;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(viewport);
  controls.addEventListener('change', cameraChanged);
  controls.addEventListener('start', beginObservation);
  controls.addEventListener('end', endObservation);
  reducedMotion.addEventListener('change', motionPreferenceChanged);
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
        applyVisibility(inspectingLanyard);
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
      } else {
        endObservation();
        stopSwing();
        if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame);
        pendingFrame = undefined;
      }
    },
    setPhysical(surface: BadgeSurface, thickness: number) {
      if (badge) {
        hanger.remove(badge);
        badge.geometry.dispose();
      }
      const geometry = badgeGeometry(surface, thickness);
      geometry.computeBoundingBox();
      badge = new Mesh(geometry, [front, back, edge, edge]);
      const pivotHeight = surface.height / 2 - surface.hole.topInset + badgePivotHeight(surface.hole.radius);
      hanger.position.set(surface.hole.x, pivotHeight, 0);
      badge.position.copy(hanger.position).negate();
      hanger.add(badge);
      applyVisibility(inspectingLanyard);
      // Cap UVs are mirrored for a readable rear face. Scaling both axes by
      // their real lengths makes the tangent frame and texel density isotropic.
      surfaceRepeat.set(surface.width / surfaceTileMm, surface.height / surfaceTileMm);
      for (const { normal, roughness } of Object.values(surfaceMaps)) {
        normal.repeat.copy(surfaceRepeat);
        roughness.repeat.copy(surfaceRepeat);
      }
      attachment.position.set(surface.hole.x, surface.height / 2 - surface.hole.topInset, 0);
      updateBounds();
    },
    setLanyardShape(width: number, length: number) {
      if (ribbon) {
        attachment.remove(ribbon);
        ribbon.geometry.dispose();
      }
      ribbon = new Mesh(lanyardGeometry(width, length), [outer, inner]);
      ribbonFocusBounds.makeEmpty();
      const positions = ribbon.geometry.attributes.position;
      const point = new Vector3();
      for (let index = 0; index < positions.count; index++) {
        if (positions.getY(index) <= lanyardFocusAboveBar) ribbonFocusBounds.expandByPoint(point.fromBufferAttribute(positions, index));
      }
      ribbon.position.copy(lanyardAnchor);
      attachment.add(ribbon);
      updateBounds();
    },
    setHardware(width: number, type: HardwareType, hole: BadgePhysical['hole'], thickness: number) {
      clearHardware();
      const next = badgeHardware(width, type, hole, thickness, metal.materials);
      hardware.add(next.group);
      lanyardAnchor.copy(next.lanyardAnchor);
      ribbon?.position.copy(lanyardAnchor);
      updateBounds();
    },
    setHardwareColor(color: HardwareColor) {
      metal.setColor(color);
      invalidate();
    },
    setInsideReuse(reuse: boolean) {
      if (reuseOuter === reuse) return;
      reuseOuter = reuse;
      inner.map?.dispose();
      inner.map = null;
      inner.needsUpdate = true;
      delete textureSizes.inner;
      syncSharedPrint();
      invalidate();
    },
    setLanyardVisible(visible: boolean) {
      lanyardVisible = visible;
      if (!visible) stopSwing();
      applyVisibility(inspectingLanyard);
      updateBounds();
    },
    setEdgeColor(contourColor?: string) {
      edge.color.set(contourColor ?? badgeSubstrate);
      invalidate();
    },
    setFinish(finish: Finish) {
      const preset = finishPresets[finish];
      if (preset.surface && !surfaceMaps[preset.surface]) {
        const maps = createSurfaceMaps(preset.surface, anisotropy);
        maps.normal.repeat.copy(surfaceRepeat);
        maps.roughness.repeat.copy(surfaceRepeat);
        surfaceMaps[preset.surface] = maps;
      }
      const maps = preset.surface ? surfaceMaps[preset.surface] : null;
      for (const material of [front, back]) {
        material.roughness = preset.roughness;
        material.clearcoat = preset.clearcoat;
        material.clearcoatRoughness = preset.clearcoatRoughness;
        material.specularIntensity = preset.specularIntensity ?? 1;
        const normal = maps?.normal ?? null;
        const roughness = finish === 'rubber' ? null : maps?.roughness ?? null;
        const coat = preset.clearcoatNormalScale ? normal : null;
        if (material.normalMap !== normal || material.roughnessMap !== roughness || material.clearcoatNormalMap !== coat) {
          material.normalMap = normal;
          material.roughnessMap = roughness;
          material.clearcoatNormalMap = coat;
          material.needsUpdate = true;
        }
        material.normalScale.setScalar(normal ? preset.normalScale ?? 1 : 1);
        material.clearcoatNormalScale.setScalar(coat ? preset.clearcoatNormalScale ?? 1 : 1);
      }
      edge.setValues(edgeFinishPresets[finish]);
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
      endObservation();
      stopSwing();
      view = next;
      frame(productFrame);
    },
    setLanyardPreview(next: boolean) {
      if (inspectingLanyard === next) return;
      inspectingLanyard = next;
      endObservation();
      stopSwing();
      applyVisibility(next);
      syncControls(activeFrame());
      invalidate();
    },
    setLanyardView(next: LanyardCameraView) {
      lanyardView = next;
      frame(lanyardFrame);
    },
    setMode(mode: CameraMode) {
      controls.mouseButtons.LEFT = mode === 'pan' ? MOUSE.PAN : MOUSE.ROTATE;
    },
    dispose() {
      if (pendingFrame !== undefined) cancelAnimationFrame(pendingFrame);
      resizeObserver.disconnect();
      controls.removeEventListener('change', cameraChanged);
      controls.removeEventListener('start', beginObservation);
      controls.removeEventListener('end', endObservation);
      reducedMotion.removeEventListener('change', motionPreferenceChanged);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', loseContext);
      badge?.geometry.dispose();
      ribbon?.geometry.dispose();
      clearHardware();
      for (const material of [front, back, edge, outer, inner, ...Object.values(metal.materials)]) material.dispose();
      Object.values(printed).forEach(material => material.map?.dispose());
      Object.values(fabricMaps).forEach(texture => texture.dispose());
      for (const { normal, roughness } of Object.values(surfaceMaps)) {
        normal.dispose();
        roughness.dispose();
      }
      environment.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

export type BadgeScene = ReturnType<typeof createBadgeScene>;
