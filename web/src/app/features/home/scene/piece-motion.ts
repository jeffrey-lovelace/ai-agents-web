import { Euler, Quaternion, Vector3 } from 'three';
import { PieceMesh } from './piece-mesh';
import { RING } from './scene-layout';
import { clamp, ease, mix } from './scroll-progress';

export interface MotionContext {
  readonly k: number;
  readonly f: number;
  readonly time: number;
  readonly wide: boolean;
  /** Left of this, on a wide screen, the headline is: loose pieces turn back. */
  readonly textEdge: number;
  /** Where the pointer is in the plane of the pieces, or null. */
  readonly pointer: Vector3 | null;
}

/** Moves a piece between the station it is leaving and the one it goes to. */
export class PieceMotion {
  private readonly position = new Vector3();
  private readonly turn = new Quaternion();
  private readonly wobble = new Quaternion();
  private readonly euler = new Euler();
  private readonly ring = new Vector3();

  apply(piece: PieceMesh, context: MotionContext): void {
    const { k, f, time } = context;
    const { lag, stations, index } = piece.plan;
    const gone = ease(clamp(f * 1.45 - lag * 0.45));
    this.position.lerpVectors(piece.positions[k], piece.positions[k + 1], gone);
    this.turn.slerpQuaternions(piece.turns[k], piece.turns[k + 1], gone);
    const scale = mix(stations[k].scale, stations[k + 1].scale, gone);
    if (k === 0) {
      this.drift(piece, gone, context);
    } else if (k === 4) {
      const angle = piece.plan.angle + time * 0.06;
      const height = context.wide ? 2.15 : RING.y;
      this.ring.set(Math.cos(angle) * RING.x, Math.sin(angle) * height, RING.z);
      this.position.lerp(this.ring, gone);
    } else {
      this.position.y += Math.sin(time * 1.1 + index) * 0.03;
    }
    const object = piece.object;
    object.position.copy(this.position);
    object.quaternion.copy(this.turn);
    object.scale.setScalar(Math.max(scale, 0.0001));
    object.visible = scale > 0.01;
  }

  /** The mess turns slowly, and on the way out of it the pieces bend through the sphere. */
  private drift(piece: PieceMesh, gone: number, context: MotionContext): void {
    const loose = 1 - gone;
    const p = this.position;
    const next = piece.positions[1];
    const t = context.time * 0.12 + piece.plan.lag * 6;
    p.multiplyScalar(1 - Math.sin(gone * Math.PI) * 0.45);
    const cos = Math.cos(context.time * 0.1 * loose);
    const sin = Math.sin(context.time * 0.1 * loose);
    const x = p.x * cos - p.z * sin;
    p.z = p.x * sin * loose + p.z * cos;
    p.x = mix(next.x, x, loose) * loose + p.x * (1 - loose);
    p.y += Math.sin(t * 5) * 0.16 * loose;
    this.euler.set(Math.sin(t * 3) * 0.35 * loose, Math.cos(t * 2.3) * 0.4 * loose, 0);
    this.turn.multiply(this.wobble.setFromEuler(this.euler));
    if (context.wide && p.x < context.textEdge) {
      p.x = mix(p.x, context.textEdge + (context.textEdge - p.x) * 0.25, loose);
    }
    if (context.pointer && loose > 0.2) {
      this.flee(context.pointer, loose);
    }
  }

  private flee(pointer: Vector3, loose: number): void {
    const dx = this.position.x - pointer.x;
    const dy = this.position.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 1.7) {
      const push = ((1.7 - distance) * 0.5 * loose) / (distance || 1);
      this.position.x += dx * push;
      this.position.y += dy * push;
    }
  }
}
