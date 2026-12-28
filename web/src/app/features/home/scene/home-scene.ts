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
import { PieceArt } from './piece-art';
import { PieceMesh } from './piece-mesh';
import { PieceMotion } from './piece-motion';
import { SceneFrame, SceneRequest, SceneView } from './scene-contract';
import { BOOKED_SLOT_INDEX, planPieces } from './scene-layout';
import { clamp, ease, mix } from './scroll-progress';

/** Pieces built in each idle period. */
const BATCH = 4;
const WIDE = 820;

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
  private width = 1;
  private height = 1;

  private constructor(
    private readonly renderer: WebGLRenderer,
    private readonly request: SceneRequest,
  ) {
    const { palette } = request;
    this.white = new Color(palette.white);
    this.marked = new Color(palette.tape).multiplyScalar(0.62);
    renderer.toneMapping = NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    this.scene.background = new Color(palette.pine);
    this.scene.fog = new Fog(palette.pine, 12, 22);
    this.scene.environmentIntensity = 0.55;
    this.camera.position.z = 12;
    this.addLights();
    this.scene.add(this.world);
  }

  /** Throws where WebGL is not available. The setup is spread over idle periods. */
  static async create(request: SceneRequest): Promise<HomeScene> {
    // Apart from the download: creating the context is a long task of its own.
    await request.idle();
    const renderer = new WebGLRenderer({
      canvas: request.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const view = new HomeScene(renderer, request);
    await view.build();
    return view;
  }

  resize(width: number, height: number, pixelRatio: number): void {
    this.width = width;
    this.height = height;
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
      wide: this.width > WIDE,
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
  }

  private async build(): Promise<void> {
    const { palette, labels, idle } = this.request;
    await idle();
    const generator = new PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = generator.fromScene(room, 0.04);
    this.scene.environment = this.environment.texture;
    room.dispose();
    generator.dispose();
    const art = new PieceArt(labels, palette);
    const plans = planPieces(labels.chat.map((lines) => lines.length));
    for (const [index, plan] of plans.entries()) {
      if (index % BATCH === 0) {
        await idle();
      }
      const piece = new PieceMesh(plan, palette, art);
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
    this.agent = new AgentFigure(palette);
    this.world.add(this.agent.object);
    await idle();
    await this.renderer.compileAsync(this.scene, this.camera);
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

  /** Beside the text on wide screens and above it on phones. */
  private place(scene: number, time: number): { side: number; size: number } {
    const wide = this.width > WIDE;
    const ratio = this.width / this.height;
    const middle = clamp((scene - 3.35) / 0.5);
    const closing = ease(clamp(scene - 4));
    const side = wide
      ? mix(ratio * (1.95 - 0.42 * clamp(1 - Math.abs(scene - 3))), 0, ease(middle))
      : 0;
    const size = wide ? clamp(ratio / 1.55, 0.72, 1.08) : clamp(ratio * 1.28, 0.5, 0.8);
    this.world.position.set(side, wide ? mix(0, 1.6, closing) : mix(1.45, 1.1, ease(middle)), 0);
    this.world.scale.setScalar(size * (wide ? mix(1, 0.66, closing) : 1));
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
