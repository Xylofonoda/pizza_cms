import { useState } from "react";
import {
  Card,
  Descriptions,
  Typography,
  Form,
  Input,
  Button,
  Divider,
  Tag,
  Statistic,
  Row,
  Col,
  App,
  Modal,
  Select,
  Table,
  Space,
  Popconfirm,
} from "antd";
import { useMutation, useQuery } from "@apollo/client";
import { Icon } from "@iconify/react";
import { useAuth, Role } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import {
  CHANGE_PASSWORD,
  USERS,
  CREATE_INVITE_LINK,
  INVITE_LINKS,
  REVOKE_INVITE_LINK,
  TERMINATE_EMPLOYEE,
  UPDATE_USER_ROLE,
  RESET_USER_PASSWORD,
} from "../../graphql/operations/auth";

const { Title } = Typography;

const roleColors: Record<string, string> = {
  OWNER: "gold",
  MANAGER: "blue",
  DRIVER: "green",
  WORKER: "default",
};

export function ProfilePage() {
  const { user, refetchMe } = useAuth();
  const { can, isRole } = usePermissions();
  const { message } = App.useApp();
  const [pwForm] = Form.useForm();
  const [changingPw, setChangingPw] = useState(false);
  const [inviteModal, setInviteModal] = useState(false);
  const [inviteRole, setInviteRole] = useState<Role>("WORKER");
  const [resetPwModal, setResetPwModal] = useState<string | null>(null);
  const [resetPwValue, setResetPwValue] = useState("");

  const [changePassword, { loading: cpLoading }] = useMutation(CHANGE_PASSWORD);
  const [createInviteLink, { loading: ciLoading }] = useMutation(CREATE_INVITE_LINK);
  const [revokeInviteLink] = useMutation(REVOKE_INVITE_LINK);
  const [terminateEmployee] = useMutation(TERMINATE_EMPLOYEE);
  const [updateUserRole] = useMutation(UPDATE_USER_ROLE);
  const [resetUserPassword] = useMutation(RESET_USER_PASSWORD);

  const { data: usersData, refetch: refetchUsers } = useQuery(USERS, {
    skip: !can("staff:manage"),
  });
  const { data: invitesData, refetch: refetchInvites } = useQuery(INVITE_LINKS, {
    skip: !can("invites:manage"),
  });

  const handleChangePw = async (values: { currentPassword: string; newPassword: string }) => {
    try {
      await changePassword({ variables: values });
      message.success("Password changed");
      pwForm.resetFields();
      setChangingPw(false);
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleCreateInvite = async () => {
    try {
      const { data } = await createInviteLink({ variables: { role: inviteRole } });
      const url = `${window.location.origin}/register?token=${data.createInviteLink.token}`;
      await navigator.clipboard.writeText(url);
      message.success("Invite link copied to clipboard! Expires in 10 minutes.");
      refetchInvites();
      setInviteModal(false);
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleTerminate = async (userId: string) => {
    try {
      await terminateEmployee({ variables: { userId } });
      message.success("Employee terminated");
      refetchUsers();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleRoleChange = async (userId: string, role: Role) => {
    try {
      await updateUserRole({ variables: { userId, role } });
      message.success("Role updated");
      refetchUsers();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleResetPw = async () => {
    if (!resetPwModal || !resetPwValue) return;
    try {
      await resetUserPassword({
        variables: { userId: resetPwModal, newPassword: resetPwValue },
      });
      message.success("Password reset");
      setResetPwModal(null);
      setResetPwValue("");
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const employeeColumns = [
    { title: "Name", render: (_: any, r: any) => `${r.name} ${r.surname}` },
    { title: "Email", dataIndex: "email" },
    {
      title: "Role",
      dataIndex: "role",
      render: (role: string, record: any) =>
        can("staff:manage") && record.role !== "OWNER" ? (
          <Select
            value={role}
            size="small"
            style={{ width: 120 }}
            onChange={(v) => handleRoleChange(record.id, v)}
            options={
              isRole("OWNER")
                ? [
                  { value: "MANAGER", label: "Manager" },
                  { value: "DRIVER", label: "Driver" },
                  { value: "WORKER", label: "Worker" },
                ]
                : [
                  { value: "DRIVER", label: "Driver" },
                  { value: "WORKER", label: "Worker" },
                ]
            }
          />
        ) : (
          <Tag color={roleColors[role]}>{role}</Tag>
        ),
    },
    {
      title: "Status",
      dataIndex: "isActive",
      render: (v: boolean) => (v ? <Tag color="green">Active</Tag> : <Tag color="red">Inactive</Tag>),
    },
    {
      title: "Actions",
      render: (_: any, record: any) =>
        can("staff:manage") && record.role !== "OWNER" && record.isActive ? (
          <Space>
            <Button size="small" onClick={() => setResetPwModal(record.id)}>
              Reset PW
            </Button>
            <Popconfirm
              title="Terminate this employee?"
              onConfirm={() => handleTerminate(record.id)}
            >
              <Button size="small" danger>
                Terminate
              </Button>
            </Popconfirm>
          </Space>
        ) : null,
    },
  ];

  const inviteColumns = [
    { title: "Role", dataIndex: "role", render: (r: string) => <Tag color={roleColors[r]}>{r}</Tag> },
    { title: "Expires At", dataIndex: "expiresAt", render: (d: string) => new Date(d).toLocaleString() },
    {
      title: "Status",
      render: (_: any, r: any) =>
        r.usedAt ? (
          <Tag color="green">Used</Tag>
        ) : r.revokedAt ? (
          <Tag color="red">Revoked</Tag>
        ) : new Date(r.expiresAt) < new Date() ? (
          <Tag color="default">Expired</Tag>
        ) : (
          <Tag color="blue">Active</Tag>
        ),
    },
    {
      title: "Actions",
      render: (_: any, r: any) =>
        !r.usedAt && !r.revokedAt && new Date(r.expiresAt) > new Date() ? (
          <Space>
            <Button
              size="small"
              onClick={() => {
                navigator.clipboard.writeText(
                  `${window.location.origin}/register?token=${r.token}`,
                );
                message.success("Copied to clipboard!");
              }}
            >
              Copy Link
            </Button>
            {isRole("OWNER") && (
              <Popconfirm title="Revoke this invite?" onConfirm={() => { revokeInviteLink({ variables: { id: r.id } }).then(() => refetchInvites()); }}>
                <Button size="small" danger>Revoke</Button>
              </Popconfirm>
            )}
          </Space>
        ) : null,
    },
  ];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      <Title level={3}>
        <Icon icon="mdi:account-circle" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
        My Profile
      </Title>

      <Card style={{ marginBottom: 24 }}>
        <Row gutter={24}>
          <Col span={16}>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="Name">{user?.name} {user?.surname}</Descriptions.Item>
              <Descriptions.Item label="Email">{user?.email}</Descriptions.Item>
              <Descriptions.Item label="Role">
                <Tag color={roleColors[user?.role || "WORKER"]}>{user?.role}</Tag>
              </Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={8}>
            <Row gutter={12}>
              <Col span={12}>
                <Statistic title="Hours Worked" value={user?.hoursWorked?.toFixed(1)} suffix="h" />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Breaks Today"
                  value={user?.breaksTaken}
                  suffix={`/ ${user?.breaksAllowed}`}
                />
              </Col>
            </Row>
          </Col>
        </Row>
      </Card>

      {/* Password Change */}
      <Card
        title="Change Password"
        style={{ marginBottom: 24 }}
        extra={
          !changingPw && (
            <Button type="link" onClick={() => setChangingPw(true)}>
              Change
            </Button>
          )
        }
      >
        {changingPw ? (
          <Form form={pwForm} layout="inline" onFinish={handleChangePw}>
            <Form.Item name="currentPassword" rules={[{ required: true }]}>
              <Input.Password placeholder="Current password" />
            </Form.Item>
            <Form.Item name="newPassword" rules={[{ required: true, min: 6 }]}>
              <Input.Password placeholder="New password" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={cpLoading}>Save</Button>
            </Form.Item>
            <Form.Item>
              <Button onClick={() => { setChangingPw(false); pwForm.resetFields(); }}>Cancel</Button>
            </Form.Item>
          </Form>
        ) : (
          <Typography.Text type="secondary">Click "Change" to update your password.</Typography.Text>
        )}
      </Card>

      {/* Employee Management — OWNER / MANAGER */}
      {can("staff:manage") && (
        <>
          <Divider />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <Title level={4} style={{ margin: 0 }}>
              <Icon icon="mdi:account-group" width={24} style={{ marginRight: 8, verticalAlign: "middle" }} />
              Employee Management
            </Title>
            {can("invites:manage") && (
              <Button type="primary" icon={<Icon icon="mdi:link-plus" />} onClick={() => setInviteModal(true)}>
                Create Invite Link
              </Button>
            )}
          </div>
          <Table
            dataSource={usersData?.users || []}
            columns={employeeColumns}
            rowKey="id"
            size="small"
            pagination={false}
            style={{ marginBottom: 24 }}
          />

          {/* Invite links */}
          {can("invites:manage") && (
            <>
              <Title level={5}>Invite Links</Title>
              <Table
                dataSource={invitesData?.inviteLinks || []}
                columns={inviteColumns}
                rowKey="id"
                size="small"
                pagination={false}
              />
            </>
          )}
        </>
      )}

      {/* Invite Modal */}
      <Modal
        title="Create Invite Link"
        open={inviteModal}
        onCancel={() => setInviteModal(false)}
        onOk={handleCreateInvite}
        confirmLoading={ciLoading}
      >
        <Form layout="vertical">
          <Form.Item label="Role for new employee">
            <Select
              value={inviteRole}
              onChange={setInviteRole}
              options={
                isRole("OWNER")
                  ? [
                    { value: "MANAGER", label: "Manager" },
                    { value: "DRIVER", label: "Driver" },
                    { value: "WORKER", label: "Worker" },
                  ]
                  : [
                    { value: "DRIVER", label: "Driver" },
                    { value: "WORKER", label: "Worker" },
                  ]
              }
            />
          </Form.Item>
        </Form>
        <Typography.Text type="secondary">
          The link will expire in 10 minutes and can only be used once.
        </Typography.Text>
      </Modal>

      {/* Reset PW Modal */}
      <Modal
        title="Reset Employee Password"
        open={!!resetPwModal}
        onCancel={() => { setResetPwModal(null); setResetPwValue(""); }}
        onOk={handleResetPw}
      >
        <Input.Password
          placeholder="New password (min 6 chars)"
          value={resetPwValue}
          onChange={(e) => setResetPwValue(e.target.value)}
        />
      </Modal>
    </div>
  );
}
