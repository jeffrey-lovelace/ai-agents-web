/** What the lifecycle of the scene needs from the renderer and the smooth scroll, without either. */
export interface SceneFrame {
  /** Scene number with decimals, from `sceneAt`. */
  readonly scene: number;
  /** Seconds. It stands still while the motion is paused or reduced. */
  readonly time: number;
  /** The pointer from -1 to 1 on each axis, or null when it must be ignored. */
  readonly pointer: { readonly x: number; readonly y: number } | null;
}

export interface SceneView {
  resize(width: number, height: number, pixelRatio: number, textTops: readonly number[]): void;
  draw(frame: SceneFrame): void;
  /** True when the browser has taken the graphics context away. */
  lost(): boolean;
  dispose(): void;
}

export interface SmoothScroll {
  raf(time: number): void;
  destroy(): void;
}

/** The words drawn on the pieces, already in the language of the page. */
export interface SceneLabels {
  readonly chat: readonly (readonly string[])[];
  readonly slots: readonly { readonly day: string; readonly time: string }[];
  readonly invoiceTitle: string;
  readonly invoiceTotal: string;
  readonly cells: readonly { readonly label: string; readonly value: string }[];
}

/** The colors of `tokens.css` that the scene draws with. */
export interface ScenePalette {
  readonly pine: string;
  readonly bubble: string;
  readonly glow: string;
  readonly tape: string;
  readonly ink: string;
  readonly slate: string;
  readonly line: string;
  readonly chalk: string;
  readonly white: string;
}

export interface SceneRequest {
  readonly canvas: HTMLCanvasElement;
  readonly palette: ScenePalette;
  readonly labels: SceneLabels;
  /** A narrow screen: smaller textures, simpler shapes and no shadows. */
  readonly compact: boolean;
  /** Waits until the browser is free, so the setup never blocks for long. */
  readonly idle: () => Promise<void>;
}

export interface SceneBundle {
  createView(request: SceneRequest): Promise<SceneView>;
  createSmoothScroll(): SmoothScroll;
}
