package com.soict.project1.pathfinding.solver;

import com.soict.project1.pathfinding.dto.Metrics;
import com.soict.project1.pathfinding.dto.NodeState;
import com.soict.project1.pathfinding.dto.RelaxationAttempt;
import com.soict.project1.pathfinding.dto.SolveRequest;
import com.soict.project1.pathfinding.dto.SolveResponse;
import com.soict.project1.pathfinding.dto.StepEvent;
import com.soict.project1.pathfinding.heuristic.HeuristicCalculator;
import com.soict.project1.pathfinding.model.AlgorithmType;
import com.soict.project1.pathfinding.model.GridMap;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;
import com.soict.project1.pathfinding.model.SearchDirection;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * Bidirectional A* solver expanding simultaneously from Start (Forward) and Goal (Backward).
 * Uses exact reverse-edge costs for weighted terrain and terminates when
 * max(min f_forward, min f_backward) >= bestUpperBound (mu).
 */
public class BidirectionalAStarSolver implements Pathfinder {

    private static final double EPS = 1e-9;

    private record PQEntry(int row, int col, double g, double h, double f, long seq) {
    }

    private static class SideState {
        final double[][] g;
        final boolean[][] closed;
        final boolean[][] generated;
        final Point[][] parent;
        final PriorityQueue<PQEntry> open;

        SideState(int rows, int cols) {
            this.g = new double[rows][cols];
            for (double[] row : this.g) {
                Arrays.fill(row, Double.POSITIVE_INFINITY);
            }
            this.closed = new boolean[rows][cols];
            this.generated = new boolean[rows][cols];
            this.parent = new Point[rows][cols];
            this.open = new PriorityQueue<>(
                    Comparator.comparingDouble(PQEntry::f)
                            .thenComparingDouble(PQEntry::h)
                            .thenComparingLong(PQEntry::seq)
            );
        }

        PQEntry peekValid() {
            while (!open.isEmpty()) {
                PQEntry top = open.peek();
                if (closed[top.row()][top.col()] || top.g() > g[top.row()][top.col()] + EPS) {
                    open.poll();
                } else {
                    return top;
                }
            }
            return null;
        }
    }

