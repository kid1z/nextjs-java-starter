package com.example.nextjava.task;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
  private final TaskMapper taskMapper;

  public TaskController(TaskMapper taskMapper) {
    this.taskMapper = taskMapper;
  }

  @GetMapping
  public List<Task> list() {
    return taskMapper.findAll();
  }

  @GetMapping("/{id}")
  public Task getById(@PathVariable long id) {
    var task = taskMapper.findById(id);
    if (task == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
    }
    return task;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Task create(@Valid @RequestBody TaskRequest request) {
    return taskMapper.create(request.title(), request.status());
  }

  @PutMapping("/{id}")
  public Task update(@PathVariable long id, @Valid @RequestBody TaskRequest request) {
    var task = taskMapper.update(id, request.title(), request.status());
    if (task == null) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
    }
    return task;
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable long id) {
    if (taskMapper.deleteById(id) == 0) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found");
    }
  }

  public record TaskRequest(
      @NotBlank @Size(max = 160) String title,
      @Pattern(regexp = "todo|doing|done") String status) {}
}
