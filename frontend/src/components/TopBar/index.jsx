import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import { useLocation,useNavigate } from "react-router-dom";
import fetchModel, { postData, uploadFile  } from "../../lib/fetchModelData";
import "./styles.css";

function TopBar({ currentUser, onLogout, onPhotoUploaded}) {
  const location = useLocation();
  const navigate = useNavigate(); 
  const path = location.pathname;
  const [contextText, setContextText] = useState("");
  const [openUpload, setOpenUpload] = useState(false);    
  const [selectedFile, setSelectedFile] = useState(null); 
  const [uploadError, setUploadError] = useState("");     
  useEffect(() => {
    if (!currentUser) {
      setContextText("");
      return;
    }

    if (path.startsWith("/users/")) {
      const userId = path.split("/users/")[1];
      fetchModel(`/user/${userId}`)
        .then((user) => {
          setContextText(`${user.first_name} ${user.last_name}`);
        })
        .catch(() => setContextText(""));
    } else if (path.startsWith("/photos/")) {
      const userId = path.split("/photos/")[1];
      fetchModel(`/user/${userId}`)
        .then((user) => {
          setContextText(`Photos of ${user.first_name} ${user.last_name}`);
        })
        .catch(() => setContextText(""));
    } else {
      setContextText("");
    }
  }, [path, currentUser]);

  const handleLogoutClick = async () => {
    try {
      await postData("/admin/logout", {});
    } catch (err) {
      console.error("Lỗi khi logout:", err);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      onLogout();
    }
  };
  const handleUploadSubmit = async () => {
    setUploadError("");
    if (!selectedFile) {
      setUploadError("Vui lòng chọn một file ảnh!");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("uploadedphoto", selectedFile);

      await uploadFile("/photos/new", formData);

      setOpenUpload(false);
      setSelectedFile(null);
      if (onPhotoUploaded) onPhotoUploaded();
      navigate(`/photos/${currentUser._id}`);
    } catch (err) {
      setUploadError(err.message || "Tải ảnh lên thất bại!");
    }
  };
  return (
    <AppBar className="topbar-appBar" position="absolute">
      <Toolbar style={{ display: "flex", justifyContent: "space-between" }}>
        <Typography variant="h5" color="inherit">
          Hồ Quang Minh
        </Typography>

        {currentUser ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h6" color="inherit">
              {contextText}
            </Typography>
            <Button
              color="inherit"
              variant="outlined"
              onClick={() => {
                setUploadError("");
                setSelectedFile(null);
                setOpenUpload(true);
              }}
            >
              Add Photo
            </Button>
            <Typography variant="subtitle1" color="inherit">
              Hi {currentUser.first_name}
            </Typography>
            <Button color="inherit" variant="outlined" onClick={handleLogoutClick}>
              Logout
            </Button>
          </Box>
        ) : (
          <Typography variant="h6" color="inherit">
            Please Login
          </Typography>
        )}
      </Toolbar>
      <Dialog open={openUpload} onClose={() => setOpenUpload(false)}>
        <DialogTitle>Thêm ảnh mới</DialogTitle>
        <DialogContent>
          {uploadError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {uploadError}
            </Alert>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setSelectedFile(e.target.files[0])}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenUpload(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleUploadSubmit}>
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </AppBar>
  );
}

export default TopBar;