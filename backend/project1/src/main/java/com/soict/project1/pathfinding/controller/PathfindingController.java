package com.soict.project1.pathfinding.controller;

import com.soict.project1.pathfinding.dto.CompareRequest;
import com.soict.project1.pathfinding.dto.CompareResponse;
import com.soict.project1.pathfinding.dto.PresetMap;
import com.soict.project1.pathfinding.dto.SolveRequest;
import com.soict.project1.pathfinding.dto.SolveResponse;
import com.soict.project1.pathfinding.service.PresetMapService;
import com.soict.project1.pathfinding.solver.PathfinderFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * REST endpoints for single-algorithm solving, side-by-side comparison, and preset maps.
 */
@RestController
@RequestMapping("/api/pathfinding")
@CrossOrigin(originPatterns = "*")
public class PathfindingController {

    private final PathfinderFactory pathfinderFactory;
    private final PresetMapService presetMapService;

    public PathfindingController(PathfinderFactory pathfinderFactory, PresetMapService presetMapService) {
        this.pathfinderFactory = pathfinderFactory;
        this.presetMapService = presetMapService;
    }

    @PostMapping("/solve")
    public ResponseEntity<SolveResponse> solve(@RequestBody SolveRequest request) {
        SolveResponse response = pathfinderFactory.getSolver(request.getAlgorithm()).solve(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/compare")
    public ResponseEntity<CompareResponse> compare(@RequestBody CompareRequest request) {
        SolveRequest reqA = SolveRequest.builder()
                .rows(request.getRows())
                .cols(request.getCols())
                .grid(request.getGrid())
                .start(request.getStart())
                .goal(request.getGoal())
                .directionMode(request.getDirectionMode())
                .preventCornerCutting(request.isPreventCornerCutting())
                .algorithm(request.getAlgorithmA())
                .heuristic(request.getHeuristicA())
                .weight(request.getWeightA())
                .build();

        SolveRequest reqB = SolveRequest.builder()
                .rows(request.getRows())
                .cols(request.getCols())
                .grid(request.getGrid())
                .start(request.getStart())
                .goal(request.getGoal())
                .directionMode(request.getDirectionMode())
                .preventCornerCutting(request.isPreventCornerCutting())
                .algorithm(request.getAlgorithmB())
                .heuristic(request.getHeuristicB())
                .weight(request.getWeightB())
                .build();

        SolveResponse first = pathfinderFactory.getSolver(reqA.getAlgorithm()).solve(reqA);
        SolveResponse second = pathfinderFactory.getSolver(reqB.getAlgorithm()).solve(reqB);
        return ResponseEntity.ok(new CompareResponse(first, second));
    }

    @GetMapping("/presets")
    public ResponseEntity<List<PresetMap>> presets() {
        return ResponseEntity.ok(presetMapService.getPresets());
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", ex.getMessage()));
    }
}
