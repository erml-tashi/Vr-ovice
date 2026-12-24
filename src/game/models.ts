import * as THREE from 'three';
import { getCharacterById, type CharacterId, type CharacterSpec } from './characters';

export interface PlayerRig {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  scarfTail: THREE.Mesh;
  lanternGlow: THREE.Mesh;
  compassArrow: THREE.Group;
}

/**
 * Shared recognizable stylized 3D head, hair, glasses, mustache/beard, smile & Santa hat builder.
 * Guarantees 1:1 likeness & identical scale between in-game character and Christmas Eve dinner cutscene.
 */
export function buildCharacterHeadAndHat(spec: CharacterSpec): THREE.Group {
  const headGroup = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: spec.skin, roughness: 0.66, metalness: 0.0 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe38b83, roughness: 0.72, metalness: 0.0 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x181b22, roughness: 0.22, metalness: 0.1 });
  const hairMat = new THREE.MeshStandardMaterial({ color: spec.hairColor, roughness: 0.78, metalness: 0.02 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xf2ebdf, roughness: 0.94, metalness: 0.0 });
  const santaHatMat = new THREE.MeshStandardMaterial({ color: 0xb8292e, roughness: 0.85, metalness: 0.02 });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: spec.id === 'bara' ? 0xb44248 : 0x8a3a33,
    roughness: 0.65,
  });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.4 });

  // Head sphere (identical radius 0.37 for all 7 characters)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 14), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Subtle nose & rosy winter cheeks
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), cheekMat);
  nose.position.set(0, -0.02, 0.355);
  headGroup.add(nose);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), eyeMat);
  eyeL.position.set(-0.125, 0.055, 0.325);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.125;
  headGroup.add(eyeL, eyeR);

  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), cheekMat);
  cheekL.scale.set(1.2, 0.68, 0.45);
  cheekL.position.set(-0.21, -0.06, 0.285);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.21;
  headGroup.add(cheekL, cheekR);

  // Eyebrows
  const browGeo = new THREE.BoxGeometry(0.11, 0.028, 0.03);
  const browL = new THREE.Mesh(browGeo, hairMat);
  browL.position.set(-0.125, 0.14, 0.325);
  browL.rotation.z = 0.08;
  const browR = new THREE.Mesh(browGeo, hairMat);
  browR.position.set(0.125, 0.14, 0.325);
  browR.rotation.z = -0.08;
  headGroup.add(browL, browR);

  // Smile
  if (spec.smileStyle === 'wide-teeth' || spec.smileStyle === 'bright-teeth') {
    const smileW = spec.id === 'kristi' ? 0.18 : 0.15;
    const smileBase = new THREE.Mesh(new THREE.BoxGeometry(smileW, 0.058, 0.04), mouthMat);
    smileBase.position.set(0, -0.14, 0.33);
    const teeth = new THREE.Mesh(new THREE.BoxGeometry(smileW * 0.82, 0.032, 0.046), teethMat);
    teeth.position.set(0, -0.128, 0.334);
    headGroup.add(smileBase, teeth);
  } else {
    const smileArc = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.015, 6, 12, Math.PI), mouthMat);
    smileArc.rotation.z = Math.PI;
    smileArc.position.set(0, -0.125, 0.335);
    headGroup.add(smileArc);
  }

  // Distinct hair geometry matching the real photo for each of the 7 characters
  if (spec.hairStyle === 'jirka-receding') {
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.36), hairMat);
    sideL.position.set(-0.34, 0.06, -0.04);
    const sideR = sideL.clone();
    sideR.position.x = 0.34;
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.365, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    back.rotation.x = -0.55;
    back.position.set(0, 0.06, -0.08);
    headGroup.add(sideL, sideR, back);
  } else if (spec.hairStyle === 'henrieta-blonde-bob') {
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.62, 12), hairMat);
    back.position.set(0, -0.06, -0.09);
    const lockL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.56, 8), hairMat);
    lockL.position.set(-0.33, -0.08, 0.09);
    lockL.rotation.z = -0.1;
    const lockR = lockL.clone();
    lockR.position.x = 0.33;
    lockR.rotation.z = 0.1;
    const bang = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.16), hairMat);
    bang.position.set(-0.08, 0.21, 0.28);
    bang.rotation.z = 0.2;
    headGroup.add(back, lockL, lockR, bang);
  } else if (spec.hairStyle === 'audrey-dark-layered') {
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.43, 0.68, 12), hairMat);
    back.position.set(0, -0.09, -0.09);
    const lockL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.64, 8), hairMat);
    lockL.position.set(-0.33, -0.1, 0.11);
    const lockR = lockL.clone();
    lockR.position.x = 0.33;
    const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.14), hairMat);
    bangL.position.set(-0.15, 0.18, 0.3);
    bangL.rotation.z = 0.35;
    const bangR = bangL.clone();
    bangR.position.x = 0.15;
    bangR.rotation.z = -0.35;
    headGroup.add(back, lockL, lockR, bangL, bangR);
  } else if (spec.hairStyle === 'kuba-tousled-dark') {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.39, 12, 10), hairMat);
    crown.scale.set(1.06, 0.62, 1.05);
    crown.position.set(0, 0.21, -0.01);
    const curlL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), hairMat);
    curlL.position.set(-0.16, 0.23, 0.28);
    const curlM = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), hairMat);
    curlM.position.set(0.02, 0.25, 0.3);
    const curlR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), hairMat);
    curlR.position.set(0.19, 0.22, 0.27);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.34), hairMat);
    sideL.position.set(-0.34, 0.04, -0.03);
    const sideR = sideL.clone();
    sideR.position.x = 0.34;
    headGroup.add(crown, curlL, curlM, curlR, sideL, sideR);
  } else if (spec.hairStyle === 'bara-auburn-long') {
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.88, 12), hairMat);
    back.position.set(0, -0.18, -0.1);
    const waveL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.84, 8), hairMat);
    waveL.position.set(-0.34, -0.19, 0.1);
    const waveR = waveL.clone();
    waveR.position.x = 0.34;
    const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.15, 0.14), hairMat);
    bangL.position.set(-0.15, 0.19, 0.3);
    bangL.rotation.z = 0.28;
    const bangR = bangL.clone();
    bangR.position.x = 0.15;
    bangR.rotation.z = -0.28;
    headGroup.add(back, waveL, waveR, bangL, bangR);
  } else if (spec.hairStyle === 'tashi-short-dark') {
    const back = new THREE.Mesh(new THREE.SphereGeometry(0.375, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    back.rotation.x = -0.45;
    back.position.set(0, 0.08, -0.06);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.36), hairMat);
    sideL.position.set(-0.34, 0.05, -0.03);
    const sideR = sideL.clone();
    sideR.position.x = 0.34;
    headGroup.add(back, sideL, sideR);
  } else if (spec.hairStyle === 'kristi-long-chestnut') {
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.02, 0.24), hairMat);
    back.position.set(0, -0.18, -0.26);
    const sideL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.96, 8), hairMat);
    sideL.position.set(-0.34, -0.22, 0.08);
    sideL.rotation.z = 0.06;
    const sideR = sideL.clone();
    sideR.position.x = 0.34;
    sideR.rotation.z = -0.06;
    const crownL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.18), hairMat);
    crownL.position.set(-0.18, 0.2, 0.27);
    crownL.rotation.z = 0.24;
    const crownR = crownL.clone();
    crownR.position.x = 0.18;
    crownR.rotation.z = -0.24;
    headGroup.add(back, sideL, sideR, crownL, crownR);
  }

  // Facial hair (Kuba mustache, Tashi full beard + mustache)
  if (spec.mustache) {
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.062, 0.065), hairMat);
    stache.position.set(0, -0.078, 0.352);
    headGroup.add(stache);
  }
  if (spec.beard) {
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48), hairMat);
    beard.scale.set(1.06, 0.92, 0.92);
    beard.position.set(0, -0.07, 0.07);
    headGroup.add(beard);
  }

  // Glasses (Jirka rectangular dark, Kuba round wire, Bára thin translucent cat-eye)
  if (spec.glasses !== 'none') {
    const glassColor = spec.glasses === 'cateye-clear' ? 0xdce2ea : 0x22252b;
    const frameMat = new THREE.MeshStandardMaterial({ color: glassColor, roughness: 0.38, metalness: 0.45 });
    const rimGeo =
      spec.glasses === 'round-wire'
        ? new THREE.TorusGeometry(0.092, 0.016, 6, 16)
        : spec.glasses === 'cateye-clear'
          ? new THREE.TorusGeometry(0.095, 0.015, 6, 14)
          : new THREE.BoxGeometry(0.185, 0.125, 0.025);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xdceeff,
      transparent: true,
      opacity: 0.22,
      roughness: 0.12,
      metalness: 0.3,
    });
    if (spec.glasses === 'rect-dark') {
      const makeRectRim = (ox: number) => {
        const g = new THREE.Group();
        g.position.set(ox, 0.055, 0.36);
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.024, 0.03), frameMat);
        top.position.y = 0.056;
        const bot = top.clone();
        bot.position.y = -0.056;
        const out = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.135, 0.03), frameMat);
        out.position.x = ox < 0 ? -0.088 : 0.088;
        const inn = out.clone();
        inn.position.x = ox < 0 ? 0.088 : -0.088;
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), lensMat);
        g.add(top, bot, out, inn, lens);
        return g;
      };
      headGroup.add(makeRectRim(-0.128), makeRectRim(0.128));
    } else {
      const rimL = new THREE.Mesh(rimGeo, frameMat);
      rimL.position.set(-0.128, 0.055, 0.358);
      const rimR = new THREE.Mesh(rimGeo, frameMat);
      rimR.position.set(0.128, 0.055, 0.358);
      headGroup.add(rimL, rimR);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.024), frameMat);
    bridge.position.set(0, 0.062, 0.362);
    headGroup.add(bridge);
  }

  // Classic red Christmas Santa hat perched neatly above forehead so face/hair remain clearly visible
  const hatCuff = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.082, 8, 18), furMat);
  hatCuff.rotation.x = Math.PI / 2 - 0.12;
  hatCuff.position.set(0, 0.27, -0.03);
  headGroup.add(hatCuff);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.56, 14), santaHatMat);
  hatCone.position.set(0.03, 0.5, -0.09);
  hatCone.rotation.set(-0.34, 0, -0.18);
  hatCone.castShadow = true;
  headGroup.add(hatCone);

  const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), furMat);
  pomPom.position.set(0.12, 0.72, -0.22);
  headGroup.add(pomPom);

  return headGroup;
}

