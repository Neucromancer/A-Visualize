import { buildAlgorithmTraceSnapshot } from './traceEngine';

describe('buildAlgorithmTraceSnapshot', () => {
  test('maintains sorted Priority Queue, nextTop, and RELAX_UPDATE tags for A*', () => {
    const mockResponse = {
      algorithm: 'ASTAR',
      steps: [
        {
          stepIndex: 0,
          direction: 'FORWARD',
          current: null,
          opened: [{ row: 0, col: 0, g: 0, h: 4, f: 4, parentRow: null, parentCol: null }],
          closed: null,
          evaluations: []
        },
        {
          stepIndex: 1,
          direction: 'FORWARD',
          current: { row: 0, col: 0, g: 0, h: 4, f: 4, parentRow: null, parentCol: null },
          opened: [
            { row: 1, col: 0, g: 1, h: 3, f: 4, parentRow: 0, parentCol: 0 },
            { row: 0, col: 1, g: 5, h: 3, f: 8, parentRow: 0, parentCol: 0 }
          ],
          closed: { row: 0, col: 0 },
          evaluations: [
            { row: 1, col: 0, edgeCost: 1, prevG: null, tentativeG: 1, h: 3, f: 4, outcome: 'PUSH_NEW', reason: 'Push' },
            { row: 0, col: 1, edgeCost: 5, prevG: null, tentativeG: 5, h: 3, f: 8, outcome: 'PUSH_NEW', reason: 'Push' }
          ]
        },
        {
          stepIndex: 2,
          direction: 'FORWARD',
          current: { row: 1, col: 0, g: 1, h: 3, f: 4, parentRow: 0, parentCol: 0 },
          opened: [
            { row: 0, col: 1, g: 2, h: 3, f: 5, parentRow: 1, parentCol: 0 }
          ],
          closed: { row: 1, col: 0 },
          evaluations: [
            { row: 0, col: 1, edgeCost: 1, prevG: 5, tentativeG: 2, h: 3, f: 5, outcome: 'RELAX_UPDATE', reason: 'Relax' }
          ]
        }
      ],
      metrics: { pathFound: false }
    };

    const snap1 = buildAlgorithmTraceSnapshot(mockResponse, 1);
    expect(snap1.pqForward.map((n) => `${n.row},${n.col}`)).toEqual(['1,0', '0,1']);
    expect(snap1.nextTopForward.row).toBe(1);
    expect(snap1.nextTopForward.col).toBe(0);
    expect(snap1.evaluations).toHaveLength(2);

    const snap2 = buildAlgorithmTraceSnapshot(mockResponse, 2);
    expect(snap2.pqForward).toHaveLength(1);
    expect(snap2.pqForward[0].g).toBe(2);
    expect(snap2.pqForward[0].f).toBe(5);
    expect(snap2.pqForward[0].stepTag).toBe('RELAX_UPDATE');
  });

  test('tracks separate PQ_Forward, PQ_Backward, and mu for Bidirectional A*', () => {
    const mockBidir = {
      algorithm: 'BIDIRECTIONAL_ASTAR',
      steps: [
        {
          stepIndex: 0,
          direction: 'FORWARD',
          current: null,
          opened: [{ row: 0, col: 0, g: 0, h: 3, f: 3, parentRow: null, parentCol: null }],
          closed: null,
          bestUpperBound: null,
          meetingNode: null,
          evaluations: []
        },
        {
          stepIndex: 1,
          direction: 'BACKWARD',
          current: null,
          opened: [{ row: 0, col: 3, g: 0, h: 3, f: 3, parentRow: null, parentCol: null }],
          closed: null,
          bestUpperBound: null,
          meetingNode: null,
          evaluations: []
        },
        {
          stepIndex: 2,
          direction: 'FORWARD',
          current: { row: 0, col: 0, g: 0, h: 3, f: 3, parentRow: null, parentCol: null },
          opened: [{ row: 0, col: 1, g: 1, h: 2, f: 3, parentRow: 0, parentCol: 0 }],
          closed: { row: 0, col: 0 },
          bestUpperBound: 5,
          meetingNode: { row: 0, col: 1 },
          evaluations: []
        }
      ],
      metrics: { pathFound: true }
    };

    const snap = buildAlgorithmTraceSnapshot(mockBidir, 2);
    expect(snap.pqForward).toHaveLength(1);
    expect(snap.pqBackward).toHaveLength(1);
    expect(snap.minFForward).toBe(3);
    expect(snap.minFBackward).toBe(3);
    expect(snap.mu).toBe(5);
    expect(snap.meetingPoint).toEqual({ row: 0, col: 1 });
  });
});
