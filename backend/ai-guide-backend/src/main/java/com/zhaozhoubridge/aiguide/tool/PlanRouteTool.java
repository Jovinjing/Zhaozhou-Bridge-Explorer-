package com.zhaozhoubridge.aiguide.tool;

import dev.langchain4j.agent.tool.P;
import dev.langchain4j.agent.tool.Tool;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * 工具：路线规划
 * 为游客规划前往赵州桥景区的路线（硬编码模板，展示能力为主）
 * 未来可接入高德/百度地图 API
 */
@Slf4j
@Component
public class PlanRouteTool {

    private static final Map<String, String> ROUTE_TEMPLATES = Map.of(
            "石家庄火车站",
            "石家庄火车站→乘216路公交→南焦客运站→换乘赵县班车→赵州桥景区（约1.5小时）",
            "石家庄",
            "石家庄市区→南焦客运站→乘赵县班车→赵州桥景区（约1.5小时）",
            "正定",
            "正定机场→乘机场大巴→石家庄市区→南焦客运站→赵县班车→赵州桥景区（约2小时）",
            "赵县",
            "赵县县城→乘赵县1路公交或打车→赵州桥景区（约20分钟）",
            "北京",
            "北京→高铁至石家庄站（约1小时）→换乘公交至南焦客运站→赵县班车→赵州桥景区（全程约3-4小时）"
    );

    @Tool("规划前往赵州桥景区的路线，提供交通方式建议")
    public String planRoute(
            @P("出发地点，如'石家庄火车站'、'石家庄正定国际机场'、'北京'") String from,
            @P("目的地，默认为'赵州桥景区'") String to) {

        log.debug("planRoute 调用: from={}, to={}", from, to);

        String route = ROUTE_TEMPLATES.entrySet().stream()
                .filter(e -> from != null && from.contains(e.getKey()))
                .map(Map.Entry::getValue)
                .findFirst()
                .orElse(String.format(
                        "从 %s 出发：建议先到达赵县县城（石家庄市辖县），" +
                        "然后乘坐赵县1路公交或打车前往赵州桥景区（约20分钟车程）",
                        from != null ? from : "当前地点"));

        return String.format(
                "【从 %s 到 %s 的路线】\n%s\n\n" +
                "【景区信息】\n" +
                "- 地址：河北省石家庄市赵县赵州桥景区\n" +
                "- 开放时间：8:00-18:00\n" +
                "- 门票价格：约40元/人\n" +
                "- 建议游览时长：1-2小时\n" +
                "- 最佳游览季节：春秋两季",
                from != null ? from : "当前地点",
                to != null ? to : "赵州桥景区",
                route);
    }
}