/**
 * Build a charming stylized Prague winter explorer dressed in festive Christmas coat + Santa hat,
 * pivoted cleanly at bottom-center (y = 0) with identical height across all 7 playable characters.
 */
export function createPlayerCharacter(
  contactShadowTex: THREE.Texture,
  warmGlowTex: THREE.Texture,
  characterId: CharacterId = 'jirka',
): PlayerRig {
  const spec = getCharacterById(characterId);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Materials matching chosen character's festive Christmas coat & scarf
  const coatMat = new THREE.MeshStandardMaterial({ color: spec.coatColor, roughness: 0.86, metalness: 0.02 });
  const furMat = new THREE.MeshStandardMaterial({ color: 0xefe7da, roughness: 0.94, metalness: 0.0 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: spec.scarfColor, roughness: 0.88, metalness: 0.0 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2c3442, roughness: 0.85, metalness: 0.0 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x3b281f, roughness: 0.58, metalness: 0.08 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xc99c49, roughness: 0.28, metalness: 0.85 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe8a3,
    emissive: 0xffb84d,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  // Soft contact shadow grounded flush
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 20),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
    }),
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  // Subtle warm ground halo around the player from the handheld lantern
  const groundHalo = new THREE.Mesh(
    new THREE.CircleGeometry(4.2, 24),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.48,
    }),
  );
  groundHalo.rotation.x = -Math.PI / 2;
  groundHalo.position.y = 0.045;
  root.add(groundHalo);

  // Legs + winter boots
  const makeLeg = (xOffset: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(xOffset, 0.72, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.56, 8), pantsMat);
    thigh.position.y = -0.26;
    thigh.castShadow = true;
    leg.add(thigh);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.38), bootMat);
    boot.position.set(0, -0.62, 0.06);
    boot.castShadow = true;
    leg.add(boot);
    return leg;
  };
  const leftLeg = makeLeg(-0.22);
  const rightLeg = makeLeg(0.22);
  body.add(leftLeg, rightLeg);

  // Flared winter coat (primary silhouette)
  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.54, 1.08, 12), coatMat);
  coat.position.y = 1.12;
  coat.castShadow = true;
  body.add(coat);

  // Fur trim hem & collar
  const hemTrim = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.075, 8, 16), furMat);
  hemTrim.rotation.x = Math.PI / 2;
  hemTrim.position.y = 0.62;
  body.add(hemTrim);

  // Cozy knitted scarf around neck + swaying tail
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 8, 16), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.66;
  body.add(scarfRing);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.07), scarfMat);
  scarfTail.position.set(-0.26, 1.44, -0.34);
  scarfTail.rotation.x = 0.28;
  body.add(scarfTail);

  // Recognizable head, hairstyle, glasses, facial hair, smile & festive Santa hat
  const headGroup = buildCharacterHeadAndHat(spec);
  headGroup.position.y = 2.02;
  body.add(headGroup);

  // Arms + mittens (with rounded shoulder cap so sleeves blend cleanly)
  const makeArm = (xOffset: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(xOffset, 1.5, 0);
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), coatMat);
    arm.add(shoulder);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.56, 8), coatMat);
    sleeve.position.y = -0.27;
    sleeve.rotation.z = xOffset < 0 ? 0.16 : -0.16;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), scarfMat);
    mitten.position.set(xOffset < 0 ? -0.06 : 0.06, -0.56, 0.02);
    arm.add(mitten);
    return arm;
  };
  const leftArm = makeArm(-0.48);
  const rightArm = makeArm(0.48);
  body.add(leftArm, rightArm);

  // Miniature brass Christmas hand lantern held forward in right hand
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0.08, -0.62, 0.24);
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.06, 6), brassMat);
  lBase.position.y = -0.15;
  const lCore = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.2, 6), bulbMat);
  const lTop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.12, 6), brassMat);
  lTop.position.y = 0.15;
  lanternGroup.add(lBase, lCore, lTop);
  rightArm.add(lanternGroup);

  const lanternGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffcf75,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  lanternGlow.position.set(0, 0, 0);
  lanternGroup.add(lanternGlow);

  // World-space floating directional arrow orbiting around the hero toward the next quest
  const compassArrow = new THREE.Group();
  compassArrow.position.y = 0.26;
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, 0.72);
  arrowShape.lineTo(0.42, -0.15);
  arrowShape.lineTo(0.14, -0.02);
  arrowShape.lineTo(0.14, -0.42);
  arrowShape.lineTo(-0.14, -0.42);
  arrowShape.lineTo(-0.14, -0.02);
  arrowShape.lineTo(-0.42, -0.15);
  arrowShape.closePath();

  const arrowGeo = new THREE.ExtrudeGeometry(arrowShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  arrowGeo.rotateX(Math.PI / 2);
  const arrowMesh = new THREE.Mesh(
    arrowGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffd56a,
      emissive: 0xffa82e,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.55,
    }),
  );
  arrowMesh.position.z = 2.15;
  compassArrow.add(arrowMesh);
  root.add(compassArrow);

  return {
    root,
    body,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    scarfTail,
    lanternGlow,
    compassArrow,
  };
}

export interface ChristmasTreeRig {
  group: THREE.Group;
  star: THREE.Mesh;
  starHalo: THREE.Mesh;
  bulbsMat: THREE.MeshStandardMaterial;
  beaconRing: THREE.Mesh;
  groundGlow: THREE.Mesh;
}

