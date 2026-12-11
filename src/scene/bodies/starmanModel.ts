/**
 * User-supplied procedural Starman and Tesla Roadster model.
 * Units are metres. The car faces +X with +Y up and the origin at ground level.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
const Y_AXIS = v(0, 1, 0);
const Z_AXIS = v(0, 0, 1);

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

/** Capsule stretched between two points. `flatten` squashes it along its local Z. */
function limb(
  parent: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  material: THREE.Material,
  flatten = 1,
): THREE.Mesh {
  const d = b.clone().sub(a);
  const len = d.length();
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(len - 2 * radius, 0.001), 8, 20),
    material,
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(Y_AXIS, d.normalize());
  mesh.scale.set(1, 1, flatten);
  parent.add(mesh);
  return mesh;
}

/** Short cylinder centred on `at`, axis pointing along `dir`. */
function band(
  parent: THREE.Object3D,
  at: THREE.Vector3,
  dir: THREE.Vector3,
  radius: number,
  height: number,
  material: THREE.Material,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 28), material);
  mesh.position.copy(at);
  mesh.quaternion.setFromUnitVectors(Y_AXIS, dir.clone().normalize());
  parent.add(mesh);
  return mesh;
}

const AXLE_X = 1.17
const WHEEL_Z = 0.82
const DRIVER_Z = -0.42

type BodySection = { x: number; width: number; shoulder: number; crown: number }

// Longitudinal sections from rear bumper to nose, in metres.
const bodySections: BodySection[] = [
  { x: -2.01, width: 0.69, shoulder: 0.55, crown: 0.58 },
  { x: -1.94, width: 0.81, shoulder: 0.68, crown: 0.72 },
  { x: -1.77, width: 0.88, shoulder: 0.81, crown: 0.87 },
  { x: -1.48, width: 0.943, shoulder: 0.88, crown: 0.93 },
  { x: -1.17, width: 0.954, shoulder: 0.89, crown: 0.94 },
  { x: -0.81, width: 0.92, shoulder: 0.88, crown: 0.94 },
  { x: -0.42, width: 0.88, shoulder: 0.85, crown: 0.88 },
  { x: 0.15, width: 0.865, shoulder: 0.87, crown: 0.9 },
  { x: 0.78, width: 0.92, shoulder: 0.88, crown: 0.93 },
  { x: 1.17, width: 0.95, shoulder: 0.85, crown: 0.89 },
  { x: 1.44, width: 0.928, shoulder: 0.79, crown: 0.84 },
  { x: 1.71, width: 0.86, shoulder: 0.72, crown: 0.76 },
  { x: 1.91, width: 0.77, shoulder: 0.63, crown: 0.68 },
  { x: 2.01, width: 0.66, shoulder: 0.54, crown: 0.57 },
]

function bodyRows() {
  const rows: BodySection[] = []
  for (let i = 1; i < bodySections.length; i++) {
    const start = bodySections[i - 1]
    const end = bodySections[i]
    for (let step = 0; step < 10; step++) {
      const t = step / 10
      rows.push({
        x: THREE.MathUtils.lerp(start.x, end.x, t),
        width: THREE.MathUtils.lerp(start.width, end.width, t),
        shoulder: THREE.MathUtils.lerp(start.shoulder, end.shoulder, t),
        crown: THREE.MathUtils.lerp(start.crown, end.crown, t),
      })
    }
  }
  return [...rows, bodySections[bodySections.length - 1]]
}

