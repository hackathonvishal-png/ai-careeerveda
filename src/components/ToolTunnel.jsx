"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ParticleRays from "./ParticleRays";

export default function ToolTunnel({ tools, onClose }) {
  const container = useRef(null);
  const [entrance, setEntrance] = useState(null);
  useEffect(() => {
    let disposed = false;
    const host = container.current;
    import("./toolTunnelGallery.js")
      .then(() => {
        if (disposed) return;
        const gallery = document.createElement("cv-tool-tunnel");
        if (tools) gallery.tools = tools;
        host.replaceChildren(gallery);
        setEntrance(gallery.shadowRoot.querySelector(".entrance"));
        gallery.shadowRoot.querySelector(".back").focus({ preventScroll: true });
        host.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
      })
      .catch((error) => console.error("Tool gallery unavailable", error));
    return () => {
      disposed = true;
      host.replaceChildren();
    };
  }, [tools]);
  useEffect(() => {
    const host = container.current;
    host.addEventListener("close-tunnel", onClose);
    return () => host.removeEventListener("close-tunnel", onClose);
  }, [onClose]);
  return (
    <div ref={container} className="cv-tunnel">
      {entrance && createPortal(
        <ParticleRays
          color="#ffffff"
          particleColor="#06b6d4"
          spread={1.75}
          intensity={0.85}
          particleCount={16500}
          intro
        />,
        entrance,
      )}
    </div>
  );
}
