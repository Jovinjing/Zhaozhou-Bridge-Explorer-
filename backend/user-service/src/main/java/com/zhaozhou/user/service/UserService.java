package com.zhaozhou.user.service;

import com.zhaozhou.user.entity.User;
import com.zhaozhou.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    private static final Logger log = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private UserRepository userRepository;

    @Value("${wechat.appid:}")
    private String wechatAppId;

    @Value("${wechat.secret:}")
    private String wechatSecret;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        Optional<User> user = userRepository.findById(id);
        return user.orElse(null);
    }

    public User getUserByUsername(String username) {
        Optional<User> user = userRepository.findByUsername(username);
        return user.orElse(null);
    }

    public User createUser(User user) {
        // 检查用户名是否已存在
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new RuntimeException("用户名已存在");
        }
        return userRepository.save(user);
    }

    @Transactional
    public User updateUser(User user) {
        // 确保 id 存在
        if (user.getId() == null) {
            throw new RuntimeException("用户ID不能为空");
        }
        // 确保用户存在（由调用方保证已加载完整实体）
        return userRepository.save(user);
    }

    /**
     * 用户登录（用户名+密码）
     */
    public User login(String username, String password) {
        return userRepository.findByUsernameAndPassword(username, password)
                .orElseThrow(() -> new RuntimeException("用户名或密码错误"));
    }

    /**
     * 用户注册
     */
    public User register(String username, String password, String nickname, String email, String avatarUrl) {
        if (userRepository.findByUsername(username).isPresent()) {
            throw new RuntimeException("用户名已存在");
        }
        User user = new User();
        user.setUsername(username);
        user.setPassword(password);
        user.setNickname(nickname != null ? nickname : username);
        user.setEmail(email != null && !email.isEmpty() ? email : null);
        user.setAvatarUrl(avatarUrl != null && !avatarUrl.isEmpty() ? avatarUrl : null);
        user.setStatus(1);
        return userRepository.save(user);
    }

    /**
     * 微信登录（通过 openId）
     */
    public User loginByOpenId(String openId) {
        return userRepository.findByOpenId(openId)
                .orElseThrow(() -> new RuntimeException("未找到用户"));
    }

    /**
     * 微信注册（通过 openId）
     */
    public User registerByOpenId(String openId, String nickname, String avatarUrl) {
        if (userRepository.findByOpenId(openId).isPresent()) {
            throw new RuntimeException("该微信已注册");
        }
        User user = new User();
        user.setOpenId(openId);
        user.setUsername("wx_" + openId.substring(Math.max(0, openId.length() - 8)));
        user.setNickname(nickname != null ? nickname : "微信用户");
        user.setAvatarUrl(avatarUrl);
        user.setStatus(1);
        return userRepository.save(user);
    }

    /**
     * 微信小程序 code 登录
     * 1. 用 code 调用微信 API 换取 openId
     * 2. 若用户已存在则登录，否则自动注册
     * 3. 使用前端传入的微信昵称和头像更新用户信息
     */
    public User wxCodeLogin(String code, String wechatNickname, String wechatAvatarUrl) {
        String openId;

        // 尝试调用微信 API 换取 openId
        if (wechatAppId != null && !wechatAppId.isEmpty() && wechatSecret != null && !wechatSecret.isEmpty()) {
            openId = getOpenIdFromWeChat(code);
        } else {
            // 开发模式：用 code 生成 mock openId（仅用于调试）
            openId = "mock_openid_" + code;
            log.warn("微信 AppId/Secret 未配置，使用 mock openId: {}", openId);
        }

        if (openId == null || openId.isEmpty()) {
            throw new RuntimeException("获取微信 openId 失败");
        }

        // 查找是否已注册
        Optional<User> existingUser = userRepository.findByOpenId(openId);
        if (existingUser.isPresent()) {
            User user = existingUser.get();
            // 更新微信昵称和头像（前端授权获取到的）
            if (wechatNickname != null && !wechatNickname.isEmpty()) {
                user.setNickname(wechatNickname);
            }
            if (wechatAvatarUrl != null && !wechatAvatarUrl.isEmpty()) {
                user.setAvatarUrl(wechatAvatarUrl);
            }
            return userRepository.save(user);
        }

        // 自动注册
        User newUser = new User();
        newUser.setOpenId(openId);
        newUser.setUsername("wx_" + openId.substring(Math.max(0, openId.length() - 8)));
        newUser.setNickname(wechatNickname != null && !wechatNickname.isEmpty() ? wechatNickname : "微信用户");
        newUser.setAvatarUrl(wechatAvatarUrl != null && !wechatAvatarUrl.isEmpty() ? wechatAvatarUrl : null);
        newUser.setStatus(1);
        return userRepository.save(newUser);
    }

    /**
     * 通过 openId 获取或创建用户（开发模式用）
     * 用于前端存储 openId 后复用，避免每次 wx.login 创建新用户
     */
    @Transactional
    public User findOrCreateByOpenId(String openId, String nickname, String avatarUrl) {
        if (openId == null || openId.isEmpty()) {
            throw new RuntimeException("openId不能为空");
        }
        // 查找是否已存在
        Optional<User> existing = userRepository.findByOpenId(openId);
        if (existing.isPresent()) {
            User user = existing.get();
            if (nickname != null && !nickname.isEmpty()) {
                user.setNickname(nickname);
            }
            if (avatarUrl != null && !avatarUrl.isEmpty()) {
                user.setAvatarUrl(avatarUrl);
            }
            return userRepository.save(user);
        }
        // 不存在则创建
        User newUser = new User();
        newUser.setOpenId(openId);
        newUser.setUsername("wx_" + openId.substring(Math.max(0, openId.length() - 8)));
        newUser.setNickname(nickname != null && !nickname.isEmpty() ? nickname : "微信用户");
        newUser.setAvatarUrl(avatarUrl != null && !avatarUrl.isEmpty() ? avatarUrl : null);
        newUser.setStatus(1);
        return userRepository.save(newUser);
    }

    /**
     * 调用微信 jscode2session 接口换取 openId
     */
    private String getOpenIdFromWeChat(String code) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = "https://api.weixin.qq.com/sns/jscode2session"
                    + "?appid=" + wechatAppId
                    + "&secret=" + wechatSecret
                    + "&js_code=" + code
                    + "&grant_type=authorization_code";
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            if (response != null && response.containsKey("openid")) {
                return (String) response.get("openid");
            }
            log.error("微信API返回异常: {}", response);
            throw new RuntimeException("微信登录失败: " + (response != null ? response.get("errmsg") : "未知错误"));
        } catch (Exception e) {
            log.error("调用微信API失败", e);
            throw new RuntimeException("微信登录服务异常: " + e.getMessage());
        }
    }

    /**
     * 保存头像文件
     * @param file 上传的头像文件
     * @return 可访问的头像URL
     */
    public String saveAvatar(org.springframework.web.multipart.MultipartFile file) {
        if (file.isEmpty()) {
            throw new RuntimeException("文件不能为空");
        }

        try {
            // 创建 avatars 目录（如果不存在）
            String uploadDir = "uploads/avatars";
            File dir = new File(uploadDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }

            // 生成唯一文件名
            String originalFilename = file.getOriginalFilename();
            String ext = "";
            if (originalFilename != null && originalFilename.contains(".")) {
                ext = originalFilename.substring(originalFilename.lastIndexOf("."));
            }
            String filename = UUID.randomUUID().toString() + ext;

            // 保存文件
            Path targetPath = Paths.get(uploadDir, filename);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            // 返回可访问的URL（通过Zuul网关访问）
            // 用户服务通过 /user-service/avatars/ 路由访问静态资源
            String avatarUrl = "/user-service/avatars/" + filename;
            log.info("头像已保存: {}", avatarUrl);
            return avatarUrl;
        } catch (IOException e) {
            log.error("保存头像失败", e);
            throw new RuntimeException("保存头像文件失败: " + e.getMessage());
        }
    }

    @Transactional
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
}
