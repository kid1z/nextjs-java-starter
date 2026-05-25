package com.example.nextjava;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@MapperScan("com.example.nextjava")
@SpringBootApplication
public class NextJavaApiApplication {
  public static void main(String[] args) {
    SpringApplication.run(NextJavaApiApplication.class, args);
  }
}
