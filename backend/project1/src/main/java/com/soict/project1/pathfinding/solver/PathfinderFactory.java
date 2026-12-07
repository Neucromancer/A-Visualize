package com.soict.project1.pathfinding.solver;

import com.soict.project1.pathfinding.model.AlgorithmType;
import org.springframework.stereotype.Component;

/**
 * Factory resolving {@link Pathfinder} implementations by algorithm type.
 */
@Component
public class PathfinderFactory {

    private final BestFirstBaseSolver bestFirstBaseSolver = new BestFirstBaseSolver();
    private final BidirectionalAStarSolver bidirectionalAStarSolver = new BidirectionalAStarSolver();

    public Pathfinder getSolver(AlgorithmType type) {
        if (type == AlgorithmType.BIDIRECTIONAL_ASTAR) {
            return bidirectionalAStarSolver;
        }
        return bestFirstBaseSolver;
    }
}
