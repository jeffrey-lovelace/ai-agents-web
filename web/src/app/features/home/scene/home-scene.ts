import {
  Color,
  DirectionalLight,
  Fog,
  Group,
  NeutralToneMapping,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AgentFigure } from './agent-figure';
import { frameScene, Screen, WIDE } from './framing';
import { PieceArt } from './piece-art';
import { PieceMesh } from './piece-mesh';
import { PieceMotion } from './piece-motion';
import { SceneFrame, SceneRequest, SceneView } from './scene-contract';
import { BOOKED_SLOT_INDEX, planPieces } from './scene-layout';
import { clamp } from './scroll-progress';

/** Pieces built, and uploaded, in each idle period. */
const BATCH = 2;
const UPLOAD_BATCH = 8;

/** The Three.js scene of the home page. */
export class HomeScene implements SceneView {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(35, 1, 0.1, 60);
  private readonly world = new Group();
  private readonly sun = new DirectionalLight(undefined, 2.5);
  private readonly motion = new PieceMotion();
  private readonly pieces: PieceMesh[] = [];
  private readonly pointer = new Vector3();
  private readonly eased = { x: 0, y: 0 };
  private readonly white: Color;
  private readonly marked: Color;
  private agent?: AgentFigure;
  private environment?: WebGLRenderTarget;
  private screen: Screen = { width: 1, height: 1, textTops: [] };
  /** On a phone the scene is drawn with less: it is small there and the processor is slower. */
  private readonly compact: boolean;

  private constructor(
    private readonly renderer: WebGLRenderer,
    private readonly request: SceneRequest,
  ) {
    const { palette, compact } = request;
    this.compact = compact;
    this.white = new Color(palette.white);
    this.marked = new Color(palette.tape).multiplyScalar(0.62);
    // Asking for the compiler log waits for each shader: our materials are the library's own.
    renderer.debug.checkShaderErrors = false;
    renderer.toneMapping = NeutralToneMapping;
    renderer.shadowMap.enabled = !compact;
    renderer.shadowMap.type = PCFSoftShadowMap;
    // A clear color is not tone mapped, so it is exactly the pine of the page around the canvas.
    renderer.setClearColor(palette.pine);
    this.scene.fog = new Fog(palette.pine, 12, 22);
    this.scene.environmentIntensity = 0.55;
    this.camera.position.z = 12;
    this.addLights();
    this.scene.add(this.world);
  }

  /** Throws where WebGL is not available. The setup is spread over idle periods. */
  static async create(
    request: SceneRequest,
    createRenderer = (canvas: HTMLCanvasElement) =>
      new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }),
  ): Promise<HomeScene> {
    // Apart from the download: creating the context is a long task of its own.
    await request.idle();
    const view = new HomeScene(createRenderer(request.canvas), request);
    try {
      await view.build();
    } catch (error) {
      view.dispose();
      throw error;
    }
    return view;
  }

  lost(): boolean {
    return this.renderer.getContext().isContextLost();
  }

  resize(width: number, height: number, pixelRatio: number, textTops: readonly number[]): void {
    this.screen = { width, height, textTops };
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  draw({ scene, time, pointer }: SceneFrame): void {
    const k = Math.min(4, Math.floor(scene));
    const f = scene - k;
    this.eased.x += ((pointer?.x ?? 0) - this.eased.x) * 0.06;
    this.eased.y += ((pointer?.y ?? 0) - this.eased.y) * 0.06;
    const { side, size } = this.place(scene, time);
    this.pointer
      .set(this.eased.x * this.camera.aspect * 3.78 - side, this.eased.y * 3.78, 1)
      .divideScalar(size);
    const context = {
      k,
      f,
      time,
      wide: this.screen.width > WIDE,
      textEdge: (this.camera.aspect * 3.78 * 0.14 - side) / size,
      pointer: pointer ? this.pointer : null,
    };
    this.pieces.forEach((piece) => this.motion.apply(piece, context));
    this.agent?.pose(k, f, time, scene);
    this.markBooking(scene);
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    this.pieces.forEach((piece) => piece.dispose());
    this.agent?.dispose();
    this.environment?.dispose();
    this.sun.shadow.dispose();
    this.renderer.dispose();
    // The browser allows few contexts at once: this one is given back now, not when it is collected.
    this.renderer.forceContextLoss();
  }

  private async build(): Promise<void> {
    const { palette, labels, idle } = this.request;
    await idle();
    const generator = new PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    await idle();
    this.environment = generator.fromScene(room, 0.04, 0.1, 100, {
      size: this.compact ? 64 : 128,
    });
    this.scene.environment = this.environment.texture;
    room.dispose();
    generator.dispose();
    const art = new PieceArt(labels, palette, this.compact ? 150 : 240);
    const plans = planPieces(labels.chat.map((lines) => lines.length));
    for (const [index, plan] of plans.entries()) {
      if (index % BATCH === 0) {
        await idle();
      }
      const piece = new PieceMesh(plan, palette, art, this.compact);
      if (plan.kind === 'slot' && plan.index === BOOKED_SLOT_INDEX) {
        piece.body.material.toneMapped = false;
      }
      if (piece.texture) {
        this.renderer.initTexture(piece.texture);
      }
      this.pieces.push(piece);
      this.world.add(piece.object);
    }
    await idle();
    this.agent = new AgentFigure(palette, this.compact);
    this.world.add(this.agent.object);
    await idle();
    await this.renderer.compileAsync(this.scene, this.camera);
    await this.upload();
  }

  /** Sends the geometry to the graphics card a few pieces at a time, before the first frame is shown. */
  private async upload(): Promise<void> {
    const { idle } = this.request;
    this.pieces.forEach((piece) => (piece.object.visible = false));
    for (let from = 0; from < this.pieces.length; from += UPLOAD_BATCH) {
      await idle();
      this.pieces
        .slice(from, from + UPLOAD_BATCH)
        .forEach((piece) => (piece.object.visible = true));
      this.renderer.render(this.scene, this.camera);
    }
  }

  private addLights(): void {
    this.sun.position.set(-5, 7, 9);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.radius = 6;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    Object.assign(this.sun.shadow.camera, {
      left: -7,
      right: 7,
      top: 6,
      bottom: -6,
      near: 1,
      far: 26,
    });
    const rim = new PointLight(this.request.palette.glow, 60, 30);
    rim.position.set(6, -3, -4);
    this.scene.add(this.sun, rim);
  }

  private place(scene: number, time: number): { side: number; size: number } {
    const { side, lift, size } = frameScene(scene, this.screen);
    this.world.position.set(side, lift, 0);
    this.world.scale.setScalar(size);
    this.world.rotation.set(
      -this.eased.y * 0.07,
      this.eased.x * 0.13 + Math.sin(time * 0.35) * 0.03,
      0,
    );
    return { side, size };
  }

  /** The booked time turns yellow while the calendar is shown. */
  private markBooking(scene: number): void {
    const booked = this.pieces.find(
      ({ plan }) => plan.kind === 'slot' && plan.index === BOOKED_SLOT_INDEX,
    );
    const here = clamp(1 - Math.abs(scene - 2) * 5);
    booked?.body.material.color.lerpColors(this.white, this.marked, here);
  }
}
