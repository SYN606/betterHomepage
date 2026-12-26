import { render } from "solid-js/web";
import "./index.css";
import App from "./App.jsx";

// CSP-compliant activation for the non-blocking Google Fonts stylesheet
const fontLink = document.getElementById("google-fonts-stylesheet");
if (fontLink) {
  if (fontLink.sheet) {
    fontLink.media = "all";
  } else {
    fontLink.addEventListener("load", () => {
      fontLink.media = "all";
    }, { once: true });
    // Fallback if cached stylesheet fired load before listener attached
    fontLink.addEventListener("error", () => {
      fontLink.media = "all";
    }, { once: true });
  }
}

const root = document.getElementById("root");
if (root) {
  render(() => <App />, root);
}
