package com.soict.project1.pathfinding.dto;

import com.soict.project1.pathfinding.model.Point;
import com.soict.project1.pathfinding.model.SearchDirection;

import java.util.List;

/**
 * Single execution step emitted by a pathfinding solver for step-by-step visualization.
 */
public record StepEvent(
        int stepIndex,
        SearchDirection direction,
        NodeState current,
        List<NodeState> opened,
        Point closed,
        Double bestUpperBound,
        Point meetingNode,
        String message,
        List<RelaxationAttempt> evaluations
) {
    public StepEvent(
            int stepIndex,
            SearchDirection direction,
            NodeState current,
            List<NodeState> opened,
            Point closed,
            Double bestUpperBound,
            Point meetingNode,
            String message
    ) {
        this(stepIndex, direction, current, opened, closed, bestUpperBound, meetingNode, message, List.of());
    }
}
