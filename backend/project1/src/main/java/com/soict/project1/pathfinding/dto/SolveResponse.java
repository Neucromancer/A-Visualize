package com.soict.project1.pathfinding.dto;

import com.soict.project1.pathfinding.model.AlgorithmType;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;

import java.util.List;

/**
 * Full execution trace, shortest path, and metrics returned by a solver.
 */
public record SolveResponse(
        AlgorithmType algorithm,
        HeuristicType heuristic,
        double weight,
        List<StepEvent> steps,
        List<Point> path,
        Point meetingPoint,
        Metrics metrics
) {
}
