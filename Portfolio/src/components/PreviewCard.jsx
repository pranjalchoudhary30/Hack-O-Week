import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const PreviewCard = ({ children, followCursor = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef(null);

  const handleMouseEnter = () => {
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    setIsOpen(false);
  };

  const handleMouseMove = (e) => {
    if (followCursor && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  return (
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      style={{ position: 'relative', display: 'inline-block' }}
    >
      {children}
    </div>
  );
};

export const PreviewCardTrigger = ({ children, render }) => {
  return render || children;
};

export const PreviewCardPanel = ({
  children,
  side = 'top',
  sideOffset = 10,
  align = 'center',
  alignOffset = 0,
  className = '',
}) => {
  const getPosition = () => {
    const positions = {
      top: {
        bottom: '100%',
        left: align === 'start' ? '0' : align === 'end' ? 'auto' : '50%',
        right: align === 'end' ? '0' : 'auto',
        transform: align === 'center' ? 'translateX(-50%)' : 'none',
        marginBottom: `${sideOffset}px`,
      },
      bottom: {
        top: '100%',
        left: align === 'start' ? '0' : align === 'end' ? 'auto' : '50%',
        right: align === 'end' ? '0' : 'auto',
        transform: align === 'center' ? 'translateX(-50%)' : 'none',
        marginTop: `${sideOffset}px`,
      },
      left: {
        right: '100%',
        top: align === 'start' ? '0' : align === 'end' ? 'auto' : '50%',
        bottom: align === 'end' ? '0' : 'auto',
        transform: align === 'center' ? 'translateY(-50%)' : 'none',
        marginRight: `${sideOffset}px`,
      },
      right: {
        left: '100%',
        top: align === 'start' ? '0' : align === 'end' ? 'auto' : '50%',
        bottom: align === 'end' ? '0' : 'auto',
        transform: align === 'center' ? 'translateY(-50%)' : 'none',
        marginLeft: `${sideOffset}px`,
      },
    };

    return positions[side];
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={className}
      style={{
        position: 'absolute',
        zIndex: 50,
        background: 'rgba(255, 255, 255, 0.12)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
        pointerEvents: 'none',
        ...getPosition(),
      }}
    >
      {children}
    </motion.div>
  );
};

export const GitHubPreviewCard = ({ username, profileUrl }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <a
        href={profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          padding: '14px 32px',
          fontSize: '16px',
          fontWeight: '600',
          background: 'rgba(255, 255, 255, 0.1)',
          color: '#fff',
          border: '2px solid rgba(255,255,255,0.3)',
          borderRadius: '12px',
          cursor: 'none',
          textDecoration: 'none',
          display: 'inline-block',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease',
          fontFamily: "'Space Grotesk', sans-serif",
          letterSpacing: '0.5px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        View GitHub
      </a>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginBottom: '10px',
              zIndex: 50,
              background: 'rgba(20, 20, 30, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.5)',
              pointerEvents: 'none',
              width: '320px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Profile Image */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: '2px solid rgba(255, 255, 255, 0.2)',
                    background: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '32px',
                  }}
                >
                  👨‍💻
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      color: '#fff',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {username}
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: 'rgba(255, 255, 255, 0.6)',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    @{username.toLowerCase()}
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div
                style={{
                  fontSize: '14px',
                  lineHeight: '1.6',
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Full Stack Developer passionate about creating beautiful web experiences with React, TypeScript, and modern web technologies.
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: '16px', fontSize: '14px' }}>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <span
                    style={{
                      fontWeight: '700',
                      color: '#fff',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    15
                  </span>
                  <span
                    style={{
                      color: 'rgba(255, 255, 255, 0.6)',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Repositories
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <span
                    style={{
                      fontWeight: '700',
                      color: '#fff',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    50+
                  </span>
                  <span
                    style={{
                      color: 'rgba(255, 255, 255, 0.6)',
                      fontFamily: "'Inter', sans-serif",
                    }}
                  >
                    Contributions
                  </span>
                </div>
              </div>

              {/* Tech Stack */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {['React', 'TypeScript', 'Node.js', 'Tailwind'].map((tech) => (
                  <span
                    key={tech}
                    style={{
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '600',
                      background: 'rgba(124, 255, 103, 0.2)',
                      color: '#7cff67',
                      borderRadius: '6px',
                      border: '1px solid rgba(124, 255, 103, 0.3)',
                      fontFamily: "'Space Grotesk', sans-serif",
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};