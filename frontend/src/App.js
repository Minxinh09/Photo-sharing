import "./App.css";

import React, { useState } from "react";
import { Grid, Paper } from "@mui/material";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";

import TopBar from "./components/TopBar";
import UserDetail from "./components/UserDetail";
import UserList from "./components/UserList";
import UserPhotos from "./components/UserPhotos";
import LoginRegister from "./components/LoginRegister";

const App = () => {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");
      return savedUser && savedToken ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    setCurrentUser(null);
  };
  const [photoRefreshKey, setPhotoRefreshKey] = useState(0);
  return (
    <Router>
      <div>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TopBar currentUser={currentUser} onLogout={handleLogout} onPhotoUploaded={() => setPhotoRefreshKey((k) => k + 1)}/>
          </Grid>
          <div className="main-topbar-buffer" />
          <Grid item sm={3}>
            <Paper className="main-grid-item">
              <UserList currentUser={currentUser} />
            </Paper>
          </Grid>
          <Grid item sm={9}>
            <Paper className="main-grid-item">
              <Routes>
                <Route
                  path="/login-register"
                  element={
                    currentUser ? (
                      <Navigate to={`/users/${currentUser._id}`} replace />
                    ) : (
                      <LoginRegister onLoginSuccess={setCurrentUser} />
                    )
                  }
                />
                <Route
                  path="/users/:userId"
                  element={
                    currentUser ? (
                      <UserDetail />
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />
                <Route
                  path="/photos/:userId"
                  element={
                    currentUser ? (
                      <UserPhotos photoRefreshKey={photoRefreshKey}/>
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />
                <Route
                  path="/users"
                  element={
                    currentUser ? (
                      <UserList currentUser={currentUser} />
                    ) : (
                      <Navigate to="/login-register" replace />
                    )
                  }
                />
                <Route
                  path="*"
                  element={
                    <Navigate
                      to={currentUser ? `/users/${currentUser._id}` : "/login-register"}
                      replace
                    />
                  }
                />
              </Routes>
            </Paper>
          </Grid>
        </Grid>
      </div>
    </Router>
  );
};

export default App;