/** Tall hero Christmas tree in Havlíčkovy sady / Grébovka plaza. */
export function createChristmasTree(warmGlowTex: THREE.Texture): ChristmasTreeRig {
  const group = new THREE.Group();

  // Warm radiant ground glow beneath tree
  const groundGlow = new THREE.Mesh(
    new THREE.CircleGeometry(14, 32),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.62,
    }),
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.05;
  group.add(groundGlow);

  // Octagonal timber planter base with snow rim
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.88 });
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 1.0, 8), baseMat);
  planter.position.y = 0.5;
  planter.castShadow = true;
  planter.receiveShadow = true;
  group.add(planter);

  const snowCap = new THREE.Mesh(
    new THREE.CylinderGeometry(3.15, 3.15, 0.22, 8),
    new THREE.MeshStandardMaterial({ color: 0xe6effc, roughness: 0.92 }),
  );
  snowCap.position.y = 1.04;
  group.add(snowCap);

  // Sturdy trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.88, 3.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x452f21, roughness: 0.92 }),
  );
  trunk.position.y = 2.1;
  trunk.castShadow = true;
  group.add(trunk);

  // 5 lush spruce tiers with subtle snow frosting rings
  const tierColors = [0x1c4a35, 0x20533c, 0x245d42, 0x28674a, 0x2d7151];
  const tiers = [
    { y: 4.5, r: 4.8, h: 4.2 },
    { y: 7.1, r: 4.0, h: 3.9 },
    { y: 9.5, r: 3.15, h: 3.5 },
    { y: 11.7, r: 2.25, h: 3.0 },
    { y: 13.7, r: 1.35, h: 2.4 },
  ];

  const frostMat = new THREE.MeshStandardMaterial({ color: 0xdfe9f7, roughness: 0.9 });
  tiers.forEach((t, i) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(t.r, t.h, 11),
      new THREE.MeshStandardMaterial({ color: tierColors[i], roughness: 0.86, metalness: 0.02 }),
    );
    cone.position.y = t.y;
    cone.rotation.y = i * 0.45;
    cone.castShadow = true;
    group.add(cone);

    // Subtle snow skirt on each bough tier
    const snowRim = new THREE.Mesh(new THREE.TorusGeometry(t.r * 0.86, 0.16, 6, 11), frostMat);
    snowRim.rotation.x = Math.PI / 2;
    snowRim.position.y = t.y - t.h * 0.42;
    group.add(snowRim);
  });

  // Instanced festive ornaments & warm fairy-light bulbs
  const ornRed = new THREE.MeshStandardMaterial({ color: 0xd13239, roughness: 0.22, metalness: 0.65 });
  const ornGold = new THREE.MeshStandardMaterial({ color: 0xeab949, roughness: 0.2, metalness: 0.88 });
  const bulbsMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: 0xffb347,
    emissiveIntensity: 1.35,
    roughness: 0.25,
  });

  const ornGeo = new THREE.SphereGeometry(0.24, 8, 8);
  const bulbGeo = new THREE.SphereGeometry(0.14, 6, 6);

  const redInst = new THREE.InstancedMesh(ornGeo, ornRed, 28);
  const goldInst = new THREE.InstancedMesh(ornGeo, ornGold, 28);
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbsMat, 48);

  const dummy = new THREE.Object3D();
  let ri = 0;
  let gi = 0;
  let bi = 0;
  tiers.forEach((t, ti) => {
    const count = 11 - ti * 2;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + ti * 0.7;
      const rad = t.r * 0.76;
      dummy.position.set(Math.cos(a) * rad, t.y - t.h * 0.34, Math.sin(a) * rad);
      dummy.scale.setScalar(0.9 + (k % 3) * 0.14);
      dummy.updateMatrix();
      if (k % 2 === 0 && ri < 28) redInst.setMatrixAt(ri++, dummy.matrix);
      else if (gi < 28) goldInst.setMatrixAt(gi++, dummy.matrix);
    }
    const bCount = 12 - ti;
    for (let k = 0; k < bCount && bi < 48; k++) {
      const a = (k / bCount) * Math.PI * 2 + ti * 0.3;
      const hFrac = 0.2 + ((k % 3) * 0.2);
      const rad = t.r * (0.94 - hFrac * 0.52);
      dummy.position.set(Math.cos(a) * rad, t.y - t.h * (0.45 - hFrac), Math.sin(a) * rad);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(bi++, dummy.matrix);
    }
  });
  redInst.count = ri;
  goldInst.count = gi;
  bulbInst.count = bi;
  redInst.instanceMatrix.needsUpdate = true;
  goldInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  redInst.computeBoundingSphere();
  goldInst.computeBoundingSphere();
  bulbInst.computeBoundingSphere();
  group.add(redInst, goldInst, bulbInst);

  // Extruded 5-pointed Bethlehem star on top
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 1.05 : 0.44;
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  starGeo.center();

  const star = new THREE.Mesh(
    starGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffd76a,
      emissive: 0xffa72b,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.85,
    }),
  );
  star.position.y = 15.6;
  group.add(star);

  const starHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  );
  starHalo.position.y = 15.6;
  group.add(starHalo);

  // Ground beacon ring indicating interaction area
  const beaconRing = new THREE.Mesh(
    new THREE.RingGeometry(4.6, 5.15, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffd268,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beaconRing.rotation.x = -Math.PI / 2;
  beaconRing.position.y = 0.06;
  group.add(beaconRing);

  return { group, star, starHalo, bulbsMat, beaconRing, groundGlow };
}

/** Cozy Prague wooden Christmas market stall (svařák / trdelník) with warm glowing counter & snowy roof. */
export function createMarketStall(warmGlowTex: THREE.Texture, awningColor = 0xa82d32): THREE.Group {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5f3e26, roughness: 0.88 });
  const awningMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.8 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0x8ea4c2, roughness: 0.92 });
  const counterGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe09c,
    emissive: 0xffaa42,
    emissiveIntensity: 1.5,
    roughness: 0.4,
  });

  // Ground light pool
  const pool = new THREE.Mesh(
    new THREE.CircleGeometry(5.5, 20),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.48,
    }),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = 0.05;
  g.add(pool);

  // Base counter body
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.35, 2.2), woodMat);
  base.position.y = 0.675;
  base.castShadow = true;
  g.add(base);

  // Back wall
  const back = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.7, 0.25), woodMat);
  back.position.set(0, 1.35, -0.98);
  g.add(back);

  // Warm interior glow panel
  const glowPanel = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.25), counterGlowMat);
  glowPanel.position.set(0, 1.98, -0.82);
  g.add(glowPanel);

  // Corner timber posts
  const postGeo = new THREE.BoxGeometry(0.18, 2.8, 0.18);
  for (const px of [-1.75, 1.75]) {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(px, 1.4, 0.95);
    g.add(post);
  }

  // Slanted striped awning roof + snow layer
  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.18, 3.0), awningMat);
  roof.position.set(0, 2.95, 0.1);
  roof.rotation.x = 0.24;
  g.add(roof);

  const snow = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 2.8), snowMat);
  snow.position.set(0, 3.08, 0.1);
  snow.rotation.x = 0.24;
  g.add(snow);

  // Hanging brass bulb under awning
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe296 }),
  );
  bulb.position.set(0, 2.58, 0.85);
  g.add(bulb);

  return g;
}

export interface GiftRig {
  group: THREE.Group;
  boxGroup: THREE.Group;
  beacon: THREE.Mesh;
}

export function createGiftMesh(
  colorHex: number,
  contactShadowTex: THREE.Texture,
  warmGlowTex: THREE.Texture,
): GiftRig {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.3, 18),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  group.add(shadow);

  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 20),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.5,
    }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.04;
  group.add(glow);

  const boxGroup = new THREE.Group();
  boxGroup.position.y = 0.85;
  group.add(boxGroup);

  const wrapMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45, metalness: 0.08 });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0xffd670,
    emissive: 0x5c3a0a,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.72,
  });

  const cube = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.1, 1.25), wrapMat);
  cube.castShadow = true;
  boxGroup.add(cube);

  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.26, 1.38), wrapMat);
  lid.position.y = 0.48;
  boxGroup.add(lid);

  const rib1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.22, 0.2), ribbonMat);
  rib1.position.y = 0.04;
  const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.22, 1.42), ribbonMat);
  rib2.position.y = 0.04;
  boxGroup.add(rib1, rib2);

  // Festive double ribbon bow on lid
  const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 12), ribbonMat);
  bowL.position.set(-0.22, 0.72, 0);
  bowL.rotation.z = 0.4;
  const bowR = bowL.clone();
  bowR.position.x = 0.22;
  bowR.rotation.z = -0.4;
  boxGroup.add(bowL, bowR);

  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(1.55, 1.85, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffdf7a,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beacon.rotation.x = -Math.PI / 2;
  beacon.position.y = 0.06;
  group.add(beacon);

  return { group, boxGroup, beacon };
}

