package com.soict.project1.pathfinding.dto;

/**
 * Summary performance and optimality metrics for an algorithm run.
 */
public record Metrics(
        int nodesExpanded,
        int nodesGenerated,
        int totalSteps,
        int pathLength,
        double pathCost,
        double executionTimeMs,
        boolean pathFound,
        boolean optimalGuaranteed
) {
}
