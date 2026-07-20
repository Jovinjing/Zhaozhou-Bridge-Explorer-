package com.zhaozhou.user.controller;

import com.zhaozhou.user.dto.ApiResponse;
import com.zhaozhou.user.entity.User;
import com.zhaozhou.user.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 用户控制器
 * 路径前缀: /api/user
 * 网关路由: /user-service/api/user/**
 */
@Slf4j
@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/users")
    public ApiResponse<List<User>> getAllUsers() {
        try {
            return ApiResponse.success(userService.getAllUsers());
        } catch (Exception e) {
            return ApiResponse.error("获取用户列表失败: " + e.getMessage());
        }
    }

    @Value("${server.port}")
    private String serverPort;  // 在类中注入端口

    @GetMapping("/users/{id}")
    public ApiResponse<User> getUserById(@PathVariable Long id) {
        // 加上这一行日志
        log.info("=== 用户服务实例 [端口: {}] 接收到查询用户 ID: {} ===", serverPort, id);

        try {
            User user = userService.getUserById(id);
            if (user == null) {
                return ApiResponse.error("用户不存在");
            }
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error("获取用户失败: " + e.getMessage());
        }
    }

//    @GetMapping("/users/{id}")
//    public ApiResponse<User> getUserById(@PathVariable Long id) {
//        try {
//            User user = userService.getUserById(id);
//            if (user == null) {
//                return ApiResponse.error("用户不存在");
//            }
//            return ApiResponse.success(user);
//        } catch (Exception e) {
//            return ApiResponse.error("获取用户失败: " + e.getMessage());
//        }
//    }

    @PostMapping("/users")
    public ApiResponse<User> createUser(@RequestBody User user) {
        try {
            return ApiResponse.success(userService.createUser(user));
        } catch (Exception e) {
            return ApiResponse.error("创建用户失败: " + e.getMessage());
        }
    }

    // ===== 登录注册接口 =====

    /**
     * 用户登录（用户名+密码）
     * POST /api/user/login
     */
    @PostMapping("/login")
    public ApiResponse<User> login(@RequestBody java.util.Map<String, String> params) {
        try {
            String username = params.get("username");
            String password = params.get("password");
            if (username == null || password == null) {
                return ApiResponse.error("用户名和密码不能为空");
            }
            User user = userService.login(username, password);
            // 返回时隐藏密码
            user.setPassword(null);
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 用户注册
     * POST /api/user/register
     */
    @PostMapping("/register")
    public ApiResponse<User> register(@RequestBody java.util.Map<String, String> params) {
        try {
            String username = params.get("username");
            String password = params.get("password");
            String nickname = params.get("nickname");
            String email = params.get("email");
            String avatarUrl = params.get("avatarUrl");
            if (username == null || password == null) {
                return ApiResponse.error("用户名和密码不能为空");
            }
            User user = userService.register(username, password, nickname, email, avatarUrl);
            user.setPassword(null);
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 头像上传
     * POST /api/user/avatar/upload
     * 接收 multipart file，保存到服务器，返回可访问的URL
     */
    @PostMapping("/avatar/upload")
    public ApiResponse<String> uploadAvatar(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            String avatarUrl = userService.saveAvatar(file);
            return ApiResponse.success(avatarUrl);
        } catch (Exception e) {
            return ApiResponse.error("头像上传失败: " + e.getMessage());
        }
    }

    /**
     * 微信登录（通过 openId）
     * POST /api/user/wx-login
     */
    @PostMapping("/wx-login")
    public ApiResponse<User> wxLogin(@RequestBody java.util.Map<String, String> params) {
        try {
            String openId = params.get("openId");
            if (openId == null) {
                return ApiResponse.error("openId不能为空");
            }
            User user = userService.loginByOpenId(openId);
            user.setPassword(null);
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 微信注册（通过 openId）
     * POST /api/user/wx-register
     */
    @PostMapping("/wx-register")
    public ApiResponse<User> wxRegister(@RequestBody java.util.Map<String, String> params) {
        try {
            String openId = params.get("openId");
            String nickname = params.get("nickname");
            String avatarUrl = params.get("avatarUrl");
            if (openId == null) {
                return ApiResponse.error("openId不能为空");
            }
            User user = userService.registerByOpenId(openId, nickname, avatarUrl);
            user.setPassword(null);
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 微信小程序 code 登录
     * POST /api/user/wx/code-login
     * 
     * 客户端调用 wx.login() 获取 code，发送到此接口。
     * 后端通过 code 换取 openId，完成登录或自动注册。
     */
    @PostMapping("/wx/code-login")
    public ApiResponse<User> wxCodeLogin(@RequestBody java.util.Map<String, String> params) {
        try {
            String code = params.get("code");
            String nickname = params.get("nickname");
            String avatarUrl = params.get("avatarUrl");
            String savedOpenId = params.get("savedOpenId"); // 前端存储的 openId（开发模式用）
            
            // 如果有之前存储的 openId，直接复用（避免开发模式重复创建用户）
            if (savedOpenId != null && !savedOpenId.isEmpty()) {
                User user = userService.findOrCreateByOpenId(savedOpenId, nickname, avatarUrl);
                user.setPassword(null);
                return ApiResponse.success(user);
            }
            
            if (code == null || code.isEmpty()) {
                return ApiResponse.error("code不能为空");
            }
            User user = userService.wxCodeLogin(code, nickname, avatarUrl);
            user.setPassword(null);
            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    @PutMapping("/users/{id}")
    public ApiResponse<User> updateUser(@PathVariable Long id, @RequestBody java.util.Map<String, Object> params) {
        try {
            User user = userService.getUserById(id);
            if (user == null) {
                return ApiResponse.error("用户不存在");
            }
            // 只更新前端传入的非空字段，避免覆盖未传字段为null
            if (params.containsKey("nickname") && params.get("nickname") != null) {
                user.setNickname((String) params.get("nickname"));
            }
            if (params.containsKey("avatarUrl") && params.get("avatarUrl") != null) {
                String avatarUrl = (String) params.get("avatarUrl");
                // 避免将临时文件路径或空字符串存入数据库
                if (!avatarUrl.isEmpty() && !avatarUrl.startsWith("wxfile") && !avatarUrl.startsWith("http://tmp")) {
                    user.setAvatarUrl(avatarUrl);
                }
            }
            if (params.containsKey("email") && params.get("email") != null) {
                String email = (String) params.get("email");
                // email 不能为空字符串（数据库有 UNIQUE 约束，空字符串会冲突）
                user.setEmail(email.isEmpty() ? null : email);
            }
            if (params.containsKey("phone") && params.get("phone") != null) {
                user.setPhone((String) params.get("phone"));
            }
            User updated = userService.updateUser(user);
            updated.setPassword(null);
            return ApiResponse.success(updated);
        } catch (Exception e) {
            return ApiResponse.error("更新用户失败: " + e.getMessage());
        }
    }

    @DeleteMapping("/users/{id}")
    public ApiResponse<String> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            return ApiResponse.error("删除用户失败: " + e.getMessage());
        }
    }
}