export interface QuestLanternRig {
  group: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  halo: THREE.Mesh;
  groundGlow: THREE.Mesh;
  beacon: THREE.Mesh;
}

/** Interactive Prague wrought-iron Christmas lantern quest node. */
export function createQuestLanternMesh(warmGlowTex: THREE.Texture): QuestLanternRig {
  const group = new THREE.Group();
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.42, metalness: 0.78 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x626b78, roughness: 0.85 });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 0.9, 8), stoneMat);
  plinth.position.y = 0.45;
  plinth.castShadow = true;
  group.add(plinth);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 4.4, 8), ironMat);
  pole.position.y = 2.9;
  pole.castShadow = true;
  group.add(pole);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 6, 12), ironMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 4.85;
  group.add(collar);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x7a8ca6,
    emissive: 0x22334a,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });
  const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.95, 6), coreMat);
  lanternBody.position.y = 5.4;
  group.add(lanternBody);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.62, 6), ironMat);
  cap.position.y = 6.12;
  group.add(cap);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffc864,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.y = 5.4;
  group.add(halo);

  const groundGlow = new THREE.Mesh(
    new THREE.CircleGeometry(7.2, 24),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.0,
    }),
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.y = 0.045;
  group.add(groundGlow);

  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(1.75, 2.05, 28),
    new THREE.MeshBasicMaterial({
      color: 0x9ec4ff,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beacon.rotation.x = -Math.PI / 2;
  beacon.position.y = 0.06;
  group.add(beacon);

  return { group, coreMat, halo, groundGlow, beacon };
}

export interface MiaRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  tailPivot: THREE.Group;
  beacon: THREE.Mesh;
}

/** Playable quest dog Mia: small fox-red Jack Russell terrier with an upward-curled piglet tail. */
export function createMiaDogMesh(
  contactShadowTex?: THREE.Texture,
  warmGlowTex?: THREE.Texture,
): MiaRig {
  const group = new THREE.Group();

  if (contactShadowTex) {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 18),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    group.add(shadow);
  }

  if (warmGlowTex) {
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(2.5, 20),
      new THREE.MeshBasicMaterial({
        map: warmGlowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        opacity: 0.52,
      }),
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.04;
    group.add(glow);
  }

  const beacon = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 1.82, 28),
    new THREE.MeshBasicMaterial({
      color: 0xffa652,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  beacon.rotation.x = -Math.PI / 2;
  beacon.position.y = 0.06;
  group.add(beacon);

  const bodyGroup = new THREE.Group();
  bodyGroup.scale.setScalar(1.32); // Slightly heroic silhouette so she reads clearly in snowy Grébovka
  group.add(bodyGroup);

  const foxRedMat = new THREE.MeshStandardMaterial({ color: 0xc85520, roughness: 0.72, metalness: 0.02 });
  const foxLightMat = new THREE.MeshStandardMaterial({ color: 0xd9682e, roughness: 0.7, metalness: 0.02 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1817, roughness: 0.35 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xb92f32, roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd66e, metalness: 0.8, roughness: 0.25 });

  // Torso (slim athletic solid fox-red build, no white spots)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.78), foxRedMat);
  torso.position.set(0, 0.56, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.18), foxLightMat);
  chest.position.set(0, 0.51, 0.36);
  bodyGroup.add(chest);

  // Neck + festive red collar & gold tag
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.26), foxLightMat);
  neck.position.set(0, 0.76, 0.32);
  neck.rotation.x = 0.28;
  bodyGroup.add(neck);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 6, 12), collarMat);
  collar.position.set(0, 0.76, 0.34);
  collar.rotation.x = Math.PI / 2 + 0.32;
  bodyGroup.add(collar);

  const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10), goldMat);
  tag.position.set(0, 0.65, 0.47);
  tag.rotation.x = Math.PI / 2;
  bodyGroup.add(tag);

  // Head (solid fox-red, no blaze)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.32, 0.34), foxRedMat);
  head.position.set(0, 0.94, 0.46);
  head.castShadow = true;
  bodyGroup.add(head);

  // Tapered pointed fox-like muzzle extending cleanly forward
  const muzzleGeo = new THREE.CylinderGeometry(0.062, 0.15, 0.32, 4);
  muzzleGeo.rotateX(Math.PI / 2);
  muzzleGeo.rotateZ(Math.PI / 4);
  const muzzle = new THREE.Mesh(muzzleGeo, foxLightMat);
  muzzle.position.set(0, 0.88, 0.74);
  muzzle.scale.set(1.0, 0.86, 1.0);
  muzzle.castShadow = true;
  bodyGroup.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), darkMat);
  nose.position.set(0, 0.895, 0.91);
  bodyGroup.add(nose);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), darkMat);
  eyeL.position.set(-0.1, 0.99, 0.625);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.1;
  bodyGroup.add(eyeL, eyeR);

  // Upright perked-up triangular fox-red ears pointing straight upward
  const earGeo = new THREE.ConeGeometry(0.092, 0.28, 3);
  earGeo.scale(1.0, 1.0, 0.58);
  const earInnerGeo = new THREE.ConeGeometry(0.05, 0.17, 3);
  earInnerGeo.scale(1.0, 1.0, 0.35);
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0x9b3914, roughness: 0.85 });

  const earL = new THREE.Mesh(earGeo, foxRedMat);
  earL.position.set(-0.125, 1.21, 0.45);
  earL.rotation.set(0.08, 0.18, 0.16);
  earL.castShadow = true;
  const earInnerL = new THREE.Mesh(earInnerGeo, earInnerMat);
  earInnerL.position.set(-0.122, 1.19, 0.478);
  earInnerL.rotation.set(0.08, 0.18, 0.16);

  const earR = new THREE.Mesh(earGeo, foxRedMat);
  earR.position.set(0.125, 1.21, 0.45);
  earR.rotation.set(0.08, -0.18, -0.16);
  earR.castShadow = true;
  const earInnerR = new THREE.Mesh(earInnerGeo, earInnerMat);
  earInnerR.position.set(0.122, 1.19, 0.478);
  earInnerR.rotation.set(0.08, -0.18, -0.16);
  bodyGroup.add(earL, earInnerL, earR, earInnerR);

  // 4 slender solid fox-red legs + matching paws
  const legPositions: [number, number][] = [
    [-0.14, 0.27],
    [0.14, 0.27],
    [-0.14, -0.27],
    [0.14, -0.27],
  ];
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.11), foxLightMat);
    leg.position.set(lx, 0.23, lz);
    leg.castShadow = true;
    const paw = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.08, 0.14), foxRedMat);
    paw.position.set(lx, 0.04, lz + 0.02);
    bodyGroup.add(leg, paw);
  }

  // Upward-curled piglet-style tail (solid fox-red, spiraled loop pointing up)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.72, -0.37);
  bodyGroup.add(tailPivot);

  const tailStem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.052, 0.2, 8), foxRedMat);
  tailStem.position.set(0, 0.09, -0.04);
  tailStem.rotation.x = -0.38;
  tailPivot.add(tailStem);

  const tailCurl = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.036, 8, 16, Math.PI * 1.65), foxLightMat);
  tailCurl.position.set(0, 0.27, -0.09);
  tailCurl.rotation.y = Math.PI / 2;
  tailCurl.rotation.z = -0.55;
  tailPivot.add(tailCurl);

  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.038, 7, 7), foxRedMat);
  tailTip.position.set(0, 0.32, 0.02);
  tailPivot.add(tailTip);

  return { group, bodyGroup, tailPivot, beacon };
}

