"use client";

import React, { createContext, useContext, useRef } from "react";

interface VideoContextValue {
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

const VideoContext = createContext<VideoContextValue>({
  videoRef: { current: null },
});

export function VideoProvider({ children }: { children: React.ReactNode }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  return (
    <VideoContext.Provider value={{ videoRef }}>
      {children}
    </VideoContext.Provider>
  );
}

export function useVideoRef() {
  return useContext(VideoContext).videoRef;
}
