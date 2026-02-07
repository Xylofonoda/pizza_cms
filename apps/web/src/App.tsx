import { App as AntApp } from "antd";
import { AppRoutes } from "./routes";

export default function App() {
  return (
    <AntApp>
      <AppRoutes />
    </AntApp>
  );
}
