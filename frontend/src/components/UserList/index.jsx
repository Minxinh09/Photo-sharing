import React, { useState, useEffect } from "react";
import {
  Divider,
  List,
  ListItem,
  ListItemText,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import fetchModel from "../../lib/fetchModelData";
import "./styles.css";

function UserList({ currentUser }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      setUsers([]);
      return;
    }

    fetchModel("/user/list")
      .then((data) => {
        setUsers(data);
      })
      .catch((err) => {
        console.error("Lỗi khi tải danh sách user:", err);
      });
  }, [currentUser]);

  if (!currentUser) {
    return (
      <Typography sx={{ p: 2 }} color="text.secondary">
        Vui lòng đăng nhập để xem danh sách người dùng.
      </Typography>
    );
  }

  return (
    <div>
      <List component="nav">
        {users.map((item) => (
          <React.Fragment key={item._id}>
            <ListItem component={Link} to={`/users/${item._id}`}>
              <ListItemText primary={`${item.first_name} ${item.last_name}`} />
            </ListItem>
            <Divider />
          </React.Fragment>
        ))}
      </List>
    </div>
  );
}

export default UserList;