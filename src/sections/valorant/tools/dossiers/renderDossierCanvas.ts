import { fillMultilineText } from '@/common/utils/canvas';
import type { DossierTemplateId } from '@/sections/valorant/data/valorantData';

export const DOSSIER_CANVAS_WIDTH = 700;
export const DOSSIER_CANVAS_HEIGHT = 350;

export interface DossierCanvasFields {
  templateId: DossierTemplateId;
  header: string;
  body: string;
}

export function renderDossierCanvas(
  ctx: CanvasRenderingContext2D,
  templateImg: CanvasImageSource,
  portraitImg: CanvasImageSource,
  fields: DossierCanvasFields,
): void {
  ctx.clearRect(0, 0, DOSSIER_CANVAS_WIDTH, DOSSIER_CANVAS_HEIGHT);
  ctx.drawImage(templateImg, 0, 0, DOSSIER_CANVAS_WIDTH, DOSSIER_CANVAS_HEIGHT);
  ctx.drawImage(portraitImg, 28, 24, 236, 221);

  if (fields.templateId === 'fade_dossier') {
    ctx.fillStyle = '#a0a0a0';
    ctx.textAlign = 'start';
    ctx.font = '12px DINNext-Bold';
    fillMultilineText(ctx, fields.header, 51, 273, 175, 15);
    ctx.font = '13px DINNext-Regular';
    fillMultilineText(ctx, fields.body, 266, 62, 365, 18);
  } else {
    ctx.textAlign = 'start';
    ctx.fillStyle = '#ffffff';
    ctx.font = '13px DINNext-Regular';
    fillMultilineText(ctx, fields.header, 53, 242, 175, 16);
    ctx.fillStyle = '#c8ccc2';
    ctx.font = '17px DINNext-Regular';
    fillMultilineText(ctx, fields.body, 290, 51, 400, 20);
  }

  ctx.font = '9px DINNext-Light';
  ctx.textAlign = 'end';
  ctx.fillText('Generated using disturbo.me', 640, 330);
}
