package com.soict.project1.pathfinding.dto;

import com.soict.project1.pathfinding.model.Point;

/**
 * Built-in educational preset map for demonstrating algorithm behaviors.
 */
public record PresetMap(
        String id,
        String name,
        String description,
        int rows,
        int cols,
        Point start,
        Point goal,
        int[][] grid
) {
}
