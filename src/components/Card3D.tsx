import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string; // e.g., 'rgba(99, 102, 241, 0.15)'
  id?: string;
}

export default function Card3D({ children, className = '', glowColor = 'rgba(6, 182, 212, 0.15)', id }: Card3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Motion values untuk pergerakan halus (spring) demi visual 3D tilt terbaik
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Konfigurasi pegas (spring physics) agar tidak patah-patah
  const springConfig = { damping: 25, stiffness: 180, mass: 0.8 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [10, -10]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), springConfig);

  // Posisi pantulan cahaya mengilat (glow) pada permukaan kartu
  const [shimmerPos, setShimmerPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    
    // Hitung posisi kursor relatif terhadap tengah kartu (rentang -0.5 sampai 0.5)
    const width = rect.width;
    const height = rect.height;
    const mouseX = (e.clientX - rect.left) / width - 0.5;
    const mouseY = (e.clientY - rect.top) / height - 0.5;

    x.set(mouseX);
    y.set(mouseY);

    // Hitung persentase untuk background glow shimmer
    const shimmerX = ((e.clientX - rect.left) / width) * 100;
    const shimmerY = ((e.clientY - rect.top) / height) * 100;
    setShimmerPos({ x: shimmerX, y: shimmerY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <div
      id={id}
      style={{ perspective: '1000px' }}
      className="w-full h-full"
    >
      <motion.div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: rotateX,
          rotateY: rotateY,
          transformStyle: 'preserve-3d',
        }}
        className={`relative w-full h-full transition-shadow duration-300 rounded-3xl overflow-hidden border border-gray-100 dark:border-white/10 ${className} ${
          isHovered 
            ? 'shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)]' 
            : 'shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]'
        }`}
      >
        {/* Dynamic Glowing Layer pada hover */}
        {isHovered && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300 z-10 opacity-70 mix-blend-screen"
            style={{
              background: `radial-gradient(circle 160px at ${shimmerPos.x}% ${shimmerPos.y}%, ${glowColor}, transparent)`,
            }}
          />
        )}

        {/* Diagonal Glossy Shimmer Wave */}
        <div 
          className="absolute inset-0 bg-linear-to-tr from-transparent via-white/5 to-transparent -translate-x-full hover:animate-shimmer pointer-events-none" 
          style={{ transition: 'transform 0.5s ease-in-out' }}
        />

        {/* Inner Container untuk menyangga elemen pop-out (translateZ) */}
        <div 
          className="relative w-full h-full z-20"
          style={{ transform: 'translateZ(20px)' }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
