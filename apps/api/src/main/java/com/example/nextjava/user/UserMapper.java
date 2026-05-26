package com.example.nextjava.user;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMapper {
  @Select(
      """
      SELECT id, email, password_hash, name, created_at
      FROM users
      WHERE id = #{id}
      """)
  User findById(@Param("id") long id);

  @Select(
      """
      SELECT id, email, password_hash, name, created_at
      FROM users
      WHERE email = #{email}
      """)
  User findByEmail(@Param("email") String email);

  @Insert(
      """
      INSERT INTO users (email, password_hash, name)
      VALUES (#{email}, #{passwordHash}, #{name})
      """)
  void create(
      @Param("email") String email,
      @Param("passwordHash") String passwordHash,
      @Param("name") String name);
}
