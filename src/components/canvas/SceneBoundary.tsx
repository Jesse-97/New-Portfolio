"use client";

import { Component, type ReactNode } from "react";
import { useSite } from "@/lib/store";

/** If WebGL is unavailable or the scene throws, drop the canvas and keep the page usable. */
export default class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("Galaxy disabled:", error);
    // Let the preloader finish instead of waiting for a first frame that will never come.
    useSite.getState().setSceneReady();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
