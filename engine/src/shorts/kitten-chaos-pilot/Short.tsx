import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { CameraRig } from "../../kit/Camera";
import { RealStage } from "../../kit/real/Stage";
import { RealPost } from "../../kit/real/Post";
import { MusicBed, SfxTrack } from "../../kit/Sound";
import { Kitten } from "../../kit/cats/Kitten";

export const END = 360;

const KitchenSet: React.FC<{ cloud: number }> = ({ cloud }) => (
  <>
    <mesh position={[0, -0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[18, 18]} />
      <meshStandardMaterial color="#bba48b" roughness={0.94} />
    </mesh>
    <mesh position={[0, 1.75, -1.9]} receiveShadow>
      <boxGeometry args={[8, 3.7, 0.18]} />
      <meshStandardMaterial color="#d9d1c4" roughness={0.95} />
    </mesh>

    <mesh position={[-2.5, 2.15, -1.78]}>
      <boxGeometry args={[1.7, 1.0, 0.12]} />
      <meshStandardMaterial color="#6b8790" roughness={0.4} metalness={0.05} />
    </mesh>
    <mesh position={[-2.5, 2.15, -1.7]}>
      <boxGeometry args={[1.52, 0.82, 0.04]} />
      <meshStandardMaterial color="#b7d3d7" roughness={0.3} />
    </mesh>
    <mesh position={[1.8, 2.55, -1.72]}>
      <boxGeometry args={[2.0, 0.12, 0.45]} />
      <meshStandardMaterial color="#8c6248" roughness={0.9} />
    </mesh>
    <mesh position={[1.0, 2.25, -1.48]}>
      <boxGeometry args={[0.16, 0.5, 0.16]} />
      <meshStandardMaterial color="#c28d57" roughness={0.8} />
    </mesh>

    <mesh position={[0, 0.38, -0.36]} castShadow receiveShadow>
      <boxGeometry args={[4.15, 0.78, 0.86]} />
      <meshStandardMaterial color="#8a654e" roughness={0.83} />
    </mesh>
    <mesh position={[0, 0.81, -0.36]} castShadow receiveShadow>
      <boxGeometry args={[4.42, 0.13, 1.02]} />
      <meshPhysicalMaterial color="#e4d4bd" roughness={0.42} />
    </mesh>
    {[-1.25, 0, 1.25].map((x) => (
      <group key={x}>
        <mesh position={[x, 0.42, 0.085]}>
          <boxGeometry args={[0.88, 0.25, 0.035]} />
          <meshStandardMaterial color="#a77e60" roughness={0.88} />
        </mesh>
        <mesh position={[x, 0.42, 0.115]}>
          <boxGeometry args={[0.22, 0.035, 0.025]} />
          <meshStandardMaterial color="#bda88e" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>
    ))}

    {/* Mixing bowl and a small button on the far end of the counter. */}
    <mesh position={[-1.35, 0.94, -0.32]} castShadow>
      <cylinderGeometry args={[0.29, 0.21, 0.18, 32, 1, true]} />
      <meshPhysicalMaterial color="#aab4b8" metalness={0.68} roughness={0.28} side={2} />
    </mesh>
    <mesh position={[-1.35, 1.035, -0.32]}>
      <circleGeometry args={[0.24, 32]} />
      <meshStandardMaterial color="#ece5d9" roughness={0.88} />
    </mesh>
    <mesh position={[1.45, 0.99, -0.29]} rotation={[0, 0, -0.18]} castShadow>
      <cylinderGeometry args={[0.035, 0.045, 0.28, 16]} />
      <meshStandardMaterial color="#4e555a" metalness={0.55} roughness={0.35} />
    </mesh>
    <mesh position={[1.47, 1.15, -0.29]} scale={0.09} castShadow>
      <sphereGeometry args={[1, 20, 16]} />
      <meshStandardMaterial color="#bd4a45" roughness={0.42} />
    </mesh>

    {/* Flour stays over the work surface, away from the kittens' heads. */}
    <group position={[-1.45, 1.22, -0.48]} scale={cloud}>
      {[
        [-0.42, 0.02, 0, 0.29],
        [-0.2, 0.22, 0.02, 0.36],
        [0.08, 0.27, -0.02, 0.4],
        [0.34, 0.12, 0.04, 0.3],
        [0.22, -0.08, 0.04, 0.34],
        [-0.1, -0.13, 0.03, 0.28],
        [-0.43, 0.3, -0.02, 0.2],
        [0.48, 0.32, 0.01, 0.19],
      ].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={s as number}>
          <sphereGeometry args={[1, 20, 16]} />
          <meshStandardMaterial color="#f7f1e7" roughness={1} transparent opacity={0.88} depthWrite={false} />
        </mesh>
      ))}
    </group>
  </>
);

