import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Layout, Menu, Button, Avatar, Dropdown, Typography, Alert } from "antd";
import { Icon } from "@iconify/react";
import { useQuery } from "@apollo/client";
import { useAuth } from "../hooks/useAuth";
import { usePermissions } from "../hooks/usePermissions";
import { MY_CURRENT_SHIFT } from "../graphql/operations/staff";

const { Sider, Header, Content } = Layout;

export function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { can } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Check if user has an active shift (punched in)
  const { data: shiftData } = useQuery(MY_CURRENT_SHIFT, { pollInterval: 30000 });
  const currentShift = shiftData?.myCurrentShift;
  const isPunchedIn = currentShift && !currentShift.punchOut;
  
  // Owner always has access, others need to punch in first
  const isOwner = user?.role === "OWNER";
  const hasWorkAccess = isOwner || isPunchedIn;

  const menuItems: any[] = [
    {
      key: "/",
      icon: <Icon icon="mdi:view-dashboard" width={20} />,
      label: "Dashboard",
    },
  ];

  if (can("inHouseOrders:access")) {
    menuItems.push({
      key: "/in-house-orders",
      icon: <Icon icon="mdi:food" width={20} />,
      label: "In-house Orders",
      disabled: !hasWorkAccess,
    });
  }

  if (can("shopping:access")) {
    menuItems.push({
      key: "/shopping",
      icon: <Icon icon="mdi:cart" width={20} />,
      label: "Shopping List",
      disabled: !hasWorkAccess,
    });
  }

  if (can("dailyMenu:access")) {
    menuItems.push({
      key: "/daily-menu",
      icon: <Icon icon="mdi:food-variant" width={20} />,
      label: "Daily Menu",
      disabled: !hasWorkAccess,
    });
  }

  if (can("finance:access")) {
    menuItems.push({
      key: "/finance",
      icon: <Icon icon="mdi:cash-register" width={20} />,
      label: "Finance",
      disabled: !hasWorkAccess,
    });
  }

  if (can("deliveries:access")) {
    menuItems.push({
      key: "/deliveries",
      icon: <Icon icon="mdi:truck-delivery" width={20} />,
      label: "Deliveries",
      disabled: !hasWorkAccess,
    });
  }

  if (can("staff:tracker")) {
    menuItems.push({
      key: "/employee-tracker",
      icon: <Icon icon="mdi:account-clock" width={20} />,
      label: "Employee Tracker",
      disabled: !hasWorkAccess,
    });
  }

  const userMenuItems = [
    { key: "profile", label: "My Profile" },
    { key: "logout", label: "Logout", danger: true },
  ];

  const onUserMenuClick = ({ key }: { key: string }) => {
    if (key === "profile") navigate("/profile");
    if (key === "logout") logout();
  };

  return (
    <Layout style={{ minHeight: "100vh", background: "#f5f5f5" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
        width={240}
        style={{
          background: "#ffffff",
          boxShadow: "2px 0 8px rgba(0, 0, 0, 0.08)",
        }}
      >
        <div
          style={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Typography.Text
            strong
            style={{ color: "#fa8c16", fontSize: collapsed ? 18 : 22 }}
          >
            {collapsed ? "🍕" : "🍕 Pizza CMS"}
          </Typography.Text>
        </div>

        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout style={{ background: "#f5f5f5" }}>
        <Header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            padding: "0 24px",
            background: "#ffffff",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
          }}
        >
          <Dropdown
            menu={{ items: userMenuItems, onClick: onUserMenuClick }}
            trigger={["click"]}
          >
            <Button type="text" style={{ color: "#000", display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar style={{ backgroundColor: "#fa8c16" }}>
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
              {user?.name} {user?.surname}
            </Button>
          </Dropdown>
        </Header>

        <Content style={{ margin: 24, padding: 24, background: "#ffffff", borderRadius: 12, boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)" }}>
          {!isOwner && !isPunchedIn && location.pathname === "/" && (
            <Alert
              message="You must punch in to access work features"
              description="Use the Punch Clock on this page to clock in before accessing other sections of the application."
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
