package com.hzdl.zuul.filter;

import com.netflix.zuul.ZuulFilter;
import com.netflix.zuul.context.RequestContext;
import com.netflix.zuul.exception.ZuulException;
import org.springframework.cloud.netflix.zuul.filters.support.FilterConstants;
import org.springframework.context.annotation.Configuration;

/**
 * 网关过滤器
 */
@Configuration
public class MyFilter extends ZuulFilter {

    /**
     * 指定过滤器类型
     * @return
     */
    @Override
    public String filterType() {
        return FilterConstants.PRE_TYPE;
    }

    /**
     * 过滤器执行顺序，数字越小越优先执行
     * @return
     */
    @Override
    public int filterOrder() {
        return 0;
    }

    /**
     * 是否过滤拦截
     * @return
     */
    @Override
    public boolean shouldFilter() {
        return true;
    }

    /**
     * 过滤拦截行为 - 仅记录请求日志，不拦截任何服务
     * @return
     * @throws ZuulException
     */
    @Override
    public Object run() throws ZuulException {
        // 获取request上下文对象
        RequestContext context = RequestContext.getCurrentContext();
        // 使用请求对象获取uri地址
        String uri =  context.getRequest().getRequestURI();
        // 记录请求日志
        System.out.println("[ZuulFilter] 请求路由: " + uri);
        // 所有服务均允许通过网关（包括 order-service）
        // 如需特定拦截，可在此添加白名单逻辑
        return null;
    }
}
