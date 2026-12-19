import { describe, expect, mock, test } from 'bun:test';
import {
  DOSSIER_CANVAS_HEIGHT,
  DOSSIER_CANVAS_WIDTH,
  renderDossierCanvas,
} from '@/sections/valorant/tools/dossiers/renderDossierCanvas';

function createMockCtx() {
  return {
    clearRect: mock(() => {}),
    drawImage: mock(() => {}),
    fillText: mock(() => {}),
    measureText: (t: string) => ({ width: t.length * 8 }),
    font: '',
    fillStyle: '',
    textAlign: 'start',
  };
}

describe('renderDossierCanvas', () => {
  test('renders Fade dossier layout with Fade coordinates and watermark', () => {
    const ctx = createMockCtx();
    const template = {} as CanvasImageSource;
    const portrait = {} as CanvasImageSource;

    renderDossierCanvas(ctx as unknown as CanvasRenderingContext2D, template, portrait, {
      templateId: 'fade_dossier',
      header: 'SUBJECT: OMEN',
      body: 'Unknown origin.',
    });

    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, DOSSIER_CANVAS_WIDTH, DOSSIER_CANVAS_HEIGHT);
    expect(ctx.drawImage).toHaveBeenCalledWith(template, 0, 0, 700, 350);
    expect(ctx.drawImage).toHaveBeenCalledWith(portrait, 28, 24, 236, 221);
    expect(ctx.fillText).toHaveBeenCalledWith('SUBJECT: OMEN', 51, 273);
    expect(ctx.fillText).toHaveBeenCalledWith('Unknown origin.', 266, 62);
    expect(ctx.fillText).toHaveBeenCalledWith('Generated using disturbo.me', 640, 330);
  });

  test('renders Atlas dossier layout with Atlas coordinates and styling', () => {
    const ctx = createMockCtx();
    renderDossierCanvas(
      ctx as unknown as CanvasRenderingContext2D,
      {} as CanvasImageSource,
      {} as CanvasImageSource,
      {
        templateId: 'atlas_dossier',
        header: 'ATLAS BRIEF',
        body: 'Full-width telemetry.',
      },
    );

    expect(ctx.fillText).toHaveBeenCalledWith('ATLAS BRIEF', 53, 242);
    expect(ctx.fillText).toHaveBeenCalledWith('Full-width telemetry.', 290, 51);
    expect(ctx.fillText).toHaveBeenCalledWith('Generated using disturbo.me', 640, 330);
  });
});
