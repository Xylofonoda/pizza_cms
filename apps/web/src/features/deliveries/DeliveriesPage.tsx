import { useState } from "react";
import {
  Typography,
  Table,
  Button,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Popconfirm,
  App,
  Tooltip,
} from "antd";
import { useQuery, useMutation } from "@apollo/client";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import { USERS } from "../../graphql/operations/auth";
import {
  DELIVERY_ORDERS,
  CREATE_DELIVERY_ORDER,
  UPDATE_DELIVERY_ORDER,
  DELETE_DELIVERY_ORDER,
  UPDATE_DELIVERY_STATUS,
} from "../../graphql/operations/deliveries";

const { Title, Text } = Typography;

const statusColors: Record<string, string> = {
  PENDING: "blue",
  DELIVERED: "green",
  UNDELIVERED: "red",
};

export function DeliveriesPage() {
  const { message } = App.useApp();
  const { user } = useAuth();
  const { can, isRole } = usePermissions();
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<any>(null);
  const [form] = Form.useForm();

  const { data, loading, refetch } = useQuery(DELIVERY_ORDERS, {
    variables: { status: statusFilter || undefined },
    pollInterval: 15000,
  });

  const { data: usersData } = useQuery(USERS, { skip: !can("deliveries:manage") });

  const [createOrder, { loading: creating }] = useMutation(CREATE_DELIVERY_ORDER);
  const [updateOrder, { loading: updating }] = useMutation(UPDATE_DELIVERY_ORDER);
  const [deleteOrder] = useMutation(DELETE_DELIVERY_ORDER);
  const [updateStatus] = useMutation(UPDATE_DELIVERY_STATUS);

  const drivers = (usersData?.users || []).filter(
    (u: any) => (u.role === "DRIVER" || u.role === "OWNER" || u.role === "MANAGER") && u.isActive,
  );

  const openCreate = () => {
    setEditRecord(null);
    form.resetFields();
    form.setFieldsValue({ orderedAt: dayjs() });
    setModalOpen(true);
  };

  const openEdit = (record: any) => {
    setEditRecord(record);
    form.setFieldsValue({
      clientName: record.clientName,
      orderDetails: record.orderDetails,
      orderedAt: dayjs(record.orderedAt),
      address: record.address,
      driverId: record.driverId || undefined,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    const input = {
      clientName: values.clientName,
      orderDetails: values.orderDetails,
      orderedAt: values.orderedAt.toISOString(),
      address: values.address,
      driverId: values.driverId || null,
    };
    try {
      if (editRecord) {
        await updateOrder({ variables: { id: editRecord.id, input } });
        message.success("Delivery updated");
      } else {
        await createOrder({ variables: { input } });
        message.success("Delivery created");
      }
      setModalOpen(false);
      form.resetFields();
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateStatus({ variables: { id, status } });
      message.success(`Status → ${status}`);
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOrder({ variables: { id } });
      message.success("Delivery deleted");
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const columns: any[] = [
    { title: "Client", dataIndex: "clientName", width: 140 },
    { title: "Order Details", dataIndex: "orderDetails", ellipsis: true },
    {
      title: "Address",
      dataIndex: "address",
      width: 200,
      ellipsis: true,
      render: (addr: string) => (
        <Tooltip title="Click to copy address">
          <Text
            copyable={{ text: addr }}
            ellipsis
            style={{ cursor: "pointer", maxWidth: 180 }}
          >
            {addr}
          </Text>
        </Tooltip>
      ),
    },
    {
      title: "Ordered At",
      dataIndex: "orderedAt",
      width: 120,
      render: (d: string) => dayjs(d).format("HH:mm"),
      sorter: (a: any, b: any) => dayjs(a.orderedAt).unix() - dayjs(b.orderedAt).unix(),
    },
    {
      title: "Driver",
      render: (_: any, r: any) =>
        r.driver ? `${r.driver.name} ${r.driver.surname}` : <Text type="secondary">Unassigned</Text>,
    },
    {
      title: "Status",
      dataIndex: "status",
      width: 120,
      render: (s: string) => <Tag color={statusColors[s]}>{s}</Tag>,
    },
    {
      title: "Actions",
      width: 240,
      render: (_: any, record: any) => (
        <Space size="small">
          {/* Drivers can set status on their assigned orders */}
          {can("deliveries:updateStatus") && record.status === "PENDING" && (
            <>
              <Button
                size="small"
                type="primary"
                style={{ background: "#52c41a" }}
                onClick={() => handleStatusChange(record.id, "DELIVERED")}
              >
                ✓ Delivered
              </Button>
              <Button
                size="small"
                danger
                onClick={() => handleStatusChange(record.id, "UNDELIVERED")}
              >
                ✗ Failed
              </Button>
            </>
          )}
          {can("deliveries:manage") && (
            <>
              <Button size="small" onClick={() => openEdit(record)}>
                Edit
              </Button>
              <Popconfirm title="Delete?" onConfirm={() => handleDelete(record.id)}>
                <Button size="small" danger type="text" icon={<Icon icon="mdi:delete" />} />
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>
          <Icon icon="mdi:truck-delivery" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Deliveries
        </Title>
        <Space>
          <Select
            placeholder="Filter status"
            allowClear
            style={{ width: 160 }}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "PENDING", label: "Pending" },
              { value: "DELIVERED", label: "Delivered" },
              { value: "UNDELIVERED", label: "Undelivered" },
            ]}
          />
          {can("deliveries:manage") && (
            <Button type="primary" icon={<Icon icon="mdi:plus" />} onClick={openCreate}>
              New Delivery
            </Button>
          )}
        </Space>
      </div>

      <Table
        dataSource={data?.deliveryOrders || []}
        columns={columns}
        rowKey="id"
        loading={loading}
        size="small"
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editRecord ? "Edit Delivery" : "New Delivery Order"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        onOk={() => form.submit()}
        confirmLoading={creating || updating}
        width={520}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="clientName" label="Client Name" rules={[{ required: true }]}>
            <Input placeholder="Client name" />
          </Form.Item>
          <Form.Item name="orderDetails" label="Order Details" rules={[{ required: true }]}>
            <Input.TextArea rows={2} placeholder="e.g., 2x Margherita, 1x Pepperoni" />
          </Form.Item>
          <Form.Item name="address" label="Address" rules={[{ required: true }]}>
            <Input.TextArea rows={2} placeholder="Delivery address (driver will copy to their nav app)" />
          </Form.Item>
          <div style={{ display: "flex", gap: 12 }}>
            <Form.Item name="orderedAt" label="Ordered At" rules={[{ required: true }]} style={{ flex: 1 }}>
              <DatePicker showTime format="YYYY-MM-DD HH:mm" style={{ width: "100%" }} />
            </Form.Item>
            {can("deliveries:manage") && (
              <Form.Item name="driverId" label="Assign Driver" style={{ flex: 1 }}>
                <Select
                  allowClear
                  placeholder="Assign a driver"
                  options={drivers.map((d: any) => ({
                    value: d.id,
                    label: `${d.name} ${d.surname} (${d.role})`,
                  }))}
                />
              </Form.Item>
            )}
          </div>
        </Form>
      </Modal>
    </div>
  );
}
