const express = require("express");
const User = require("../db/userModel");
const { verifyToken } = require("../middleware/auth");
const router = express.Router();

// GET /user/list (Bắt buộc đăng nhập)
router.get("/list", verifyToken, async (request, response) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    response.json(users);
  } catch (err) {
    response.status(500).send("Lỗi Server");
  }
});

// GET /user/:id (Bắt buộc đăng nhập, không trả về password)
router.get("/:id", verifyToken, async (request, response) => {
  try {
    const user = await User.findById(
      request.params.id,
      "_id first_name last_name location description occupation login_name"
    );
    if (!user) {
      return response.status(400).send("Không tìm thấy user");
    }
    response.json(user);
  } catch (err) {
    response.status(400).send("ID không hợp lệ");
  }
});

// POST /user - Đăng ký tài khoản mới (Không cần đăng nhập trước)
router.post("/", async (request, response) => {
  const {
    login_name,
    password,
    first_name,
    last_name,
    location,
    description,
    occupation,
  } = request.body;

  // 1. Kiểm tra 4 trường bắt buộc không được rỗng
  if (!login_name || !login_name.trim()) {
    return response.status(400).send("login_name không được để trống");
  }
  if (!password || !password.trim()) {
    return response.status(400).send("password không được để trống");
  }
  if (!first_name || !first_name.trim()) {
    return response.status(400).send("first_name không được để trống");
  }
  if (!last_name || !last_name.trim()) {
    return response.status(400).send("last_name không được để trống");
  }

  try {
    // 2. Kiểm tra login_name đã tồn tại trong MongoDB chưa
    const existingUser = await User.findOne({ login_name: login_name.trim() });
    if (existingUser) {
      return response.status(400).send("login_name này đã tồn tại, vui lòng chọn tên khác");
    }

    // 3. Tạo user mới
    const newUser = await User.create({
      login_name: login_name.trim(),
      password: password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    // 4. Trả về thông tin (có login_name, không trả password)
    return response.status(200).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      location: newUser.location,
      description: newUser.description,
      occupation: newUser.occupation,
    });
  } catch (err) {
    return response.status(400).send("Lỗi khi đăng ký tài khoản");
  }
});

module.exports = router;