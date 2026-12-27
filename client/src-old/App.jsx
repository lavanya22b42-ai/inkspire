import { useState } from "react";
import { Routes, Route, NavLink, Navigate, useLocation, useNavigate } from "react-router-dom";
import { getUser } from "./api";
import { Home, Auth, Write, PostPage } from "./pages";

export default function App() {
  const [user, setUser] = useState(getUser);
  const location = useLocation();
  const navigate = useNavigate();
  const login = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
    navigate("/");
  };
  const logout = () => { localStorage.clear(); setUser(null); navigate("/"); };

  return (
    <>
      <nav>
        <NavLink to="/" className="logo">Inkspire</NavLink>
        <div>
          <NavLink to="/" className="link">Home</NavLink>
          {user ? <>
            <NavLink to="/write" className="link">Write</NavLink>
            <button onClick={logout}>Log out</button>
          </> : <>
            <NavLink to="/login" className="link">Log in</NavLink>
            <NavLink to="/register" className="btn">Register</NavLink>
          </>}
        </div>
      </nav>
      <main key={location.pathname} className="fade">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth onDone={login} />} />
          <Route path="/register" element={<Auth register onDone={login} />} />
          <Route path="/write" element={user ? <Write /> : <Navigate to="/login" />} />
          <Route path="/edit/:id" element={user ? <Write /> : <Navigate to="/login" />} />
          <Route path="/posts/:id" element={<PostPage user={user} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
