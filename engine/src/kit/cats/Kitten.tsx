import * as THREE from "three";
import { useMemo } from "react";
import { useCurrentFrame, interpolate } from "remotion";

export type KittenProfile = "orange" | "white";
export type KittenAction = "idle" | "work" | "sneak" | "startled" | "celebrate" | "innocent" | "run";
export type KittenMood = "neutral" | "curious" | "sneaky" | "surprised" | "angry" | "happy" | "confused";
export type KittenCue<T extends string> = { at: number; value: T };

export const KITTEN_PROFILES = {
  orange: {
    displayName: "Orange Kitten",
    fur: "#d7833d",
    muzzle: "#f4d2b2",
    ear: "#c97979",
    nose: "#b96b73",
    iris: "#78a85d",
    stripe: "#87451f",
    role: "hardworking lead",
  },
  white: {
    displayName: "White Kitten",
    fur: "#eeeae2",
    muzzle: "#fff7ed",
    ear: "#d99da0",
    nose: "#cc828d",
    iris: "#79a58d",
    stripe: "#c5bdb2",
    role: "mischievous troublemaker",
  },
} as const;

const textureCache = new Map<KittenProfile, THREE.CanvasTexture>();
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

// Deterministic procedural strands add subtle coat detail without external assets or API calls.
const furTexture = (profile: KittenProfile) => {
  const cached = textureCache.get(profile);
  if (cached) return cached;
  const p = KITTEN_PROFILES[profile];
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("Could not create the kitten fur texture canvas.");
  const rand = seeded(profile === "orange" ? 81231 : 93017);
  g.fillStyle = p.fur;
  g.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 15000; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const length = 3 + rand() * 10;
    const alpha = profile === "orange" ? 0.035 + rand() * 0.07 : 0.025 + rand() * 0.055;
    g.strokeStyle = rand() > 0.5
      ? "rgba(255,248,235," + alpha + ")"
      : "rgba(48,34,26," + alpha * 0.7 + ")";
    g.lineWidth = 0.45 + rand() * 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + (rand() - 0.5) * 5, y + length * 0.5, x + (rand() - 0.5) * 7, y + length);
    g.stroke();
  }

  if (profile === "orange") {
    for (let band = 0; band < 8; band++) {
      const x = 18 + band * 68;
      g.strokeStyle = "rgba(91,43,22,0.22)";
      g.lineWidth = 7 + rand() * 8;
      g.beginPath();
      g.moveTo(x, -12);
      g.bezierCurveTo(x + 25, 64, x - 20, 174, x + 12, 268);
      g.stroke();
    }
  } else {
    for (let i = 0; i < 1800; i++) {
      const x = rand() * canvas.width;
      const y = rand() * canvas.height;
      g.strokeStyle = "rgba(105,98,91," + (0.025 + rand() * 0.035) + ")";
      g.lineWidth = 0.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rand() - 0.5) * 2, y + 5 + rand() * 5);
      g.stroke();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;
  textureCache.set(profile, map);
  return map;
};

const resolveCue = <T extends string>(keys: KittenCue<T>[] | undefined, frame: number, fallback: T) => {
  let value = fallback;
  let at = 0;
  for (const key of [...(keys ?? [])].sort((a, b) => a.at - b.at)) {
    if (frame < key.at) break;
    value = key.value;
    at = key.at;
  }
  return { value, at };
};

type V3 = [number, number, number];

const Arm: React.FC<{ side: -1 | 1; rotation: V3; material: THREE.Material }> = ({ side, rotation, material }) => (
  <group position={[side * 0.29, 1.02, 0.08]} rotation={rotation}>
    <mesh position={[0, -0.17, 0.02]} material={material} castShadow>
      <capsuleGeometry args={[0.085, 0.25, 4, 10]} />
    </mesh>
    <mesh position={[0, -0.34, 0.09]} scale={[0.12, 0.105, 0.14]} material={material} castShadow>
      <sphereGeometry args={[1, 20, 16]} />
    </mesh>
    <mesh position={[-0.055, -0.355, 0.19]} scale={[0.035, 0.035, 0.025]}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshStandardMaterial color="#f3d1bd" roughness={0.8} />
    </mesh>
    <mesh position={[0.055, -0.355, 0.19]} scale={[0.035, 0.035, 0.025]}>
      <sphereGeometry args={[1, 12, 10]} />
      <meshStandardMaterial color="#f3d1bd" roughness={0.8} />
    </mesh>
  </group>
);

const Leg: React.FC<{ side: -1 | 1; material: THREE.Material; swing: number }> = ({ side, material, swing }) => (
  <group position={[side * 0.19, 0.39, 0.015]} rotation={[swing, 0, side * -0.04]}>
    <mesh position={[0, -0.13, 0]} material={material} castShadow>
      <capsuleGeometry args={[0.115, 0.24, 4, 12]} />
    </mesh>
    <mesh position={[0, -0.285, 0.085]} scale={[0.145, 0.09, 0.19]} material={material} castShadow>
      <sphereGeometry args={[1, 20, 16]} />
    </mesh>
    <mesh position={[0, -0.32, 0.235]} scale={[0.055, 0.025, 0.018]}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshStandardMaterial color="#bf8587" roughness={0.82} />
    </mesh>
  </group>
);

