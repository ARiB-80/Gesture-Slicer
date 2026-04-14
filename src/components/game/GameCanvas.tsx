"use client";

import dynamic from "next/dynamic";
import { VideoProvider } from "@/contexts/VideoContext";
import { ShapeRefsProvider } from "@/contexts/ShapeRefsContext";

// Dynamic import keeps all WebGL/MediaPipe code out of SSR
const GameCanvasInner = dynamic(() => import("./GameCanvasInner"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-black" />,
});

export default function GameCanvas() {
  return (
    <VideoProvider>
      <ShapeRefsProvider>
        <div className="relative w-full h-full bg-black">
          <GameCanvasInner />
        </div>
      </ShapeRefsProvider>
    </VideoProvider>
  );
}
