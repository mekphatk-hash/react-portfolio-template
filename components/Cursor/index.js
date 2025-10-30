import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

// Small, dependency-free custom cursor that follows the pointer
const Cursor = () => {
  const { theme } = useTheme();
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const requestRef = useRef(null);
  const mouseX = useRef(0);
  const mouseY = useRef(0);
  const [isHovering, setIsHovering] = useState(false);

  const getCursorColor = () => {
    if (theme === "dark") return "#fff";
    if (theme === "light") return "#000";
    return "#000";
  };

  useEffect(() => {
    const onMouseMove = (e) => {
      mouseX.current = e.clientX;
      mouseY.current = e.clientY;
      // position dot immediately
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    // smooth follow for ring
    const render = () => {
      const ring = ringRef.current;
      if (ring) {
        const rect = ring.getBoundingClientRect();
        const curX = rect.left + rect.width / 2;
        const curY = rect.top + rect.height / 2;
        const dx = mouseX.current - curX;
        const dy = mouseY.current - curY;
        ring.style.transform = `translate3d(${curX + dx * 0.15}px, ${curY + dy * 0.15}px, 0)`;
      }
      requestRef.current = requestAnimationFrame(render);
    };

    const onLinkEnter = () => setIsHovering(true);
    const onLinkLeave = () => setIsHovering(false);

    document.addEventListener("mousemove", onMouseMove);
    // attach hover listeners to elements with .link class
    const links = document.querySelectorAll(".link");
    links.forEach((el) => {
      el.addEventListener("mouseenter", onLinkEnter);
      el.addEventListener("mouseleave", onLinkLeave);
    });

    requestRef.current = requestAnimationFrame(render);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      links.forEach((el) => {
        el.removeEventListener("mouseenter", onLinkEnter);
        el.removeEventListener("mouseleave", onLinkLeave);
      });
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // hide default cursor and render our own
  return (
    <>
      <div
        ref={dotRef}
        className="cv-dot"
        style={{ background: getCursorColor() }}
      />
      <div
        ref={ringRef}
        className={`cv-ring ${isHovering ? "cv-ring--active" : ""}`}
        style={{ borderColor: getCursorColor() }}
      />

      <style jsx>{`
        :global(html, body) {
          cursor: none !important;
        }
        .cv-dot {
          position: fixed;
          top: 0;
          left: 0;
          width: 8px;
          height: 8px;
          border-radius: 999px;
          transform: translate3d(-50%, -50%, 0);
          pointer-events: none;
          z-index: 9999;
          transition: background 150ms ease;
        }
        .cv-ring {
          position: fixed;
          top: 0;
          left: 0;
          width: 36px;
          height: 36px;
          border-radius: 999px;
          border: 2px solid;
          transform: translate3d(-50%, -50%, 0);
          pointer-events: none;
          z-index: 9998;
          transition: transform 120ms ease, border-color 150ms ease, opacity 120ms ease;
          opacity: 0.9;
        }
        .cv-ring--active {
          transform: translate3d(-50%, -50%, 0) scale(1.6) !important;
          opacity: 0.7;
        }
      `}</style>
    </>
  );
};

export default Cursor;
