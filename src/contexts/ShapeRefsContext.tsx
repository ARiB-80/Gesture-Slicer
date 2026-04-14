"use client";

import React, { createContext, useContext, useRef } from "react";
import type { RapierRigidBody } from "@react-three/rapier";

type ShapeRefsMap = Map<string, RapierRigidBody>;

const ShapeRefsContext = createContext<React.MutableRefObject<ShapeRefsMap>>(
  { current: new Map() }
);

export function ShapeRefsProvider({ children }: { children: React.ReactNode }) {
  const refsMap = useRef<ShapeRefsMap>(new Map());
  return (
    <ShapeRefsContext.Provider value={refsMap}>
      {children}
    </ShapeRefsContext.Provider>
  );
}

export function useShapeRefs() {
  return useContext(ShapeRefsContext);
}
