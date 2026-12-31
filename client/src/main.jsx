import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import App from "./App";
import "./style.css";
import "./night.css";
import "./cards.css";
import "./featured.css";
import "./hero.css";
import "./smooth.css";
import "./mobile.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter><MotionConfig reducedMotion="user"><App /></MotionConfig></BrowserRouter>
);
