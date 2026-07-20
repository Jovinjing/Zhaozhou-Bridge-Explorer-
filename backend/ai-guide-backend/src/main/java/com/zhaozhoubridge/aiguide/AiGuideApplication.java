package com.zhaozhoubridge.aiguide;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * 赵州桥AI讲解服务 - 启动类
 */
@SpringBootApplication
@EnableDiscoveryClient
public class AiGuideApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiGuideApplication.class, args);
    }
}
