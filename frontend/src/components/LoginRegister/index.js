import React, { useState } from "react";
import { TextField, Button, Typography, Box, Alert, Divider } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { postData } from "../../lib/fetchModelData";

const initialRegisterState = {
  login_name: "",
  password: "",
  confirmPassword: "",
  first_name: "",
  last_name: "",
  location: "",
  description: "",
  occupation: "",
};

function LoginRegister({ onLoginSuccess }) {
  const navigate = useNavigate();

  // --- State cho phần Đăng nhập (Login) ---
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // --- State cho phần Đăng ký (Register) ---
  const [registerData, setRegisterData] = useState(initialRegisterState);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");

  // Xử lý Đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!loginName.trim() || !loginPassword) {
      setLoginError("Vui lòng nhập đầy đủ Login Name và Password!");
      return;
    }

    try {
      const data = await postData("/admin/login", {
        login_name: loginName.trim(),
        password: loginPassword,
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data));
      onLoginSuccess(data);
      navigate(`/users/${data._id}`);
    } catch (err) {
      setLoginError(err.message || "Đăng nhập thất bại. Vui lòng thử lại.");
    }
  };

  // Hàm cập nhật chung cho tất cả các ô trong form Đăng ký
  const handleRegisterChange = (e) => {
    const { name, value } = e.target;
    setRegisterData((prev) => ({ ...prev, [name]: value }));
  };

  // Xử lý Đăng ký
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegisterError("");
    setRegisterSuccess("");

    if (
      !registerData.login_name.trim() ||
      !registerData.password ||
      !registerData.first_name.trim() ||
      !registerData.last_name.trim()
    ) {
      setRegisterError("Vui lòng nhập đầy đủ Login Name, Password, First Name và Last Name!");
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError("Mật khẩu nhập lại không khớp!");
      return;
    }

    try {
      await postData("/user", {
        login_name: registerData.login_name.trim(),
        password: registerData.password,
        first_name: registerData.first_name.trim(),
        last_name: registerData.last_name.trim(),
        location: registerData.location,
        description: registerData.description,
        occupation: registerData.occupation,
      });

      setRegisterSuccess("Đăng ký tài khoản thành công! Bạn có thể đăng nhập ở phía trên.");
      setRegisterData(initialRegisterState); // Xóa trắng form sau khi đăng ký thành công
    } catch (err) {
      setRegisterError(err.message || "Đăng ký thất bại. Vui lòng thử lại.");
    }
  };

  return (
    <Box sx={{ padding: 3, maxWidth: 450 }}>
      {/* PHẦN 1: ĐĂNG NHẬP */}
      <Typography variant="h5" gutterBottom>
        Login
      </Typography>

      {loginError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loginError}
        </Alert>
      )}

      <form onSubmit={handleLogin}>
        <TextField
          label="Login Name"
          variant="outlined"
          fullWidth
          margin="normal"
          value={loginName}
          onChange={(e) => setLoginName(e.target.value)}
          placeholder="Ví dụ: kenobi"
        />
        <TextField
          label="Password"
          type="password"
          variant="outlined"
          fullWidth
          margin="normal"
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
        />
        <Button type="submit" variant="contained" color="primary" sx={{ mt: 1 }}>
          Login
        </Button>
      </form>

      <Divider sx={{ my: 4 }} />

      {/* PHẦN 2: ĐĂNG KÝ TÀI KHOẢN MỚI */}
      <Typography variant="h5" gutterBottom>
        Register
      </Typography>

      {registerError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {registerError}
        </Alert>
      )}
      {registerSuccess && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {registerSuccess}
        </Alert>
      )}

      <form onSubmit={handleRegister}>
        <TextField
          label="Login Name *"
          name="login_name"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.login_name}
          onChange={handleRegisterChange}
        />
        <TextField
          label="Password *"
          name="password"
          type="password"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.password}
          onChange={handleRegisterChange}
        />
        <TextField
          label="Confirm Password *"
          name="confirmPassword"
          type="password"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.confirmPassword}
          onChange={handleRegisterChange}
        />
        <TextField
          label="First Name *"
          name="first_name"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.first_name}
          onChange={handleRegisterChange}
        />
        <TextField
          label="Last Name *"
          name="last_name"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.last_name}
          onChange={handleRegisterChange}
        />
        <TextField
          label="Location"
          name="location"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.location}
          onChange={handleRegisterChange}
        />
        <TextField
          label="Description"
          name="description"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.description}
          onChange={handleRegisterChange}
        />
        <TextField
          label="Occupation"
          name="occupation"
          variant="outlined"
          fullWidth
          margin="dense"
          value={registerData.occupation}
          onChange={handleRegisterChange}
        />
        <Button type="submit" variant="contained" color="secondary" sx={{ mt: 2 }}>
          Register Me
        </Button>
      </form>
    </Box>
  );
}

export default LoginRegister;