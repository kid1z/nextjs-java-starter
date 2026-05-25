package com.example.nextjava.task;

import java.util.List;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface TaskMapper {
  @Select(
      """
      SELECT id, title, status, created_at, updated_at
      FROM tasks
      ORDER BY id DESC
      """)
  List<Task> findAll();

  @Select(
      """
      SELECT id, title, status, created_at, updated_at
      FROM tasks
      WHERE id = #{id}
      """)
  Task findById(@Param("id") long id);

  @Select(
      """
      INSERT INTO tasks (title, status)
      VALUES (#{title}, #{status})
      RETURNING id, title, status, created_at, updated_at
      """)
  Task create(@Param("title") String title, @Param("status") String status);

  @Select(
      """
      UPDATE tasks
      SET title = #{title},
          status = #{status},
          updated_at = NOW()
      WHERE id = #{id}
      RETURNING id, title, status, created_at, updated_at
      """)
  Task update(@Param("id") long id, @Param("title") String title, @Param("status") String status);

  @Delete(
      """
      DELETE FROM tasks
      WHERE id = #{id}
      """)
  int deleteById(@Param("id") long id);
}
