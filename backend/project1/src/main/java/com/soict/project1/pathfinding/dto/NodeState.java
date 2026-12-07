package com.soict.project1.pathfinding.dto;

/**
 * Snapshot of a node's search state when opened or expanded.
 */
public record NodeState(
        int row,
        int col,
        double g,
        double h,
        double f,
        Integer parentRow,
        Integer parentCol
) {
}
