import { Outlet } from "react-router-dom";
import { Layout, Typography } from "antd";

const { Content } = Layout;

export function AuthLayout() {
  return (
    <Layout
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #fff5e6 0%, #fff7ed 50%, #fffaf0 100%)",
      }}
    >
      <Content
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "2rem",
        }}
      >
        <Typography.Title
          level={1}
          style={{ color: "#fa8c16", marginBottom: "2rem", fontSize: "2.5rem" }}
        >
          🍕 Pizza CMS
        </Typography.Title>
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            background: "#ffffff",
            borderRadius: 12,
            padding: "2rem",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.1)",
          }}
        >
          <Outlet />
        </div>
      </Content>
    </Layout>
  );
}
