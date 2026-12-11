"use client";

import { Component, type ReactNode } from "react";

/** If WebGL is unavailable or the scene throws, drop the canvas and keep the page usable. */
export default class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("Galaxy disabled:", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
