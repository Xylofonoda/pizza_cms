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
  InputNumber,
  Select,
  Popconfirm,
  App,
} from "antd";
import { useQuery, useMutation } from "@apollo/client";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import { usePermissions } from "../../hooks/usePermissions";
import {
  IN_HOUSE_ORDERS,
  CREATE_IN_HOUSE_ORDER,
  UPDATE_IN_HOUSE_ORDER,
  DELETE_IN_HOUSE_ORDER,
} from "../../graphql/operations/inHouseOrders";

const { Title } = Typography;

const statusColors: Record<string, string> = {
  PENDING: "blue",
  PREPARING: "orange",
  SERVED: "green",
  PAID: "gold",
  CANCELLED: "red",
};

const statusFlow = ["PENDING", "PREPARING", "SERVED", "PAID"];

export function InHouseOrdersPage() {
  const { message } = App.useApp();
  const { isRole } = usePermissions();
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<any>(null);
  const [form] = Form.useForm();

  const { data, loading, refetch } = useQuery(IN_HOUSE_ORDERS, {
    variables: { status: statusFilter || undefined },
    pollInterval: 15000,
  });

  const [createOrder, { loading: creating }] = useMutation(CREATE_IN_HOUSE_ORDER);
  const [updateOrder, { loading: updating }] = useMutation(UPDATE_IN_HOUSE_ORDER);
  const [deleteOrder] = useMutation(DELETE_IN_HOUSE_ORDER);

  const openCreate = () => {
    setEditRecord(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEdit = (record: any) => {
    setEditRecord(record);
    form.setFieldsValue({
      tableNumber: record.tableNumber,
      orderDetails: record.orderDetails,
      notes: record.notes,
      status: record.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editRecord) {
        await updateOrder({
          variables: { id: editRecord.id, input: values },
        });
        message.success("Order updated");
      } else {
        await createOrder({
          variables: { input: { tableNumber: values.tableNumber, orderDetails: values.orderDetails, notes: values.notes || null } },
        });
        message.success("Order created");
      }
      setModalOpen(false);
      form.resetFields();
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const advanceStatus = async (record: any) => {
    const idx = statusFlow.indexOf(record.status);
    if (idx < 0 || idx >= statusFlow.length - 1) return;
    const nextStatus = statusFlow[idx + 1];
    try {
      await updateOrder({ variables: { id: record.id, input: { status: nextStatus } } });
      message.success(`Status → ${nextStatus}`);
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOrder({ variables: { id } });
      message.success("Order deleted");
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const columns = [
    { title: "Table", dataIndex: "tableNumber", width: 80, sorter: (a: any, b: any) => a.tableNumber - b.tableNumber },
    { title: "Order Details", dataIndex: "orderDetails", ellipsis: true },
    { title: "Notes", dataIndex: "notes", ellipsis: true },
    {
      title: "Status",
      dataIndex: "status",
      width: 120,
      render: (s: string) => <Tag color={statusColors[s]}>{s}</Tag>,
    },
    {
      title: "Created By",
      render: (_: any, r: any) => r.creator ? `${r.creator.name} ${r.creator.surname}` : "—",
    },
    {
      title: "Time",
      dataIndex: "createdAt",
      width: 100,
      render: (d: string) => dayjs(d).format("HH:mm"),
    },
    {
      title: "Actions",
      width: 200,
      render: (_: any, record: any) => {
        if (record.status === "PAID" || record.status === "CANCELLED") return null;
        return (
          <Space size="small">
            {statusFlow.indexOf(record.status) < statusFlow.length - 1 && (
              <Button size="small" type="primary" onClick={() => advanceStatus(record)}>
                → {statusFlow[statusFlow.indexOf(record.status) + 1]}
              </Button>
            )}
            <Button size="small" onClick={() => openEdit(record)}>Edit</Button>
            {(isRole("OWNER", "MANAGER")) && (
              <Popconfirm title="Cancel this order?" onConfirm={() => handleDelete(record.id)}>
                <Button size="small" danger>Cancel</Button>
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>
          <Icon icon="mdi:food" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
          In-house Orders
        </Title>
        <Space>
          <Select
            placeholder="Filter by status"
            allowClear
            style={{ width: 160 }}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "PENDING", label: "Pending" },
              { value: "PREPARING", label: "Preparing" },
              { value: "SERVED", label: "Served" },
              { value: "PAID", label: "Paid" },
              { value: "CANCELLED", label: "Cancelled" },
            ]}
          />
          <Button type="primary" icon={<Icon icon="mdi:plus" />} onClick={openCreate}>
            New Order
          </Button>
        </Space>
      </div>

      <Table
        dataSource={data?.inHouseOrders || []}
        columns={columns}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 20 }}
        size="small"
      />

      <Modal
        title={editRecord ? "Edit Order" : "New In-house Order"}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); }}
        onOk={() => form.submit()}
        confirmLoading={creating || updating}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="tableNumber" label="Table Number" rules={[{ required: true }]}>
            <InputNumber min={1} max={15} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="orderDetails" label="Order Details" rules={[{ required: true }]}>
            <Input.TextArea rows={3} placeholder="e.g., 2x Margherita, 1x Cola" />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input placeholder="Special instructions…" />
          </Form.Item>
          {editRecord && (
            <Form.Item name="status" label="Status">
              <Select
                options={[
                  { value: "PENDING", label: "Pending" },
                  { value: "PREPARING", label: "Preparing" },
                  { value: "SERVED", label: "Served" },
                  { value: "PAID", label: "Paid" },
                  { value: "CANCELLED", label: "Cancelled" },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
