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
 * Request payload for comparing two pathfinding configurations on the same grid.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompareRequest {
    private int rows;
    private int cols;
    private int[][] grid;
    private Point start;
    private Point goal;
    private DirectionMode directionMode;
    @Builder.Default
    private boolean preventCornerCutting = true;

    private AlgorithmType algorithmA;
    private HeuristicType heuristicA;
    @Builder.Default
    private double weightA = 1.0;

    private AlgorithmType algorithmB;
    private HeuristicType heuristicB;
    @Builder.Default
    private double weightB = 1.0;
}
