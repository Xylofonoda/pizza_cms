import { useState } from "react";
import { Form, Input, Button, App } from "antd";
import { Icon } from "@iconify/react";
import { useAuth } from "../../hooks/useAuth";


export function LoginPage() {
  const { login } = useAuth();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      setLoading(true);
      await login(values.email, values.password);
      message.success("Welcome back!");
    } catch (err: any) {
      message.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>

      <Form layout="vertical" onFinish={onFinish} autoComplete="off" size="large">
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Please enter your email" },
            { type: "email", message: "Invalid email" },
          ]}
        >
          <Input prefix={<Icon icon="mdi:email-outline" />} placeholder="admin@pizza.local" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: "Please enter your password" }]}
        >
          <Input.Password prefix={<Icon icon="mdi:lock-outline" />} placeholder="••••••••" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Sign In
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
