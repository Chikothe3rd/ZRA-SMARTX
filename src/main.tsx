import '@fontsource/public-sans/400.css'
import '@fontsource/public-sans/700.css'
import '@fontsource/public-sans/800.css'
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
