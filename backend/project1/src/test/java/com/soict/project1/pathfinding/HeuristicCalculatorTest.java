package com.soict.project1.pathfinding;

import com.soict.project1.pathfinding.heuristic.HeuristicCalculator;
import com.soict.project1.pathfinding.model.DirectionMode;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class HeuristicCalculatorTest {

    @Test
    void calculatesDistancesCorrectly() {
        Point a = new Point(1, 2);
        Point b = new Point(4, 6); // dx=3, dy=4

        assertEquals(7.0, HeuristicCalculator.calculate(a, b, HeuristicType.MANHATTAN), 1e-6);
        assertEquals(5.0, HeuristicCalculator.calculate(a, b, HeuristicType.EUCLIDEAN), 1e-6);
        assertEquals(4.0, HeuristicCalculator.calculate(a, b, HeuristicType.CHEBYSHEV), 1e-6);
        assertEquals(4.0 + (Math.sqrt(2.0) - 1.0) * 3.0,
                HeuristicCalculator.calculate(a, b, HeuristicType.OCTILE), 1e-6);
    }

    @Test
    void checksAdmissibilityRules() {
        assertTrue(HeuristicCalculator.isAdmissible(HeuristicType.MANHATTAN, DirectionMode.FOUR_WAY));
        assertFalse(HeuristicCalculator.isAdmissible(HeuristicType.MANHATTAN, DirectionMode.EIGHT_WAY));
        assertTrue(HeuristicCalculator.isAdmissible(HeuristicType.OCTILE, DirectionMode.EIGHT_WAY));
        assertTrue(HeuristicCalculator.isAdmissible(HeuristicType.EUCLIDEAN, DirectionMode.EIGHT_WAY));
    }
}
