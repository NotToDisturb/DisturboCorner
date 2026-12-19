import { describe, expect, test } from 'bun:test';
import {
  resolveVersionTargets,
  type UeVersionsResponse,
} from '@/sections/valorant/utils/versionResolver';

const SAMPLE_UE_VERSIONS: UeVersionsResponse = {
  order: ['6.11', '6.01', '5.03', '4.04', '2.11', '2.0', '0.49', '0'],
  data: {
    '6.11': { unreal_engine: '4.27', umodel: 'valorant-ue4.27', fmodel: 'GAME_Valorant_6_11' },
    '6.01': {
      unreal_engine: '4.26',
      umodel: 'valorant-ue4.26-6.01+',
      fmodel: 'GAME_Valorant_6_01',
    },
    '5.03': { unreal_engine: '4.26', umodel: 'valorant-ue4.26', fmodel: 'GAME_Valorant_UE4_26' },
    '4.04': {
      unreal_engine: '4.25',
      umodel: 'valorant-ue4.25-4.04+',
      fmodel: 'GAME_Valorant_4_04',
    },
    '2.11': { unreal_engine: '4.25', umodel: 'valorant-ue4.25', fmodel: 'GAME_Valorant_UE4_25' },
    '2.0': { unreal_engine: '4.24', umodel: 'ue4.24', fmodel: 'GAME_UE4_24' },
    '0.49': { unreal_engine: '4.23', umodel: 'ue4.23', fmodel: 'GAME_UE4_23' },
    '0': { unreal_engine: '4.22', umodel: 'ue4.22', fmodel: 'GAME_UE4_22' },
  },
};

describe('resolveVersionTargets', () => {
  test('returns empty array for blank, missing, or non-numeric queries', () => {
    expect(resolveVersionTargets('', SAMPLE_UE_VERSIONS)).toEqual([]);
    expect(resolveVersionTargets('   ', SAMPLE_UE_VERSIONS)).toEqual([]);
    expect(resolveVersionTargets('abc', SAMPLE_UE_VERSIONS)).toEqual([]);
    expect(resolveVersionTargets('6', undefined)).toEqual([]);
  });

  test('falls back to major-only range when minor segment is non-numeric ("6.abc")', () => {
    const matches = resolveVersionTargets('6.abc', SAMPLE_UE_VERSIONS);
    expect(matches.map((m) => m.key)).toEqual(['6.11', '6.01', '5.03']);
  });

  test('resolves all intersecting spans for a major-only partial query ("6")', () => {
    const matches = resolveVersionTargets('6', SAMPLE_UE_VERSIONS);
    expect(matches.map((m) => m.key)).toEqual(['6.11', '6.01', '5.03']);
    expect(matches.map((m) => m.rangeLabel)).toEqual(['6.11+', '6.01 – 6.10', '5.03 – 6.00']);
    expect(matches.map((m) => m.fmodel)).toEqual([
      'GAME_Valorant_6_11',
      'GAME_Valorant_6_01',
      'GAME_Valorant_UE4_26',
    ]);
  });

  test('resolves single-digit minor partial query ("6.0" -> 6.00..6.09)', () => {
    const matches = resolveVersionTargets('6.0', SAMPLE_UE_VERSIONS);
    expect(matches.map((m) => m.key)).toEqual(['6.01', '5.03']);
  });

  test('resolves exact two-digit minor queries across boundary 6.10 vs 6.11', () => {
    const v610 = resolveVersionTargets('6.10', SAMPLE_UE_VERSIONS);
    expect(v610).toHaveLength(1);
    expect(v610[0].fmodel).toBe('GAME_Valorant_6_01');
    expect(v610[0].unrealEngine).toBe('4.26');

    const v611 = resolveVersionTargets('6.11', SAMPLE_UE_VERSIONS);
    expect(v611).toHaveLength(1);
    expect(v611[0].fmodel).toBe('GAME_Valorant_6_11');
    expect(v611[0].unrealEngine).toBe('4.27');
  });

  test('resolves latest range for newer major versions ("09.08" or "9")', () => {
    const matches = resolveVersionTargets('09.08', SAMPLE_UE_VERSIONS);
    expect(matches).toHaveLength(1);
    expect(matches[0].rangeLabel).toBe('6.11+');
    expect(matches[0].fmodel).toBe('GAME_Valorant_6_11');
  });

  test('resolves earliest range for beta/launch version ("0.48")', () => {
    const matches = resolveVersionTargets('0.48', SAMPLE_UE_VERSIONS);
    expect(matches).toHaveLength(1);
    expect(matches[0].rangeLabel).toBe('0.00 – 0.48');
    expect(matches[0].unrealEngine).toBe('4.22');
  });
});
