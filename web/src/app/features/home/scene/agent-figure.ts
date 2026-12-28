import {
  CapsuleGeometry,
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { AGENT_PATH } from './scene-layout';
import { ScenePalette } from './scene-contract';
import { BALL_FULL, BALL_HOLDS, clamp, ease, mix } from './scroll-progress';

/** The sphere of the logo, which is the agent, between its two posts. */
export class AgentFigure {
  readonly object = new Group();
  private readonly ball: Mesh<SphereGeometry, MeshPhysicalMaterial>;
  private readonly posts: readonly { readonly side: number; readonly group: Group }[];
  private readonly postMaterial: MeshPhysicalMaterial;
  private readonly postGeometries: CapsuleGeometry[] = [];
  private readonly places = AGENT_PATH.map((stop) => new Vector3(...stop.position));
  private readonly color: Color;

  constructor(palette: ScenePalette, compact: boolean) {
    this.color = new Color(palette.tape);
    this.ball = new Mesh(
      compact ? new SphereGeometry(1, 56, 40) : new SphereGeometry(1, 96, 64),
      new MeshPhysicalMaterial({
        color: this.color,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        emissive: this.color,
        emissiveIntensity: 0.12,
        toneMapped: false,
      }),
    );
    this.ball.castShadow = true;
    this.postMaterial = new MeshPhysicalMaterial({
      color: palette.white,
      roughness: 0.25,
      clearcoat: 0.8,
    });
    this.posts = [-1, 1].map((side) => ({ side, group: this.post(side) }));
    this.object.add(this.ball, ...this.posts.map((post) => post.group));
  }

  /** `k` is the scene that is being left and `f` how far the next one has come. */
  pose(k: number, f: number, time: number, scene: number): void {
    this.moveBall(k, f, time, scene);
    this.paintBall(k, f);
    this.movePosts(k, f);
  }

  dispose(): void {
    this.ball.geometry.dispose();
    this.ball.material.dispose();
    this.postGeometries.forEach((geometry) => geometry.dispose());
    this.postMaterial.dispose();
  }

  private moveBall(k: number, f: number, time: number, scene: number): void {
    const travel =
      k === 3 ? clamp(f / BALL_FULL) : k === 4 ? clamp((f - BALL_HOLDS) / (1 - BALL_HOLDS)) : f;
    const eased = ease(travel);
    const grows = k === 3 ? eased * eased : k === 4 ? 1 - (1 - eased) ** 2 : eased;
    this.ball.position.lerpVectors(this.places[k], this.places[k + 1], eased);
    if ((k === 0 && f < 0.02) || (k === 4 && f > 0.98)) {
      this.ball.position.y += Math.sin(time * 1.3) * 0.07;
    }
    if (k === 2) {
      this.ball.position.y += Math.sin(eased * Math.PI) * 0.8;
    }
    // While the invoice is read, the sphere scans it from top to bottom.
    const reading = clamp((scene - 2.96) / 0.04) * (1 - clamp((scene - 3.1) / 0.2));
    if ((k === 3 && f < 0.3) || (k === 2 && f > 0.96)) {
      this.ball.position.y -= (0.5 - 0.5 * Math.cos(time * 1.4)) * 2.5 * reading;
    }
    this.ball.scale.setScalar(mix(AGENT_PATH[k].radius, AGENT_PATH[k + 1].radius, grows));
  }

  /** Close up it turns flat, so that it becomes the yellow of the page. */
  private paintBall(k: number, f: number): void {
    const eased = ease(f);
    const material = this.ball.material;
    // Flat for as long as it covers the screen, so that it is the same yellow as the page.
    const leaving = ease(clamp((f - BALL_HOLDS) / (1 - BALL_HOLDS)));
    material.emissiveIntensity =
      k === 3 ? mix(0.12, 1, eased) : k === 4 ? mix(1, 0.12, leaving) : 0.12;
    const lit =
      k === 3 ? 1 - ease(clamp(f * 1.5 - 0.27)) : k === 4 ? ease(clamp(f * 1.5 - 0.55)) : 1;
    material.color.copy(this.color).multiplyScalar(lit);
    material.envMapIntensity = material.clearcoat = material.specularIntensity = lit;
  }

  private movePosts(k: number, f: number): void {
    const open = k === 0 ? 1 - ease(clamp(f * 1.6)) : k === 4 ? ease(clamp(f * 1.6 - 0.6)) : 0;
    for (const { side, group } of this.posts) {
      group.position.set(side * mix(4.6, 1.95, open), 0, 0);
      group.scale.setScalar(Math.max(open, 0.0001));
      group.visible = open > 0.01;
    }
  }

  private post(side: number): Group {
    const group = new Group();
    const bars: readonly (readonly [number, number, number])[] = [
      [0.34, 3.3, 0],
      [0.62, 0.34, -side * 0.42],
    ];
    for (const [width, height, x] of bars) {
      const geometry = new CapsuleGeometry(0.17, Math.max(width, height) - 0.34, 8, 20);
      this.postGeometries.push(geometry);
      const bar = new Mesh(geometry, this.postMaterial);
      bar.rotation.z = width > height ? Math.PI / 2 : 0;
      bar.position.x = x;
      bar.castShadow = bar.receiveShadow = true;
      group.add(bar);
    }
    return group;
  }
}
