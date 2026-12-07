package com.soict.project1.pathfinding;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class PathfindingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void solveEndpointReturnsValidTraceAndPath() throws Exception {
        String body = """
                {
                  "rows": 4,
                  "cols": 4,
                  "grid": [
                    [0,0,0,0],
                    [0,1,1,0],
                    [0,0,0,0],
                    [0,0,0,0]
                  ],
                  "start": {"row": 0, "col": 0},
                  "goal": {"row": 3, "col": 3},
                  "algorithm": "BIDIRECTIONAL_ASTAR",
                  "heuristic": "MANHATTAN",
                  "directionMode": "FOUR_WAY",
                  "weight": 1.0,
                  "preventCornerCutting": true
                }
                """;

        mockMvc.perform(post("/api/pathfinding/solve")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.algorithm").value("BIDIRECTIONAL_ASTAR"))
                .andExpect(jsonPath("$.metrics.pathFound").value(true))
                .andExpect(jsonPath("$.metrics.pathCost").value(6.0))
                .andExpect(jsonPath("$.steps").isArray())
                .andExpect(jsonPath("$.steps[2].evaluations").isArray())
                .andExpect(jsonPath("$.steps[2].evaluations[0].outcome").exists());
    }

    @Test
    void compareAndPresetsEndpointsWork() throws Exception {
        String compareBody = """
                {
                  "rows": 4,
                  "cols": 4,
                  "grid": [
                    [0,0,0,0],
                    [0,0,0,0],
                    [0,0,0,0],
                    [0,0,0,0]
                  ],
                  "start": {"row": 0, "col": 0},
                  "goal": {"row": 3, "col": 3},
                  "directionMode": "FOUR_WAY",
                  "preventCornerCutting": true,
                  "algorithmA": "ASTAR",
                  "heuristicA": "MANHATTAN",
                  "weightA": 1.0,
                  "algorithmB": "BIDIRECTIONAL_ASTAR",
                  "heuristicB": "MANHATTAN",
                  "weightB": 1.0
                }
                """;

        mockMvc.perform(post("/api/pathfinding/compare")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(compareBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.first.metrics.pathCost").value(6.0))
                .andExpect(jsonPath("$.second.metrics.pathCost").value(6.0));

        mockMvc.perform(get("/api/pathfinding/presets"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").exists());
    }
}
