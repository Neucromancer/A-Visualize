package com.soict.project1.pathfinding.solver;

import com.soict.project1.pathfinding.dto.SolveRequest;
import com.soict.project1.pathfinding.dto.SolveResponse;

/**
 * Strategy interface for grid pathfinding algorithms.
 */
public interface Pathfinder {
    SolveResponse solve(SolveRequest request);
}
