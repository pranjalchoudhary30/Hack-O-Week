import { useState } from "react";
import './components/remove-cursor.css';
import Dock from "./components/Dock";
import Aurora from "./components/Aurora";
import { SmoothCursor } from "./components/SmoothCursor";
import { AnimatedThemeToggler } from "./components/AnimatedThemeToggler";
import BlurText from "./components/BlurText";
import ScrollFloat from "./components/ScrollFloat";
import ClickSpark from "./components/ClickSpark";
import { GitHubPreviewCard } from "./components/PreviewCard";
import { ComicText } from "./components/ComicText";
import {
  VscAccount,
  VscGithub,
  VscMail,
  VscCode,
  VscBook,
  VscRocket,
  VscBriefcase,
  VscLightbulb,
  VscTools,
} from "react-icons/vsc";
import { FaLinkedin, FaReact, FaNodeJs, FaGitAlt } from "react-icons/fa";
import {
  SiJavascript,
  SiHtml5,
  SiCss3,
  SiTailwindcss,
  SiC,
  SiPython,
  SiTypescript,
} from "react-icons/si";

export default function App() {
  // Theme state and Aurora color management
  const [isDark, setIsDark] = useState(false);

  // Aurora colors for light and dark themes
  const lightAuroraColors = ["#ff6b9d", "#feca57", "#ff9ff3"]; // Pink-Yellow-Purple
  const darkAuroraColors = ["#5227FF", "#7cff67", "#00d4ff"]; // Purple-Green-Cyan

  const dockItems = [
    {
      icon: <VscAccount size={20} />,
      label: "Home",
      onClick: () =>
        document
          .getElementById("home")
          .scrollIntoView({ behavior: "smooth", block: "start" }),
    },
    {
      icon: <VscBook size={20} />,
      label: "About",
      onClick: () =>
        document
          .getElementById("about")
          .scrollIntoView({ behavior: "smooth", block: "start" }),
    },
    {
      icon: <VscCode size={20} />,
      label: "Skills",
      onClick: () =>
        document
          .getElementById("skills")
          .scrollIntoView({ behavior: "smooth", block: "start" }),
    },
    {
      icon: <VscRocket size={20} />,
      label: "Projects",
      onClick: () =>
        document
          .getElementById("projects")
          .scrollIntoView({ behavior: "smooth", block: "start" }),
    },
    {
      icon: <FaLinkedin size={20} />,
      label: "LinkedIn",
      onClick: () =>
        window.open(
          "https://www.linkedin.com/in/pranjal-choudhary-62b6a6395",
          "_blank"
        ),
    },
    {
      icon: <VscGithub size={20} />,
      label: "GitHub",
      onClick: () =>
        window.open("https://github.com/pranjalchoudhary30", "_blank"),
    },
    {
      icon: <VscMail size={20} />,
      label: "Contact",
      onClick: () =>
        (window.location.href = "mailto:pranjalchoudhary30@gmail.com"),
    },
  ];

  const skills = [
    { icon: <FaReact size={32} />, name: "React", color: "#61DAFB" },
    { icon: <SiJavascript size={32} />, name: "JavaScript", color: "#F7DF1E" },
    { icon: <SiTypescript size={32} />, name: "TypeScript", color: "#3178C6" },
    { icon: <SiHtml5 size={32} />, name: "HTML5", color: "#E34F26" },
    { icon: <SiCss3 size={32} />, name: "CSS3", color: "#1572B6" },
    { icon: <SiTailwindcss size={32} />, name: "Tailwind", color: "#06B6D4" },
    { icon: <SiC size={32} />, name: "C", color: "#A8B9CC" },
    { icon: <SiPython size={32} />, name: "Python", color: "#3776AB" },
    { icon: <FaNodeJs size={32} />, name: "Node.js", color: "#339933" },
    { icon: <FaGitAlt size={32} />, name: "Git", color: "#F05032" },
  ];

  const projects = [
    {
      title: "Interactive Portfolio Website",
      description:
        "A modern, fully responsive portfolio showcasing projects with smooth animations, custom cursor, theme switching, and aurora backgrounds.",
      tags: ["React", "Framer Motion", "CSS3"],
      icon: <VscRocket size={28} />,
      color: "#ff6b9d",
      link: "#",
    },
    {
      title: "Task Management Dashboard",
      description:
        "Feature-rich task manager with drag-and-drop, priority levels, due dates, local storage persistence, and real-time collaboration.",
      tags: ["React", "JavaScript", "LocalStorage"],
      icon: <VscBriefcase size={28} />,
      color: "#7cff67",
      link: "#",
    },
    {
      title: "E-Commerce Landing Page",
      description:
        "Stunning product landing page with parallax scrolling, dynamic product filtering, shopping cart functionality, and mobile-first design.",
      tags: ["HTML5", "CSS3", "JavaScript"],
      icon: <VscCode size={28} />,
      color: "#00d4ff",
      link: "#",
    },
    {
      title: "Weather Forecast App",
      description:
        "Real-time weather application with geolocation, 7-day forecasts, beautiful UI animations, and responsive design for all devices.",
      tags: ["React", "API Integration", "Tailwind"],
      icon: <VscBook size={28} />,
      color: "#feca57",
      link: "#",
    },
    {
      title: "Data Structures Library",
      description:
        "Comprehensive C programming library implementing linked lists, trees, graphs, sorting algorithms, and dynamic programming solutions.",
      tags: ["C", "Algorithms", "Data Structures"],
      icon: <VscCode size={28} />,
      color: "#a855f7",
      link: "#",
    },
    {
      title: "Blog CMS Platform",
      description:
        "Content management system with markdown editor, image uploads, user authentication, commenting system, and SEO optimization.",
      tags: ["React", "Node.js", "MongoDB"],
      icon: <VscRocket size={28} />,
      color: "#ec4899",
      link: "#",
    },
  ];

  const futureProspects = [
    {
      title: "AI-Powered Code Assistant",
      description:
        "Developing an intelligent code completion tool that learns from your coding patterns and suggests optimized solutions in real-time.",
      icon: <VscLightbulb size={32} />,
      color: "#FFD700",
      status: "In Planning",
    },
    {
      title: "Full-Stack E-Learning Platform",
      description:
        "Building a comprehensive learning management system with live classes, interactive quizzes, progress tracking, and peer collaboration features.",
      icon: <VscBook size={32} />,
      color: "#00d4ff",
      status: "Research Phase",
    },
    {
      title: "Cloud-Native Microservices",
      description:
        "Exploring containerization with Docker and Kubernetes to build scalable, distributed applications with seamless deployment pipelines.",
      icon: <VscTools size={32} />,
      color: "#7cff67",
      status: "Learning",
    },
    {
      title: "Open Source Contributions",
      description:
        "Planning to actively contribute to major open-source projects in the React and TypeScript ecosystem, and maintain my own libraries.",
      icon: <VscGithub size={32} />,
      color: "#ff6b9d",
      status: "Ongoing",
    },
  ];

  // Handler for card glare effect
  const handleCardMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  const handleCardMouseLeave = (e) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
  };

  return (
    <ClickSpark
      sparkColor={isDark ? '#7cff67' : '#ff6b9d'}
      sparkSize={12}
      sparkRadius={20}
      sparkCount={10}
      duration={500}
      easing="ease-out"
      extraScale={1.2}
    >
      <div
        style={{
          width: "100vw",
          minHeight: "100vh",
          position: "relative",
          overflow: "auto",
          background: "#0a0e1a",
          transition: "background 0.5s ease",
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        }}
      >
        {/* Smooth Cursor */}
        <SmoothCursor />

        {/* Theme Toggler - Top Right */}
        <div
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 50,
          }}
        >
          <AnimatedThemeToggler onToggle={(isNowDark) => setIsDark(isNowDark)} />
        </div>

        {/* Aurora Background */}
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 0,
          }}
        >
          <Aurora
            colorStops={isDark ? darkAuroraColors : lightAuroraColors}
            amplitude={1.2}
            blend={0.6}
            speed={0.8}
          />
        </div>

        {/* Main Content Container */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            paddingBottom: "100px",
          }}
        >
          {/* ==================== HOME SECTION ==================== */}
          <section
            id="home"
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
            }}
          >
            <div
              style={{
                textAlign: "center",
                maxWidth: "800px",
                animation: "fadeInUp 1s ease-out",
              }}
            >
              <div
                style={{
                  display: "inline-block",
                  padding: "8px 20px",
                  background: "rgba(255, 255, 255, 0.1)",
                  backdropFilter: "blur(10px)",
                  borderRadius: "50px",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  marginBottom: "24px",
                  fontSize: "14px",
                  color: "#fff",
                  fontWeight: "500",
                  fontFamily: "'Space Grotesk', sans-serif",
                  letterSpacing: "0.5px",
                }}
              >
                👋 Welcome to my portfolio
              </div>

              {/* HERO TITLE WITH COMIC TEXT EFFECT */}
              <div style={{ marginBottom: "24px" }}>
                <h1 className="hero-title">
                  <BlurText
                    text="Hey, It's"
                    delay={80}
                    animateBy="words"
                    direction="top"
                    className="hero-title-text"
                  />
                  {" "}
                  <ComicText
                    fontSize={3.5}
                    dotColor={isDark ? "#7cff67" : "#ff6b9d"}
                    backgroundColor={isDark ? "#00d4ff" : "#FACC15"}
                    enableBlurAnimation={true}
                    blurDelay={50}
                    className="hero-comic-text"
                  >
                    Pranjal Choudhary
                  </ComicText>
                </h1>
              </div>

              <h2
                style={{
                  fontSize: "clamp(20px, 3vw, 28px)",
                  fontWeight: "600",
                  color: "#fff",
                  marginBottom: "12px",
                  opacity: 0.9,
                  fontFamily: "'Space Grotesk', sans-serif",
                  letterSpacing: "0.5px",
                }}
              >
                Full Stack Developer & UI/UX Enthusiast
              </h2>

              <p
                style={{
                  fontSize: "clamp(15px, 2vw, 18px)",
                  lineHeight: "1.8",
                  color: "rgba(255,255,255,0.85)",
                  marginBottom: "40px",
                  maxWidth: "600px",
                  margin: "0 auto 40px",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                Crafting elegant solutions and beautiful interfaces. Passionate
                about creating seamless digital experiences.
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <button
                  onClick={() =>
                    document
                      .getElementById("projects")
                      .scrollIntoView({ behavior: "smooth" })
                  }
                  style={{
                    padding: "14px 32px",
                    fontSize: "16px",
                    fontWeight: "600",
                    background: isDark
                      ? "linear-gradient(135deg, #7cff67, #00d4ff)"
                      : "linear-gradient(135deg, #ff6b9d, #feca57)",
                    color: "#000",
                    border: "none",
                    borderRadius: "12px",
                    cursor: "none",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
                    fontFamily: "'Space Grotesk', sans-serif",
                    letterSpacing: "0.5px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 30px rgba(0,0,0,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 20px rgba(0,0,0,0.2)";
                  }}
                >
                  View Projects
                </button>

                <button
                  onClick={() =>
                    document
                      .getElementById("contact")
                      .scrollIntoView({ behavior: "smooth" })
                  }
                  style={{
                    padding: "14px 32px",
                    fontSize: "16px",
                    fontWeight: "600",
                    background: "rgba(255, 255, 255, 0.1)",
                    color: "#fff",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderRadius: "12px",
                    cursor: "none",
                    backdropFilter: "blur(10px)",
                    transition: "all 0.3s ease",
                    fontFamily: "'Space Grotesk', sans-serif",
                    letterSpacing: "0.5px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(255, 255, 255, 0.2)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background =
                      "rgba(255, 255, 255, 0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  Get in Touch
                </button>
              </div>
            </div>
          </section>

          {/* ==================== ABOUT SECTION ==================== */}
          <section
            id="about"
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 20px",
            }}
          >
            <div
              style={{
                maxWidth: "1000px",
                width: "100%",
              }}
            >
              {/* ScrollFloat wrapper around the heading */}
              <ScrollFloat
                containerClassName="about-title"
                scrollStart="top bottom-=100"
                scrollEnd="bottom center"
                stagger={0.03}
              >
                About Me
              </ScrollFloat>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                  gap: "30px",
                  marginTop: "40px",
                }}
              >
                {/* Card 1 - Background */}
                <div
                  className="glare-card"
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    backdropFilter: "blur(10px)",
                    padding: "30px",
                    borderRadius: "16px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    position: "relative",
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                  }}
                >
                  <div className="glare-effect"></div>
                  <h3
                    style={{
                      fontSize: "24px",
                      fontWeight: "700",
                      color: "#fff",
                      marginBottom: "16px",
                      fontFamily: "'Space Grotesk', sans-serif",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    🎓 Background
                  </h3>
                  <p
                    style={{
                      fontSize: "16px",
                      lineHeight: "1.8",
                      color: "rgba(255,255,255,0.9)",
                      fontFamily: "'Inter', sans-serif",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    Computer Science student passionate about web development and
                    creating beautiful, functional applications. Always learning
                    and exploring new technologies.
                  </p>
                </div>

                {/* Card 2 - Approach */}
                <div
                  className="glare-card"
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    backdropFilter: "blur(10px)",
                    padding: "30px",
                    borderRadius: "16px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    position: "relative",
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                  }}
                >
                  <div className="glare-effect"></div>
                  <h3
                    style={{
                      fontSize: "24px",
                      fontWeight: "700",
                      color: "#fff",
                      marginBottom: "16px",
                      fontFamily: "'Space Grotesk', sans-serif",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    💡 Approach
                  </h3>
                  <p
                    style={{
                      fontSize: "16px",
                      lineHeight: "1.8",
                      color: "rgba(255,255,255,0.9)",
                      fontFamily: "'Inter', sans-serif",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    I believe in writing clean, maintainable code and creating
                    user experiences that are both beautiful and intuitive. Detail
                    matters.
                  </p>
                </div>

                {/* Card 3 - Goals */}
                <div
                  className="glare-card"
                  onMouseMove={handleCardMouseMove}
                  onMouseLeave={handleCardMouseLeave}
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    backdropFilter: "blur(10px)",
                    padding: "30px",
                    borderRadius: "16px",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    position: "relative",
                    overflow: "hidden",
                    transition: "all 0.3s ease",
                  }}
                >
                  <div className="glare-effect"></div>
                  <h3
                    style={{
                      fontSize: "24px",
                      fontWeight: "700",
                      color: "#fff",
                      marginBottom: "16px",
                      fontFamily: "'Space Grotesk', sans-serif",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    🚀 Goals
                  </h3>
                  <p
                    style={{
                      fontSize: "16px",
                      lineHeight: "1.8",
                      color: "rgba(255,255,255,0.9)",
                      fontFamily: "'Inter', sans-serif",
                      position: "relative",
                      zIndex: 2,
                    }}
                  >
                    Continuously improving my craft and building projects that make
                    a difference. Open to collaborations and exciting
                    opportunities.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ==================== SKILLS SECTION ==================== */}
          <section
            id="skills"
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 20px",
            }}
          >
            <div
              style={{
                maxWidth: "1200px",
                width: "100%",
              }}
            >
              {/* ScrollFloat to Skills heading */}
              <ScrollFloat
                containerClassName="about-title"
                scrollStart="top bottom-=100"
                scrollEnd="bottom center"
                stagger={0.03}
              >
                My Skills
              </ScrollFloat>

              <p
                style={{
                  textAlign: "center",
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.85)",
                  marginBottom: "60px",
                  maxWidth: "600px",
                  margin: "0 auto 60px",
                  fontFamily: "'Inter', sans-serif",
                  lineHeight: "1.8",
                }}
              >
                Technologies and tools I work with to bring ideas to life
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: "24px",
                  maxWidth: "900px",
                  margin: "0 auto",
                }}
              >
                {skills.map((skill, index) => (
                  <div
                    key={index}
                    style={{
                      background: "rgba(255, 255, 255, 0.12)",
                      backdropFilter: "blur(10px)",
                      padding: "28px 20px",
                      borderRadius: "16px",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      textAlign: "center",
                      transition: "all 0.3s ease",
                      cursor: "none",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform =
                        "translateY(-8px) scale(1.05)";
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.18)";
                      e.currentTarget.style.borderColor = skill.color;
                      e.currentTarget.style.boxShadow = `0 20px 40px ${skill.color}40`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0) scale(1)";
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.12)";
                      e.currentTarget.style.borderColor =
                        "rgba(255, 255, 255, 0.2)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div
                      style={{
                        color: skill.color,
                        marginBottom: "12px",
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      {skill.icon}
                    </div>
                    <h3
                      style={{
                        fontSize: "16px",
                        fontWeight: "600",
                        color: "#fff",
                        fontFamily: "'Space Grotesk', sans-serif",
                        letterSpacing: "0.3px",
                      }}
                    >
                      {skill.name}
                    </h3>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ==================== PROJECTS SECTION ==================== */}
          <section
            id="projects"
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 20px",
            }}
          >
            <div
              style={{
                maxWidth: "1200px",
                width: "100%",
              }}
            >
              {/* ScrollFloat to Projects heading */}
              <ScrollFloat
                containerClassName="about-title"
                scrollStart="top bottom-=100"
                scrollEnd="bottom center"
                stagger={0.03}
              >
                Featured Projects
              </ScrollFloat>

              <p
                style={{
                  textAlign: "center",
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.85)",
                  marginBottom: "60px",
                  maxWidth: "600px",
                  margin: "0 auto 60px",
                  fontFamily: "'Inter', sans-serif",
                  lineHeight: "1.8",
                }}
              >
                A showcase of my recent work and side projects
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: "30px",
                }}
              >
                {projects.map((project, index) => (
                  <div
                    key={index}
                    style={{
                      background: "rgba(255, 255, 255, 0.12)",
                      backdropFilter: "blur(10px)",
                      padding: "32px",
                      borderRadius: "20px",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      transition: "all 0.4s ease",
                      cursor: "none",
                      display: "flex",
                      flexDirection: "column",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-8px)";
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.18)";
                      e.currentTarget.style.borderColor = project.color;
                      e.currentTarget.style.boxShadow = `0 20px 60px ${project.color}40`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.background =
                        "rgba(255, 255, 255, 0.12)";
                      e.currentTarget.style.borderColor =
                        "rgba(255, 255, 255, 0.2)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div
                      style={{
                        color: project.color,
                        marginBottom: "20px",
                      }}
                    >
                      {project.icon}
                    </div>

                    <h3
                      style={{
                        fontSize: "22px",
                        fontWeight: "700",
                        color: "#fff",
                        marginBottom: "12px",
                        fontFamily: "'Space Grotesk', sans-serif",
                      }}
                    >
                      {project.title}
                    </h3>

                    <p
                      style={{
                        fontSize: "15px",
                        lineHeight: "1.8",
                        color: "rgba(255,255,255,0.85)",
                        marginBottom: "20px",
                        flex: 1,
                        fontFamily: "'Inter', sans-serif",
                      }}
                    >
                      {project.description}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "8px",
                        marginBottom: "20px",
                      }}
                    >
                      {project.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          style={{
                            padding: "6px 14px",
                            fontSize: "12px",
                            fontWeight: "600",
                            background: `${project.color}20`,
                            color: project.color,
                            borderRadius: "8px",
                            border: `1px solid ${project.color}40`,
                            fontFamily: "'Space Grotesk', sans-serif",
                            letterSpacing: "0.3px",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <a
                      href={project.link}
                      style={{
                        color: project.color,
                        fontSize: "14px",
                        fontWeight: "600",
                        textDecoration: "none",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        fontFamily: "'Space Grotesk', sans-serif",
                        letterSpacing: "0.3px",
                      }}
                    >
                      View Project →
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ==================== FUTURE PROSPECTS SECTION ==================== */}
          <section
            id="future"
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 20px",
            }}
          >
            <div
              style={{
                maxWidth: "1200px",
                width: "100%",
              }}
            >
              {/* ScrollFloat to Future heading */}
              <ScrollFloat
                containerClassName="about-title"
                scrollStart="top bottom-=100"
                scrollEnd="bottom center"
                stagger={0.03}
              >
                Future Prospects
              </ScrollFloat>

              <p
                style={{
                  textAlign: "center",
                  fontSize: "18px",
                  color: "rgba(255,255,255,0.85)",
                  marginBottom: "60px",
                  maxWidth: "700px",
                  margin: "0 auto 60px",
                  fontFamily: "'Inter', sans-serif",
                  lineHeight: "1.8",
                }}
              >
                Exciting projects and technologies I'm exploring to push the boundaries of what's possible
              </p>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "30px",
                }}
              >
                {futureProspects.map((prospect, index) => (
                  <div
                    key={index}
                    className="glare-card"
                    onMouseMove={handleCardMouseMove}
                    onMouseLeave={handleCardMouseLeave}
                    style={{
                      background: "rgba(255, 255, 255, 0.12)",
                      backdropFilter: "blur(10px)",
                      padding: "32px",
                      borderRadius: "20px",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      position: "relative",
                      overflow: "hidden",
                      transition: "all 0.3s ease",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div className="glare-effect"></div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "20px",
                        position: "relative",
                        zIndex: 2,
                      }}
                    >
                      <div style={{ color: prospect.color }}>
                        {prospect.icon}
                      </div>
                      <span
                        style={{
                          padding: "4px 12px",
                          fontSize: "11px",
                          fontWeight: "600",
                          background: `${prospect.color}20`,
                          color: prospect.color,
                          borderRadius: "12px",
                          border: `1px solid ${prospect.color}40`,
                          fontFamily: "'Space Grotesk', sans-serif",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {prospect.status}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: "22px",
                        fontWeight: "700",
                        color: "#fff",
                        marginBottom: "12px",
                        fontFamily: "'Space Grotesk', sans-serif",
                        position: "relative",
                        zIndex: 2,
                      }}
                    >
                      {prospect.title}
                    </h3>

                    <p
                      style={{
                        fontSize: "15px",
                        lineHeight: "1.8",
                        color: "rgba(255,255,255,0.85)",
                        fontFamily: "'Inter', sans-serif",
                        position: "relative",
                        zIndex: 2,
                        flex: 1,
                      }}
                    >
                      {prospect.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ==================== CONTACT SECTION ==================== */}
          <section
            id="contact"
            style={{
              minHeight: "60vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 20px",
            }}
          >
            <div
              style={{
                maxWidth: "800px",
                width: "100%",
                textAlign: "center",
              }}
            >
              {/* ScrollFloat to Contact heading */}
              <ScrollFloat
                containerClassName="about-title"
                scrollStart="top bottom-=100"
                scrollEnd="bottom center"
                stagger={0.03}
              >
                Let's Work Together
              </ScrollFloat>

              <p
                style={{
                  fontSize: "18px",
                  lineHeight: "1.8",
                  color: "rgba(255,255,255,0.85)",
                  marginBottom: "40px",
                  marginTop: "24px",
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                I'm always open to discussing new projects, creative ideas, or
                opportunities to be part of your vision.
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "16px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                <a
                  href="mailto:pranjalchoudhary30@gmail.com"
                  style={{
                    padding: "14px 32px",
                    fontSize: "16px",
                    fontWeight: "600",
                    background: isDark
                      ? "linear-gradient(135deg, #7cff67, #00d4ff)"
                      : "linear-gradient(135deg, #ff6b9d, #feca57)",
                    color: "#000",
                    border: "none",
                    borderRadius: "12px",
                    cursor: "none",
                    textDecoration: "none",
                    display: "inline-block",
                    transition: "all 0.3s ease",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
                    fontFamily: "'Space Grotesk', sans-serif",
                    letterSpacing: "0.5px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 8px 30px rgba(0,0,0,0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 20px rgba(0,0,0,0.2)";
                  }}
                >
                  Email Me
                </a>

                <GitHubPreviewCard
                  username="Pranjal Choudhary"
                  profileUrl="https://github.com/pranjalchoudhary30"
                />
              </div>
            </div>
          </section>
        </div>

        {/* ==================== DOCK ==================== */}
        <div
          style={{
            position: "fixed",
            bottom: 20,
            width: "100%",
            zIndex: 4,
          }}
        >
          <Dock
            items={dockItems}
            panelHeight={68}
            baseItemSize={50}
            magnification={70}
          />
        </div>

        {/* Add keyframe animations and font imports */}
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700;800&display=swap');

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .hero-title {
            font-size: clamp(32px, 8vw, 72px);
            font-weight: 800;
            color: #fff;
            letter-spacing: -2px;
            line-height: 1.1;
            text-align: center;
            margin: 0;
            font-family: 'Space Grotesk', sans-serif;
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
            gap: 0.5rem;
          }

          .hero-title-text {
            font-size: clamp(32px, 8vw, 72px);
            font-weight: 800;
            color: #fff;
            letter-spacing: -2px;
            line-height: 1.1;
            margin: 0;
            font-family: 'Space Grotesk', sans-serif;
          }

          .hero-comic-text {
            font-size: clamp(32px, 8vw, 72px) !important;
            line-height: 1.1 !important;
          }

          .hero-title span {
            display: inline-block;
          }

          .about-title {
            font-size: clamp(36px, 6vw, 56px);
            font-weight: 800;
            color: #fff;
            letter-spacing: -1.5px;
            text-align: center;
            margin-bottom: 0;
            font-family: 'Space Grotesk', sans-serif;
          }

          /* Glare Effect for Cards */
          .glare-card {
            --mouse-x: 50%;
            --mouse-y: 50%;
          }

          .glare-effect {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border-radius: 16px;
            opacity: 0;
            transition: opacity 0.3s ease;
            pointer-events: none;
            background: radial-gradient(
              600px circle at var(--mouse-x) var(--mouse-y),
              rgba(255, 255, 255, 0.15),
              transparent 40%
            );
          }

          .glare-card:hover .glare-effect {
            opacity: 1;
          }

          .glare-card:hover {
            border-color: rgba(255, 255, 255, 0.4) !important;
            box-shadow: 0 8px 32px rgba(255, 255, 255, 0.1);
          }
        `}</style>
      </div>
    </ClickSpark>
  );
}