import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { PortraitSelect } from '@/sections/valorant/components/PortraitSelect';
import { EMAIL_PORTRAIT_GROUPS } from '@/sections/valorant/data/valorantData';
import { installMockFileReader } from '../../helpers/canvasMocks';

describe('PortraitSelect', () => {
  test('handles custom file upload, empty selection guard, loaded filename, and disabled hint', () => {
    const onChange = mock((_id: string) => {});
    const onCustom = mock((_url: string, _name: string) => {});
    const reader = installMockFileReader('data:image/png;base64,CUSTOM');

    try {
      const { container, rerender } = render(
        <PortraitSelect
          id="p-sel"
          label="PORTRAIT"
          groups={EMAIL_PORTRAIT_GROUPS}
          value="custom"
          customFileName=""
          onChange={onChange}
          onCustomFileSelect={onCustom}
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: /SELECT_FILE/i }));

      const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
      expect(fileInput).toBeTruthy();

      fireEvent.change(fileInput, { target: { files: [] } });
      expect(onCustom).not.toHaveBeenCalled();

      const file = new File(['abc'], 'custom-agent.png', { type: 'image/png' });
      fireEvent.change(fileInput, { target: { files: [file] } });
      expect(onCustom).toHaveBeenCalledWith('data:image/png;base64,CUSTOM', 'custom-agent.png');

      rerender(
        <PortraitSelect
          id="p-sel"
          label="PORTRAIT"
          groups={EMAIL_PORTRAIT_GROUPS}
          value="custom"
          customFileName="custom-agent.png"
          onChange={onChange}
          onCustomFileSelect={onCustom}
        />,
      );
      expect(screen.getByText('CHANGE_FILE')).toBeTruthy();
      expect(screen.getByText('custom-agent.png')).toBeTruthy();

      rerender(
        <PortraitSelect
          id="p-sel"
          label="PORTRAIT"
          groups={EMAIL_PORTRAIT_GROUPS}
          value="viper"
          customFileName=""
          disabled
          disabledHint="DISABLED_HINT"
          onChange={onChange}
          onCustomFileSelect={onCustom}
        />,
      );
      expect(screen.getByText('DISABLED_HINT')).toBeTruthy();
    } finally {
      reader.restore();
    }
  });
});
