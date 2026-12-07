package com.soict.project1.pathfinding.heuristic;

import com.soict.project1.pathfinding.model.DirectionMode;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;

/**
 * Computes admissible and weighted heuristic distances on 2D grids.
 */
public final class HeuristicCalculator {

    private static final double SQRT_2_MINUS_1 = Math.sqrt(2.0) - 1.0;

    private HeuristicCalculator() {
    }

    public static double calculate(Point from, Point to, HeuristicType type) {
        if (type == null) {
            return 0.0;
        }
        double dx = Math.abs(from.row() - to.row());
        double dy = Math.abs(from.col() - to.col());

        return switch (type) {
            case MANHATTAN -> dx + dy;
            case EUCLIDEAN -> Math.hypot(dx, dy);
            case OCTILE -> Math.max(dx, dy) + SQRT_2_MINUS_1 * Math.min(dx, dy);
            case CHEBYSHEV -> Math.max(dx, dy);
        };
    }

    /**
     * Checks whether the chosen heuristic is guaranteed admissible for the grid movement mode.
     * Note: Manhattan overestimates diagonal moves (cost sqrt(2) < 2) in 8-way grids.
     */
    public static boolean isAdmissible(HeuristicType type, DirectionMode mode) {
        if (mode == DirectionMode.EIGHT_WAY && type == HeuristicType.MANHATTAN) {
            return false;
        }
        return true;
    }
}