/** Small green Czech Alzabox parcel locker with crisp header sign. */
export function createAlzaboxMesh(): THREE.Group {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x229936, roughness: 0.42, metalness: 0.22 });
  const darkGreenMat = new THREE.MeshStandardMaterial({ color: 0x156522, roughness: 0.55, metalness: 0.25 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0x0e4417, roughness: 0.7, metalness: 0.15 });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x12222c,
    emissive: 0x1a5a68,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.5,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef3fa, roughness: 0.92, metalness: 0.0 });

  // Grounded plinth base
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.68), darkGreenMat);
  base.position.y = 0.07;
  group.add(base);

  // Main locker body
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.56, 0.62), bodyMat);
  body.position.y = 0.92;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Top fascia header box housing "Alzabox" signage
  const header = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.36, 0.68), darkGreenMat);
  header.position.y = 1.88;
  header.castShadow = true;
  group.add(header);

  // Light winter snow cap resting strictly above top fascia (no Z-fighting)
  const snowCap = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.07, 0.64), snowMat);
  snowCap.position.y = 2.095;
  group.add(snowCap);

  // Crisp locker door grid seams on front face (z = 0.318 to avoid Z-fighting)
  const frontZ = 0.318;
  const colXs = [-0.66, -0.22, 0.22, 0.66];
  for (const cx of colXs) {
    const vLine = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.48, 0.015), seamMat);
    vLine.position.set(cx, 0.92, frontZ);
    group.add(vLine);
  }
  const rowYs = [0.46, 0.84, 1.22, 1.48];
  for (const ry of rowYs) {
    const hLine = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.02, 0.015), seamMat);
    hLine.position.set(0, ry, frontZ);
    group.add(hLine);
  }

  // Center touchscreen terminal recess
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.03), darkGreenMat);
  bezel.position.set(0, 1.12, frontZ + 0.006);
  group.add(bezel);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.018), screenMat);
  screen.position.set(0, 1.16, frontZ + 0.02);
  group.add(screen);

  // Canvas "Alzabox" fascia sign on front (and subtle back label)
  let signMat: THREE.MeshStandardMaterial;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1f9e34';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#9be33b';
      ctx.fillRect(0, 0, canvas.width, 8);
      ctx.fillRect(0, canvas.height - 8, canvas.width, 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 58px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Alzabox', canvas.width / 2, canvas.height / 2 + 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    signMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: 0x165e20,
      emissiveMap: tex,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
  } else {
    signMat = new THREE.MeshStandardMaterial({ color: 0x2fb344, roughness: 0.35 });
  }

  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 0.3), signMat);
  signFront.position.set(0, 1.88, 0.348);
  group.add(signFront);

  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(2.12, 0.3), signMat);
  signBack.position.set(0, 1.88, -0.348);
  signBack.rotation.y = Math.PI;
  group.add(signBack);

  return group;
}

export interface SeatedDinnerCharacterRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  eatingArm: THREE.Group;
}

/** Seated festive character reusing exact in-game head/hair/glasses/beard/Santa-hat for the Christmas Eve dinner cutscene. */
export function createSeatedDinnerCharacter(characterId: CharacterId): SeatedDinnerCharacterRig {
  const spec = getCharacterById(characterId);
  const root = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: spec.coatColor, roughness: 0.84 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: spec.scarfColor, roughness: 0.88 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2c3442, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: spec.skin, roughness: 0.66 });
  const forkMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e8, metalness: 0.82, roughness: 0.25 });

  // Torso seated on chair (chair seat ~y=0.52)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.72, 12), coatMat);
  torso.position.y = 0.88;
  torso.castShadow = true;
  root.add(torso);

  // Festive scarf collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 14), scarfMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.24;
  root.add(collar);

  // Seated lap thighs
  const lap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.48), pantsMat);
  lap.position.set(0, 0.56, 0.2);
  root.add(lap);

  // Left resting arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.37, 1.14, 0.05);
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.48, 8), coatMat);
  lSleeve.rotation.x = -0.85;
  lSleeve.position.set(0, -0.14, 0.18);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), skinMat);
  lHand.position.set(0, -0.26, 0.38);
  leftArm.add(lSleeve, lHand);
  root.add(leftArm);

  // Right animated eating arm holding a shiny fork
  const eatingArm = new THREE.Group();
  eatingArm.position.set(0.37, 1.14, 0.05);
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.48, 8), coatMat);
  rSleeve.rotation.x = -0.95;
  rSleeve.position.set(0, -0.12, 0.2);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), skinMat);
  rHand.position.set(0, -0.2, 0.42);
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6), forkMat);
  fork.rotation.x = Math.PI / 2 - 0.3;
  fork.position.set(-0.04, -0.16, 0.54);
  eatingArm.add(rSleeve, rHand, fork);
  root.add(eatingArm);

  // Exact matching recognizable head + hair + glasses + Santa hat
  const headGroup = buildCharacterHeadAndHat(spec);
  headGroup.position.set(0, 1.54, 0);
  root.add(headGroup);

  return { root, headGroup, eatingArm };
}

export interface ToddlerRig {
  root: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  headGroup: THREE.Group;
}

/** Cute 1-year-old boy with short black hair playing happily with Mia on the living-room rug. */
export function createToddlerBoy(): ToddlerRig {
  const root = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4cfb2, roughness: 0.65 });
  const cheekMat = new THREE.MeshStandardMaterial({ color: 0xe6958e, roughness: 0.72 });
  const blackHairMat = new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.75 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x171920, roughness: 0.22 });
  const jumperMat = new THREE.MeshStandardMaterial({ color: 0x35699e, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2a3345, roughness: 0.86 });
  const redStripeMat = new THREE.MeshStandardMaterial({ color: 0xc2383a, roughness: 0.8 });

  // Seated chubby toddler torso
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.38, 10), jumperMat);
  body.position.y = 0.25;
  body.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.032, 6, 12), redStripeMat);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = 0.24;
  root.add(body, stripe);

  // Little legs splayed forward sitting on rug
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.34, 8), pantsMat);
    leg.rotation.set(Math.PI / 2, 0, side * -0.45);
    leg.position.set(side * 0.14, 0.085, 0.18);
    const sock = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), redStripeMat);
    sock.position.set(side * 0.22, 0.08, 0.32);
    root.add(leg, sock);
  }

  // Waving joyful arms
  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.22, 0.36, 0.04);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.26, 8), jumperMat);
    sleeve.position.set(side * 0.08, 0.08, 0.08);
    sleeve.rotation.z = side * -0.8;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    hand.position.set(side * 0.17, 0.16, 0.14);
    arm.add(sleeve, hand);
    return arm;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);
  root.add(armL, armR);

  // Big cute toddler head with soft short BLACK hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.02);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.268, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), blackHairMat);
  hair.rotation.x = -0.35;
  hair.position.set(0, 0.04, -0.02);
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), blackHairMat);
  tuft.scale.set(1.3, 0.45, 0.9);
  tuft.position.set(0.03, 0.225, 0.085);
  headGroup.add(hair, tuft);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeL.position.set(-0.085, 0.02, 0.235);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.085;
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), cheekMat);
  cheekL.scale.set(1.2, 0.7, 0.5);
  cheekL.position.set(-0.145, -0.04, 0.21);
  const cheekR = cheekL.clone();
  cheekR.position.x = 0.145;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 10, Math.PI), redStripeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.075, 0.235);
  headGroup.add(eyeL, eyeR, cheekL, cheekR, smile);

  root.add(headGroup);
  return { root, armL, armR, headGroup };
}

export interface DinnerBeaconRig {
  group: THREE.Group;
  ring: THREE.Mesh;
  beam: THREE.Mesh;
  glow: THREE.Mesh;
}

