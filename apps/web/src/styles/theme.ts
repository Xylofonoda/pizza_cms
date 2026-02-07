import type { ThemeConfig } from "antd";

export const theme: ThemeConfig = {
  token: {
    colorPrimary: "#fa8c16", // warm orange for a pizza restaurant
    borderRadius: 8,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    colorBgContainer: "#ffffff",
    colorText: "#000000",
  },
  components: {
    Layout: {
      siderBg: "#ffffff",
      headerBg: "#ffffff",
      bodyBg: "#f5f5f5",
    },
    Menu: {
      itemBg: "#ffffff",
      itemSelectedBg: "#fff7e6",
      itemSelectedColor: "#fa8c16",
    },
  },
};
