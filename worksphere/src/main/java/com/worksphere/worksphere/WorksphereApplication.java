package com.worksphere.worksphere;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class
WorksphereApplication {

	public static void main(String[] args) {

		SpringApplication.run(WorksphereApplication.class, args);

		System.out.println("WorksphereApplication started");

	}

}