function panelGeometry(rows: THREE.Vector3[][], reverse = false) {
  const positions = rows.flatMap(row => row.flatMap(point => point.toArray()))
  const indices: number[] = []
  const stride = rows[0].length
  for (let row = 1; row < rows.length; row++) {
    for (let column = 1; column < stride; column++) {
      const a = (row - 1) * stride + column - 1
      const b = a + 1
      const c = a + stride
      const d = c + 1
      indices.push(...(reverse ? [a, c, b, b, c, d] : [a, b, c, b, d, c]))
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function addBodyPanels(car: THREE.Group, paint: THREE.Material) {
  const rows = bodyRows()
  const addPanel = (points: THREE.Vector3[][], reverse = false) => {
    car.add(new THREE.Mesh(panelGeometry(points, reverse), paint))
  }
  const top = ({ x, width, shoulder, crown }: BodySection, z: number) =>
    v(x, shoulder + (crown - shoulder) * (1 - (z / width) ** 2), z)
  const crossSection = (row: BodySection, start: number, end: number) =>
    Array.from({ length: 13 }, (_, i) => top(row, THREE.MathUtils.lerp(start, end, i / 12)))

  const rear = rows.filter(row => row.x <= -0.81)
  const front = rows.filter(row => row.x >= 0.78)
  const cabin = rows.filter(row => row.x >= -0.81 && row.x <= 0.78)
  for (const deck of [rear, front]) {
    addPanel(deck.map(row => crossSection(row, -row.width, row.width)))
  }

  // Keep the cockpit open while closing its sills and the arch above each tire.
  addPanel(cabin.map(row => crossSection(row, -row.width, -0.74)))
  addPanel(cabin.map(row => crossSection(row, 0.74, row.width)))
  for (const side of [-1, 1]) {
    addPanel(rows.map(({ x, width, shoulder }) => {
      const axleDistance = Math.min(Math.abs(x - AXLE_X), Math.abs(x + AXLE_X))
      const arch = Math.sqrt(Math.max(0, 0.375 ** 2 - axleDistance ** 2))
      const lower = arch > 0 ? 0.33 + arch : 0.22
      return [
        v(x, shoulder, side * width),
        v(x, THREE.MathUtils.lerp(shoulder, lower, 0.38), side * (width + 0.012)),
        v(x, lower, side * (width - 0.025)),
      ]
    }), side < 0)
  }

  for (const [row, reverse] of [[rows[0], true], [rows[rows.length - 1], false]] as const) {
    const edge = crossSection(row, -row.width, row.width)
    addPanel([edge, edge.map(point => v(row.x, 0.23, point.z * 0.94))], reverse)
  }
}

function createWheel(radius: number, rubber: THREE.Material, alloy: THREE.Material, dark: THREE.Material): THREE.Group {
  const w = new THREE.Group();
  const prof = [
    new THREE.Vector2(0.2, -0.11),
    new THREE.Vector2(radius - 0.1, -0.118),
    new THREE.Vector2(radius - 0.03, -0.1),
    new THREE.Vector2(radius, -0.06),
    new THREE.Vector2(radius, 0.06),
    new THREE.Vector2(radius - 0.03, 0.1),
    new THREE.Vector2(radius - 0.1, 0.118),
    new THREE.Vector2(0.2, 0.11),
  ];
  const tire = new THREE.LatheGeometry(prof, 64);
  tire.rotateX(Math.PI / 2);
  w.add(new THREE.Mesh(tire, rubber));

  const face = new THREE.CylinderGeometry(0.19, 0.19, 0.02, 40);
  face.rotateX(Math.PI / 2);
  const faceMesh = new THREE.Mesh(face, dark);
  faceMesh.position.z = 0.085;
  w.add(faceMesh);

  const spokeGeo = new THREE.BoxGeometry(0.16, 0.022, 0.03);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const spoke = new THREE.Mesh(spokeGeo, alloy);
    spoke.position.set(Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0.1);
    spoke.rotation.z = a;
    w.add(spoke);
  }
  const hub = new THREE.CylinderGeometry(0.045, 0.045, 0.05, 24);
  hub.rotateX(Math.PI / 2);
  const hubMesh = new THREE.Mesh(hub, alloy);
  hubMesh.position.z = 0.105;
  w.add(hubMesh);
  return w;
}

export function createRoadster(): THREE.Group {
  const car = new THREE.Group();
  car.name = "roadster";

  const paint = new THREE.MeshStandardMaterial({
    color: 0xbc1524,
    metalness: 0.36,
    roughness: 0.48,
  });
  const trim = new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.6, metalness: 0.2 });
  const carpet = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 1 });
  const leather = new THREE.MeshStandardMaterial({
    color: 0x1d1714,
    roughness: 0.55,
  });
  const alloy = new THREE.MeshStandardMaterial({ color: 0xc9ccd4, metalness: 0.68, roughness: 0.25 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.92 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x9fc4e8,
    transparent: true,
    opacity: 0.22,
    roughness: 0.05,
    metalness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const headlamp = new THREE.MeshPhysicalMaterial({
    color: 0xe8f0ff,
    roughness: 0.05,
    emissive: 0x6a7a99,
    emissiveIntensity: 0.4,
  });
  const taillamp = new THREE.MeshStandardMaterial({ color: 0x7a0508, emissive: 0xff1010, emissiveIntensity: 0.9, roughness: 0.3 });

  addBodyPanels(car, paint);

  // wheel-well liners (hide the see-through arch tunnel) and axles
  for (const ax of [-AXLE_X, AXLE_X]) {
    const liner = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 1.35), carpet);
    liner.position.set(ax, 0.45, 0);
    car.add(liner);
    band(car, v(ax, 0.33, 0), v(0, 0, 1), 0.03, 1.5, alloy);
  }
  // underbody
  const under = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 1.5), carpet);
  under.position.set(0, 0.24, 0);
  car.add(under);

  // wheels
  for (const x of [-AXLE_X, AXLE_X]) {
    const radius = x < 0 ? 0.335 : 0.325;
    for (const side of [1, -1]) {
      const wheel = createWheel(radius, rubber, alloy, trim);
      wheel.position.set(x, 0.33, WHEEL_Z * side);
      if (side < 0) wheel.scale.z = -1;
      car.add(wheel);
    }
  }

  // cockpit
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.03, 1.62), carpet);
  floor.position.set(0, 0.6, 0);
  car.add(floor);
  const console_ = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.14, 0.22, 3, 0.03), trim);
  console_.position.set(-0.05, 0.68, 0);
  car.add(console_);

  for (const z of [DRIVER_Z, -DRIVER_Z]) {
    const cushion = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.13, 0.5, 4, 0.05), leather);
    cushion.position.set(-0.4, 0.66, z);
    const back = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.55, 0.5, 4, 0.05), leather);
    back.position.set(-0.7, 0.95, z);
    back.rotation.z = 0.2;
    const head = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.18, 0.26, 3, 0.035), leather);
    head.position.set(-0.78, 1.3, z);
    head.rotation.z = 0.2;
    car.add(cushion, back, head);
  }

  // dashboard + "Don't Panic" screen
  const dash = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.24, 1.65, 4, 0.05), trim);
  dash.position.set(0.66, 0.84, 0);
  dash.rotation.z = -0.1;
  car.add(dash);
  // steering wheel
  const wheelCentre = v(0.1, 1.1, DRIVER_Z);
  const normal = v(-1, 0.5, 0).normalize();
  const sw = new THREE.Group();
  sw.position.copy(wheelCentre);
  sw.quaternion.setFromUnitVectors(Z_AXIS, normal);
  sw.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 16, 48), trim));
  for (const a of [0, Math.PI * 0.66, Math.PI * 1.34]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.022, 0.02), trim);
    spoke.position.set(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0);
    spoke.rotation.z = a;
    sw.add(spoke);
  }
  sw.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 24).rotateX(Math.PI / 2), alloy));
  car.add(sw);
  limb(car, wheelCentre.clone().add(v(0.03, -0.02, 0)), v(0.62, 0.86, DRIVER_Z), 0.03, trim);

  // windshield: glass + frame, tilted back by `tilt`
  const tilt = 0.7;
  const wsH = 0.4;
  const wsBase = v(0.78, 0.88, 0);
  const wsCentre = v(wsBase.x - Math.sin(tilt) * wsH * 0.5, wsBase.y + Math.cos(tilt) * wsH * 0.5, 0);
  const wsGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.58, wsH).rotateY(Math.PI / 2), glass);
  wsGlass.position.copy(wsCentre);
  wsGlass.rotation.z = tilt;
  car.add(wsGlass);
  for (const z of [-0.79, 0.79]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.03, wsH + 0.02, 0.03), trim);
    pillar.position.set(wsCentre.x, wsCentre.y, z);
    pillar.rotation.z = tilt;
    car.add(pillar);
  }
  const header = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 1.6), trim);
  header.position.set(wsBase.x - Math.sin(tilt) * wsH, wsBase.y + Math.cos(tilt) * wsH, 0);
  car.add(header);

  // mirrors
  for (const z of [-1, 1]) {
    limb(car, v(0.62, 1.0, z * 0.9), v(0.58, 1.07, z * 1.0), 0.012, trim);
    const m = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.08, 0.13, 3, 0.018), paint);
    m.position.set(0.56, 1.09, z * 1.06);
    car.add(m);
  }

  // lamps
  for (const z of [-1, 1]) {
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), headlamp);
    hl.scale.set(1.65, 0.25, 0.8);
    hl.position.set(1.73, 0.716, z * 0.69);
    hl.rotation.z = -0.32;
    car.add(hl);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.08, 0.34, 3, 0.02), taillamp);
    tl.position.set(-1.99, 0.68, z * 0.62);
    car.add(tl);
  }
  // front intake + plate recess
  const intake = new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.1, 0.62, 3, 0.02), trim);
  intake.position.set(2.0, 0.4, 0);
  car.add(intake);

  return car;
}

