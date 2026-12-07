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
 * Unified best-first graph search solver supporting Dijkstra, Greedy Best-First, A*, and Weighted A*.
 */
public class BestFirstBaseSolver implements Pathfinder {

    private static final double EPS = 1e-9;

    private record PQEntry(int row, int col, double g, double h, double f, long seq) {
    }

    @Override
    public SolveResponse solve(SolveRequest request) {
        long startNs = System.nanoTime();

        GridMap grid = SolverValidation.buildValidatedGrid(request);
        Point start = request.getStart();
        Point goal = request.getGoal();
        AlgorithmType algorithm = request.getAlgorithm() != null ? request.getAlgorithm() : AlgorithmType.ASTAR;
        HeuristicType heuristicType = algorithm == AlgorithmType.DIJKSTRA
                ? HeuristicType.MANHATTAN
                : SolverValidation.resolveHeuristic(request);

        double weight = switch (algorithm) {
            case DIJKSTRA -> 0.0;
            case WEIGHTED_ASTAR -> Math.max(1.0, request.getWeight());
            default -> 1.0;
        };

        int rows = grid.getRows();
        int cols = grid.getCols();

        double[][] bestG = new double[rows][cols];
        for (double[] row : bestG) {
            Arrays.fill(row, Double.POSITIVE_INFINITY);
        }
        boolean[][] closed = new boolean[rows][cols];
        boolean[][] generated = new boolean[rows][cols];
        Point[][] parent = new Point[rows][cols];

        List<StepEvent> steps = new ArrayList<>();
        int stepCounter = 0;
        int nodesExpanded = 0;
        int nodesGenerated = 0;
        long seqCounter = 0;

        double startH = computeH(algorithm, start, goal, heuristicType);
        double startF = computeF(algorithm, 0.0, startH, weight);
        bestG[start.row()][start.col()] = 0.0;
        generated[start.row()][start.col()] = true;
        nodesGenerated++;

        NodeState startState = new NodeState(
                start.row(), start.col(), 0.0, SolverValidation.round4(startH),
                SolverValidation.round4(startF), null, null
        );

        if (start.equals(goal)) {
            steps.add(new StepEvent(
                    stepCounter, SearchDirection.FORWARD, startState, List.of(startState),
                    start, 0.0, start,
                    String.format("Điểm Start trùng với Goal tại (%d, %d).", start.row(), start.col())
            ));
            double elapsedMs = SolverValidation.round4((System.nanoTime() - startNs) / 1_000_000.0);
            Metrics metrics = new Metrics(0, 1, steps.size(), 1, 0.0, elapsedMs, true, true);
            return new SolveResponse(algorithm, heuristicType, weight, steps, List.of(start), null, metrics);
        }

        PriorityQueue<PQEntry> open = new PriorityQueue<>(
                Comparator.comparingDouble(PQEntry::f)
                        .thenComparingDouble(PQEntry::h)
                        .thenComparingLong(PQEntry::seq)
        );
        open.add(new PQEntry(start.row(), start.col(), 0.0, startH, startF, seqCounter++));

        steps.add(new StepEvent(
                stepCounter++,
                SearchDirection.FORWARD,
                null,
                List.of(startState),
                null,
                null,
                null,
                String.format("Khởi tạo: đưa Start (%d, %d) vào Open Set (f = %.2f).", start.row(), start.col(), startF)
        ));

        boolean found = false;
        while (!open.isEmpty()) {
            PQEntry curr = open.poll();
            if (closed[curr.row()][curr.col()]) {
                continue;
            }
            if (curr.g() > bestG[curr.row()][curr.col()] + EPS) {
                continue;
            }

            Point currPoint = new Point(curr.row(), curr.col());
            closed[curr.row()][curr.col()] = true;
            nodesExpanded++;

            NodeState currState = new NodeState(
                    curr.row(),
                    curr.col(),
                    SolverValidation.round4(curr.g()),
                    SolverValidation.round4(curr.h()),
                    SolverValidation.round4(curr.f()),
                    parent[curr.row()][curr.col()] != null ? parent[curr.row()][curr.col()].row() : null,
                    parent[curr.row()][curr.col()] != null ? parent[curr.row()][curr.col()].col() : null
            );

            if (currPoint.equals(goal)) {
                found = true;
                steps.add(new StepEvent(
                        stepCounter++,
                        SearchDirection.FORWARD,
                        currState,
                        List.of(),
                        currPoint,
                        SolverValidation.round4(curr.g()),
                        goal,
                        String.format("Đã tới Goal (%d, %d) với tổng chi phí g = %.2f.", goal.row(), goal.col(), curr.g())
                ));
                break;
            }

            List<NodeState> openedThisStep = new ArrayList<>();
            List<RelaxationAttempt> evaluationsThisStep = new ArrayList<>();
            for (GridMap.Neighbor neighbor : grid.getNeighbors(currPoint)) {
                Point next = neighbor.point();
                double edgeCost = SolverValidation.round4(neighbor.cost());
                double tentativeG = curr.g() + neighbor.cost();
                double oldBestG = bestG[next.row()][next.col()];
                Double prevGBoxed = Double.isFinite(oldBestG) ? SolverValidation.round4(oldBestG) : null;
                double h = computeH(algorithm, next, goal, heuristicType);
                double f = computeF(algorithm, tentativeG, h, weight);

                if (closed[next.row()][next.col()]) {
                    evaluationsThisStep.add(new RelaxationAttempt(
                            next.row(), next.col(), edgeCost, prevGBoxed,
                            SolverValidation.round4(tentativeG), SolverValidation.round4(h), SolverValidation.round4(f),
                            "SKIP_CLOSED", "Ô đã nằm trong Closed Set (đã duyệt xong)"
                    ));
                    continue;
                }

                if (tentativeG + EPS < oldBestG) {
                    boolean isNew = !Double.isFinite(oldBestG);
                    bestG[next.row()][next.col()] = tentativeG;
                    parent[next.row()][next.col()] = currPoint;
                    if (!generated[next.row()][next.col()]) {
                        generated[next.row()][next.col()] = true;
                        nodesGenerated++;
                    }
                    open.add(new PQEntry(next.row(), next.col(), tentativeG, h, f, seqCounter++));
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
                            isNew ? "Ô mới -> Push vào Priority Queue" : "Tìm thấy g tốt hơn -> Relax & cập nhật PQ"
                    ));
                } else {
                    evaluationsThisStep.add(new RelaxationAttempt(
                            next.row(), next.col(), edgeCost, prevGBoxed,
                            SolverValidation.round4(tentativeG), SolverValidation.round4(h), SolverValidation.round4(f),
                            "SKIP_WORSE_G", "g mới >= g hiện tại -> Giữ nguyên PQ"
                    ));
                }
            }

