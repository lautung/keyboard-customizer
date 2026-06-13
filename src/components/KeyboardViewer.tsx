"use client";

import { useEffect, useRef } from "react";
import type { KeyboardConfig } from "@/lib/config";
import { createKeyboardScene, type KeyboardSceneController } from "@/lib/keyboard-scene";

type KeyboardViewerProps = {
  config: KeyboardConfig;
};

export function KeyboardViewer({ config }: KeyboardViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef(config);
  const sceneRef = useRef<KeyboardSceneController | null>(null);

  useEffect(() => {
    configRef.current = config;
    sceneRef.current?.update(config);
  }, [config]);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const scene = createKeyboardScene(containerRef.current, () => configRef.current);
    sceneRef.current = scene;

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="viewer-canvas" ref={containerRef}>
      <div className="canvas-loading">正在加载 3D 模型...</div>
    </div>
  );
}
