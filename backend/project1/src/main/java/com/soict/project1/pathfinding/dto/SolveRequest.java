package com.soict.project1.pathfinding.dto;

import com.soict.project1.pathfinding.model.AlgorithmType;
import com.soict.project1.pathfinding.model.DirectionMode;
import com.soict.project1.pathfinding.model.HeuristicType;
import com.soict.project1.pathfinding.model.Point;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request payload for solving a single pathfinding query.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SolveRequest {
    private int rows;
    private int cols;
    private int[][] grid;
    private Point start;
    private Point goal;
    private AlgorithmType algorithm;
    private HeuristicType heuristic;
    private DirectionMode directionMode;
    @Builder.Default
    private double weight = 1.0;
    @Builder.Default
    private boolean preventCornerCutting = true;
}
