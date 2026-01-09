// import { useEffect, useRef } from "react";
// import { IfcViewerAPI } from "web-ifc-viewer";
// import * as THREE from "three";

// const IfcViewer: React.FC = () => {
//     const containerRef = useRef<HTMLDivElement>(null);
//     const viewerRef = useRef<IfcViewerAPI | null>(null);

//     useEffect(() => {
//         if (!containerRef.current) return;

//         viewerRef.current = new IfcViewerAPI({ container: containerRef.current, backgroundColor: new THREE.Color(0xffffff) });

//         viewerRef.current.IFC.setWasmPath('/wasm/'); // Ensure this path matches your public directory

//         viewerRef.current.axes.setAxes();
//         viewerRef.current.grid.setGrid();

//         return () => {
//             viewerRef.current?.dispose();
//         };
//     }, []);

//     return <div ref={containerRef} className="w-full h-screen" />;
// };

// export default IfcViewer;