export type KittenProps = {
  profile: KittenProfile;
  position?: V3;
  rotation?: V3;
  scale?: number;
  action?: KittenAction;
  mood?: KittenMood;
  actions?: KittenCue<KittenAction>[];
  moods?: KittenCue<KittenMood>[];
  costume?: "apron" | "collar" | "none";
};

export const Kitten: React.FC<KittenProps> = ({
  profile,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  action = "idle",
  mood = "neutral",
  actions,
  moods,
  costume = profile === "orange" ? "apron" : "collar",
}) => {
  const frame = useCurrentFrame();
  const p = KITTEN_PROFILES[profile];
  const map = useMemo(() => furTexture(profile), [profile]);
  const coat = useMemo(() => new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.91,
    metalness: 0,
    sheen: 0.26,
    sheenRoughness: 0.92,
    color: "#ffffff",
  }), [map]);

  const actionCue = resolveCue(actions, frame, action);
  const moodCue = resolveCue(moods, frame, mood);
  const currentAction = actionCue.value;
  const currentMood = moodCue.value;
  const localFrame = Math.max(0, frame - actionCue.at);
  const time = localFrame / 30;
  const workWave = Math.sin(time * 7.5);
  const runWave = Math.sin(time * 10);
  const startle = currentAction === "startled"
    ? Math.max(0, 1 - Math.abs(localFrame - 9) / 14)
    : 0;
  const bounce = currentAction === "celebrate"
    ? Math.abs(Math.sin(time * 7)) * 0.13
    : currentAction === "run" ? Math.abs(runWave) * 0.1 : 0;
  const idleBreath = Math.sin(frame / 18 + position[0] * 2.1) * 0.018;
  const bodyY = idleBreath + bounce + startle * 0.2;
  const bodyTilt = currentAction === "sneak" ? -0.16 : currentAction === "work" ? 0.035 : startle * -0.08;
  const crouch = currentAction === "sneak" ? -0.13 : currentAction === "run" ? -0.06 : 0;
  const tailSway = Math.sin(frame / 12 + position[0] * 3) * (currentMood === "angry" ? 0.52 : 0.3);

  const armLeft: V3 = currentAction === "work"
    ? [-0.8 + workWave * 0.12, 0, -0.27]
    : currentAction === "sneak" ? [-1.15, 0, -0.36]
    : currentAction === "startled" ? [-0.08, 0, -0.95]
    : currentAction === "innocent" ? [-0.35, 0, -0.7]
    : currentAction === "celebrate" ? [-0.1, 0, -0.95]
    : currentAction === "run" ? [-0.65 + runWave * 0.3, 0, -0.42]
    : [-0.12, 0, -0.2];

  const armRight: V3 = currentAction === "work"
    ? [-0.72 - workWave * 0.12, 0, 0.24]
    : currentAction === "sneak" ? [-0.9, 0, 0.85]
    : currentAction === "startled" ? [-0.08, 0, 0.95]
    : currentAction === "innocent" ? [-0.3, 0, 0.82]
    : currentAction === "celebrate" ? [-0.1, 0, 0.95]
    : currentAction === "run" ? [-0.65 - runWave * 0.3, 0, 0.42]
    : [-0.12, 0, 0.2];

  const legSwing = currentAction === "run" ? runWave * 0.65 : currentAction === "sneak" ? 0.12 : 0;
  const blinkPhase = frame % 137;
  const eyeBlink = blinkPhase < 4
    ? interpolate(blinkPhase, [0, 2, 4], [1, 0.08, 1], { extrapolateRight: "clamp" })
    : 1;
  const eyeMood = currentMood === "surprised" ? 1.28 : currentMood === "sneaky" ? 0.68 : currentMood === "angry" ? 0.78 : 1;
  const eyeY = 0.14 * eyeMood * eyeBlink;
  const pupilX = currentMood === "curious" ? -0.045 : currentMood === "sneaky" ? 0.055 : 0;
  const headTilt = currentAction === "innocent" ? 0.18 : currentMood === "confused" ? -0.16 : 0;
  const headLift = currentAction === "startled" ? startle * 0.1 : 0;

  const tailCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.12, 0.18, -0.015),
    new THREE.Vector3(-0.26, 0.42, -0.03),
    new THREE.Vector3(-0.13, 0.64, -0.02),
  ]), []);
  const tailGeometry = useMemo(() => new THREE.TubeGeometry(tailCurve, 20, 0.058, 8, false), [tailCurve]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, bodyY + crouch, 0]} rotation={[bodyTilt, 0, 0]}>
        <Leg side={-1} material={coat} swing={legSwing} />
        <Leg side={1} material={coat} swing={-legSwing} />

        <mesh position={[0, 0.72, -0.01]} scale={[0.39, 0.53, 0.32]} material={coat} castShadow receiveShadow>
          <sphereGeometry args={[1, 40, 32]} />
        </mesh>
        <mesh position={[0, 0.81, 0.275]} scale={[0.255, 0.37, 0.075]} castShadow>
          <sphereGeometry args={[1, 32, 24]} />
          <meshPhysicalMaterial color={p.muzzle} roughness={0.96} />
        </mesh>

        {costume === "apron" && (
          <>
            <mesh position={[0, 0.74, 0.34]} scale={[0.28, 0.34, 0.045]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshPhysicalMaterial color="#526a78" roughness={0.94} />
            </mesh>
            <mesh position={[-0.21, 1.01, 0.27]} rotation={[0, 0, -0.25]}>
              <boxGeometry args={[0.055, 0.38, 0.055]} />
              <meshStandardMaterial color="#526a78" roughness={0.95} />
            </mesh>
            <mesh position={[0.21, 1.01, 0.27]} rotation={[0, 0, 0.25]}>
              <boxGeometry args={[0.055, 0.38, 0.055]} />
              <meshStandardMaterial color="#526a78" roughness={0.95} />
            </mesh>
          </>
        )}

        {costume === "collar" && (
          <mesh position={[0, 1.08, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.27, 0.045, 10, 32]} />
            <meshStandardMaterial color="#b94e54" roughness={0.78} />
          </mesh>
        )}

        <Arm side={-1} rotation={armLeft} material={coat} />
        <Arm side={1} rotation={armRight} material={coat} />

        <group position={[0, 0.52, -0.29]} rotation={[0.05, tailSway, -0.28]}>
          <mesh geometry={tailGeometry} material={coat} castShadow />
          <mesh position={[-0.13, 0.64, -0.02]} scale={0.065} material={coat}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        </group>

        <group position={[0, 1.5 + headLift, 0.13]} rotation={[0, 0, headTilt]}>
          <mesh scale={[0.39, 0.36, 0.34]} material={coat} castShadow receiveShadow>
            <sphereGeometry args={[1, 48, 36]} />
          </mesh>

          {([-1, 1] as const).map((side) => (
            <group key={side}>
              <mesh position={[side * 0.245, 0.285, -0.015]} rotation={[0, 0, side * -0.13]} material={coat} castShadow>
                <coneGeometry args={[0.145, 0.35, 4]} />
              </mesh>
              <mesh position={[side * 0.245, 0.29, 0.09]} rotation={[0, 0, side * -0.13]}>
                <coneGeometry args={[0.085, 0.22, 4]} />
                <meshStandardMaterial color={p.ear} roughness={0.9} />
              </mesh>

              <mesh position={[side * 0.145, 0.015, 0.295]} scale={[0.102, eyeY, 0.055]}>
                <sphereGeometry args={[1, 24, 20]} />
                <meshStandardMaterial color="#fff9f0" roughness={0.36} />
              </mesh>
              <mesh position={[side * 0.145 + pupilX, 0.012, 0.343]} scale={[0.052, Math.max(0.035, eyeY * 0.68), 0.027]}>
                <sphereGeometry args={[1, 20, 16]} />
                <meshPhysicalMaterial color={p.iris} roughness={0.28} />
              </mesh>
              <mesh position={[side * 0.145 + pupilX, 0.012, 0.365]} scale={[0.018, Math.max(0.025, eyeY * 0.58), 0.012]}>
                <sphereGeometry args={[1, 16, 12]} />
                <meshBasicMaterial color="#171616" />
              </mesh>
              <mesh position={[side * 0.145 + pupilX - 0.018, 0.055, 0.376]} scale={0.018}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>

              <mesh position={[side * 0.25, -0.115, 0.28]} scale={[0.16, 0.105, 0.11]}>
                <sphereGeometry args={[1, 24, 18]} />
                <meshPhysicalMaterial color={p.muzzle} roughness={0.95} />
              </mesh>
              <mesh position={[side * 0.25, -0.11, 0.383]} rotation={[0, 0, side * 0.08]}>
                <cylinderGeometry args={[0.006, 0.002, 0.31, 6]} />
                <meshStandardMaterial color="#a99b91" roughness={0.8} />
              </mesh>
              <mesh position={[side * 0.25, -0.155, 0.383]} rotation={[0, 0, side * -0.12]}>
                <cylinderGeometry args={[0.005, 0.002, 0.28, 6]} />
                <meshStandardMaterial color="#a99b91" roughness={0.8} />
              </mesh>
            </group>
          ))}

          <mesh position={[0, -0.075, 0.405]} scale={[0.052, 0.035, 0.035]}>
            <sphereGeometry args={[1, 20, 16]} />
            <meshStandardMaterial color={p.nose} roughness={0.45} />
          </mesh>
          <mesh position={[0, -0.145, 0.399]} scale={[0.012, 0.055, 0.012]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshBasicMaterial color="#5b4140" />
          </mesh>
          <mesh position={[0, -0.205, 0.395]} scale={[0.07, 0.018, 0.015]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshBasicMaterial color="#5b4140" />
          </mesh>
        </group>
      </group>
    </group>
  );
};
