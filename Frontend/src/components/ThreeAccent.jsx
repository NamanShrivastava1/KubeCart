import { useEffect, useRef } from "react";
import * as THREE from "three";
export default function ThreeAccent() {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 7;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const group = new THREE.Group();
    scene.add(group);
    group.add(
      new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.3, 2),
        new THREE.MeshStandardMaterial({
          color: 0xc8f169,
          metalness: 0.25,
          roughness: 0.24,
        }),
      ),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.018, 8, 160),
      new THREE.MeshStandardMaterial({
        color: 0x273b2c,
        metalness: 0.65,
        roughness: 0.3,
      }),
    );
    ring.rotation.x = 0.92;
    ring.rotation.y = 0.28;
    group.add(ring);
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.012, 8, 160),
      new THREE.MeshStandardMaterial({
        color: 0x8b9e75,
        metalness: 0.5,
        roughness: 0.3,
      }),
    );
    ring2.rotation.x = 1.32;
    ring2.rotation.y = -0.5;
    group.add(ring2);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x536345, 2.2));
    const light = new THREE.DirectionalLight(0xffffff, 2.3);
    light.position.set(3, 4, 5);
    scene.add(light);
    const resize = () => {
      const w = el.clientWidth || 1,
        h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    let frame;
    const animate = () => {
      group.rotation.y += 0.003;
      group.rotation.x = Math.sin(performance.now() * 0.00035) * 0.08;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.dispose();
      el.replaceChildren();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
          else o.material.dispose();
        }
      });
    };
  }, []);
  return <div ref={host} className="three-accent" aria-hidden="true" />;
}
