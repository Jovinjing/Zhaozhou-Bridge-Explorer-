package com.hzdl.goods;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.netflix.eureka.EnableEurekaClient;


@SpringBootApplication
// 开启EurekaClient
@EnableEurekaClient
// 可以指定其他的注册中心
//@EnableDiscoveryClient
public class GoodsApplication {

/**
 * Main method to start the Spring Boot application.
 * This method uses the Spring Boot's SpringApplication.run() method to bootstrap the application.
 *
 * @param args Command line arguments passed to the application
 */
    public static void main(String[] args) {
        // Run the Spring Boot application using GoodsApplication class as the configuration
        SpringApplication.run(GoodsApplication.class, args);
    }

}
