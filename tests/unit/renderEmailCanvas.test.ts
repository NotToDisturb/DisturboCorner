import { describe, expect, mock, test } from 'bun:test';
import {
  EMAIL_CANVAS_HEIGHT,
  EMAIL_CANVAS_WIDTH,
  renderEmailCanvas,
} from '@/sections/valorant/tools/emails/renderEmailCanvas';

describe('renderEmailCanvas', () => {
  test('draws template, portrait, headers, multiline body, static labels, and watermark at calibrated coordinates', () => {
    const drawImage = mock(() => {});
    const fillText = mock(() => {});
    const clearRect = mock(() => {});
    const ctx = {
      clearRect,
      drawImage,
      fillText,
      measureText: (t: string) => ({ width: t.length * 8 }),
      font: '',
      fillStyle: '',
      textAlign: 'start',
    } as unknown as CanvasRenderingContext2D;

    const template = {} as CanvasImageSource;
    const portrait = {} as CanvasImageSource;

    renderEmailCanvas(ctx, template, portrait, {
      title: 'FRACTURE REPORT',
      date: '19/12/26',
      body: 'Containment stable.',
      sender: 'Viper',
      receiver: 'Brimstone',
    });

    expect(clearRect).toHaveBeenCalledWith(0, 0, EMAIL_CANVAS_WIDTH, EMAIL_CANVAS_HEIGHT);
    expect(drawImage).toHaveBeenCalledWith(template, 0, 0, 700, 350);
    expect(drawImage).toHaveBeenCalledWith(portrait, 21, 63, 67, 75);
    expect(fillText).toHaveBeenCalledWith('FRACTURE REPORT', 103, 34);
    expect(fillText).toHaveBeenCalledWith('19/12/26', 658, 34);
    expect(fillText).toHaveBeenCalledWith('Containment stable.', 103, 96);
    expect(fillText).toHaveBeenCalledWith('INBOX', 495, 34);
    expect(fillText).toHaveBeenCalledWith('Viper', 103, 73);
    expect(fillText).toHaveBeenCalledWith('Brimstone', 389, 300);
    expect(fillText).toHaveBeenCalledWith('Generated using disturbo.me', 640, 330);
  });
});
