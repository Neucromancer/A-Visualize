package com.soict.project1.pathfinding.service;

import com.soict.project1.pathfinding.dto.PresetMap;
import com.soict.project1.pathfinding.model.GridMap;
import com.soict.project1.pathfinding.model.Point;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Provides curated preset maps designed to highlight differences between A*, Bidirectional A*, Dijkstra, and Greedy.
 */
@Service
public class PresetMapService {

    public List<PresetMap> getPresets() {
        return List.of(
                createBottleneckPreset(),
                createUTrapPreset(),
                createSymmetricBarrierPreset(),
                createOpenDiagonalPreset()
        );
    }

    private PresetMap createBottleneckPreset() {
        int rows = 18;
        int cols = 28;
        int[][] grid = new int[rows][cols];

        // Vertical wall separating open left room from narrow right chamber
        for (int r = 2; r < rows; r++) {
            grid[r][19] = GridMap.CELL_WALL;
        }
        // Narrow corridor leading to Goal inside the right chamber
        for (int c = 21; c < cols - 1; c++) {
            grid[4][c] = GridMap.CELL_WALL;
        }
        for (int r = 4; r <= 14; r++) {
            grid[r][21] = GridMap.CELL_WALL;
        }
        for (int c = 21; c <= 25; c++) {
            grid[14][c] = GridMap.CELL_WALL;
        }

        return new PresetMap(
                "corridor-open-room",
                "Hành lang hẹp & Phòng mở",
                "Start ở vùng mở rộng, Goal nằm sau hành lang hẹp. Minh họa rõ cách hai làn sóng Forward/Backward của A* 2 đầu hội tụ qua nút cổ chai và dừng khi max(min f_F, min f_B) >= μ.",
                rows,
                cols,
                new Point(11, 4),
                new Point(10, 23),
                grid
        );
    }

    private PresetMap createUTrapPreset() {
        int rows = 18;
        int cols = 28;
        int[][] grid = new int[rows][cols];

        for (int r = 3; r <= 14; r++) {
            grid[r][15] = GridMap.CELL_WALL;
        }
        for (int c = 8; c <= 15; c++) {
            grid[3][c] = GridMap.CELL_WALL;
            grid[14][c] = GridMap.CELL_WALL;
        }

        return new PresetMap(
                "u-trap",
                "Bẫy chữ U (U-Trap)",
                "Thử thách kinh điển: Greedy Best-First bị hút thẳng vào lòng chữ U, trong khi A* và A* 2 đầu sớm nhận ra phải đi vòng.",
                rows,
                cols,
                new Point(9, 10),
                new Point(9, 22),
                grid
        );
    }

    private PresetMap createSymmetricBarrierPreset() {
        int rows = 18;
        int cols = 28;
        int[][] grid = new int[rows][cols];

        for (int r = 2; r <= 15; r++) {
            if (r != 2 && r != 15) {
                grid[r][13] = GridMap.CELL_WALL;
            }
        }
        for (int r = 5; r <= 12; r++) {
            grid[r][7] = GridMap.CELL_WALL;
            grid[r][20] = GridMap.CELL_WALL;
        }

        return new PresetMap(
                "two-gates",
                "Hai cổng đối xứng",
                "Bản đồ lý tưởng để so sánh A* và A* 2 đầu: hai làn sóng từ Start và Goal cùng tìm ra cổng hẹp và hội tụ.",
                rows,
                cols,
                new Point(9, 3),
                new Point(9, 24),
                grid
        );
    }

    private PresetMap createOpenDiagonalPreset() {
        int rows = 18;
        int cols = 28;
        int[][] grid = new int[rows][cols];

        for (int i = 5; i <= 12; i++) {
            grid[i][11] = GridMap.CELL_WALL;
        }

        return new PresetMap(
                "open-space",
                "Không gian mở rộng",
                "So sánh rõ nhất sự khác biệt số ô mở rộng giữa Dijkstra (loang hình tròn) và A* / A* 2 đầu (hướng thẳng về đích).",
                rows,
                cols,
                new Point(9, 3),
                new Point(9, 24),
                grid
        );
    }
}