export const Short: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cloud = interpolate(frame, [176, 203], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <>
      <ThreeCanvas width={width} height={height} shadows>
        {frame < 120 && (
          <CameraRig
            from={{ pos: [0.1, 2.85, 8.9], look: [0, 1.05, 0], fov: 45 }}
            to={{ pos: [0.0, 2.65, 8.5], look: [0, 1.05, 0], fov: 45 }}
            start={0}
            end={119}
          />
        )}
        {frame >= 120 && frame < 214 && (
          <CameraRig
            from={{ pos: [2.25, 2.05, 5.3], look: [0.98, 1.1, 0.6], fov: 37 }}
            to={{ pos: [1.8, 1.95, 4.8], look: [1.05, 1.15, 0.6], fov: 37 }}
            start={120}
            end={213}
          />
        )}
        {frame >= 214 && (
          <CameraRig
            from={{ pos: [0.1, 2.85, 8.9], look: [0, 1.12, 0.4], fov: 45 }}
            to={{ pos: [-0.1, 2.7, 8.65], look: [0, 1.12, 0.35], fov: 45 }}
            start={214}
            end={END - 1}
          />
        )}

        <RealStage
          elevation={42}
          azimuth={145}
          sun={2.6}
          env={0.55}
          skyBright={1.6}
          zenith="#7891a6"
          horizon="#d3c8b9"
          fog={["#d3c8b9", 14, 42]}
          center={[0, 1, 0]}
          span={9}
        />
        <KitchenSet cloud={cloud} />

        <Kitten
          profile="orange"
          position={[-0.58, 0, 1.0]}
          scale={0.8}
          actions={[
            { at: 0, value: "work" },
            { at: 178, value: "startled" },
            { at: 250, value: "idle" },
          ]}
          moods={[
            { at: 0, value: "neutral" },
            { at: 178, value: "surprised" },
            { at: 258, value: "confused" },
          ]}
        />
        <Kitten
          profile="white"
          position={[0.78, 0, 1.02]}
          scale={0.8}
          actions={[
            { at: 0, value: "idle" },
            { at: 92, value: "sneak" },
            { at: 178, value: "innocent" },
          ]}
          moods={[
            { at: 0, value: "curious" },
            { at: 92, value: "sneaky" },
            { at: 178, value: "happy" },
          ]}
        />
        <RealPost ao={0.45} aoRadius={0.8} bloom={0.06} bloomThreshold={2.8} exposure={0.78} saturation={1.08} contrast={1.06} />
      </ThreeCanvas>

      <MusicBed end={END} volume={0.09} />
      <SfxTrack cues={[
        { at: 112, name: "tick", volume: 0.22 },
        { at: 178, name: "whoosh", volume: 0.22 },
        { at: 205, name: "boing", volume: 0.3 },
        { at: 276, name: "bloop", volume: 0.22 },
      ]} />

      <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "flex-start", alignItems: "center", paddingTop: 92 }}>
        <div style={{ color: "#fffaf2", fontFamily: "Arial, sans-serif", fontWeight: 900, letterSpacing: 5, fontSize: 32, textShadow: "0 3px 12px rgba(0,0,0,.42)" }}>
          KITTEN CHAOS
        </div>
        <div style={{ color: "#fffaf2", fontFamily: "Arial, sans-serif", fontWeight: 600, letterSpacing: 3, fontSize: 17, marginTop: 10, textShadow: "0 2px 8px rgba(0,0,0,.45)" }}>
          PILOT 01 · THE MIX-UP
        </div>
      </AbsoluteFill>
    </>
  );
};
