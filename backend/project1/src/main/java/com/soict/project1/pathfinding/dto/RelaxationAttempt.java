package com.soict.project1.pathfinding.dto;

/**
 * Records a neighbor relaxation evaluation while expanding the current node.
 */
public record RelaxationAttempt(
        int row,
        int col,
        double edgeCost,
        Double prevG,
        double tentativeG,
        double h,
        double f,
        String outcome,
        String reason
) {
}
