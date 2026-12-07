package com.soict.project1.pathfinding.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Encapsulates a 2D weighted grid and valid neighbor transitions.
 * Cell values: 0 = empty (cost 1), 1 = wall (impassable), 2 = mud (cost 5), >2 = custom cost.
 */
public class GridMap {

    public static final int CELL_EMPTY = 0;
    public static final int CELL_WALL = 1;
    public static final int CELL_MUD = 2;
    public static final double MUD_COST = 5.0;
    private static final double SQRT_2 = Math.sqrt(2.0);

    private static final int[][] FOUR_DIRS = {
            {-1, 0}, {0, 1}, {1, 0}, {0, -1}
    };

    private static final int[][] EIGHT_DIRS = {
            {-1, 0}, {-1, 1}, {0, 1}, {1, 1},
            {1, 0}, {1, -1}, {0, -1}, {-1, -1}
    };

    private final int rows;
    private final int cols;
    private final int[][] cells;
    private final DirectionMode directionMode;
    private final boolean preventCornerCutting;

    public record Neighbor(Point point, double cost) {
    }

    public GridMap(int rows, int cols, int[][] cells, DirectionMode directionMode, boolean preventCornerCutting) {
        if (rows <= 0 || cols <= 0) {
            throw new IllegalArgumentException("Grid dimensions must be positive");
        }
        if (cells == null || cells.length != rows) {
            throw new IllegalArgumentException("Grid row count does not match rows parameter");
        }
        this.rows = rows;
        this.cols = cols;
        this.cells = new int[rows][cols];
        for (int r = 0; r < rows; r++) {
            if (cells[r] == null || cells[r].length != cols) {
                throw new IllegalArgumentException("Grid column count mismatch at row " + r);
            }
            System.arraycopy(cells[r], 0, this.cells[r], 0, cols);
        }
        this.directionMode = directionMode != null ? directionMode : DirectionMode.FOUR_WAY;
        this.preventCornerCutting = preventCornerCutting;
    }

    public int getRows() {
        return rows;
    }

    public int getCols() {
        return cols;
    }

    public DirectionMode getDirectionMode() {
        return directionMode;
    }

    public boolean isInBounds(int row, int col) {
        return row >= 0 && row < rows && col >= 0 && col < cols;
    }

    public boolean isInBounds(Point p) {
        return p != null && isInBounds(p.row(), p.col());
    }

    public boolean isWall(int row, int col) {
        return !isInBounds(row, col) || cells[row][col] == CELL_WALL;
    }

    public boolean isWalkable(Point p) {
        return isInBounds(p) && cells[p.row()][p.col()] != CELL_WALL;
    }

    public double getCellCost(int row, int col) {
        int val = cells[row][col];
        if (val == CELL_MUD) {
            return MUD_COST;
        }
        if (val > CELL_MUD) {
            return val;
        }
        return 1.0;
    }

    /**
     * Returns all reachable neighboring cells along with exact step transition costs.
     */
    public List<Neighbor> getNeighbors(Point p) {
        int[][] dirs = directionMode == DirectionMode.EIGHT_WAY ? EIGHT_DIRS : FOUR_DIRS;
        List<Neighbor> neighbors = new ArrayList<>(dirs.length);

        for (int[] d : dirs) {
            int nr = p.row() + d[0];
            int nc = p.col() + d[1];
            if (!isInBounds(nr, nc) || isWall(nr, nc)) {
                continue;
            }

            boolean isDiagonal = d[0] != 0 && d[1] != 0;
            if (isDiagonal) {
                boolean wallVertical = isWall(p.row() + d[0], p.col());
                boolean wallHorizontal = isWall(p.row(), p.col() + d[1]);
                if (preventCornerCutting && (wallVertical || wallHorizontal)) {
                    continue;
                }
                if (wallVertical && wallHorizontal) {
                    continue;
                }
            }

            double baseDistance = isDiagonal ? SQRT_2 : 1.0;
            double stepCost = baseDistance * getCellCost(nr, nc);
            neighbors.add(new Neighbor(new Point(nr, nc), stepCost));
        }
        return neighbors;
    }

    /**
     * Returns incoming predecessors of {@code p} with their forward transition cost (from predecessor to p).
     * Used by backward search so directed mud-entry costs remain identical to forward search.
     */
    public List<Neighbor> getReverseNeighbors(Point p) {
        int[][] dirs = directionMode == DirectionMode.EIGHT_WAY ? EIGHT_DIRS : FOUR_DIRS;
        List<Neighbor> predecessors = new ArrayList<>(dirs.length);
        double enterCurrentCost = getCellCost(p.row(), p.col());

        for (int[] d : dirs) {
            int pr = p.row() + d[0];
            int pc = p.col() + d[1];
            if (!isInBounds(pr, pc) || isWall(pr, pc)) {
                continue;
            }

            boolean isDiagonal = d[0] != 0 && d[1] != 0;
            if (isDiagonal) {
                boolean wallVertical = isWall(pr - d[0], pc);
                boolean wallHorizontal = isWall(pr, pc - d[1]);
                if (preventCornerCutting && (wallVertical || wallHorizontal)) {
                    continue;
                }
                if (wallVertical && wallHorizontal) {
                    continue;
                }
            }

            double baseDistance = isDiagonal ? SQRT_2 : 1.0;
            double forwardCost = baseDistance * enterCurrentCost;
            predecessors.add(new Neighbor(new Point(pr, pc), forwardCost));
        }
        return predecessors;
    }
}
