import { fittedSize } from './fit-text';
import { PiecePlan } from './scene-layout';
import { SceneLabels, ScenePalette } from './scene-contract';

const FAMILY = "'Archivo Variable', system-ui, sans-serif";

/** Draws what is printed on the front of a piece, in the units of its size. */
export class PieceArt {
  constructor(
    private readonly labels: SceneLabels,
    private readonly palette: ScenePalette,
    /** Pixels of texture for each unit of the scene. */
    readonly texels: number,
  ) {}

  paint(pen: CanvasRenderingContext2D, piece: PiecePlan): void {
    pen.textBaseline = 'middle';
    const painters = {
      chat: () => this.message(pen, piece),
      slot: () => this.slot(pen, piece),
      paper: () => this.invoice(pen, piece),
      cell: () => this.cell(pen, piece),
      sheet: () => this.sheet(pen),
      typing: () => this.typing(pen, piece),
    };
    painters[piece.kind]();
  }

  /** The visitor's messages are white and the agent's answers teal. */
  private message(
    pen: CanvasRenderingContext2D,
    { index, size: [width, height] }: PiecePlan,
  ): void {
    const lines = this.labels.chat[index];
    pen.fillStyle = index % 2 === 1 ? this.palette.white : this.palette.ink;
    this.write(pen, lines, 0.22, height / 2 - ((lines.length - 1) * 0.27) / 2, {
      size: 0.2,
      weight: 600,
      room: width - 0.34,
      step: 0.27,
    });
  }

  private slot(pen: CanvasRenderingContext2D, { index, size: [width] }: PiecePlan): void {
    const { day, time } = this.labels.slots[index];
    pen.fillStyle = this.palette.slate;
    this.write(pen, [day], 0.16, 0.25, { size: 0.155, weight: 600, room: width - 0.26 });
    pen.fillStyle = this.palette.ink;
    this.write(pen, [time], 0.16, 0.57, { size: 0.3, weight: 750, room: width - 0.26 });
  }

  private invoice(pen: CanvasRenderingContext2D, { size: [width] }: PiecePlan): void {
    pen.fillStyle = this.palette.ink;
    this.write(pen, [this.labels.invoiceTitle], 0.24, 0.4, {
      size: 0.27,
      weight: 750,
      room: width - 0.4,
    });
    pen.fillStyle = this.palette.line;
    [1.8, 1.3, 1.6, 1.1, 1.8, 1.45, 0.9].forEach((length, row) =>
      pen.fillRect(0.24, 0.85 + row * 0.25, length, 0.09),
    );
    pen.fillStyle = this.palette.tape;
    pen.fillRect(1.2, 2.62, 0.86, 0.24);
    pen.fillStyle = this.palette.ink;
    this.write(pen, [this.labels.invoiceTotal], 1.28, 2.75, {
      size: 0.16,
      weight: 700,
      room: 0.72,
    });
  }

  private cell(pen: CanvasRenderingContext2D, { index, size: [width] }: PiecePlan): void {
    const { label, value } = this.labels.cells[index];
    pen.fillStyle = this.palette.slate;
    this.write(pen, [label], 0.2, 0.2, { size: 0.15, weight: 600, room: width - 0.34 });
    pen.fillStyle = this.palette.ink;
    this.write(pen, [value], 0.2, 0.48, { size: 0.23, weight: 700, room: width - 0.34 });
  }

  private sheet(pen: CanvasRenderingContext2D): void {
    pen.fillStyle = this.palette.line;
    for (let row = 0; row < 6; row++) {
      pen.fillRect(0.14, 0.2 + row * 0.15, row % 2 ? 0.4 : 0.6, 0.05);
    }
  }

  private typing(pen: CanvasRenderingContext2D, { index }: PiecePlan): void {
    pen.fillStyle = index % 2 === 1 ? this.palette.white : this.palette.ink;
    for (let dot = 0; dot < 3; dot++) {
      pen.beginPath();
      pen.arc(0.25 + dot * 0.18, 0.26, 0.05, 0, Math.PI * 2);
      pen.fill();
    }
  }

  private write(
    pen: CanvasRenderingContext2D,
    lines: readonly string[],
    x: number,
    y: number,
    text: { size: number; weight: number; room: number; step?: number },
  ): void {
    pen.font = `${text.weight} 1px ${FAMILY}`;
    const size = fittedSize(lines, text.room, text.size, (line) => pen.measureText(line).width);
    pen.font = `${text.weight} ${size}px ${FAMILY}`;
    lines.forEach((line, row) => pen.fillText(line, x, y + row * (text.step ?? 0)));
  }
}