            steps.add(new StepEvent(
                    stepCounter++,
                    SearchDirection.FORWARD,
                    currState,
                    openedThisStep,
                    currPoint,
                    null,
                    null,
                    String.format("Mở rộng (%d, %d): g=%.2f, h=%.2f, f=%.2f -> cập nhật %d ô lân cận.",
                            curr.row(), curr.col(), curr.g(), curr.h(), curr.f(), openedThisStep.size()),
                    evaluationsThisStep
            ));
        }

        List<Point> path = found ? reconstructPath(parent, start, goal) : List.of();
        double pathCost = found ? SolverValidation.round4(bestG[goal.row()][goal.col()]) : 0.0;
        double elapsedMs = SolverValidation.round4((System.nanoTime() - startNs) / 1_000_000.0);
        boolean optimalGuaranteed = isOptimalGuaranteed(algorithm, heuristicType, grid, weight);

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

        return new SolveResponse(algorithm, heuristicType, weight, steps, path, null, metrics);
    }

    private double computeH(AlgorithmType algorithm, Point from, Point to, HeuristicType heuristicType) {
        if (algorithm == AlgorithmType.DIJKSTRA) {
            return 0.0;
        }
        return HeuristicCalculator.calculate(from, to, heuristicType);
    }

    private double computeF(AlgorithmType algorithm, double g, double h, double weight) {
        return switch (algorithm) {
            case DIJKSTRA -> g;
            case GREEDY_BEST_FIRST -> h;
            case ASTAR -> g + h;
            case WEIGHTED_ASTAR -> g + weight * h;
            case BIDIRECTIONAL_ASTAR -> g + h;
        };
    }

    private boolean isOptimalGuaranteed(AlgorithmType algorithm, HeuristicType heuristicType, GridMap grid, double weight) {
        if (algorithm == AlgorithmType.DIJKSTRA) {
            return true;
        }
        if (algorithm == AlgorithmType.GREEDY_BEST_FIRST) {
            return false;
        }
        if (algorithm == AlgorithmType.WEIGHTED_ASTAR && weight > 1.0 + EPS) {
            return false;
        }
        return HeuristicCalculator.isAdmissible(heuristicType, grid.getDirectionMode());
    }

    private List<Point> reconstructPath(Point[][] parent, Point start, Point goal) {
        List<Point> path = new ArrayList<>();
        Point curr = goal;
        while (curr != null) {
            path.add(curr);
            if (curr.equals(start)) {
                break;
            }
            curr = parent[curr.row()][curr.col()];
        }
        Collections.reverse(path);
        return path;
    }
}