/* ------------------------------------------------------------------ */
/* Starman                                                             */
/* ------------------------------------------------------------------ */

export function createStarman(): THREE.Group {
  const g = new THREE.Group();
  g.name = "starman";
  const zd = DRIVER_Z;

  const suit = new THREE.MeshStandardMaterial({
    color: 0xf1f0eb,
    roughness: 0.82,
  });
  const shell = new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.54 });
  const visor = new THREE.MeshStandardMaterial({ color: 0x343c47, metalness: 0.25, roughness: 0.36 });
  const black = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.55, metalness: 0.2 });
  const glove = new THREE.MeshStandardMaterial({ color: 0x23242a, roughness: 0.7, bumpScale: 0.6 });
  const sole = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });

  // torso (leaning back with the seat) and pelvis
  const pelvis = v(-0.42, 0.86, zd);
  const shoulders = v(-0.52, 1.36, zd);
  limb(g, pelvis, shoulders, 0.19, suit, 1.25);
  limb(g, pelvis.clone().add(v(0, 0, -0.12)), pelvis.clone().add(v(0, 0, 0.12)), 0.15, suit);
  band(g, pelvis.clone().lerp(shoulders, 0.12), shoulders.clone().sub(pelvis), 0.2, 0.05, black); // belt
  const chest = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.16, 0.2, 3, 0.02), black);
  chest.position.set(-0.3, 1.2, zd);
  chest.rotation.z = 0.2;
  g.add(chest);

  // helmet
  const headC = v(-0.5, 1.66, zd);
  const helmet = new THREE.Group();
  helmet.position.copy(headC);
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.2, 56, 40), shell);
  hs.scale.set(1, 1.08, 0.96);
  const vz = new THREE.Mesh(new THREE.SphereGeometry(0.17, 56, 40), visor);
  vz.position.x = 0.09;
  vz.scale.set(0.78, 0.92, 0.98);
  helmet.add(hs, vz);
  g.add(helmet);
  band(g, v(-0.51, 1.46, zd), v(0.1, 1, 0), 0.115, 0.06, black); // neck ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 14, 36), suit);
  collar.position.set(-0.52, 1.41, zd);
  collar.rotation.set(Math.PI / 2, 0, 0.1);
  g.add(collar);

  // legs
  for (const dz of [-0.12, 0.12]) {
    const hip = v(-0.42, 0.86, zd + dz);
    const knee = v(0.02, 0.9, zd + dz);
    const ankle = v(0.34, 0.72, zd + dz);
    limb(g, hip, knee, 0.105, suit);
    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.105, 20, 14), suit);
    kneeJoint.position.copy(knee);
    g.add(kneeJoint);
    limb(g, knee, ankle, 0.085, suit);
    band(g, ankle.clone().lerp(knee, 0.12), knee.clone().sub(ankle), 0.09, 0.03, black);
    const boot = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.1, 0.12, 4, 0.04), suit);
    boot.position.set(0.46, 0.68, zd + dz);
    boot.rotation.z = 0.12;
    const bs = new THREE.Mesh(new RoundedBoxGeometry(0.31, 0.03, 0.125, 2, 0.012), sole);
    bs.position.set(0.46, 0.625, zd + dz);
    bs.rotation.z = 0.12;
    g.add(boot, bs);
  }

  const arm = (shoulder: THREE.Vector3, elbow: THREE.Vector3, hand: THREE.Vector3): void => {
    limb(g, shoulder, elbow, 0.07, suit);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), suit);
    joint.position.copy(elbow);
    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), suit);
    shoulderJoint.position.copy(shoulder);
    g.add(joint, shoulderJoint);
    limb(g, elbow, hand, 0.06, suit);
    const dir = hand.clone().sub(elbow).normalize();
    band(g, hand.clone().sub(dir.clone().multiplyScalar(0.03)), dir, 0.065, 0.035, black); // wrist ring
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), glove);
    palm.scale.set(1.5, 0.75, 1.1);
    palm.position.copy(hand).add(dir.clone().multiplyScalar(0.05));
    palm.quaternion.setFromUnitVectors(v(1, 0, 0), dir);
    g.add(palm);
    limb(g, hand.clone().add(dir.clone().multiplyScalar(0.07)), hand.clone().add(dir.clone().multiplyScalar(0.15)), 0.022, glove, 3);
  };
  // left arm resting on the door, right hand on the wheel
  arm(v(-0.5, 1.3, zd - 0.22), v(-0.34, 1.06, zd - 0.38), v(-0.04, 1.04, zd - 0.42));
  arm(v(-0.5, 1.3, zd + 0.22), v(-0.2, 1.1, zd + 0.28), v(0.1, 1.1, zd + 0.19));

  return g;
}

export function createStarmanRoadster(): THREE.Group {
  const g = new THREE.Group();
  g.name = "starman-roadster";
  g.add(createRoadster(), createStarman());
  return g;
}