/** Festive golden ground marker at Sámovka shown after all 5 initial quests are completed. */
export function createDinnerBeaconMesh(warmGlowTex: THREE.Texture): DinnerBeaconRig {
  const group = new THREE.Group();

  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(5.2, 28),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.78,
    }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.06;
  group.add(glow);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(2.4, 2.9, 36),
    new THREE.MeshBasicMaterial({
      color: 0xffe07d,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.09;
  group.add(ring);

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 2.1, 14, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffd76e,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  beam.position.y = 7.0;
  group.add(beam);

  return { group, ring, beam, glow };
}

export interface NpcRig {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
}

const _npcGeoCache: {
  leg?: THREE.CylinderGeometry;
  boot?: THREE.BoxGeometry;
  coat?: THREE.CylinderGeometry;
  scarf?: THREE.TorusGeometry;
  head?: THREE.SphereGeometry;
  hat?: THREE.SphereGeometry;
  pom?: THREE.SphereGeometry;
  arm?: THREE.CylinderGeometry;
  gift?: THREE.BoxGeometry;
  ribbonX?: THREE.BoxGeometry;
  ribbonZ?: THREE.BoxGeometry;
  bow?: THREE.OctahedronGeometry;
} = {};

/** Lightweight stylized Prague pedestrian (optionally carrying a wrapped Christmas gift). */
export function createNpcCharacter(
  coatColor: number,
  hatColor: number,
  scarfColor: number,
  giftColor: number | null,
): NpcRig {
  if (!_npcGeoCache.coat) {
    _npcGeoCache.leg = new THREE.CylinderGeometry(0.11, 0.095, 0.56, 6);
    _npcGeoCache.boot = new THREE.BoxGeometry(0.2, 0.16, 0.3);
    _npcGeoCache.coat = new THREE.CylinderGeometry(0.32, 0.44, 0.96, 8);
    _npcGeoCache.scarf = new THREE.TorusGeometry(0.3, 0.085, 6, 10);
    _npcGeoCache.head = new THREE.SphereGeometry(0.28, 9, 8);
    _npcGeoCache.hat = new THREE.SphereGeometry(0.29, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.56);
    _npcGeoCache.pom = new THREE.SphereGeometry(0.09, 6, 5);
    _npcGeoCache.arm = new THREE.CylinderGeometry(0.1, 0.085, 0.5, 6);
    _npcGeoCache.gift = new THREE.BoxGeometry(0.48, 0.42, 0.42);
    _npcGeoCache.ribbonX = new THREE.BoxGeometry(0.5, 0.44, 0.09);
    _npcGeoCache.ribbonZ = new THREE.BoxGeometry(0.09, 0.44, 0.44);
    _npcGeoCache.bow = new THREE.OctahedronGeometry(0.11, 0);
  }

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.86 });
  const hatMat = new THREE.MeshStandardMaterial({ color: hatColor, roughness: 0.9 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.88 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2ccb0, roughness: 0.7 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.8 });

  const makeLeg = (x: number): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.64, 0);
    const l = new THREE.Mesh(_npcGeoCache.leg, darkMat);
    l.position.y = -0.26;
    const b = new THREE.Mesh(_npcGeoCache.boot, darkMat);
    b.position.set(0, -0.56, 0.05);
    leg.add(l, b);
    return leg;
  };
  const leftLeg = makeLeg(-0.17);
  const rightLeg = makeLeg(0.17);
  body.add(leftLeg, rightLeg);

  const coat = new THREE.Mesh(_npcGeoCache.coat, coatMat);
  coat.position.y = 1.0;
  body.add(coat);

  const scarf = new THREE.Mesh(_npcGeoCache.scarf, scarfMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 1.46;
  body.add(scarf);

  const head = new THREE.Mesh(_npcGeoCache.head, skinMat);
  head.position.y = 1.76;
  body.add(head);

  const hat = new THREE.Mesh(_npcGeoCache.hat, hatMat);
  hat.position.y = 1.84;
  body.add(hat);

  const pom = new THREE.Mesh(_npcGeoCache.pom, scarfMat);
  pom.position.set(0, 2.16, -0.04);
  body.add(pom);

  const makeArm = (x: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(x, 1.32, 0);
    const s = new THREE.Mesh(_npcGeoCache.arm, coatMat);
    s.position.y = -0.24;
    arm.add(s);
    return arm;
  };
  const leftArm = makeArm(-0.38);
  const rightArm = makeArm(0.38);
  body.add(leftArm, rightArm);

  if (giftColor !== null) {
    // Raise arms forward holding a wrapped Christmas gift box!
    leftArm.rotation.x = -0.85;
    rightArm.rotation.x = -0.85;
    leftArm.rotation.z = -0.18;
    rightArm.rotation.z = 0.18;

    const giftGroup = new THREE.Group();
    giftGroup.position.set(0, 1.12, 0.44);
    const gMat = new THREE.MeshStandardMaterial({ color: giftColor, roughness: 0.42, metalness: 0.12 });
    const rMat = new THREE.MeshStandardMaterial({
      color: 0xffd268,
      emissive: 0xc98a20,
      emissiveIntensity: 0.28,
      roughness: 0.28,
      metalness: 0.55,
    });
    const box = new THREE.Mesh(_npcGeoCache.gift, gMat);
    const rx = new THREE.Mesh(_npcGeoCache.ribbonX, rMat);
    const rz = new THREE.Mesh(_npcGeoCache.ribbonZ, rMat);
    const bow = new THREE.Mesh(_npcGeoCache.bow, rMat);
    bow.position.y = 0.25;
    giftGroup.add(box, rx, rz, bow);
    body.add(giftGroup);
  }

  return { root, body, leftLeg, rightLeg, leftArm, rightArm };
}

export interface SquirrelRig {
  root: THREE.Group;
  body: THREE.Group;
  tail: THREE.Group;
}

const _sqGeoCache: {
  torso?: THREE.SphereGeometry;
  belly?: THREE.SphereGeometry;
  head?: THREE.SphereGeometry;
  ear?: THREE.ConeGeometry;
  eye?: THREE.SphereGeometry;
  tail1?: THREE.SphereGeometry;
  tail2?: THREE.SphereGeometry;
  tail3?: THREE.SphereGeometry;
} = {};

/** Adorable russet Grébovka squirrel (veverka) with tufted ears & fluffy S-curved tail. */
export function createSquirrel(): SquirrelRig {
  if (!_sqGeoCache.torso) {
    _sqGeoCache.torso = new THREE.SphereGeometry(0.24, 8, 7);
    _sqGeoCache.torso.scale(0.85, 0.9, 1.25);
    _sqGeoCache.belly = new THREE.SphereGeometry(0.16, 6, 6);
    _sqGeoCache.belly.scale(0.85, 0.85, 1.05);
    _sqGeoCache.head = new THREE.SphereGeometry(0.16, 8, 7);
    _sqGeoCache.ear = new THREE.ConeGeometry(0.055, 0.14, 5);
    _sqGeoCache.eye = new THREE.SphereGeometry(0.026, 5, 4);
    _sqGeoCache.tail1 = new THREE.SphereGeometry(0.16, 7, 6);
    _sqGeoCache.tail2 = new THREE.SphereGeometry(0.21, 7, 6);
    _sqGeoCache.tail3 = new THREE.SphereGeometry(0.16, 7, 6);
  }

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const furMat = new THREE.MeshStandardMaterial({ color: 0xa64e24, roughness: 0.9 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xbd5d2d, roughness: 0.94 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa8, roughness: 0.92 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x16161c, roughness: 0.2 });

  const torso = new THREE.Mesh(_sqGeoCache.torso, furMat);
  torso.position.set(0, 0.24, 0);
  body.add(torso);

  const belly = new THREE.Mesh(_sqGeoCache.belly, bellyMat);
  belly.position.set(0, 0.19, 0.08);
  body.add(belly);

  const head = new THREE.Mesh(_sqGeoCache.head, furMat);
  head.position.set(0, 0.42, 0.25);
  body.add(head);

  const earL = new THREE.Mesh(_sqGeoCache.ear, furMat);
  earL.position.set(-0.09, 0.58, 0.24);
  earL.rotation.z = 0.22;
  const earR = earL.clone();
  earR.position.x = 0.09;
  earR.rotation.z = -0.22;
  body.add(earL, earR);

  const eyeL = new THREE.Mesh(_sqGeoCache.eye, eyeMat);
  eyeL.position.set(-0.08, 0.45, 0.37);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  body.add(eyeL, eyeR);

  // Fluffy S-curved tail pivoted at rear hip so it bobs playfully while hopping
  const tail = new THREE.Group();
  tail.position.set(0, 0.28, -0.22);
  const t1 = new THREE.Mesh(_sqGeoCache.tail1, tailMat);
  t1.position.set(0, 0.1, -0.14);
  const t2 = new THREE.Mesh(_sqGeoCache.tail2, tailMat);
  t2.scale.set(0.95, 1.35, 0.9);
  t2.position.set(0, 0.36, -0.26);
  const t3 = new THREE.Mesh(_sqGeoCache.tail3, tailMat);
  t3.position.set(0, 0.62, -0.16);
  tail.add(t1, t2, t3);
  body.add(tail);

  return { root, body, tail };
}

export interface DogRig {
  root: THREE.Group;
  body: THREE.Group;
  tail: THREE.Mesh;
  legs: THREE.Mesh[];
}

const _dogGeoCache: {
  torso?: THREE.BoxGeometry;
  head?: THREE.BoxGeometry;
  snout?: THREE.BoxGeometry;
  ear?: THREE.BoxGeometry;
  collar?: THREE.BoxGeometry;
  leg?: THREE.BoxGeometry;
  tail?: THREE.BoxGeometry;
  eye?: THREE.SphereGeometry;
} = {};

