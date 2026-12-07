package com.soict.project1.pathfinding.dto;

/**
 * Paired responses for side-by-side algorithm comparison.
 */
public record CompareResponse(
        SolveResponse first,
        SolveResponse second
) {
}
