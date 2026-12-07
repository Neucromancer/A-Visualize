package com.soict.project1.pathfinding.solver;

import com.soict.project1.pathfinding.dto.SolveRequest;
import com.soict.project1.pathfinding.model.DirectionMode;
import com.soict.project1.pathfinding.model.GridMap;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;

/**
 * Shared validation and configuration normalization for pathfinding solvers.
 */
public final class SolverValidation {

    private SolverValidation() {
    }

    public static GridMap buildValidatedGrid(SolveRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Request must not be null");
        }
        DirectionMode directionMode = request.getDirectionMode() != null
                ? request.getDirectionMode()
                : DirectionMode.FOUR_WAY;

        GridMap grid = new GridMap(
                request.getRows(),
                request.getCols(),
                request.getGrid(),
                directionMode,
                request.isPreventCornerCutting()
        );

        Point start = request.getStart();
        Point goal = request.getGoal();
        if (!grid.isWalkable(start)) {
            throw new IllegalArgumentException("Start point must be within grid bounds and not on a wall");
        }
        if (!grid.isWalkable(goal)) {
            throw new IllegalArgumentException("Goal point must be within grid bounds and not on a wall");
        }
        return grid;
    }

    public static HeuristicType resolveHeuristic(SolveRequest request) {
        return request.getHeuristic() != null ? request.getHeuristic() : HeuristicType.MANHATTAN;
    }

    public static double round4(double value) {
        return Math.round(value * 10000.0) / 10000.0;
    }
}