/** Stylized low-poly winter dog accompanying Grébovka dog walkers. */
export function createDog(coatColor = 0x9c6e44, collarColor = 0xc93538): DogRig {
  if (!_dogGeoCache.torso) {
    _dogGeoCache.torso = new THREE.BoxGeometry(0.38, 0.36, 0.78);
    _dogGeoCache.head = new THREE.BoxGeometry(0.34, 0.3, 0.34);
    _dogGeoCache.snout = new THREE.BoxGeometry(0.18, 0.14, 0.2);
    _dogGeoCache.ear = new THREE.BoxGeometry(0.08, 0.2, 0.14);
    _dogGeoCache.collar = new THREE.BoxGeometry(0.38, 0.08, 0.1);
    _dogGeoCache.leg = new THREE.BoxGeometry(0.1, 0.32, 0.1);
    _dogGeoCache.tail = new THREE.BoxGeometry(0.08, 0.08, 0.34);
    _dogGeoCache.eye = new THREE.SphereGeometry(0.032, 5, 4);
  }

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const furMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.9 });
  const earMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(coatColor).multiplyScalar(0.72),
    roughness: 0.92,
  });
  const collarMat = new THREE.MeshStandardMaterial({ color: collarColor, roughness: 0.55 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.35 });

  const torso = new THREE.Mesh(_dogGeoCache.torso, furMat);
  torso.position.set(0, 0.44, 0);
  torso.castShadow = true;
  body.add(torso);

  const head = new THREE.Mesh(_dogGeoCache.head, furMat);
  head.position.set(0, 0.66, 0.4);
  body.add(head);

  const snout = new THREE.Mesh(_dogGeoCache.snout, furMat);
  snout.position.set(0, 0.6, 0.62);
  body.add(snout);

  const nose = new THREE.Mesh(_dogGeoCache.eye, darkMat);
  nose.position.set(0, 0.63, 0.72);
  body.add(nose);

  const earL = new THREE.Mesh(_dogGeoCache.ear, earMat);
  earL.position.set(-0.19, 0.64, 0.38);
  earL.rotation.z = 0.25;
  const earR = earL.clone();
  earR.position.x = 0.19;
  earR.rotation.z = -0.25;
  body.add(earL, earR);

  const eyeL = new THREE.Mesh(_dogGeoCache.eye, darkMat);
  eyeL.position.set(-0.09, 0.71, 0.56);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  body.add(eyeL, eyeR);

  const collar = new THREE.Mesh(_dogGeoCache.collar, collarMat);
  collar.position.set(0, 0.56, 0.3);
  body.add(collar);

  const tail = new THREE.Mesh(_dogGeoCache.tail, furMat);
  tail.position.set(0, 0.58, -0.46);
  tail.rotation.x = 0.65;
  body.add(tail);

  const legs: THREE.Mesh[] = [];
  const legOffsets: [number, number][] = [
    [-0.12, 0.26],
    [0.12, 0.26],
    [-0.12, -0.26],
    [0.12, -0.26],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(_dogGeoCache.leg, furMat);
    leg.position.set(lx, 0.16, lz);
    body.add(leg);
    legs.push(leg);
  }

  return { root, body, tail, legs };
}

export interface CarRig {
  root: THREE.Group;
  wheels: THREE.Mesh[];
  brakeMat: THREE.MeshStandardMaterial;
}

const _carGeoCache: {
  chassis?: THREE.BoxGeometry;
  cabin?: THREE.BoxGeometry;
  snowRoof?: THREE.BoxGeometry;
  snowHood?: THREE.BoxGeometry;
  wheel?: THREE.CylinderGeometry;
  headlight?: THREE.BoxGeometry;
  taillight?: THREE.BoxGeometry;
  windshield?: THREE.BoxGeometry;
} = {};

/** Stylized low-poly winter Prague sedan with snowy roof, warm headlights, and flaring brake lights. */
export function createCar(bodyColor: number, warmGlowTex: THREE.Texture): CarRig {
  if (!_carGeoCache.chassis) {
    _carGeoCache.chassis = new THREE.BoxGeometry(1.96, 0.68, 4.35);
    _carGeoCache.cabin = new THREE.BoxGeometry(1.72, 0.62, 2.25);
    _carGeoCache.snowRoof = new THREE.BoxGeometry(1.56, 0.08, 1.98);
    _carGeoCache.snowHood = new THREE.BoxGeometry(1.76, 0.06, 0.92);
    _carGeoCache.wheel = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 10);
    _carGeoCache.wheel.rotateZ(Math.PI / 2);
    _carGeoCache.headlight = new THREE.BoxGeometry(0.34, 0.18, 0.08);
    _carGeoCache.taillight = new THREE.BoxGeometry(0.4, 0.16, 0.08);
    _carGeoCache.windshield = new THREE.BoxGeometry(1.62, 0.44, 2.3);
  }

  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.32 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x1a2638, roughness: 0.18, metalness: 0.72 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xb7c9df, roughness: 0.92 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e2128, roughness: 0.85 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xcc2929,
    emissive: 0xff2820,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });

  const chassis = new THREE.Mesh(_carGeoCache.chassis, bodyMat);
  chassis.position.set(0, 0.64, 0);
  chassis.castShadow = true;
  root.add(chassis);

  const cabin = new THREE.Mesh(_carGeoCache.cabin, bodyMat);
  cabin.position.set(0, 1.24, -0.2);
  cabin.castShadow = true;
  root.add(cabin);

  // Tinted cabin windows band
  const glass = new THREE.Mesh(_carGeoCache.windshield, glassMat);
  glass.position.set(0, 1.22, -0.2);
  root.add(glass);

  // Thin winter snow dusting on roof and rear deck
  const snowRoof = new THREE.Mesh(_carGeoCache.snowRoof, snowMat);
  snowRoof.position.set(0, 1.57, -0.2);
  root.add(snowRoof);

  const snowHood = new THREE.Mesh(_carGeoCache.snowHood, snowMat);
  snowHood.position.set(0, 1.0, 1.38);
  root.add(snowHood);

  // Headlights (+Z forward) & subtle additive road glow
  for (const hx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(_carGeoCache.headlight, headMat);
    hl.position.set(hx, 0.7, 2.18);
    root.add(hl);
  }
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 6.2),
    new THREE.MeshBasicMaterial({
      map: warmGlowTex,
      color: 0xffe8b0,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.34,
    }),
  );
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.14, 4.9);
  root.add(beam);

  // Brake / tail lights (-Z rear)
  for (const tx of [-0.62, 0.62]) {
    const tl = new THREE.Mesh(_carGeoCache.taillight, brakeMat);
    tl.position.set(tx, 0.72, -2.18);
    root.add(tl);
  }

  // 4 spinning wheels
  const wheels: THREE.Mesh[] = [];
  const wheelPos: [number, number][] = [
    [-0.94, 1.36],
    [0.94, 1.36],
    [-0.94, -1.36],
    [0.94, -1.36],
  ];
  for (const [wx, wz] of wheelPos) {
    const w = new THREE.Mesh(_carGeoCache.wheel, wheelMat);
    w.position.set(wx, 0.36, wz);
    root.add(w);
    wheels.push(w);
  }

  return { root, wheels, brakeMat };
}

/**
 * Architectural 3D replica inspired by ZŠ U Vršovického nádraží (Praha 10, 1930 Art-Deco / Constructivism
 * by architects Petrů, Martínek & Lhota).
 * Fitted cleanly to the real OSM footprint `osm-b-49728079` (17.1 m × 30.0 m) at 50.0667356, 14.4477346.
 */
