const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../db/userModel");
const { JWT_SECRET, revokedTokens, extractToken } = require("../middleware/auth");

const router = express.Router();

// POST /admin/login
router.post("/login", async (request, response) => {
  const {login_name, password } = request.body;
  if (!login_name ||!password) {
    return response.status(400).send("Vui lòng nhập login_name và passowrd");
  }

  try {
    const user = await User.findOne({ login_name });
    if (!user || user.password !== password) {
      return response.status(400).send("Tài khoản login_name không tồn tại hoặc Mật khẩu nhập không đúng");
    }

    const userPayload = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: "1d" });

    return response.status(200).json({
      ...userPayload,
      token,
    });
  } catch (err) {
    return response.status(500).send("Lỗi server khi đăng nhập");
  }
});

// POST /admin/logout
router.post("/logout", (request, response) => {
  const token = extractToken(request);
  if (!token || revokedTokens.has(token)) {
    return response.status(400).send("Người dùng chưa đăng nhập");
  }

  try {
    jwt.verify(token, JWT_SECRET);
    revokedTokens.add(token);
    return response.status(200).send("Đăng xuất thành công");
  } catch (err) {
    return response.status(400).send("Token không hợp lệ hoặc đã đăng xuất");
  }
});

module.exports = router;