import React, { useState, useEffect } from "react";
import { Card, CardContent, CardMedia, Typography, Divider, TextField, Button, Box, Alert } from "@mui/material";

import "./styles.css";
import {useParams} from "react-router-dom";
import fetchModel, {BASE_URL, postData } from "../../lib/fetchModelData"; 
import { Link } from "react-router-dom";
import { useCallback } from "react";
/**
 * Define UserPhotos, a React component of Project 4.
 */
function UserPhotos ({ photoRefreshKey }) {
    const { userId } = useParams();
    const [photos, setPhotos] = useState([]);
    const [commentTexts, setCommentTexts] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const loadPhotos = useCallback(() =>{
    fetchModel(`/photosOfUser/${userId}`)
    .then((data)=>{
      setPhotos(data);
    })
    .catch((err)=>{
      console.error("Lỗi khi tải ảnh")
    })
  },[userId])  
  useEffect(() => {
  loadPhotos();
}, [loadPhotos, photoRefreshKey]);
  const handleAddComment=async(photoId)=>{
    setErrorMessage("");
  const text = commentTexts[photoId] || "";
     if (!text.trim()) {
      setErrorMessage("Vui lòng nhập nội dung bình luận!");
      return;
    }

    try {
      await postData(`/commentsOfPhoto/${photoId}`, { comment: text });
      // Xóa chữ trong ô nhập của riêng ảnh đó
      setCommentTexts((prev) => ({ ...prev, [photoId]: "" }));
      // Tải lại danh sách ảnh để bình luận mới hiện ngay lập tức
      loadPhotos();
    } catch (err) {
      setErrorMessage(err.message || "Không thể gửi bình luận");
    }
  }
    return (
      <div>
  {errorMessage && (
    <Alert severity="error" sx={{ mb: 2 }}>
      {errorMessage}
    </Alert>
  )}
      {photos.length === 0 ? (
        <Typography>Người dùng này chưa có ảnh nào</Typography>
      ) : (
        photos.map((photo) => (
          <Card key={photo._id} style={{ marginBottom: "20px" }}>
            
            <CardMedia
              component="img"
              image={`${BASE_URL}/images/${photo.file_name}`}
              alt="User photo"
            />
            <CardContent>
              
              <Typography variant="caption" color="textSecondary">
                Date: {new Date(photo.date_time).toLocaleString()}
              </Typography>
              <Divider style={{ margin: "10px 0" }} />
              <Typography variant="subtitle2">Comments:</Typography>
             
              {photo.comments && photo.comments.length > 0 ? (
                photo.comments.map((c) => (
                  <div key={c._id} style={{ margin: "8px 0" }}>
                    
                    <Link
                      to={`/users/${c.user._id}`}
                      style={{ fontWeight: "bold", marginRight: "8px", textDecoration: "none", color: "#1976d2" }}
                    >
                      {c.user.first_name} {c.user.last_name}:
                    </Link>
                    
                    <span>{c.comment}</span>
                    
                    <Typography variant="caption" display="block" color="textSecondary">
                      {new Date(c.date_time).toLocaleString()}
                    </Typography>
                  </div>
                ))
              ) : (
                <Typography variant="body2" color="textSecondary">
                  Chưa có bình luận nào.
                </Typography>
              )}
            <Box sx={{ display: "flex", gap: 1, mt: 2 }}>
                <TextField
                  size="small"
                  fullWidth
                  label="Viết bình luận..."
                  value={commentTexts[photo._id] || ""}
                  onChange={(e) =>
                    setCommentTexts((prev) => ({
                      ...prev,
                      [photo._id]: e.target.value,
                    }))
                  }
                />
                <Button
                  variant="contained"
                  onClick={() => handleAddComment(photo._id)}
                >
                  Gửi
                </Button>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </div>
    );
}

export default UserPhotos;
