import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { PLAYABLE_CHARACTERS } from '../game/characters';
import { createMiaDogMesh, createSeatedDinnerCharacter, createToddlerBoy } from '../game/models';
import { shouldUseCutsceneWebGL } from '../utils/endgame';
import { CharacterPortrait } from './CharacterPortrait';

interface DinnerCutsceneProps {
  onComplete: () => void;
  durationMs?: number;
  lowMemoryMode?: boolean;
  onError?: () => void;
}

/**
 * Heartwarming 5-second animated Christmas Eve dinner inside a cozy Prague apartment:
 * all 7 characters seated around the table eating dinner together while Mia plays on the
 * floor rug with a 1-year-old boy. Automatically falls back to a lightweight animated
 * HTML/CSS festive dinner scene on mobile, Safe Mode, or if WebGL fails/loses context.
 */
export const DinnerCutscene: React.FC<DinnerCutsceneProps> = ({
  onComplete,
  durationMs = 5000,
  lowMemoryMode = false,
  onError,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);
  onCompleteRef.current = onComplete;
  onErrorRef.current = onError;
  const [useFallback, setUseFallback] = useState(false);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      onCompleteRef.current();
    } catch (err) {
      console.error('[DinnerCutscene] onComplete failed:', err);
    }
  };

  // Guaranteed safety timer so the cutscene can never block the results screen
  useEffect(() => {
    const timer = window.setTimeout(() => {
      finishOnce();
    }, durationMs + 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs]);

  useEffect(() => {
    const isMobile =
      window.innerWidth <= 900 ||
      'ontouchstart' in window ||
      (navigator.maxTouchPoints ?? 0) > 0;

    if (!shouldUseCutsceneWebGL({ isMobile, lowMemoryMode })) {
      setUseFallback(true);
      return;
    }

    const el = containerRef.current;
    if (!el) {
      setUseFallback(true);
      return;
    }

    let disposed = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let onContextLost: ((e: Event) => void) | null = null;
    let onVisibilityChange: (() => void) | null = null;
    let onResize: (() => void) | null = null;

    const triggerFallback = (err?: unknown) => {
      if (disposed) return;
      if (err) console.warn('[DinnerCutscene] Falling back to HTML/CSS dinner view:', err);
      cancelAnimationFrame(rafId);
      setUseFallback(true);
      try {
        onErrorRef.current?.();
      } catch {
        // ignore
      }
    };

    try {
      const width = el.clientWidth || window.innerWidth;
      const height = el.clientHeight || window.innerHeight;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x281c16);
      scene.fog = new THREE.Fog(0x281c16, 11, 24);

      const aspect = width / Math.max(1, height);
      const fov = aspect < 0.85 ? 58 : aspect < 1.2 ? 50 : 44;
      const camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 45);
      camera.position.set(0.0, 3.65, aspect < 0.85 ? 9.4 : 7.6);
      camera.lookAt(0, 1.0, 0.05);

      renderer = new THREE.WebGLRenderer({
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: 'low-power',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
      renderer.shadowMap.enabled = false;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      el.appendChild(renderer.domElement);

      onContextLost = (e: Event) => {
        e.preventDefault();
        triggerFallback();
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);

      // Warm cozy interior lighting
      scene.add(new THREE.HemisphereLight(0xffdfb0, 0x4b2e22, 1.05));
      const keyLight = new THREE.PointLight(0xffc97d, 26, 20, 1.3);
      keyLight.position.set(0, 3.9, 1.2);
      scene.add(keyLight);

    const treeLight = new THREE.PointLight(0xffb84c, 12, 9, 1.5);
    treeLight.position.set(-3.9, 2.2, -2.0);
    scene.add(treeLight);

    const fgLight = new THREE.PointLight(0xffdfab, 10, 10, 1.4);
    fgLight.position.set(2.1, 2.1, 4.1);
    scene.add(fgLight);

    // Parquet wood floor
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x6f472d, roughness: 0.68 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Cozy cream/crimson woven rug right under table & foreground play spot
    const rugOuter = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.03, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x7d292d, roughness: 0.95 }),
    );
    rugOuter.position.set(0, 0.015, 1.1);
    rugOuter.receiveShadow = true;
    const rugInner = new THREE.Mesh(
      new THREE.BoxGeometry(7.9, 0.034, 5.4),
      new THREE.MeshStandardMaterial({ color: 0xc9a36b, roughness: 0.96 }),
    );
    rugInner.position.set(0, 0.018, 1.1);
    scene.add(rugOuter, rugInner);

    // Apartment walls (warm cream-sandstone with wood wainscoting)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xdfd0b8, roughness: 0.9 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x5c3b26, roughness: 0.8 });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 6.5), wallMat);
    backWall.position.set(0, 3.25, -3.2);
    backWall.receiveShadow = true;
    const backPanel = new THREE.Mesh(new THREE.BoxGeometry(16, 1.05, 0.08), wainscotMat);
    backPanel.position.set(0, 0.52, -3.16);
    scene.add(backWall, backPanel);

    for (const side of [-1, 1]) {
      const sw = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.5), wallMat);
      sw.position.set(side * 6.5, 3.25, 1.5);
      sw.rotation.y = side * -Math.PI / 2;
      scene.add(sw);
    }

    // Snowy twilight window on the right side of the back wall
    const winGroup = new THREE.Group();
    winGroup.position.set(2.9, 2.55, -3.12);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xf4eee4, roughness: 0.7 });
    const glassMat = new THREE.MeshBasicMaterial({ color: 0x16243d });
    winGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.12), frameMat));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.95), glassMat);
    glass.position.z = 0.07;
    const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.98, 0.14), frameMat);
    const mullH = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 0.14), frameMat);
    mullV.position.z = 0.08;
    mullH.position.z = 0.08;
    winGroup.add(glass, mullV, mullH);
    // Tiny falling stars/snowflakes outside window
    for (let i = 0; i < 12; i++) {
      const flake = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xeef4ff }));
      flake.position.set(-0.75 + ((i * 0.31) % 1.5), -0.7 + ((i * 0.43) % 1.4), 0.09);
      winGroup.add(flake);
    }
    scene.add(winGroup);

    // Continuous lush evergreen garland & warm twinkling string lights across the back wall
    const garlandMat = new THREE.MeshStandardMaterial({ color: 0x1e4d2e, roughness: 0.92 });
    const garlandCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 15 }, (_, i) => {
        const t = i / 14;
        return new THREE.Vector3(-5.6 + t * 11.2, 3.88 + Math.sin(t * Math.PI) * -0.42, -3.05);
      }),
    );
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(garlandCurve, 36, 0.14, 7, false), garlandMat));
    const bulbMats: THREE.MeshBasicMaterial[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const gx = -5.4 + t * 10.8;
      const sag = Math.sin(t * Math.PI) * -0.42;
      const gy = 3.88 + sag;
      if (i % 2 === 0) {
        const bm = new THREE.MeshBasicMaterial({ color: i % 4 === 0 ? 0xffd15c : 0xff9444 });
        bulbMats.push(bm);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), bm);
        bulb.position.set(gx, gy - 0.16, -2.92);
        scene.add(bulb);
      }
    }

    // Decorated Christmas tree in the left-back corner with presents underneath
    const treeGroup = new THREE.Group();
    treeGroup.position.set(-4.0, 0, -2.15);
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.7, 8),
      new THREE.MeshStandardMaterial({ color: 0x4d3121, roughness: 0.9 }),
    );
    trunk.position.y = 0.35;
    treeGroup.add(trunk);
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x1f5232, roughness: 0.88 });
    const tiers = [
      { r: 1.35, h: 1.5, y: 1.2 },
      { r: 1.05, h: 1.35, y: 2.05 },
      { r: 0.72, h: 1.15, y: 2.8 },
    ];
    for (const tr of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tr.r, tr.h, 12), pineMat);
      cone.position.y = tr.y;
      cone.castShadow = true;
      treeGroup.add(cone);
    }
    const ornamentCols = [0xd6393b, 0xffd15c, 0x3f7ec2, 0xf2ece0];
    for (let i = 0; i < 18; i++) {
      const tier = tiers[i % tiers.length];
      const ang = (i / 18) * Math.PI * 6.5;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 8, 8),
        new THREE.MeshStandardMaterial({
          color: ornamentCols[i % ornamentCols.length],
          roughness: 0.25,
          metalness: 0.55,
          emissive: ornamentCols[i % ornamentCols.length],
          emissiveIntensity: 0.25,
        }),
      );
      const rad = tier.r * 0.68;
      orb.position.set(Math.cos(ang) * rad, tier.y - 0.12 + (i % 2) * 0.22, Math.sin(ang) * rad);
      treeGroup.add(orb);
    }
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: 0xffd147 }),
    );
    star.position.y = 3.56;
    treeGroup.add(star);
    // Wrapped gifts beneath tree
    const giftCols = [0xb82d32, 0x2c6e58, 0xd8a138];
    for (let g = 0; g < 3; g++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.42, 0.48),
        new THREE.MeshStandardMaterial({ color: giftCols[g], roughness: 0.6 }),
      );
      box.position.set(-0.7 + g * 0.68, 0.21, 0.65 - (g % 2) * 0.22);
      box.rotation.y = g * 0.35;
      treeGroup.add(box);
    }
    scene.add(treeGroup);

    // Rectangular wooden Christmas Eve dining table (centered at z = -0.35)
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, -0.35);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3923, roughness: 0.55 });
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.14, 2.55), woodMat);
    tableTop.position.y = 1.02;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);
    for (const [lx, lz] of [[-2.12, -1.0], [2.12, -1.0], [-2.12, 1.0], [2.12, 1.0]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), woodMat);
      leg.position.set(lx, 0.5, lz);
      tableGroup.add(leg);
    }
    // Cream tablecloth & crimson festive runner along rectangular length
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(4.72, 0.04, 2.42),
      new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.88 }),
    );
    cloth.position.y = 1.1;
    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(4.75, 0.048, 0.56),
      new THREE.MeshStandardMaterial({ color: 0xa6262b, roughness: 0.82 }),
    );
    runner.position.y = 1.105;
    tableGroup.add(cloth, runner);

    // Glowing crimson candles & 7 festive place settings around the rectangular table
    const flames: THREE.Mesh[] = [];
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.35 });
    const saladMat = new THREE.MeshStandardMaterial({ color: 0xe6d292, roughness: 0.7 });
    const carpMat = new THREE.MeshStandardMaterial({ color: 0xb97a38, roughness: 0.65 });
    const candleMat = new THREE.MeshStandardMaterial({ color: 0xb62e32, roughness: 0.45 });
    for (const cx of [-1.2, 0, 1.2]) {
      const holder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.05, 10),
        new THREE.MeshStandardMaterial({ color: 0xd9a841, roughness: 0.35, metalness: 0.65 }),
      );
      holder.position.set(cx, 1.15, 0);
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.32, 8), candleMat);
      candle.position.set(cx, 1.33, 0);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.16, 7),
        new THREE.MeshBasicMaterial({ color: 0xffa833 }),
      );
      flame.position.set(cx, 1.56, 0);
      flames.push(flame);
      tableGroup.add(holder, candle, flame);
    }
    const plateSpots: Array<[number, number]> = [
      [-1.9, -0.58],  // Jirka (left far)
      [-1.9, 0.56],   // Henrieta (left near)
      [-1.2, -0.84],  // Audrey (back left)
      [0.0, -0.84],   // Kuba (back center)
      [1.2, -0.84],   // Bára (back right)
      [1.9, -0.58],   // Tashi (right far)
      [1.9, 0.56],    // Kristí (right near)
    ];
    for (const [px, pz] of plateSpots) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.04, 12), plateMat);
      plate.position.set(px, 1.14, pz);
      const salad = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), saladMat);
      salad.scale.set(1, 0.45, 1);
      salad.position.set(px - 0.06, 1.17, pz);
      const carp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.1), carpMat);
      carp.position.set(px + 0.08, 1.18, pz);
      tableGroup.add(plate, salad, carp);
    }
    scene.add(tableGroup);

    // Seat ALL 7 characters around the RECTANGULAR table (2 left side, 3 back side, 2 right side)
    // Angle side seats gently toward the table & camera so every face & Santa hat is clearly recognizable!
    const seatSpecs: Array<{ x: number; z: number; yaw: number }> = [
      { x: -2.98, z: -0.96, yaw: 0.72 },   // Jirka (left far side)
      { x: -2.98, z: 0.26, yaw: 0.86 },    // Henrieta (left near side)
      { x: -1.32, z: -1.96, yaw: 0.1 },    // Audrey (back left)
      { x: 0.0, z: -1.98, yaw: 0.0 },      // Kuba (back center)
      { x: 1.32, z: -1.96, yaw: -0.1 },    // Bára (back right)
      { x: 2.98, z: -0.96, yaw: -0.72 },   // Tashi (right far side)
      { x: 2.98, z: 0.26, yaw: -0.86 },    // Kristí (right near side)
    ];
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x4b2e1d, roughness: 0.78 });
    const activeScene = scene;
    const seatedRigs = PLAYABLE_CHARACTERS.map((char, idx) => {
      const seat = seatSpecs[idx];
      const rig = createSeatedDinnerCharacter(char.id);
      rig.root.position.set(seat.x, 0, seat.z);
      rig.root.rotation.y = seat.yaw;
      activeScene.add(rig.root);

      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.62), chairMat);
      chairSeat.position.set(seat.x, 0.48, seat.z);
      chairSeat.rotation.y = seat.yaw;
      activeScene.add(chairSeat);

      return rig;
    });

    // FOREGROUND FLOOR PLAY SPOT (clearly visible right beside the table!): Mia & 1-year-old boy with black hair
    const miaRig = createMiaDogMesh();
    miaRig.beacon.visible = false;
    miaRig.bodyGroup.scale.setScalar(0.9);
    miaRig.group.position.set(0.45, 0, 2.05);
    miaRig.group.rotation.y = 1.25;
    scene.add(miaRig.group);

    const toddlerRig = createToddlerBoy();
    toddlerRig.root.position.set(1.75, 0, 2.15);
    toddlerRig.root.rotation.y = -0.95;
    scene.add(toddlerRig.root);

    // Little colorful toy ball between Mia and the toddler
    const toyBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6c13c, roughness: 0.42 }),
    );
    toyBall.position.set(1.12, 0.16, 2.3);
    toyBall.castShadow = true;
    scene.add(toyBall);

    let startTime = 0;

    const animate = (now: number) => {
      if (disposed || !renderer || !scene) return;
      try {
        if (startTime === 0) startTime = now;
        const elapsedMs = now - startTime;
        const t = elapsedMs / 1000;
        const p = Math.min(1, elapsedMs / durationMs);

        // Gentle warm cinematic camera dolly showcasing the rectangular table & playing duo
        const baseZ = (el.clientWidth / Math.max(1, el.clientHeight)) < 0.85 ? 9.6 : 7.8;
        camera.position.x = Math.sin(p * Math.PI * 0.8) * 0.65;
        camera.position.y = 3.7 - p * 0.35;
        camera.position.z = baseZ - p * 0.7;
        camera.lookAt(0.05, 0.96, 0.18);

        // All 7 characters happily eating dinner & nodding
        for (let i = 0; i < seatedRigs.length; i++) {
          const rig = seatedRigs[i];
          const phase = i * 0.95;
          rig.eatingArm.rotation.x = Math.sin(t * 3.8 + phase) * 0.34 - 0.15;
          rig.headGroup.rotation.x = Math.sin(t * 2.2 + phase) * 0.08 + 0.04;
          rig.headGroup.rotation.y = Math.sin(t * 1.4 + phase) * 0.1;
        }

        // Candle flicker & Christmas lights twinkle
        keyLight.intensity = 25 + Math.sin(t * 8.5) * 1.8;
        for (let i = 0; i < flames.length; i++) {
          const f = flames[i];
          f.scale.y = 0.9 + Math.sin(t * 12 + i * 2) * 0.18;
        }
        star.rotation.y = t * 1.4;

        // Mia happily hopping & wagging her curly fox-red tail playing with the black-haired toddler
        miaRig.bodyGroup.position.y = Math.abs(Math.sin(t * 5.2)) * 0.14;
        miaRig.bodyGroup.rotation.x = Math.sin(t * 5.2) * 0.06;
        miaRig.tailPivot.rotation.y = Math.sin(t * 11) * 0.55;

        // Toddler joyfully waving both arms & rolling the ball toward Mia
        toddlerRig.armL.rotation.x = Math.sin(t * 6.5) * 0.45 - 0.35;
        toddlerRig.armR.rotation.x = Math.cos(t * 6.5) * 0.45 - 0.35;
        toddlerRig.headGroup.rotation.z = Math.sin(t * 3.2) * 0.08;
        toyBall.position.x = 1.12 + Math.sin(t * 2.6) * 0.18;
        toyBall.position.y = 0.16 + Math.abs(Math.sin(t * 4.5)) * 0.06;

        renderer.render(scene, camera);

        if (elapsedMs >= durationMs) {
          finishOnce();
          return;
        }
      } catch (err) {
        triggerFallback(err);
      }
    };

    const targetFps = 45;
    const minFrameMs = Math.max(12, 1000 / targetFps - 1.5);
    let lastRenderMs = 0;
    let hiddenAtMs: number | null = null;
    let hiddenAccumMs = 0;

    const loop = (nowMs: number) => {
      if (disposed || document.hidden) return;
      if (lastRenderMs > 0 && nowMs - lastRenderMs < minFrameMs) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      lastRenderMs = nowMs;
      animate(nowMs - hiddenAccumMs);
      if (!completedRef.current && !document.hidden && !disposed) {
        rafId = requestAnimationFrame(loop);
      }
    };

    onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        if (hiddenAtMs === null) hiddenAtMs = performance.now();
      } else {
        if (hiddenAtMs !== null) {
          hiddenAccumMs += performance.now() - hiddenAtMs;
          hiddenAtMs = null;
        }
        lastRenderMs = 0;
        if (!completedRef.current && !disposed) {
          rafId = requestAnimationFrame(loop);
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    rafId = requestAnimationFrame(loop);

    onResize = () => {
      if (disposed || !renderer) return;
      try {
        const nw = el.clientWidth || window.innerWidth;
        const nh = el.clientHeight || window.innerHeight;
        const nextAspect = nw / Math.max(1, nh);
        camera.aspect = nextAspect;
        camera.fov = nextAspect < 0.85 ? 58 : nextAspect < 1.2 ? 50 : 42;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.0));
        renderer.setSize(nw, nh);
      } catch {
        // ignore resize errors on lost context
      }
    };
    window.addEventListener('resize', onResize);
    } catch (err) {
      triggerFallback(err);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (onVisibilityChange) document.removeEventListener('visibilitychange', onVisibilityChange);
      if (onResize) window.removeEventListener('resize', onResize);
      try {
        if (renderer && onContextLost) {
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        }
        if (scene) {
          scene.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.geometry?.dispose();
              if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose());
              else obj.material?.dispose();
            }
          });
        }
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentElement === el) {
            el.removeChild(renderer.domElement);
          }
        }
      } catch {
        // ignore teardown errors
      }
    };
  }, [durationMs, lowMemoryMode]);

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#241813] text-[#f7f0e2] overflow-hidden"
      data-testid="dinner-cutscene"
    >
      <div
        ref={containerRef}
        className={`w-full h-full ${useFallback ? 'hidden' : 'block'}`}
      />

      {useFallback && (
        <div
          data-testid="dinner-cutscene-fallback"
          className="absolute inset-0 flex flex-col items-center justify-center px-4 py-10"
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #5c3120 0%, #2b1a14 55%, #161116 100%)',
          }}
        >
          <div className="mb-3 flex items-center gap-2 text-[#ffd86e]">
            <svg viewBox="0 0 24 24" className="w-7 h-7 animate-pulse" fill="currentColor" aria-hidden="true">
              <path d="M12 1l2.8 7.5L22 12l-7.2 3.5L12 23l-2.8-7.5L2 12l7.2-3.5L12 1z" />
            </svg>
          </div>
          <div className="w-full max-w-xl rounded-2xl border border-[#e9b956]/45 bg-[#1b120f]/75 px-4 py-5 shadow-2xl">
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-x-2 gap-y-4 mb-5">
              {PLAYABLE_CHARACTERS.map((char, idx) => (
                <div
                  key={char.id}
                  className="flex flex-col items-center gap-1.5"
                  style={{
                    transform: `translateY(${idx % 2 === 0 ? -2 : 2}px)`,
                  }}
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-[#f0c66c]/70 shadow-lg">
                    <CharacterPortrait characterId={char.id} />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#f4e8d3] truncate max-w-full">
                    {char.name}
                  </span>
                </div>
              ))}
            </div>
            <div className="h-3 w-full rounded-full bg-gradient-to-r from-[#8f2428] via-[#d9a841] to-[#8f2428] opacity-90 shadow-inner" />
            <div className="mt-3 text-center text-xs sm:text-sm text-[#f4e8d3]">
              Všichni jsou spolu u štědrovečerního stolu v Sámovce
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-3 flex flex-col items-center gap-2 pointer-events-none px-4 z-10">
        <div
          className="rounded-xl px-4 py-1.5 text-center"
          style={{
            backgroundColor: 'rgba(20, 14, 10, 0.82)',
            border: '1px solid rgba(240, 198, 108, 0.55)',
          }}
        >
          <div className="font-display text-lg sm:text-xl font-bold text-[#ffe699] leading-tight">
            Štědrovečerní večeře
          </div>
          <div className="text-[11px] sm:text-xs text-[#f4e8d3]">
            Všech 7 u stolu · Mia si hraje s chlapečkem
          </div>
        </div>
        <button
          type="button"
          data-testid="skip-cutscene-btn"
          onClick={finishOnce}
          className="pointer-events-auto px-4 py-1.5 rounded-lg text-xs font-semibold text-[#ffe699] cursor-pointer hover:bg-white/10"
          style={{
            backgroundColor: 'rgba(18, 24, 38, 0.86)',
            border: '1px solid rgba(240, 198, 108, 0.5)',
          }}
        >
          Přeskočit
        </button>
      </div>
    </div>
  );
};
