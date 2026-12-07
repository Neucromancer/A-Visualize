import {
  MAP_SCHEMA_VERSION,
  parseMapScenarioJson,
  serializeMapScenario
} from './mapSerialization';

describe('mapSerialization utilities', () => {
  const sampleGrid = [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 1, 0, 0]
  ];

  test('round-trips serialize and parse preserving grid, endpoints, and movement settings', () => {
    const payload = serializeMapScenario({
      name: 'Bẫy thử nghiệm',
      rows: 4,
      cols: 5,
      grid: sampleGrid,
      start: { row: 0, col: 0 },
      goal: { row: 3, col: 4 },
      directionMode: 'EIGHT_WAY',
      preventCornerCutting: false
    });

    expect(payload.schemaVersion).toBe(MAP_SCHEMA_VERSION);
    const parsed = parseMapScenarioJson(JSON.stringify(payload));
    expect(parsed.ok).toBe(true);
    expect(parsed.scenario).toEqual({
      name: 'Bẫy thử nghiệm',
      rows: 4,
      cols: 5,
      grid: sampleGrid,
      start: { row: 0, col: 0 },
      goal: { row: 3, col: 4 },
      directionMode: 'EIGHT_WAY',
      preventCornerCutting: false
    });
  });

  test('accepts preset-style JSON without schemaVersion or explicit rows/cols', () => {
    const parsed = parseMapScenarioJson(
      JSON.stringify({
        grid: sampleGrid,
        start: { row: 2, col: 0 },
        goal: { row: 2, col: 4 }
      })
    );

    expect(parsed.ok).toBe(true);
    expect(parsed.scenario.rows).toBe(4);
    expect(parsed.scenario.cols).toBe(5);
    expect(parsed.scenario.name).toBe('Bản đồ nhập 4×5');
  });

  test('rejects invalid JSON, non-rectangular grids, invalid cell values, and blocked endpoints', () => {
    expect(parseMapScenarioJson('{broken').ok).toBe(false);

    expect(
      parseMapScenarioJson(
        JSON.stringify({
          rows: 4,
          cols: 5,
          grid: [
            [0, 0, 0, 0, 0],
            [0, 0, 0],
            [0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0]
          ],
          start: { row: 0, col: 0 },
          goal: { row: 3, col: 4 }
        })
      ).ok
    ).toBe(false);

    expect(
      parseMapScenarioJson(
        JSON.stringify({
          rows: 4,
          cols: 5,
          grid: [
            [0, 0, 2, 0, 0],
            [0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0]
          ],
          start: { row: 0, col: 0 },
          goal: { row: 3, col: 4 }
        })
      ).ok
    ).toBe(false);

    expect(
      parseMapScenarioJson(
        JSON.stringify({
          rows: 4,
          cols: 5,
          grid: sampleGrid,
          start: { row: 0, col: 2 },
          goal: { row: 3, col: 4 }
        })
      )
    ).toEqual({ ok: false, error: 'Điểm Start đang nằm trên ô tường.' });

    expect(
      parseMapScenarioJson(
        JSON.stringify({
          rows: 4,
          cols: 5,
          grid: sampleGrid,
          start: { row: 0, col: 0 },
          goal: { row: 0, col: 0 }
        })
      )
    ).toEqual({ ok: false, error: 'Điểm Start và Goal không được trùng nhau.' });
  });
});
