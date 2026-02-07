import { useState } from "react";
import {
  Typography,
  Tabs,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Space,
  Statistic,
  Row,
  Col,
  Card,
  Popconfirm,
  App,
} from "antd";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import {
  SPENDINGS,
  EARNINGS,
  CREATE_SPENDING,
  DELETE_SPENDING,
  CREATE_EARNING,
  DELETE_EARNING,
  EXPORT_SPENDINGS_URL,
  EXPORT_EARNINGS_URL,
} from "../../graphql/operations/finance";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

export function FinancePage() {
  const { message } = App.useApp();
  const [activeTab, setActiveTab] = useState("spendings");
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [spendingModal, setSpendingModal] = useState(false);
  const [earningModal, setEarningModal] = useState(false);
  const [spendingForm] = Form.useForm();
  const [earningForm] = Form.useForm();

  const dateVars = dateRange
    ? { from: dateRange[0].format("YYYY-MM-DD"), to: dateRange[1].format("YYYY-MM-DD") }
    : {};

  const { data: spData, loading: spLoading, refetch: refetchSp } = useQuery(SPENDINGS, { variables: dateVars });
  const { data: eaData, loading: eaLoading, refetch: refetchEa } = useQuery(EARNINGS, { variables: dateVars });
  const [createSpending, { loading: creatingS }] = useMutation(CREATE_SPENDING);
  const [deleteSpending] = useMutation(DELETE_SPENDING);
  const [createEarning, { loading: creatingE }] = useMutation(CREATE_EARNING);
  const [deleteEarning] = useMutation(DELETE_EARNING);
  const [fetchExportSp] = useLazyQuery(EXPORT_SPENDINGS_URL, { fetchPolicy: "network-only" });
  const [fetchExportEa] = useLazyQuery(EXPORT_EARNINGS_URL, { fetchPolicy: "network-only" });

  const spendings: any[] = spData?.spendings || [];
  const earnings: any[] = eaData?.earnings || [];
  const totalSpent = spendings.reduce((s, r) => s + r.price, 0);
  const totalEarned = earnings.reduce((s, r) => s + r.amount, 0);

  const handleCreateSpending = async (values: any) => {
    try {
      await createSpending({ variables: { input: { note: values.note, price: values.price } } });
      message.success("Spending recorded");
      setSpendingModal(false);
      spendingForm.resetFields();
      refetchSp();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleCreateEarning = async (values: any) => {
    try {
      await createEarning({
        variables: {
          input: { note: values.note, amount: values.amount, date: values.date.format("YYYY-MM-DD") },
        },
      });
      message.success("Earning recorded");
      setEarningModal(false);
      earningForm.resetFields();
      refetchEa();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleExport = async (type: "spendings" | "earnings") => {
    try {
      const fetcher = type === "spendings" ? fetchExportSp : fetchExportEa;
      const { data } = await fetcher({ variables: dateVars });
      const url = type === "spendings" ? data?.exportSpendingsUrl : data?.exportEarningsUrl;
      if (url) {
        window.open(url, "_blank");
      }
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const spendingColumns = [
    { title: "Note", dataIndex: "note", ellipsis: true },
    {
      title: "Price",
      dataIndex: "price",
      width: 120,
      render: (v: number) => `€${v.toFixed(2)}`,
      sorter: (a: any, b: any) => a.price - b.price,
    },
    {
      title: "Created By",
      render: (_: any, r: any) => r.creator ? `${r.creator.name} ${r.creator.surname}` : "—",
    },
    {
      title: "Date",
      dataIndex: "createdAt",
      width: 160,
      render: (d: string) => dayjs(d).format("MMM D, HH:mm"),
      sorter: (a: any, b: any) => dayjs(a.createdAt).unix() - dayjs(b.createdAt).unix(),
    },
    {
      title: "",
      width: 60,
      render: (_: any, r: any) => (
        <Popconfirm
          title="Delete this spending?"
          onConfirm={async () => {
            await deleteSpending({ variables: { id: r.id } });
            refetchSp();
          }}
        >
          <Button size="small" type="text" danger icon={<Icon icon="mdi:delete" />} />
        </Popconfirm>
      ),
    },
  ];

  const earningColumns = [
    { title: "Note", dataIndex: "note", ellipsis: true },
    {
      title: "Amount",
      dataIndex: "amount",
      width: 120,
      render: (v: number) => `€${v.toFixed(2)}`,
      sorter: (a: any, b: any) => a.amount - b.amount,
    },
    {
      title: "Date",
      dataIndex: "date",
      width: 120,
      render: (d: string) => dayjs(d).format("MMM D"),
      sorter: (a: any, b: any) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: "Created By",
      render: (_: any, r: any) => r.creator ? `${r.creator.name} ${r.creator.surname}` : "—",
    },
    {
      title: "",
      width: 60,
      render: (_: any, r: any) => (
        <Popconfirm
          title="Delete this earning?"
          onConfirm={async () => {
            await deleteEarning({ variables: { id: r.id } });
            refetchEa();
          }}
        >
          <Button size="small" type="text" danger icon={<Icon icon="mdi:delete" />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>
          <Icon icon="mdi:cash-register" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Finance
        </Title>
        <RangePicker
          value={dateRange}
          onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
          allowClear
        />
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card size="small">
            <Statistic
              title="Total Spendings"
              value={totalSpent}
              precision={2}
              prefix="€"
              valueStyle={{ color: "#ff4d4f" }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <Statistic
              title="Total Earnings"
              value={totalEarned}
              precision={2}
              prefix="€"
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <Statistic
              title="Net Profit"
              value={totalEarned - totalSpent}
              precision={2}
              prefix="€"
              valueStyle={{ color: totalEarned - totalSpent >= 0 ? "#52c41a" : "#ff4d4f" }}
            />
          </Card>
        </Col>
      </Row>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: "spendings",
            label: (
              <span>
                <Icon icon="mdi:cash-minus" width={18} style={{ marginRight: 6, verticalAlign: "middle" }} />
                Spendings ({spendings.length})
              </span>
            ),
            children: (
              <>
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <Button type="primary" icon={<Icon icon="mdi:plus" />} onClick={() => setSpendingModal(true)}>
                    Add Spending
                  </Button>
                  <Button icon={<Icon icon="mdi:file-excel" />} onClick={() => handleExport("spendings")}>
                    Export Excel
                  </Button>
                </div>
                <Table
                  dataSource={spendings}
                  columns={spendingColumns}
                  rowKey="id"
                  loading={spLoading}
                  size="small"
                  pagination={{ pageSize: 15 }}
                />
              </>
            ),
          },
          {
            key: "earnings",
            label: (
              <span>
                <Icon icon="mdi:cash-plus" width={18} style={{ marginRight: 6, verticalAlign: "middle" }} />
                Earnings ({earnings.length})
              </span>
            ),
            children: (
              <>
                <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                  <Button type="primary" icon={<Icon icon="mdi:plus" />} onClick={() => setEarningModal(true)}>
                    Add Earning
                  </Button>
                  <Button icon={<Icon icon="mdi:file-excel" />} onClick={() => handleExport("earnings")}>
                    Export Excel
                  </Button>
                </div>
                <Table
                  dataSource={earnings}
                  columns={earningColumns}
                  rowKey="id"
                  loading={eaLoading}
                  size="small"
                  pagination={{ pageSize: 15 }}
                />
              </>
            ),
          },
        ]}
      />

      {/* Spending Modal */}
      <Modal
        title="Add Spending"
        open={spendingModal}
        onCancel={() => { setSpendingModal(false); spendingForm.resetFields(); }}
        onOk={() => spendingForm.submit()}
        confirmLoading={creatingS}
      >
        <Form form={spendingForm} layout="vertical" onFinish={handleCreateSpending}>
          <Form.Item name="note" label="Description" rules={[{ required: true }]}>
            <Input placeholder="e.g., Flour supplier invoice" />
          </Form.Item>
          <Form.Item name="price" label="Price (€)" rules={[{ required: true }]}>
            <InputNumber min={0.01} step={0.01} style={{ width: "100%" }} placeholder="0.00" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Earning Modal */}
      <Modal
        title="Add Earning"
        open={earningModal}
        onCancel={() => { setEarningModal(false); earningForm.resetFields(); }}
        onOk={() => earningForm.submit()}
        confirmLoading={creatingE}
      >
        <Form form={earningForm} layout="vertical" onFinish={handleCreateEarning}>
          <Form.Item name="note" label="Description" rules={[{ required: true }]}>
            <Input placeholder="e.g., Friday evening sales" />
          </Form.Item>
          <Form.Item name="amount" label="Amount (€)" rules={[{ required: true }]}>
            <InputNumber min={0.01} step={0.01} style={{ width: "100%" }} placeholder="0.00" />
          </Form.Item>
          <Form.Item name="date" label="Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
