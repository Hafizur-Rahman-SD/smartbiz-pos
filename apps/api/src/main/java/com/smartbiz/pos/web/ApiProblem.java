package com.smartbiz.pos.web;

import java.io.IOException;
import java.util.UUID;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;
import tools.jackson.databind.json.JsonMapper;

public record ApiProblem(HttpStatus status, String code, String detail) {

    public ErrorResponseException exception() {
        return new ErrorResponseException(status, body(), null);
    }

    public void write(JsonMapper json, HttpServletResponse response) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        json.writeValue(response.getOutputStream(), body());
    }

    private ProblemDetail body() {
        var problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("code", code);
        problem.setProperty("correlationId", UUID.randomUUID().toString());
        return problem;
    }
}
