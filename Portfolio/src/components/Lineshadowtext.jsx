import { motion } from "framer-motion";
import './LineShadowText.css';

export function LineShadowText({
  children,
  shadowColor = "white",
  className = "",
  as: Component = "span",
  ...props
}) {
  const MotionComponent = motion[Component] || motion.span;
  const content = typeof children === "string" ? children : null;

  if (!content) {
    throw new Error("LineShadowText only accepts string content");
  }

  return (
    <MotionComponent
      style={{ 
        "--shadow-color": shadowColor,
      }}
      className={`line-shadow-text ${className}`}
      data-text={content}
      {...props}
    >
      {content}
    </MotionComponent>
  );
}