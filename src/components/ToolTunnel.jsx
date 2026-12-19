"use client";
import { useEffect, useRef } from "react";

export default function ToolTunnel({ tools, onClose }) {
  const container = useRef(null);
  useEffect(() => {
    let disposed = false;
    const host = container.current;
    import("./toolTunnelGallery.js")
      .then(() => {
        if (disposed) return;
        const gallery = document.createElement("cv-tool-tunnel");
        if (tools) gallery.tools = tools;
        host.replaceChildren(gallery);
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
  return <div ref={container} className="cv-tunnel" />;
}
