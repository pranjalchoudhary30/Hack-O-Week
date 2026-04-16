import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function ComicText({ 
  children, 
  fontSize = 5,
  className = "",
  style = {},
  dotColor = "#EF4444",
  backgroundColor = "#FACC15",
  outlineWidth,
  enableBlurAnimation = false,
  blurDelay = 100,
  threshold = 0.1,
  rootMargin = '0px',
  ...props 
}) {
  if (typeof children !== "string") {
    throw new Error("children must be a string");
  }

  const calculatedOutlineWidth = outlineWidth || fontSize * 0.35;
  const characters = children.split('');
  const [inView, setInView] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!enableBlurAnimation || !ref.current) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.unobserve(ref.current);
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enableBlurAnimation, threshold, rootMargin]);

  const baseStyle = {
    fontSize: `${fontSize}rem`,
    fontFamily: "'Bangers', 'Comic Sans MS', 'Impact', sans-serif",
    fontWeight: "900",
    WebkitTextStroke: `${calculatedOutlineWidth}px #000000`,
    transform: "skewX(-10deg)",
    textTransform: "uppercase",
    filter: `
      drop-shadow(5px 5px 0px #000000) 
      drop-shadow(3px 3px 0px ${dotColor})
    `,
    backgroundColor: backgroundColor,
    backgroundImage: `radial-gradient(circle at 1px 1px, ${dotColor} 1px, transparent 0)`,
    backgroundSize: "8px 8px",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    ...style,
  };

  // If blur animation is disabled, return simple version
  if (!enableBlurAnimation) {
    return (
      <motion.div
        className={`text-center select-none ${className}`}
        style={baseStyle}
        initial={{ opacity: 0, scale: 0.8, rotate: -2 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{
          duration: 0.6,
          ease: [0.175, 0.885, 0.32, 1.275],
          type: "spring",
        }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  // With blur animation - animate each character
  return (
    <motion.div
      ref={ref}
      className={`text-center select-none ${className}`}
      style={{
        display: 'inline-flex',
        flexWrap: 'nowrap',
        justifyContent: 'center',
      }}
      {...props}
    >
      {characters.map((char, index) => (
        <motion.span
          key={index}
          style={{
            ...baseStyle,
            display: 'inline-block',
            whiteSpace: char === ' ' ? 'pre' : 'normal',
          }}
          initial={{ 
            filter: 'blur(10px)', 
            opacity: 0, 
            y: -50,
            scale: 0.8,
          }}
          animate={inView ? { 
            filter: [
              'blur(10px)',
              'blur(5px)',
              'blur(0px)',
            ],
            opacity: [0, 0.5, 1],
            y: [-50, 5, 0],
            scale: [0.8, 0.9, 1],
          } : {
            filter: 'blur(10px)', 
            opacity: 0, 
            y: -50,
            scale: 0.8,
          }}
          transition={{
            duration: 0.7,
            times: [0, 0.5, 1],
            delay: (index * blurDelay) / 1000,
            ease: [0.175, 0.885, 0.32, 1.275],
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </motion.span>
      ))}
    </motion.div>
  );
}
