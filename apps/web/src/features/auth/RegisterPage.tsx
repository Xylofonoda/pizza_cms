import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Typography, Alert, App } from "antd";
import { useMutation } from "@apollo/client";
import { Icon } from "@iconify/react";
import { REGISTER } from "../../graphql/operations/auth";

const { Title, Text } = Typography;

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const inviteToken = searchParams.get("token") || "";

  const [registerMutation, { loading }] = useMutation(REGISTER);

  const onFinish = async (values: {
    email: string;
    password: string;
    confirmPassword: string;
    name: string;
    surname: string;
  }) => {
    if (values.password !== values.confirmPassword) {
      message.error("Passwords do not match");
      return;
    }
    try {
      const { data } = await registerMutation({
        variables: {
          token: inviteToken,
          email: values.email,
          password: values.password,
          name: values.name,
          surname: values.surname,
        },
      });
      localStorage.setItem("token", data.register.token);
      message.success("Registration successful! Redirecting…");
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
    } catch (err: any) {
      message.error(err.message || "Registration failed");
    }
  };

  if (!inviteToken) {
    return (
      <div style={{ textAlign: "center" }}>
        <Alert
          type="error"
          message="Invalid Invite Link"
          description="You need a valid invite link to register. Please ask your manager or owner for one."
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Link to="/login">
          <Button type="primary">Go to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0, color: "#fa8c16" }}>
          <Icon icon="mdi:pizza" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Join Pizza CMS
        </Title>
        <Text type="secondary">Create your account with the invite link</Text>
      </div>

      <Form layout="vertical" onFinish={onFinish} autoComplete="off" size="large">
        <div style={{ display: "flex", gap: 12 }}>
          <Form.Item
            name="name"
            label="First Name"
            rules={[{ required: true, message: "Required" }]}
            style={{ flex: 1 }}
          >
            <Input prefix={<Icon icon="mdi:account" />} placeholder="John" />
          </Form.Item>
          <Form.Item
            name="surname"
            label="Last Name"
            rules={[{ required: true, message: "Required" }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="Doe" />
          </Form.Item>
        </div>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: "Required" },
            { type: "email", message: "Invalid email" },
          ]}
        >
          <Input prefix={<Icon icon="mdi:email-outline" />} placeholder="you@pizza.local" />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[
            { required: true, message: "Required" },
            { min: 6, message: "Min 6 characters" },
          ]}
        >
          <Input.Password prefix={<Icon icon="mdi:lock-outline" />} placeholder="••••••••" />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input.Password prefix={<Icon icon="mdi:lock-check-outline" />} placeholder="••••••••" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>
            Create Account
          </Button>
        </Form.Item>

        <div style={{ textAlign: "center" }}>
          <Link to="/login">Already have an account? Sign in</Link>
        </div>
      </Form>
    </div>
  );
}
