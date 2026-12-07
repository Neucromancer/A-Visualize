package com.soict.project1.pathfinding;

import com.soict.project1.pathfinding.dto.SolveRequest;
import com.soict.project1.pathfinding.dto.SolveResponse;
import com.soict.project1.pathfinding.model.AlgorithmType;
import com.soict.project1.pathfinding.model.DirectionMode;
import com.soict.project1.pathfinding.model.GridMap;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;
import com.soict.project1.pathfinding.solver.PathfinderFactory;
import org.junit.jupiter.api.Test;

import java.util.Random;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PathfindingSolverTest {

    private final PathfinderFactory factory = new PathfinderFactory();

    @Test
    void optimalAlgorithmsAgreeOnRandomizedWeightedGrids() {
        Random random = new Random(42);
        int rows = 15;
        int cols = 20;

        for (int trial = 0; trial < 25; trial++) {
            int[][] grid = new int[rows][cols];
            for (int r = 0; r < rows; r++) {
                for (int c = 0; c < cols; c++) {
                    double roll = random.nextDouble();
                    if (roll < 0.22) {
                        grid[r][c] = GridMap.CELL_WALL;
                    } else if (roll < 0.35) {
                        grid[r][c] = GridMap.CELL_MUD;
                    }
                }
            }
            Point start = new Point(0, 0);
            Point goal = new Point(rows - 1, cols - 1);
            grid[start.row()][start.col()] = GridMap.CELL_EMPTY;
            grid[goal.row()][goal.col()] = GridMap.CELL_EMPTY;

            for (DirectionMode mode : DirectionMode.values()) {
                HeuristicType heuristic = mode == DirectionMode.FOUR_WAY
                        ? HeuristicType.MANHATTAN
                        : HeuristicType.OCTILE;

                SolveResponse dijkstra = solve(grid, rows, cols, start, goal, AlgorithmType.DIJKSTRA, heuristic, mode, 1.0);
                SolveResponse astar = solve(grid, rows, cols, start, goal, AlgorithmType.ASTAR, heuristic, mode, 1.0);
                SolveResponse bidir = solve(grid, rows, cols, start, goal, AlgorithmType.BIDIRECTIONAL_ASTAR, heuristic, mode, 1.0);

                assertEquals(dijkstra.metrics().pathFound(), astar.metrics().pathFound());
                assertEquals(dijkstra.metrics().pathFound(), bidir.metrics().pathFound());

                if (dijkstra.metrics().pathFound()) {
                    assertEquals(dijkstra.metrics().pathCost(), astar.metrics().pathCost(), 1e-3,
                            "A* cost mismatch on trial " + trial + " mode " + mode);
                    assertEquals(dijkstra.metrics().pathCost(), bidir.metrics().pathCost(), 1e-3,
                            "Bidirectional A* cost mismatch on trial " + trial + " mode " + mode);

                    assertEquals(start, astar.path().get(0));
                    assertEquals(goal, astar.path().get(astar.path().size() - 1));
                    assertEquals(start, bidir.path().get(0));
                    assertEquals(goal, bidir.path().get(bidir.path().size() - 1));
                }
            }
        }
    }

    @Test
    void handlesUnreachableGoalCleanly() {
        int[][] grid = new int[5][5];
        grid[0][1] = GridMap.CELL_WALL;
        grid[1][0] = GridMap.CELL_WALL;
        grid[1][1] = GridMap.CELL_WALL;

        SolveResponse astar = solve(grid, 5, 5, new Point(0, 0), new Point(4, 4),
                AlgorithmType.ASTAR, HeuristicType.MANHATTAN, DirectionMode.FOUR_WAY, 1.0);
        SolveResponse bidir = solve(grid, 5, 5, new Point(0, 0), new Point(4, 4),
                AlgorithmType.BIDIRECTIONAL_ASTAR, HeuristicType.MANHATTAN, DirectionMode.FOUR_WAY, 1.0);

        assertFalse(astar.metrics().pathFound());
        assertTrue(astar.path().isEmpty());
        assertFalse(bidir.metrics().pathFound());
        assertTrue(bidir.path().isEmpty());
    }

    @Test
    void handlesStartEqualsGoal() {
        int[][] grid = new int[4][4];
        Point same = new Point(2, 2);

        SolveResponse astar = solve(grid, 4, 4, same, same,
                AlgorithmType.ASTAR, HeuristicType.EUCLIDEAN, DirectionMode.FOUR_WAY, 1.0);
        SolveResponse bidir = solve(grid, 4, 4, same, same,
                AlgorithmType.BIDIRECTIONAL_ASTAR, HeuristicType.EUCLIDEAN, DirectionMode.FOUR_WAY, 1.0);

        assertTrue(astar.metrics().pathFound());
        assertEquals(0.0, astar.metrics().pathCost(), 1e-6);
        assertEquals(1, astar.path().size());
        assertTrue(bidir.metrics().pathFound());
        assertEquals(0.0, bidir.metrics().pathCost(), 1e-6);
        assertEquals(1, bidir.path().size());
    }

    @Test
    void preventsCornerCuttingInEightWayMode() {
        int[][] grid = new int[3][3];
        grid[0][1] = GridMap.CELL_WALL;
        grid[1][0] = GridMap.CELL_WALL;

        SolveResponse resp = solve(grid, 3, 3, new Point(0, 0), new Point(1, 1),
                AlgorithmType.ASTAR, HeuristicType.OCTILE, DirectionMode.EIGHT_WAY, 1.0);

        assertFalse(resp.metrics().pathFound());
    }

    @Test
    void greedyIsSuboptimalOnMudShortcutWhileAStarIsOptimal() {
        int[][] grid = new int[3][5];
        grid[1][1] = GridMap.CELL_MUD;
        grid[1][2] = GridMap.CELL_MUD;
        grid[1][3] = GridMap.CELL_MUD;

        SolveResponse astar = solve(grid, 3, 5, new Point(1, 0), new Point(1, 4),
                AlgorithmType.ASTAR, HeuristicType.MANHATTAN, DirectionMode.FOUR_WAY, 1.0);
        SolveResponse greedy = solve(grid, 3, 5, new Point(1, 0), new Point(1, 4),
                AlgorithmType.GREEDY_BEST_FIRST, HeuristicType.MANHATTAN, DirectionMode.FOUR_WAY, 1.0);

        assertEquals(6.0, astar.metrics().pathCost(), 1e-6);
        assertTrue(greedy.metrics().pathCost() > astar.metrics().pathCost());
        assertFalse(greedy.metrics().optimalGuaranteed());
    }

    @Test
    void rejectsWallStartPoint() {
        int[][] grid = new int[3][3];
        grid[0][0] = GridMap.CELL_WALL;

        assertThrows(IllegalArgumentException.class, () ->
                solve(grid, 3, 3, new Point(0, 0), new Point(2, 2),
                        AlgorithmType.ASTAR, HeuristicType.MANHATTAN, DirectionMode.FOUR_WAY, 1.0));
    }

    private SolveResponse solve(
            int[][] grid,
            int rows,
            int cols,
            Point start,
            Point goal,
            AlgorithmType alg,
            HeuristicType heur,
            DirectionMode dir,
            double weight
    ) {
        SolveRequest req = SolveRequest.builder()
                .rows(rows)
                .cols(cols)
                .grid(grid)
                .start(start)
                .goal(goal)
                .algorithm(alg)
                .heuristic(heur)
                .directionMode(dir)
                .weight(weight)
                .preventCornerCutting(true)
                .build();
        return factory.getSolver(alg).solve(req);
    }
}