export function createVrsovickaSchool(): THREE.Group {
  const g = new THREE.Group();

  // Authentic 1930s Prague 10 school materials
  const plasterMain = new THREE.MeshStandardMaterial({ color: 0xe6d4b3, roughness: 0.84 }); // warm cream-ochre
  const plasterTrim = new THREE.MeshStandardMaterial({ color: 0xd5c09b, roughness: 0.82 }); // sandstone pilasters/bands
  const graniteBase = new THREE.MeshStandardMaterial({ color: 0x525861, roughness: 0.92 }); // dark rusticated plinth
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0x3f4650, roughness: 0.86 });  // roof coping / metal trim
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x52402f, roughness: 0.48, metalness: 0.58 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0x99afc9, roughness: 0.92 });
  const windowGlow = new THREE.MeshStandardMaterial({
    color: 0xffdf99,
    emissive: 0xf4a846,
    emissiveIntensity: 0.92,
    roughness: 0.35,
  });
  const windowDark = new THREE.MeshStandardMaterial({
    color: 0x26354a,
    roughness: 0.25,
    metalness: 0.45,
  });
  const clockFaceMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8 });

  // Footprint dimensions (X = width east-west 15.8m, Z = length north-south 28.4m)
  const W = 15.6;
  const D = 28.2;
  const baseH = 1.5;
  const bodyH = 9.4;

  // 1. Deep granite foundation plinth extending well below terrain so it never floats on slopes
  const skirt = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 6.2, D + 0.5), graniteBase);
  skirt.position.set(0, baseH - 3.1, 0);
  skirt.receiveShadow = true;
  skirt.castShadow = true;
  g.add(skirt);

  // 2. Main two-pavilion school body (north wing & south wing joined into symmetrical Constructivist mass)
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(W, bodyH, D), plasterMain);
  mainBody.position.set(0, baseH + bodyH * 0.5, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  g.add(mainBody);

  // Slight projecting corner wing pavilions (mirroring the two-degree symmetrical layout)
  for (const endZ of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, bodyH + 0.3, 6.4), plasterMain);
    wing.position.set(0, baseH + (bodyH + 0.3) * 0.5, endZ * (D * 0.5 - 3.2));
    wing.castShadow = true;
    g.add(wing);

    const wingCornice = new THREE.Mesh(new THREE.BoxGeometry(W + 1.3, 0.42, 6.8), plasterTrim);
    wingCornice.position.set(0, baseH + bodyH + 0.45, endZ * (D * 0.5 - 3.2));
    g.add(wingCornice);

    const wingSnow = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 0.22, 6.1), snowMat);
    wingSnow.position.set(0, baseH + bodyH + 0.72, endZ * (D * 0.5 - 3.2));
    g.add(wingSnow);
  }

  // 3. Central stepped Art-Deco entrance avant-corps (rizalit) projecting slightly on both sides
  const rizalit = new THREE.Mesh(new THREE.BoxGeometry(W + 2.1, bodyH + 2.6, 8.2), plasterMain);
  rizalit.position.set(0, baseH + (bodyH + 2.6) * 0.5, 0);
  rizalit.castShadow = true;
  g.add(rizalit);

  // Stepped attic crown above central entrance (iconic 1930s silhouette)
  const attic = new THREE.Mesh(new THREE.BoxGeometry(W + 1.4, 1.5, 5.4), plasterTrim);
  attic.position.set(0, baseH + bodyH + 3.2, 0);
  g.add(attic);
  const atticSnow = new THREE.Mesh(new THREE.BoxGeometry(W + 1.2, 0.22, 5.2), snowMat);
  atticSnow.position.set(0, baseH + bodyH + 4.02, 0);
  g.add(atticSnow);

  // Horizontal string courses / cornices across entire facade
  for (const bandY of [baseH + 0.12, baseH + 3.15, baseH + 6.25, baseH + bodyH]) {
    const band = new THREE.Mesh(new THREE.BoxGeometry(W + 0.9, 0.28, D + 0.7), plasterTrim);
    band.position.set(0, bandY, 0);
    g.add(band);
  }

  // 4. Grand monumental entrance portals on East (+X) and West (-X) faces with bronze canopy, steps & clock
  for (const side of [1, -1]) {
    const faceX = side * ((W + 2.1) * 0.5);

    // Wide granite entrance steps
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 5.8), graniteBase);
    step1.position.set(faceX + side * 0.7, 0.22, 0);
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 4.8), graniteBase);
    step2.position.set(faceX + side * 0.45, 0.45, 0);
    g.add(step1, step2);

    // Warm lit vestibule glass doors
    const doors = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.8, 3.8), windowGlow);
    doors.position.set(faceX + side * 0.04, baseH + 1.25, 0);
    g.add(doors);

    // Bronze Constructivist entrance canopy + snow cap
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.22, 5.4), bronzeMat);
    canopy.position.set(faceX + side * 0.92, baseH + 2.85, 0);
    const canopySnow = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 5.2), snowMat);
    canopySnow.position.set(faceX + side * 0.92, baseH + 3.01, 0);
    g.add(canopy, canopySnow);

    // Tall vertical staircase window mullions above entrance
    for (const wz of [-1.45, 0, 1.45]) {
      const stairWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.8, 0.92), wz === 0 ? windowGlow : windowDark);
      stairWin.position.set(faceX + side * 0.04, baseH + 6.3, wz);
      g.add(stairWin);
    }

    // Art-Deco vertical pilasters flanking central bay
    for (const pz of [-3.4, -2.5, 2.5, 3.4]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, bodyH + 2.4, 0.48), plasterTrim);
      pilaster.position.set(faceX + side * 0.1, baseH + (bodyH + 2.4) * 0.5, pz);
      g.add(pilaster);
    }

    // Iconic glowing round school clock above central rizalit
    const clockRim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.22, 16), bronzeMat);
    clockRim.rotation.z = Math.PI / 2;
    clockRim.position.set(faceX + side * 0.08, baseH + bodyH + 1.35, 0);
    const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.26, 16), clockFaceMat);
    clockFace.rotation.z = Math.PI / 2;
    clockFace.position.set(faceX + side * 0.08, baseH + bodyH + 1.35, 0);
    g.add(clockRim, clockFace);
  }

  // 5. Rhythmic classroom horizontal window bands along East & West wings (mix of warm lit & twilight windows)
  const wingZCenters = [-11.8, -9.8, -7.8, -5.8, 5.8, 7.8, 9.8, 11.8];
  const floorYs = [baseH + 1.65, baseH + 4.75, baseH + 7.75];
  const winGeo = new THREE.BoxGeometry(0.18, 1.95, 1.32);

  for (const side of [1, -1]) {
    const wx = side * (W * 0.5 + 0.05);
    for (let f = 0; f < floorYs.length; f++) {
      for (let zi = 0; zi < wingZCenters.length; zi++) {
        const z = wingZCenters[zi];
        const isLit = (f * 7 + zi * 5 + (side > 0 ? 1 : 3)) % 3 !== 0;
        const win = new THREE.Mesh(winGeo, isLit ? windowGlow : windowDark);
        // Push out slightly on corner pavilions
        const extra = Math.abs(z) > 8.5 ? side * 0.42 : 0;
        win.position.set(wx + extra, floorYs[f], z);
        g.add(win);
      }
    }
  }

  // North & South gable end windows
  const endWinGeo = new THREE.BoxGeometry(1.5, 1.95, 0.18);
  for (const endZ of [-1, 1]) {
    const wz = endZ * (D * 0.5 + 0.06);
    for (let f = 0; f < floorYs.length; f++) {
      for (const xOff of [-4.6, -1.6, 1.6, 4.6]) {
        const isLit = (f + Math.abs(Math.round(xOff))) % 2 === 0;
        const win = new THREE.Mesh(endWinGeo, isLit ? windowGlow : windowDark);
        win.position.set(xOff, floorYs[f], wz);
        g.add(win);
      }
    }
  }

  // 6. Roof parapet cap, flat roof snow blanket, and two Constructivist skylight monitors
  const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.36, D - 0.2), parapetMat);
  roofDeck.position.set(0, baseH + bodyH + 0.15, 0);
  g.add(roofDeck);
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(W - 0.8, 0.22, D - 0.8), snowMat);
  roofSnow.position.set(0, baseH + bodyH + 0.38, 0);
  g.add(roofSnow);

  for (const sz of [-7.8, 7.8]) {
    const sky = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 6.2), parapetMat);
    sky.position.set(0, baseH + bodyH + 0.8, sz);
    const skyGlass = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 5.8), windowGlow);
    skyGlass.position.set(0, baseH + bodyH + 0.65, sz);
    const skySnow = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.14, 6.3), snowMat);
    skySnow.position.set(0, baseH + bodyH + 1.3, sz);
    g.add(sky, skyGlass, skySnow);
  }

  // Festive golden Christmas star crowning the front entrance canopy
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshBasicMaterial({ color: 0xffdf7a }),
  );
  star.position.set((W + 2.1) * 0.5 + 1.05, baseH + 3.6, 0);
  g.add(star);

  return g;
}


