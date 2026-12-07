import {
  buildComparisonAnalysis,
  computeRelativeDelta,
  formatCompareFormula,
  formatSideDisplayName
} from './compareMetrics';

describe('compareMetrics utilities', () => {
  test('formats formulas and disambiguates identical algorithms', () => {
    expect(formatCompareFormula('ASTAR', 1.0)).toBe('f(n) = g(n) + h(n)');
    expect(formatCompareFormula('DIJKSTRA', 1.0)).toBe('f(n) = g(n)');
    expect(formatCompareFormula('GREEDY_BEST_FIRST', 1.0)).toBe('f(n) = h(n)');
    expect(formatCompareFormula('WEIGHTED_ASTAR', 2.4)).toBe('f(n) = g(n) + 2.4·h(n)');
    expect(formatCompareFormula('BIDIRECTIONAL_ASTAR', 1.0)).toBe('max(min f_F, min f_B) ≥ μ');

    const aStarManhattan = { algorithm: 'ASTAR', heuristic: 'MANHATTAN', weight: 1.0 };
    const aStarEuclidean = { algorithm: 'ASTAR', heuristic: 'EUCLIDEAN', weight: 1.0 };
    expect(formatSideDisplayName(aStarManhattan, aStarEuclidean, 'A')).toBe('A* (Manhattan)');
    expect(formatSideDisplayName(aStarEuclidean, aStarManhattan, 'B')).toBe('A* (Euclidean)');

    const weightedLow = { algorithm: 'WEIGHTED_ASTAR', heuristic: 'OCTILE', weight: 1.5 };
    const weightedHigh = { algorithm: 'WEIGHTED_ASTAR', heuristic: 'OCTILE', weight: 2.5 };
    expect(formatSideDisplayName(weightedLow, weightedHigh, 'A')).toBe('Weighted A* (w=1.5)');
    expect(formatSideDisplayName(weightedHigh, weightedLow, 'B')).toBe('Weighted A* (w=2.5)');

    expect(formatSideDisplayName(aStarManhattan, aStarManhattan, 'A')).toBe('A* [A]');
  });

  test('computes relative delta safely including zero denominators', () => {
    expect(computeRelativeDelta(40, 100)).toEqual({
      diff: -60,
      pctChangeVsB: -60,
      pctReductionAOverB: 60,
      pctReductionBOverA: -150
    });

    const zeroDenom = computeRelativeDelta(0, 0);
    expect(zeroDenom.diff).toBe(0);
    expect(zeroDenom.pctChangeVsB).toBeNull();
    expect(zeroDenom.pctReductionAOverB).toBeNull();
    expect(zeroDenom.pctReductionBOverA).toBeNull();
  });

  test('highlights A* node reduction over Dijkstra while preserving optimal path cost', () => {
    const aStar = {
      algorithm: 'ASTAR',
      heuristic: 'MANHATTAN',
      weight: 1.0,
      metrics: {
        nodesExpanded: 40,
        nodesGenerated: 60,
        totalSteps: 41,
        pathLength: 20,
        pathCost: 19,
        executionTimeMs: 0.8,
        pathFound: true,
        optimalGuaranteed: true
      }
    };
    const dijkstra = {
      algorithm: 'DIJKSTRA',
      heuristic: 'MANHATTAN',
      weight: 0.0,
      metrics: {
        nodesExpanded: 100,
        nodesGenerated: 150,
        totalSteps: 101,
        pathLength: 20,
        pathCost: 19,
        executionTimeMs: 1.6,
        pathFound: true,
        optimalGuaranteed: true
      }
    };

    const analysis = buildComparisonAnalysis(aStar, dijkstra);
    expect(analysis.rows).toHaveLength(6);
    expect(analysis.rows[0].deltaText).toBe('A ít hơn 60.0% (-60 ô)');
    expect(analysis.rows[2].deltaText).toBe('Bằng nhau (0%)');
    expect(analysis.insights.some((i) => i.title.includes('A* mở ít hơn Dijkstra 60.0% số ô'))).toBe(true);
    expect(
      analysis.insights.some((i) =>
        i.title.includes('A* giảm 60.0% số ô mở rộng mà vẫn giữ nguyên đường đi tối ưu')
      )
    ).toBe(true);
  });

  test('highlights Weighted A* speedup vs path cost/length trade-off and optimality difference', () => {
    const aStar = {
      algorithm: 'ASTAR',
      heuristic: 'MANHATTAN',
      weight: 1.0,
      metrics: {
        nodesExpanded: 80,
        nodesGenerated: 120,
        totalSteps: 81,
        pathLength: 20,
        pathCost: 20,
        executionTimeMs: 1.2,
        pathFound: true,
        optimalGuaranteed: true
      }
    };
    const weighted = {
      algorithm: 'WEIGHTED_ASTAR',
      heuristic: 'MANHATTAN',
      weight: 2.5,
      metrics: {
        nodesExpanded: 20,
        nodesGenerated: 35,
        totalSteps: 21,
        pathLength: 24,
        pathCost: 24,
        executionTimeMs: 0.4,
        pathFound: true,
        optimalGuaranteed: false
      }
    };

    const analysis = buildComparisonAnalysis(aStar, weighted);
    expect(
      analysis.insights.some(
        (i) =>
          i.tone === 'warning' &&
          i.title.includes('Weighted A* (w=2.5) mở ít hơn 75.0% số ô nhưng đánh đổi') &&
          i.title.includes('chi phí đường đi tăng +20.0%') &&
          i.title.includes('độ dài đường đi tăng +20.0%')
      )
    ).toBe(true);
    expect(
      analysis.insights.some(
        (i) =>
          i.id === 'optimality' &&
          i.title.includes('A* đảm bảo tối ưu; Weighted A* (w=2.5) không đảm bảo')
      )
    ).toBe(true);
  });

  test('handles zero execution time and missing path cleanly without NaN', () => {
    const first = {
      algorithm: 'ASTAR',
      heuristic: 'MANHATTAN',
      weight: 1.0,
      metrics: {
        nodesExpanded: 12,
        nodesGenerated: 12,
        totalSteps: 13,
        pathLength: 0,
        pathCost: 0,
        executionTimeMs: 0,
        pathFound: false,
        optimalGuaranteed: true
      }
    };
    const second = {
      algorithm: 'GREEDY_BEST_FIRST',
      heuristic: 'MANHATTAN',
      weight: 1.0,
      metrics: {
        nodesExpanded: 12,
        nodesGenerated: 12,
        totalSteps: 13,
        pathLength: 0,
        pathCost: 0,
        executionTimeMs: 0,
        pathFound: false,
        optimalGuaranteed: false
      }
    };

    const analysis = buildComparisonAnalysis(first, second);
    expect(analysis.rows.find((r) => r.key === 'pathCost').valueA).toBe('Không có đường');
    expect(analysis.rows.find((r) => r.key === 'executionTimeMs').deltaText).toBe('Tương đương');
    expect(analysis.insights.some((i) => i.title.includes('Không tìm thấy đường đi'))).toBe(true);
  });
});
