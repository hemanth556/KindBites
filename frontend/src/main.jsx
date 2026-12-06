import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./app/store";
import App from "./App";
import "./index.css";
import AppToaster from "./Components/Common/AppToaster";


ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
       <Provider store={store}>
      <App />
      <AppToaster />
    </Provider>
    </BrowserRouter>
  </React.StrictMode>
);