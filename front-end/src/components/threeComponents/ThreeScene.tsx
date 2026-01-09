'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Cylinder } from '@react-three/drei';
import { useRef } from 'react';
import IndustrialUnit from '@/components/threeComponents/IndusrialUnit';
// import DimensionSwitcher from '../overlays/DimensionSwitcher';



const ThreeScene = ({ifc_file}: {ifc_file: string | null}) => {
  // const { activeDimension } = useApp();
    // const { ifc_file } = useBackend();

  return (
    <div className="h-[90%] flex-1 border border-gray-500 rounded-lg">
      
      {/* <DimensionSwitcher /> */}


      <Canvas
          camera={{ position: [5, 5, 5], fov: 75 }}
      >
        <IndustrialUnit ifc_file={ifc_file} />

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Grid
          args={[100, 100]}
          cellSize={1}
          cellThickness={1}
          cellColor="#6f6f6f"
          sectionSize={10}
          sectionThickness={1.2}
          sectionColor="#0f0f0f"
          fadeDistance={100}
          fadeStrength={1}
          followCamera={false}
        />
        <axesHelper args={[5]} />;
        <OrbitControls />
      </Canvas>

      {/* {activeDimension === "3D" && (
        <Canvas
          camera={{ position: [5, 5, 5], fov: 75 }}
      >
        <IndustrialUnit />

        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Grid
          args={[100, 100]}
          cellSize={1}
          cellThickness={1}
          cellColor="#6f6f6f"
          sectionSize={10}
          sectionThickness={1.2}
          sectionColor="#0f0f0f"
          fadeDistance={100}
          fadeStrength={1}
          followCamera={false}
        />
        <axesHelper args={[5]} />;
        <OrbitControls />
      </Canvas>
      )}

      {activeDimension === "2D" && (
        <div className="h-full w-full flex flex-col justify-center items-center">
          <h1>2D View</h1>
        </div>
      )} */}

    </div>
  );
}

export default ThreeScene;
