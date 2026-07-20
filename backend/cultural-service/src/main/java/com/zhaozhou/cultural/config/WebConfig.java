package com.zhaozhou.cultural.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 静态资源配置
 * 将 assets/ 目录映射为 /assets/**，使图片可通过 HTTP 直接访问
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 允许从项目根目录的 assets/ 文件夹和 classpath:/static/assets/ 加载静态资源
        registry.addResourceHandler("/assets/**")
            // 说明：
            //   file:./assets/          — 开发时项目根目录 assets/（从 cultural-service 目录运行）
            //   classpath:/static/assets/ — 编译后位于 target/classes/static/assets/（mvn compile 后生效）
            .addResourceLocations("file:./assets/", "classpath:/static/assets/")
            .setCachePeriod(3600);
    }
}
