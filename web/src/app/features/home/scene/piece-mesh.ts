import {
  CanvasTexture,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Quaternion,
  Euler,
  Shape,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { PieceArt } from './piece-art';
import { PiecePlan } from './scene-layout';
import { ScenePalette } from './scene-contract';

const RADIUS: Readonly<Record<PiecePlan['kind'], number>> = {
  chat: 0.2,
  slot: 0.16,
  paper: 0.06,
  cell: 0.16,
  sheet: 0.04,
  typing: 0.16,
};
const DEPTH: Partial<Record<PiecePlan['kind'], number>> = { paper: 0.05, sheet: 0.03 };

/** One card of the story: a thick rounded body with its print on the front. */
export class PieceMesh {
  readonly object = new Group();
  readonly positions: readonly Vector3[];
  readonly turns: readonly Quaternion[];
  readonly body: Mesh<ExtrudeGeometry, MeshPhysicalMaterial>;
  private readonly face: Mesh<PlaneGeometry, MeshBasicMaterial>;

  constructor(
    readonly plan: PiecePlan,
    palette: ScenePalette,
    art: PieceArt,
    private readonly compact: boolean,
  ) {
    const depth = DEPTH[plan.kind] ?? 0.14;
    this.body = new Mesh(
      this.cardGeometry(depth),
      new MeshPhysicalMaterial({
        color: this.colorOf(palette),
        roughness: 0.34,
        clearcoat: 0.5,
        clearcoatRoughness: 0.3,
      }),
    );
    this.body.castShadow = this.body.receiveShadow = true;
    this.face = this.printed(art);
    this.face.position.z = depth / 2 + 0.034;
    this.object.add(this.body, this.face);
    this.positions = plan.stations.map((station) => new Vector3(...station.position));
    this.turns = plan.stations.map((station) =>
      new Quaternion().setFromEuler(new Euler(...station.rotation)),
    );
  }

  get texture(): CanvasTexture | null {
    return this.face.material.map as CanvasTexture | null;
  }

  dispose(): void {
    this.texture?.dispose();
    for (const mesh of [this.body, this.face]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  }

  /** The agent's messages and every other typing bubble are teal. */
  private colorOf(palette: ScenePalette): string {
    const { kind, index } = this.plan;
    if ((kind === 'chat' || kind === 'typing') && index % 2 === 1) {
      return palette.bubble;
    }
    return kind === 'sheet' ? palette.chalk : palette.white;
  }

  /** A bubble has a sharp corner on the side of who speaks. */
  private cardGeometry(depth: number): ExtrudeGeometry {
    const { kind, index, size } = this.plan;
    const [width, height] = size;
    const r = RADIUS[kind];
    const speaks = kind === 'chat' || kind === 'typing';
    const left = speaks && index % 2 === 0 ? 0.03 : r;
    const right = speaks && index % 2 === 1 ? 0.03 : r;
    const x = -width / 2;
    const y = -height / 2;
    const shape = new Shape();
    shape.moveTo(x + left, y);
    shape.lineTo(x + width - right, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + right);
    shape.lineTo(x + width, y + height - r);
    shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    shape.lineTo(x + r, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - r);
    shape.lineTo(x, y + left);
    shape.quadraticCurveTo(x, y, x + left, y);
    const geometry = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: this.compact ? 2 : 4,
      curveSegments: this.compact ? 5 : 10,
    });
    geometry.translate(0, 0, -depth / 2);
    return geometry;
  }

  private printed(art: PieceArt): Mesh<PlaneGeometry, MeshBasicMaterial> {
    const [width, height] = this.plan.size;
    const canvas = document.createElement('canvas');
    canvas.width = width * art.texels;
    canvas.height = height * art.texels;
    const pen = canvas.getContext('2d');
    if (pen) {
      pen.scale(art.texels, art.texels);
      art.paint(pen, this.plan);
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return new Mesh(
      new PlaneGeometry(width, height),
      new MeshBasicMaterial({ map, transparent: true, toneMapped: false }),
    );
  }
}
