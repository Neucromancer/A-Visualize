const EPS = 1e-9;

function comparePQEntries(a, b) {
  if (Math.abs(a.f - b.f) > EPS) {
    return a.f - b.f;
  }
  if (Math.abs(a.h - b.h) > EPS) {
    return a.h - b.h;
  }
  return a.seq - b.seq;
}

/**
 * Reconstructs the complete algorithmic state (Priority Queues, Open/Closed sets,
 * popped node, relaxation evaluations, and Bidirectional termination bounds)
 * at stepIndex (inclusive).
 */
export function buildAlgorithmTraceSnapshot(response, stepIndex) {
  const forwardOpenSet = new Set();
  const forwardClosedSet = new Set();
  const backwardOpenSet = new Set();
  const backwardClosedSet = new Set();
  const nodeInfo = new Map();

  const forwardPQMap = new Map();
  const backwardPQMap = new Map();

  if (!response || !Array.isArray(response.steps) || response.steps.length === 0) {
    return {
      forwardOpenSet,
      forwardClosedSet,
      backwardOpenSet,
      backwardClosedSet,
      nodeInfo,
      pqForward: [],
      pqBackward: [],
      poppedNode: null,
      poppedDirection: null,
      nextTopForward: null,
      nextTopBackward: null,
      minFForward: null,
      minFBackward: null,
      mu: null,
      meetingPoint: null,
      activeStep: null,
      evaluations: [],
      showFinalPath: false
    };
  }

  const clamped = Math.max(0, Math.min(stepIndex, response.steps.length - 1));
  let latestMeeting = null;
  let latestMu = null;
  let seqCounter = 0;

  for (let i = 0; i <= clamped; i++) {
    const step = response.steps[i];
    const isBackward = step.direction === 'BACKWARD';
    const openSet = isBackward ? backwardOpenSet : forwardOpenSet;
    const closedSet = isBackward ? backwardClosedSet : forwardClosedSet;
    const pqMap = isBackward ? backwardPQMap : forwardPQMap;

    // Reset transient step markers on the final simulated step
    if (i === clamped) {
      for (const [k, entry] of forwardPQMap.entries()) {
        forwardPQMap.set(k, { ...entry, stepTag: null });
      }
      for (const [k, entry] of backwardPQMap.entries()) {
        backwardPQMap.set(k, { ...entry, stepTag: null });
      }
    }

    if (step.closed) {
      const cKey = `${step.closed.row},${step.closed.col}`;
      openSet.delete(cKey);
      pqMap.delete(cKey);
      closedSet.add(cKey);
    }

    if (step.current) {
      const curKey = `${step.current.row},${step.current.col}`;
      const existing = nodeInfo.get(curKey) || {};
      nodeInfo.set(curKey, {
        ...existing,
        [isBackward ? 'backward' : 'forward']: step.current,
        latestDirection: step.direction
      });
    }

    if (Array.isArray(step.opened)) {
      for (const node of step.opened) {
        const key = `${node.row},${node.col}`;
        openSet.add(key);

        const prevEntry = pqMap.get(key);
        const tag = prevEntry ? 'RELAX_UPDATE' : 'PUSH_NEW';
        pqMap.set(key, {
          ...node,
          key,
          direction: step.direction,
          seq: seqCounter++,
          prevG: prevEntry ? prevEntry.g : null,
          stepTag: i === clamped ? tag : null
        });

        const existing = nodeInfo.get(key) || {};
        nodeInfo.set(key, {
          ...existing,
          [isBackward ? 'backward' : 'forward']: node,
          latestDirection: step.direction
        });
      }
    }

    if (step.meetingNode) {
      latestMeeting = step.meetingNode;
    }
    if (step.bestUpperBound !== null && step.bestUpperBound !== undefined) {
      latestMu = step.bestUpperBound;
    }
  }

  const activeStep = response.steps[clamped];
  const isFinished = clamped >= response.steps.length - 1;

  const pqForward = Array.from(forwardPQMap.values()).sort(comparePQEntries);
  const pqBackward = Array.from(backwardPQMap.values()).sort(comparePQEntries);

  const nextTopForward = pqForward.length > 0 ? pqForward[0] : null;
  const nextTopBackward = pqBackward.length > 0 ? pqBackward[0] : null;

  const evaluations =
    Array.isArray(activeStep?.evaluations) && activeStep.evaluations.length > 0
      ? activeStep.evaluations
      : (activeStep?.opened || []).map((node) => {
          const edgeCost =
            activeStep?.current != null
              ? Number((node.g - activeStep.current.g).toFixed(4))
              : 0;
          return {
            row: node.row,
            col: node.col,
            edgeCost,
            prevG: null,
            tentativeG: node.g,
            h: node.h,
            f: node.f,
            outcome: 'PUSH_NEW',
            reason: 'Đưa vào Priority Queue'
          };
        });

  return {
    forwardOpenSet,
    forwardClosedSet,
    backwardOpenSet,
    backwardClosedSet,
    nodeInfo,
    pqForward,
    pqBackward,
    poppedNode: activeStep?.current || null,
    poppedDirection: activeStep?.direction || null,
    nextTopForward,
    nextTopBackward,
    minFForward: nextTopForward ? nextTopForward.f : null,
    minFBackward: nextTopBackward ? nextTopBackward.f : null,
    mu: latestMu,
    meetingPoint: isFinished ? (response.meetingPoint || latestMeeting) : latestMeeting,
    activeStep,
    evaluations,
    showFinalPath: isFinished && Boolean(response.metrics?.pathFound)
  };
}
