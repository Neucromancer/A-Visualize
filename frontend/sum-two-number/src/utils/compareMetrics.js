import { getAlgorithmMeta, getHeuristicMeta } from '../types/pathfinding';

const EPS = 1e-6;

export function formatCompareFormula(algorithm, weight) {
  switch (algorithm) {
    case 'DIJKSTRA':
      return 'f(n) = g(n)';
    case 'GREEDY_BEST_FIRST':
      return 'f(n) = h(n)';
    case 'WEIGHTED_ASTAR':
      return `f(n) = g(n) + ${Number(weight ?? 1).toFixed(1)}·h(n)`;
    case 'BIDIRECTIONAL_ASTAR':
      return 'max(min f_F, min f_B) ≥ μ';
    case 'ASTAR':
    default:
      return 'f(n) = g(n) + h(n)';
  }
}

export function formatSideDisplayName(side, peerSide, tag) {
  if (!side) return tag || '';
  const base = getAlgorithmMeta(side.algorithm).shortLabel;
  let label = base;

  if (side.algorithm === 'WEIGHTED_ASTAR') {
    label = `${base} (w=${Number(side.weight ?? 1).toFixed(1)})`;
  }

  if (peerSide && side.algorithm === peerSide.algorithm) {
    const sameWeight =
      side.algorithm !== 'WEIGHTED_ASTAR' ||
      Math.abs(Number(side.weight ?? 1) - Number(peerSide.weight ?? 1)) <= EPS;

    if (sameWeight) {
      if (side.algorithm !== 'DIJKSTRA' && side.heuristic !== peerSide.heuristic) {
        label = `${label} (${getHeuristicMeta(side.heuristic).label})`;
      } else if (tag) {
        label = `${label} [${tag}]`;
      }
    }
  }

  return label;
}

export function computeRelativeDelta(valA, valB) {
  const numA = Number(valA);
  const numB = Number(valB);
  const validA = valA !== null && valA !== undefined && !Number.isNaN(numA);
  const validB = valB !== null && valB !== undefined && !Number.isNaN(numB);

  if (!validA || !validB) {
    return {
      diff: null,
      pctChangeVsB: null,
      pctReductionAOverB: null,
      pctReductionBOverA: null
    };
  }

  const diff = numA - numB;
  return {
    diff,
    pctChangeVsB: numB > 0 ? ((numA - numB) / numB) * 100 : null,
    pctReductionAOverB: numB > 0 ? ((numB - numA) / numB) * 100 : null,
    pctReductionBOverA: numA > 0 ? ((numA - numB) / numA) * 100 : null
  };
}

function formatNum(val, decimals = 2) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—';
  const num = Number(val);
  return Number.isInteger(num) ? String(num) : num.toFixed(decimals);
}

function formatSignedPct(pct) {
  if (pct === null || pct === undefined || Number.isNaN(pct)) return null;
  const sign = pct > 0 ? '+' : '';
  return `${sign}${pct.toFixed(1)}%`;
}

