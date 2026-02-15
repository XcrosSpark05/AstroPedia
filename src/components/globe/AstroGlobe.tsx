"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import Globe from "react-globe.gl";
import * as THREE from "three";
import { getSpaceEvents, getISSLocation } from "@/lib/nasa";
import { celestialBodies } from "@/lib/celestial";

export default function AstroGlobe({ 
  scanTrigger, 
  onEventDetected,
  userCoords,
  onBodySelect,
  resetTrigger 
}: { 
  scanTrigger?: number; 
  onEventDetected?: (event: any) => void;
  userCoords?: { lat: number; lng: number } | null;
  onBodySelect?: (body: any) => void;
  resetTrigger?: number;
}) {
  const globeRef = useRef<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [userMarker, setUserMarker] = useState<any[]>([]);
  const [iss, setIss] = useState<any>(null);
  const [scanData, setScanData] = useState<any[]>([]);

  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  useEffect(() => {
    if (userCoords && globeRef.current) {
      setUserMarker([{ ...userCoords, size: 1.2, color: '#22c55e', isUser: true }]);
      setTimeout(() => {
        globeRef.current.pointOfView({ lat: userCoords.lat, lng: userCoords.lng, altitude: 2 }, 3000);
      }, 1200);
    }
  }, [userCoords]);

  useEffect(() => {
    if (resetTrigger && resetTrigger > 0 && userCoords && globeRef.current) {
      globeRef.current.pointOfView({ 
        lat: userCoords.lat, 
        lng: userCoords.lng, 
        altitude: 2.5 
      }, 2000);
    }
  }, [resetTrigger, userCoords]);

  useEffect(() => {
    if (scanTrigger && scanTrigger > 0 && events.length > 0) {
      const detectedEvent = events[Math.floor(Math.random() * events.length)];
      globeRef.current.pointOfView({ lat: detectedEvent.lat, lng: detectedEvent.lng, altitude: 1.5 }, 2000);
      setScanData([{ lat: detectedEvent.lat, lng: detectedEvent.lng, id: `detect-${Date.now()}` }]);
      if (onEventDetected) onEventDetected(detectedEvent);
      setTimeout(() => setScanData([]), 4000);
    }
  }, [scanTrigger, events, onEventDetected]);

  const earthMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: textureLoader.load("//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"),
      bumpMap: textureLoader.load("//unpkg.com/three-globe/example/img/earth-topology.png"),
      bumpScale: 0.15,
      emissiveMap: textureLoader.load("//unpkg.com/three-globe/example/img/earth-night.jpg"),
      emissive: new THREE.Color(0xffff88),
      emissiveIntensity: 0.45,
      roughness: 0.7,
      metalness: 0.1,
    });
  }, [textureLoader]);

  useEffect(() => {
    getSpaceEvents().then(setEvents);
    if (globeRef.current) {
      const scene = globeRef.current.scene();
      scene.children.forEach((child: any) => { if (child.isLight) child.intensity = 0; });
      const sunLight = new THREE.PointLight(0xffffff, 2.5, 5000);
      scene.add(sunLight);
      const lightPos = globeRef.current.getCoords(0, 180, 25);
      sunLight.position.set(lightPos.x, lightPos.y, lightPos.z);
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.01);
      scene.add(ambientLight);
      const controls = globeRef.current.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.5;
      controls.enableDamping = true;
    }
  }, []);

  useEffect(() => {
    const fetchISS = async () => {
      const data = await getISSLocation();
      if (data) setIss(data);
    };
    fetchISS();
    const timer = setInterval(fetchISS, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="h-screen w-full bg-[#00050a]">
      <Globe
        ref={globeRef}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        globeMaterial={earthMaterial}
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        showAtmosphere={true}
        atmosphereColor="#3a228a"
        atmosphereAltitude={0.25}

        onCustomLayerClick={(d: any) => {
          if (d.id === "sun" || d.id === "moon") {
            globeRef.current.pointOfView({ 
              lat: d.lat, 
              lng: d.lng, 
              // ✅ ADJUSTED ALTITUDE: fly further back for the Sun due to massive size
              altitude: d.id === "sun" ? 1.8 : 1.5 
            }, 1500);

            if (onBodySelect) {
              onBodySelect({
                name: d.name,
                description: d.description,
                id: d.id,
                details: d.id === "sun" 
                  ? { mass: "1.989 × 10^30 kg", distance: "149.6 Million km" }
                  : { mass: "7.347 × 10^22 kg", distance: "384,400 km" }
              });
            }
          }
        }}
        onCustomLayerHover={(d: any) => {
          document.body.style.cursor = d ? 'pointer' : 'default';
        }}

        pointsData={[...events, ...userMarker]}
        pointLat="lat"
        pointLng="lng"
        pointColor={(d: any) => d.isUser ? '#22c55e' : '#ff3333'}
        pointRadius={(d: any) => d.isUser ? 1.2 : 0.6}
        pointAltitude={0.07}
        pointsMerge={false}

        ringsData={[...events, ...scanData]} 
        ringColor={(d: any) => d.id?.startsWith('detect') ? "#3b82f6" : "#ff3333"}
        ringMaxRadius={(d: any) => d.id?.startsWith('detect') ? 10 : 2.5}
        ringPropagationSpeed={(d: any) => d.id?.startsWith('detect') ? 3 : 1.5}

        customLayerData={[...celestialBodies, { alt: 0.04, id: 'clouds' }]}
        customThreeObject={(d: any) => {
          if (d.id === 'clouds') {
            const cloudGeom = new THREE.SphereGeometry(100 * (1 + d.alt), 64, 64);
            return new THREE.Mesh(cloudGeom, new THREE.MeshStandardMaterial({
              map: textureLoader.load("//unpkg.com/three-globe/example/img/earth-clouds.png"),
              transparent: true, opacity: 0.8, depthTest: true
            }));
          }

          const isSun = d.id === "sun";
          const isMoon = d.id === "moon";
          const isArtificial = d.category === "Artificial";
          
          // ✅ MASSIVE SCALE: Increased Sun radius to 80 (was 46)
          const geometry = isArtificial 
            ? new THREE.OctahedronGeometry(0.8) 
            : new THREE.SphereGeometry(isSun ? 80 : (isMoon ? 20 : 2.5), 64, 64);
          
          // ✅ 2. FIX FOR THE "SMALL EARTHS"
          if (isArtificial) {
            return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
              color: "#94a3b8", // Metallic Slate color
              metalness: 1,     // High reflectivity
              roughness: 0.2,   // Shiny surface
              emissive: new THREE.Color("#3b82f6"), // Subtle blue technical glow
              emissiveIntensity: 0.5
            }));
          }

          if (isSun) {
            const sunGroup = new THREE.Group();
            const sunTexture = textureLoader.load("https://upload.wikimedia.org/wikipedia/commons/b/b4/The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg");
            
            const coreMaterial = new THREE.MeshStandardMaterial({
              map: sunTexture,
              emissive: new THREE.Color("#ff6600"),
              emissiveMap: sunTexture,
              emissiveIntensity: 2.8, // Slightly higher intensity for the larger size
              roughness: 1,
              metalness: 0
            });
            
            const coreMesh = new THREE.Mesh(geometry, coreMaterial);
            sunGroup.add(coreMesh);

            // ✅ ADJUSTED BLOOM: Larger halo for the new Sun radius
            const glowMesh = new THREE.Mesh(
              new THREE.SphereGeometry(86, 64, 64),
              new THREE.MeshBasicMaterial({
                color: 0xffaa00,
                transparent: true,
                opacity: 0.15,
                side: THREE.BackSide
              })
            );
            sunGroup.add(glowMesh);

            return sunGroup;
          }

          if (isMoon) {
            const moonGroup = new THREE.Group();
            const moonTexture = textureLoader.load("//unpkg.com/three-globe/example/img/solar-system/moon.jpg");
            const moonMaterial = new THREE.MeshStandardMaterial({
                map: moonTexture,
                bumpMap: moonTexture,
                bumpScale: 2.0,
                emissive: new THREE.Color("#ffffff"),
                emissiveIntensity: 0.05,
                roughness: 0.9,
                metalness: 0
            });
            const moonMesh = new THREE.Mesh(geometry, moonMaterial);
            moonGroup.add(moonMesh);
            const haloMesh = new THREE.Mesh(new THREE.SphereGeometry(21, 64, 64), new THREE.MeshBasicMaterial({ color: 0xcccccc, transparent: true, opacity: 0.1, side: THREE.BackSide }));
            moonGroup.add(haloMesh);
            return moonGroup;
          }
          // Final fallback (Standard Sphere if no category matches)
          return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: "#000000", roughness: 1 }));
        }}
        customThreeObjectUpdate={(obj: any, d: any) => {
          if (!globeRef.current) return;
          if (d.id === 'clouds') { obj.rotation.y += 0.001; obj.rotation.x += 0.0005; return; }
          const coords = globeRef.current.getCoords(d.lat, d.lng, d.altitude || 0);
          obj.position.set(coords.x, coords.y, coords.z);
          
          if (d.id === "sun") {
            if(obj.children[0]) obj.children[0].rotation.y += 0.0015; 
            const shimmer = 1 + Math.sin(Date.now() * 0.0005) * 0.01;
            obj.scale.setScalar(shimmer);
          } else if (d.id === "moon") {
            if(obj.children[0]) obj.children[0].rotation.y += 0.002;
          } else { 
            obj.rotation.y += 0.005; 
          }
        }}

        htmlElementsData={iss ? [iss] : []}
        htmlLat="lat"
        htmlLng="lng"
        {...({ htmlElementAttributes: { style: { pointerEvents: "none" } } } as any)}
        htmlComponent={() => {
          const el = document.createElement("div");
          el.innerHTML = `<div style="display:flex; align-items:center; position:relative;"><div style="position:absolute; width:40px; height:40px; border-radius:50%; background:rgba(255,255,255,0.2); animation:pulse 2s infinite;"></div><div style="width:10px; height:10px; border-radius:50%; background:white; box-shadow:0 0 15px white;"></div><div style="margin-left:12px; padding:4px 8px; background:rgba(0,0,0,0.6); border:1px solid rgba(255,255,255,0.2); border-radius:6px; font-size:10px; color:white; font-family:monospace; white-space:nowrap;">🛰 ISS | LIVE</div></div>`;
          return el;
        }}
      />
    </div>
  );
}