    @Override
    public SolveResponse solve(SolveRequest request) {
        long startNs = System.nanoTime();

        GridMap grid = SolverValidation.buildValidatedGrid(request);
        Point start = request.getStart();
        Point goal = request.getGoal();
        HeuristicType heuristicType = SolverValidation.resolveHeuristic(request);

        int rows = grid.getRows();
        int cols = grid.getCols();

        SideState forward = new SideState(rows, cols);
        SideState backward = new SideState(rows, cols);

        List<StepEvent> steps = new ArrayList<>();
        int stepCounter = 0;
        int nodesExpanded = 0;
        int nodesGenerated = 0;
        long seqCounter = 0;

        double startH = HeuristicCalculator.calculate(start, goal, heuristicType);
        forward.g[start.row()][start.col()] = 0.0;
        forward.generated[start.row()][start.col()] = true;
        nodesGenerated++;
        NodeState startState = new NodeState(
                start.row(), start.col(), 0.0, SolverValidation.round4(startH),
                SolverValidation.round4(startH), null, null
        );
        forward.open.add(new PQEntry(start.row(), start.col(), 0.0, startH, startH, seqCounter++));

        if (start.equals(goal)) {
            steps.add(new StepEvent(
                    stepCounter, SearchDirection.FORWARD, startState, List.of(startState),
                    start, 0.0, start,
                    String.format("Điểm Start trùng với Goal tại (%d, %d).", start.row(), start.col())
            ));
            double elapsedMs = SolverValidation.round4((System.nanoTime() - startNs) / 1_000_000.0);
            Metrics metrics = new Metrics(0, 1, steps.size(), 1, 0.0, elapsedMs, true, true);
            return new SolveResponse(AlgorithmType.BIDIRECTIONAL_ASTAR, heuristicType, 1.0, steps, List.of(start), start, metrics);
        }

        double goalH = HeuristicCalculator.calculate(goal, start, heuristicType);
        backward.g[goal.row()][goal.col()] = 0.0;
        backward.generated[goal.row()][goal.col()] = true;
        nodesGenerated++;
        NodeState goalState = new NodeState(
                goal.row(), goal.col(), 0.0, SolverValidation.round4(goalH),
                SolverValidation.round4(goalH), null, null
        );
        backward.open.add(new PQEntry(goal.row(), goal.col(), 0.0, goalH, goalH, seqCounter++));

        steps.add(new StepEvent(
                stepCounter++, SearchDirection.FORWARD, null, List.of(startState),
                null, null, null,
                String.format("Khởi tạo đầu Forward: đưa Start (%d, %d) vào Open_F.", start.row(), start.col())
        ));
        steps.add(new StepEvent(
                stepCounter++, SearchDirection.BACKWARD, null, List.of(goalState),
                null, null, null,
                String.format("Khởi tạo đầu Backward: đưa Goal (%d, %d) vào Open_B.", goal.row(), goal.col())
        ));

        double mu = Double.POSITIVE_INFINITY;
        Point meetForward = null;
        Point meetBackward = null;

        while (true) {
            PQEntry topF = forward.peekValid();
            PQEntry topB = backward.peekValid();

            if (topF == null || topB == null) {
                break;
            }
            if (Math.max(topF.f(), topB.f()) >= mu - EPS) {
                steps.add(new StepEvent(
                        stepCounter++,
                        topF.f() >= topB.f() ? SearchDirection.FORWARD : SearchDirection.BACKWARD,
                        null,
                        List.of(),
                        null,
                        SolverValidation.round4(mu),
                        meetForward,
                        String.format("Dừng tìm kiếm: max(min f_F=%.2f, min f_B=%.2f) >= cận trên μ=%.2f -> Đảm bảo tối ưu!",
                                topF.f(), topB.f(), mu)
                ));
                break;
            }

            boolean expandForward = topF.f() <= topB.f();
            SearchDirection dir = expandForward ? SearchDirection.FORWARD : SearchDirection.BACKWARD;
            SideState active = expandForward ? forward : backward;
            SideState opposite = expandForward ? backward : forward;
            Point target = expandForward ? goal : start;
            PQEntry curr = active.open.poll();

            Point currPoint = new Point(curr.row(), curr.col());
            active.closed[curr.row()][curr.col()] = true;
            nodesExpanded++;

            NodeState currState = new NodeState(
                    curr.row(),
                    curr.col(),
                    SolverValidation.round4(curr.g()),
                    SolverValidation.round4(curr.h()),
                    SolverValidation.round4(curr.f()),
                    active.parent[curr.row()][curr.col()] != null ? active.parent[curr.row()][curr.col()].row() : null,
                    active.parent[curr.row()][curr.col()] != null ? active.parent[curr.row()][curr.col()].col() : null
            );

            Point updatedMeeting = null;
            if (opposite.g[curr.row()][curr.col()] < Double.POSITIVE_INFINITY) {
                double candidate = curr.g() + opposite.g[curr.row()][curr.col()];
                if (candidate + EPS < mu) {
                    mu = candidate;
                    meetForward = currPoint;
                    meetBackward = currPoint;
                    updatedMeeting = currPoint;
                }
            }

            List<GridMap.Neighbor> neighbors = expandForward
                    ? grid.getNeighbors(currPoint)
                    : grid.getReverseNeighbors(currPoint);

            List<NodeState> openedThisStep = new ArrayList<>();
            List<RelaxationAttempt> evaluationsThisStep = new ArrayList<>();
            for (GridMap.Neighbor neighbor : neighbors) {
                Point next = neighbor.point();
                double edgeCost = SolverValidation.round4(neighbor.cost());
                double tentativeG = curr.g() + neighbor.cost();
                double oldBestG = active.g[next.row()][next.col()];
                Double prevGBoxed = Double.isFinite(oldBestG) ? SolverValidation.round4(oldBestG) : null;
                double h = HeuristicCalculator.calculate(next, target, heuristicType);
                double f = tentativeG + h;

                if (active.closed[next.row()][next.col()]) {
                    evaluationsThisStep.add(new RelaxationAttempt(
                            next.row(), next.col(), edgeCost, prevGBoxed,
                            SolverValidation.round4(tentativeG), SolverValidation.round4(h), SolverValidation.round4(f),
                            "SKIP_CLOSED", "Ô đã nằm trong Closed Set cùng phía"
                    ));
                } else if (tentativeG + EPS < oldBestG) {
                    boolean isNew = !Double.isFinite(oldBestG);
                    active.g[next.row()][next.col()] = tentativeG;
                    active.parent[next.row()][next.col()] = currPoint;
                    if (!active.generated[next.row()][next.col()]) {
                        active.generated[next.row()][next.col()] = true;
                        nodesGenerated++;
                    }
                    active.open.add(new PQEntry(next.row(), next.col(), tentativeG, h, f, seqCounter++));
                    openedThisStep.add(new NodeState(
                            next.row(),
                            next.col(),
                            SolverValidation.round4(tentativeG),
                            SolverValidation.round4(h),
                            SolverValidation.round4(f),
                            currPoint.row(),
                            currPoint.col()
                    ));
                    evaluationsThisStep.add(new RelaxationAttempt(
                            next.row(), next.col(), edgeCost, prevGBoxed,
                            SolverValidation.round4(tentativeG), SolverValidation.round4(h), SolverValidation.round4(f),
                            isNew ? "PUSH_NEW" : "RELAX_UPDATE",
                            isNew ? "Ô mới -> Push vào PQ" : "Tìm thấy g tốt hơn -> Relax & cập nhật PQ"
                    ));
                } else {
                    evaluationsThisStep.add(new RelaxationAttempt(
                            next.row(), next.col(), edgeCost, prevGBoxed,
                            SolverValidation.round4(tentativeG), SolverValidation.round4(h), SolverValidation.round4(f),
                            "SKIP_WORSE_G", "g mới >= g hiện tại -> Giữ nguyên PQ"
                    ));
                }

                if (opposite.g[next.row()][next.col()] < Double.POSITIVE_INFINITY) {
                    double candidate = tentativeG + opposite.g[next.row()][next.col()];
                    if (candidate + EPS < mu) {
                        mu = candidate;
                        if (expandForward) {
                            meetForward = currPoint;
                            meetBackward = next;
                        } else {
                            meetForward = next;
                            meetBackward = currPoint;
                        }
                        updatedMeeting = next;
                    }
                }
            }

            String sideLabel = expandForward ? "Forward" : "Backward";
            String msg = updatedMeeting != null
                    ? String.format("[%s] Mở rộng (%d, %d): chạm phía đối diện tại (%d, %d), cập nhật μ = %.2f.",
                    sideLabel, curr.row(), curr.col(), updatedMeeting.row(), updatedMeeting.col(), mu)
                    : String.format("[%s] Mở rộng (%d, %d): g=%.2f, h=%.2f, f=%.2f -> cập nhật %d ô.",
                    sideLabel, curr.row(), curr.col(), curr.g(), curr.h(), curr.f(), openedThisStep.size());

            steps.add(new StepEvent(
                    stepCounter++,
                    dir,
                    currState,
                    openedThisStep,
                    currPoint,
                    Double.isFinite(mu) ? SolverValidation.round4(mu) : null,
                    updatedMeeting,
                    msg,
                    evaluationsThisStep
            ));
        }

        boolean found = Double.isFinite(mu) && meetForward != null && meetBackward != null;
        List<Point> path = found ? reconstructBidirectionalPath(forward.parent, backward.parent, start, goal, meetForward, meetBackward) : List.of();
        double pathCost = found ? SolverValidation.round4(mu) : 0.0;
        double elapsedMs = SolverValidation.round4((System.nanoTime() - startNs) / 1_000_000.0);
        boolean optimalGuaranteed = HeuristicCalculator.isAdmissible(heuristicType, grid.getDirectionMode());

        Metrics metrics = new Metrics(
                nodesExpanded,
                nodesGenerated,
                steps.size(),
                path.size(),
                pathCost,
                elapsedMs,
                found,
                optimalGuaranteed
        );

        return new SolveResponse(
                AlgorithmType.BIDIRECTIONAL_ASTAR,
                heuristicType,
                1.0,
                steps,
                path,
                meetForward,
                metrics
        );
    }

    private List<Point> reconstructBidirectionalPath(
            Point[][] parentF,
            Point[][] parentB,
            Point start,
            Point goal,
            Point meetForward,
            Point meetBackward
    ) {
        List<Point> left = new ArrayList<>();
        Point curr = meetForward;
        while (curr != null) {
            left.add(curr);
            if (curr.equals(start)) {
                break;
            }
            curr = parentF[curr.row()][curr.col()];
        }
        Collections.reverse(left);

        List<Point> result = new ArrayList<>(left);
        curr = meetForward.equals(meetBackward) ? parentB[meetBackward.row()][meetBackward.col()] : meetBackward;
        while (curr != null) {
            result.add(curr);
            if (curr.equals(goal)) {
                break;
            }
            curr = parentB[curr.row()][curr.col()];
        }
        return result;
    }
}