export function buildComparisonAnalysis(first, second) {
  if (!first?.metrics || !second?.metrics) {
    return null;
  }

  const mA = first.metrics;
  const mB = second.metrics;
  const labelA = formatSideDisplayName(first, second, 'A');
  const labelB = formatSideDisplayName(second, first, 'B');

  const bothFound = Boolean(mA.pathFound && mB.pathFound);

  // 1. Nodes Expanded
  const expA = Number(mA.nodesExpanded ?? 0);
  const expB = Number(mB.nodesExpanded ?? 0);
  const expDelta = computeRelativeDelta(expA, expB);
  let expWinner = 'TIE';
  let expDeltaText = 'Bằng nhau (0)';
  if (expA < expB) {
    expWinner = 'A';
    const pct = expDelta.pctReductionAOverB;
    expDeltaText =
      pct !== null
        ? `A ít hơn ${pct.toFixed(1)}% (-${expB - expA} ô)`
        : `A ít hơn ${expB - expA} ô`;
  } else if (expB < expA) {
    expWinner = 'B';
    const pct = expDelta.pctReductionBOverA;
    expDeltaText =
      pct !== null
        ? `B ít hơn ${pct.toFixed(1)}% (-${expA - expB} ô)`
        : `B ít hơn ${expA - expB} ô`;
  }

  // 2. Nodes Generated
  const genA = Number(mA.nodesGenerated ?? 0);
  const genB = Number(mB.nodesGenerated ?? 0);
  const genDelta = computeRelativeDelta(genA, genB);
  let genWinner = 'TIE';
  let genDeltaText = 'Bằng nhau (0)';
  if (genA < genB) {
    genWinner = 'A';
    const pct = genDelta.pctReductionAOverB;
    genDeltaText =
      pct !== null
        ? `A ít hơn ${pct.toFixed(1)}% (-${genB - genA} ô)`
        : `A ít hơn ${genB - genA} ô`;
  } else if (genB < genA) {
    genWinner = 'B';
    const pct = genDelta.pctReductionBOverA;
    genDeltaText =
      pct !== null
        ? `B ít hơn ${pct.toFixed(1)}% (-${genA - genB} ô)`
        : `B ít hơn ${genA - genB} ô`;
  }

  // 3. Path Cost
  const costA = mA.pathFound ? Number(mA.pathCost ?? 0) : null;
  const costB = mB.pathFound ? Number(mB.pathCost ?? 0) : null;
  let costWinner = 'NA';
  let costTone = 'neutral';
  let costDeltaText = 'Không có đường để đối chiếu';
  if (bothFound) {
    const diff = costA - costB;
    if (Math.abs(diff) <= EPS) {
      costWinner = 'TIE';
      costDeltaText = 'Bằng nhau (0%)';
    } else if (costA < costB) {
      costWinner = 'A';
      costTone = 'positive';
      const pctMoreB = costA > 0 ? ((costB - costA) / costA) * 100 : null;
      costDeltaText =
        pctMoreB !== null
          ? `A tối ưu hơn (B +${pctMoreB.toFixed(1)}%)`
          : `A thấp hơn ${formatNum(costB - costA)}`;
    } else {
      costWinner = 'B';
      costTone = 'warning';
      const pctMoreA = costB > 0 ? ((costA - costB) / costB) * 100 : null;
      costDeltaText =
        pctMoreA !== null
          ? `B tối ưu hơn (A +${pctMoreA.toFixed(1)}%)`
          : `B thấp hơn ${formatNum(costA - costB)}`;
    }
  } else if (mA.pathFound && !mB.pathFound) {
    costWinner = 'A';
    costTone = 'positive';
    costDeltaText = 'Chỉ A tìm thấy đường';
  } else if (!mA.pathFound && mB.pathFound) {
    costWinner = 'B';
    costTone = 'positive';
    costDeltaText = 'Chỉ B tìm thấy đường';
  }

  // 4. Path Length
  const lenA = mA.pathFound ? Number(mA.pathLength ?? 0) : null;
  const lenB = mB.pathFound ? Number(mB.pathLength ?? 0) : null;
  let lenWinner = 'NA';
  let lenTone = 'neutral';
  let lenDeltaText = '—';
  if (bothFound) {
    if (lenA === lenB) {
      lenWinner = 'TIE';
      lenDeltaText = 'Bằng nhau (0 ô)';
    } else if (lenA < lenB) {
      lenWinner = 'A';
      lenTone = 'positive';
      const pctMoreB = lenA > 0 ? ((lenB - lenA) / lenA) * 100 : null;
      lenDeltaText =
        pctMoreB !== null
          ? `B dài hơn +${pctMoreB.toFixed(1)}% (+${lenB - lenA} ô)`
          : `A ngắn hơn ${lenB - lenA} ô`;
    } else {
      lenWinner = 'B';
      lenTone = 'warning';
      const pctMoreA = lenB > 0 ? ((lenA - lenB) / lenB) * 100 : null;
      lenDeltaText =
        pctMoreA !== null
          ? `A dài hơn +${pctMoreA.toFixed(1)}% (+${lenA - lenB} ô)`
          : `B ngắn hơn ${lenA - lenB} ô`;
    }
  }

  // 5. Optimal Guaranteed
  const optA = Boolean(mA.optimalGuaranteed);
  const optB = Boolean(mB.optimalGuaranteed);
  let optWinner = 'TIE';
  let optTone = 'neutral';
  let optDeltaText = optA ? 'Cả hai đều đảm bảo tối ưu' : 'Cả hai không đảm bảo tối ưu';
  if (optA && !optB) {
    optWinner = 'A';
    optTone = 'warning';
    optDeltaText = 'Chỉ A đảm bảo tối ưu';
  } else if (!optA && optB) {
    optWinner = 'B';
    optTone = 'warning';
    optDeltaText = 'Chỉ B đảm bảo tối ưu';
  }

  // 6. Execution Time
  const timeA = Number(mA.executionTimeMs ?? 0);
  const timeB = Number(mB.executionTimeMs ?? 0);
  const timeDelta = computeRelativeDelta(timeA, timeB);
  let timeWinner = 'TIE';
  let timeDeltaText = 'Tương đương';
  if (timeA > 0 && timeB > 0) {
    if (Math.abs(timeA - timeB) <= 0.005) {
      timeWinner = 'TIE';
      timeDeltaText = 'Tương đương';
    } else if (timeA < timeB) {
      timeWinner = 'A';
      timeDeltaText = `A nhanh hơn ${timeDelta.pctReductionAOverB.toFixed(1)}%`;
    } else {
      timeWinner = 'B';
      timeDeltaText = `B nhanh hơn ${timeDelta.pctReductionBOverA.toFixed(1)}%`;
    }
  } else if (timeA < timeB) {
    timeWinner = 'A';
    timeDeltaText = `A nhanh hơn ${formatNum(timeB - timeA)} ms`;
  } else if (timeB < timeA) {
    timeWinner = 'B';
    timeDeltaText = `B nhanh hơn ${formatNum(timeA - timeB)} ms`;
  }

  const rows = [
    {
      key: 'nodesExpanded',
      label: 'Nodes Expanded',
      sublabel: 'Số ô mở rộng',
      valueA: String(expA),
      valueB: String(expB),
      rawA: expA,
      rawB: expB,
      deltaText: expDeltaText,
      winner: expWinner,
      tone: expWinner === 'TIE' ? 'neutral' : 'positive'
    },
    {
      key: 'nodesGenerated',
      label: 'Nodes Generated',
      sublabel: 'Số ô sinh ra',
      valueA: String(genA),
      valueB: String(genB),
      rawA: genA,
      rawB: genB,
      deltaText: genDeltaText,
      winner: genWinner,
      tone: genWinner === 'TIE' ? 'neutral' : 'positive'
    },
    {
      key: 'pathCost',
      label: 'Path Cost',
      sublabel: 'Chi phí đường đi',
      valueA: mA.pathFound ? formatNum(costA) : 'Không có đường',
      valueB: mB.pathFound ? formatNum(costB) : 'Không có đường',
      rawA: costA,
      rawB: costB,
      deltaText: costDeltaText,
      winner: costWinner,
      tone: costTone
    },
    {
      key: 'pathLength',
      label: 'Path Length',
      sublabel: 'Độ dài đường đi (số ô)',
      valueA: mA.pathFound ? `${lenA} ô` : '—',
      valueB: mB.pathFound ? `${lenB} ô` : '—',
      rawA: lenA,
      rawB: lenB,
      deltaText: lenDeltaText,
      winner: lenWinner,
      tone: lenTone
    },
    {
      key: 'optimalGuaranteed',
      label: 'Optimal Guaranteed',
      sublabel: 'Đảm bảo tối ưu',
      valueA: optA ? 'Có' : 'Không',
      valueB: optB ? 'Có' : 'Không',
      rawA: optA,
      rawB: optB,
      deltaText: optDeltaText,
      winner: optWinner,
      tone: optTone
    },
    {
      key: 'executionTimeMs',
      label: 'Execution Time',
      sublabel: 'Thời gian chạy',
      valueA: `${formatNum(timeA)} ms`,
      valueB: `${formatNum(timeB)} ms`,
      rawA: timeA,
      rawB: timeB,
      deltaText: timeDeltaText,
      winner: timeWinner,
      tone: timeWinner === 'TIE' ? 'neutral' : 'positive'
    }
  ];

  // Build academic highlight callouts
  const insights = [];

  if (expA < expB && expB > 0) {
    const pct = expDelta.pctReductionAOverB.toFixed(1);
    insights.push({
      id: 'expansion',
      tone: 'accent',
      title: `${labelA} mở ít hơn ${labelB} ${pct}% số ô`,
      detail: `${expA} so với ${expB} ô mở rộng (giảm ${expB - expA} ô).`
    });
  } else if (expB < expA && expA > 0) {
    const pct = expDelta.pctReductionBOverA.toFixed(1);
    insights.push({
      id: 'expansion',
      tone: 'accent',
      title: `${labelB} mở ít hơn ${labelA} ${pct}% số ô`,
      detail: `${expB} so với ${expA} ô mở rộng (giảm ${expA - expB} ô).`
    });
  } else {
    insights.push({
      id: 'expansion',
      tone: 'neutral',
      title: `Hai thuật toán mở số ô bằng nhau (${expA} ô)`,
      detail: 'Không có chênh lệch về số nút mở rộng trên bản đồ hiện tại.'
    });
  }

  if (bothFound) {
    const costEqual = Math.abs(costA - costB) <= EPS;
    const lenEqual = lenA === lenB;

    const aFasterOrSmaller = expA < expB || (expA === expB && timeA < timeB);
    const bFasterOrSmaller = expB < expA || (expA === expB && timeB < timeA);

    if (aFasterOrSmaller && (costA > costB + EPS || lenA > lenB)) {
      const nodePct = expB > 0 && expA < expB ? ((expB - expA) / expB) * 100 : null;
      const costPct = costB > 0 ? ((costA - costB) / costB) * 100 : null;
      const lenPct = lenB > 0 ? ((lenA - lenB) / lenB) * 100 : null;
      const speedPart =
        nodePct !== null ? `mở ít hơn ${nodePct.toFixed(1)}% số ô` : 'chạy nhanh hơn';
      const costPart =
        costPct !== null && costA > costB + EPS
          ? `chi phí đường đi tăng ${formatSignedPct(costPct)}`
          : null;
      const lenPart =
        lenPct !== null && lenA > lenB
          ? `độ dài đường đi tăng ${formatSignedPct(lenPct)}`
          : null;
      const tradeoffText = [costPart, lenPart].filter(Boolean).join(', ');
      insights.push({
        id: 'tradeoff',
        tone: 'warning',
        title: `${labelA} ${speedPart} nhưng đánh đổi ${tradeoffText}`,
        detail: `Chi phí ${formatNum(costA)} (${lenA} ô) so với tối ưu tham chiếu ${formatNum(costB)} (${lenB} ô).`
      });
    } else if (bFasterOrSmaller && (costB > costA + EPS || lenB > lenA)) {
      const nodePct = expA > 0 && expB < expA ? ((expA - expB) / expA) * 100 : null;
      const costPct = costA > 0 ? ((costB - costA) / costA) * 100 : null;
      const lenPct = lenA > 0 ? ((lenB - lenA) / lenA) * 100 : null;
      const speedPart =
        nodePct !== null ? `mở ít hơn ${nodePct.toFixed(1)}% số ô` : 'chạy nhanh hơn';
      const costPart =
        costPct !== null && costB > costA + EPS
          ? `chi phí đường đi tăng ${formatSignedPct(costPct)}`
          : null;
      const lenPart =
        lenPct !== null && lenB > lenA
          ? `độ dài đường đi tăng ${formatSignedPct(lenPct)}`
          : null;
      const tradeoffText = [costPart, lenPart].filter(Boolean).join(', ');
      insights.push({
        id: 'tradeoff',
        tone: 'warning',
        title: `${labelB} ${speedPart} nhưng đánh đổi ${tradeoffText}`,
        detail: `Chi phí ${formatNum(costB)} (${lenB} ô) so với tối ưu tham chiếu ${formatNum(costA)} (${lenA} ô).`
      });
    } else if (costEqual && lenEqual && expA !== expB) {
      const efficientLabel = expA < expB ? labelA : labelB;
      const pct =
        expA < expB
          ? expDelta.pctReductionAOverB.toFixed(1)
          : expDelta.pctReductionBOverA.toFixed(1);
      insights.push({
        id: 'tradeoff',
        tone: 'accent',
        title: `${efficientLabel} giảm ${pct}% số ô mở rộng mà vẫn giữ nguyên đường đi tối ưu`,
        detail: `Cùng đạt Path Cost = ${formatNum(costA)} (${lenA} ô).`
      });
    } else if (!costEqual || !lenEqual) {
      const minCost = Math.min(costA, costB);
      const maxCost = Math.max(costA, costB);
      const pctCostDiff = minCost > 0 ? ((maxCost - minCost) / minCost) * 100 : null;
      insights.push({
        id: 'tradeoff',
        tone: 'warning',
        title: `Chênh lệch chất lượng đường đi: ${
          costA < costB ? labelA : labelB
        } ngắn hơn`,
        detail:
          pctCostDiff !== null
            ? `Chi phí chênh ${pctCostDiff.toFixed(1)}% (${formatNum(costA)} vs ${formatNum(costB)}).`
            : `Chi phí ${formatNum(costA)} vs ${formatNum(costB)}.`
      });
    }
  } else {
    insights.push({
      id: 'tradeoff',
      tone: 'warning',
      title: 'Không tìm thấy đường đi trên ít nhất một cấu hình',
      detail: `${labelA}: ${mA.pathFound ? 'Tìm thấy' : 'Không có đường'} · ${labelB}: ${
        mB.pathFound ? 'Tìm thấy' : 'Không có đường'
      }.`
    });
  }

  if (timeA > 0 && timeB > 0) {
    if (timeA < timeB && timeDelta.pctReductionAOverB >= 1) {
      insights.push({
        id: 'time',
        tone: 'neutral',
        title: `${labelA} thực thi nhanh hơn ${timeDelta.pctReductionAOverB.toFixed(1)}%`,
        detail: `${formatNum(timeA)} ms so với ${formatNum(timeB)} ms trên backend.`
      });
    } else if (timeB < timeA && timeDelta.pctReductionBOverA >= 1) {
      insights.push({
        id: 'time',
        tone: 'neutral',
        title: `${labelB} thực thi nhanh hơn ${timeDelta.pctReductionBOverA.toFixed(1)}%`,
        detail: `${formatNum(timeB)} ms so với ${formatNum(timeA)} ms trên backend.`
      });
    }
  }

  if (optA !== optB) {
    const guaranteedLabel = optA ? labelA : labelB;
    const nonGuaranteedLabel = optA ? labelB : labelA;
    insights.push({
      id: 'optimality',
      tone: 'warning',
      title: `${guaranteedLabel} đảm bảo tối ưu; ${nonGuaranteedLabel} không đảm bảo`,
      detail: 'Heuristic trọng số w > 1 hoặc tham lam (Greedy) có thể trả về đường đi cận tối ưu.'
    });
  }

  return {
    labelA,
    labelB,
    rows,
    insights
  };
}
