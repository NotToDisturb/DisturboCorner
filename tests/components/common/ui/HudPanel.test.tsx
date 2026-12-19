import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { HudBlueprintGrid, HudPanel } from '@/common/components/ui/HudPanel';

describe('HudBlueprintGrid & HudPanel', () => {
  test('renders blueprint grid and panel reticle, accentEdge, and header variants', () => {
    render(
      <HudBlueprintGrid>
        <HudPanel reticle="all" accentEdge="top" headerLeft="LEFT_HEAD" headerRight="RIGHT_HEAD">
          Panel A
        </HudPanel>
        <HudPanel reticle="corners" accentEdge="left">
          Panel B
        </HudPanel>
        <HudPanel>Plain panel</HudPanel>
      </HudBlueprintGrid>,
    );

    expect(screen.getByText('LEFT_HEAD')).toBeTruthy();
    expect(screen.getByText('RIGHT_HEAD')).toBeTruthy();
    expect(screen.getByText('Panel A')).toBeTruthy();
    expect(screen.getByText('Panel B')).toBeTruthy();
    expect(screen.getByText('Plain panel')).toBeTruthy();
  });
});
