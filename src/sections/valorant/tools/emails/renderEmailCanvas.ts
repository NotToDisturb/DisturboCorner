import { fillMultilineText } from '@/common/utils/canvas';

export const EMAIL_CANVAS_WIDTH = 700;
export const EMAIL_CANVAS_HEIGHT = 350;

export interface EmailCanvasFields {
  title: string;
  date: string;
  body: string;
  sender: string;
  receiver: string;
}

export function renderEmailCanvas(
  ctx: CanvasRenderingContext2D,
  templateImg: CanvasImageSource,
  portraitImg: CanvasImageSource,
  fields: EmailCanvasFields,
): void {
  ctx.clearRect(0, 0, EMAIL_CANVAS_WIDTH, EMAIL_CANVAS_HEIGHT);
  ctx.drawImage(templateImg, 0, 0, EMAIL_CANVAS_WIDTH, EMAIL_CANVAS_HEIGHT);
  ctx.drawImage(portraitImg, 21, 63, 67, 75);

  ctx.font = '21px DINNext-Light';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'start';
  ctx.fillText(fields.title, 103, 34);

  ctx.textAlign = 'end';
  ctx.fillText(fields.date, 658, 34);

  ctx.textAlign = 'start';
  ctx.font = '17px DINNext-Light';
  fillMultilineText(ctx, fields.body, 103, 96, 490, 21);

  ctx.font = '13px DINNext-Light';
  ctx.fillText('INBOX', 495, 34);
  ctx.fillText('REPLY', 164, 301);
  ctx.fillText('FORWARD', 300, 301);

  ctx.fillStyle = '#a0a0a0';
  ctx.fillText(fields.sender, 103, 73);
  ctx.fillText(fields.receiver, 389, 300);

  ctx.font = '9px DINNext-Light';
  ctx.textAlign = 'end';
  ctx.fillText('Generated using disturbo.me', 640, 330);
}
