import { useEffect, useRef, useState } from "react";

const BUILDING2_CANVAS_WIDTH = 1258;

export default function Building2Canvas({
  children,
}: {
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [{ scale, height }, setCanvasSize] = useState({
    scale: 1,
    height: 0,
  });

  useEffect(() => {
    const updateCanvasSize = () => {
      const container = containerRef.current;
      const content = contentRef.current;
      if (!container || !content) return;

      const nextScale = Math.min(
        1,
        container.clientWidth / BUILDING2_CANVAS_WIDTH
      );
      setCanvasSize({
        scale: nextScale,
        height: content.scrollHeight * nextScale,
      });
    };

    updateCanvasSize();

    const resizeObserver = new ResizeObserver(updateCanvasSize);
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    if (contentRef.current) resizeObserver.observe(contentRef.current);
    window.addEventListener("resize", updateCanvasSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateCanvasSize);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden"
      style={{ height: height || undefined }}
    >
      <div
        ref={contentRef}
        className="origin-top-left"
        style={{
          width: BUILDING2_CANVAS_WIDTH,
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
