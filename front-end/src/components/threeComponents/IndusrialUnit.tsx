import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls, Grid,  Cylinder, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Box } from '@react-three/drei';



const IndustrialUnit = ({ifc_file}: {ifc_file: string | null}) => {
    // const { ifc_file } = useBackend();
    const previousModelRef = useRef<string | null>(null);
    const modelRef = useRef<THREE.Object3D | null>(null);
    
    
    useEffect(() => {
        // Delete old models when ifc_file changes
        if (modelRef.current) {
            // Dispose the previous model to free memory
            modelRef.current.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    if (object.geometry) {
                        object.geometry.dispose();
                    }
                    if (object.material) {
                        if (Array.isArray(object.material)) {
                            object.material.forEach(material => material.dispose());
                        } else {
                            object.material.dispose();
                        }
                    }
                }
            });
            modelRef.current = null;
        }
        
        // Update reference to current model
        previousModelRef.current = ifc_file;
        
        // Cleanup on unmount
        return () => {
            if (modelRef.current) {
                modelRef.current.traverse((object) => {
                    if (object instanceof THREE.Mesh) {
                        if (object.geometry) {
                            object.geometry.dispose();
                        }
                        if (object.material) {
                            if (Array.isArray(object.material)) {
                                object.material.forEach(material => material.dispose());
                            } else {
                                object.material.dispose();
                            }
                        }
                    }
                });
                modelRef.current = null;
            }
        };
    }, [ifc_file]);

    
    if (ifc_file) {
        const { scene } = useGLTF(ifc_file);
    
        const whiteMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff });
        const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x000000 });
    
        scene.traverse((object) => {
            if (object instanceof THREE.Mesh) {
                object.material = whiteMaterial;
    
                // Edges with a threshold angle (in degrees)
                const thresholdAngle = 5; // Show only sharp/border edges
                const edges = new THREE.EdgesGeometry(object.geometry, thresholdAngle);
    
                const line = new THREE.LineSegments(edges, edgeMaterial);
                object.add(line);
            }
        });
    
        modelRef.current = scene;
        return <primitive object={scene} ref={modelRef} />;
    }
     else {
        return <Box />;
    }
  };


export default IndustrialUnit;