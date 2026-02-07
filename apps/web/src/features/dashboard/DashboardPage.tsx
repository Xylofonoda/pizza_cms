import { useState, useEffect, useCallback } from "react";
import {
  Typography,
  Row,
  Col,
  Card,
  Badge,
  Tag,
  List,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  TimePicker,
  Tooltip,
  Statistic,
  Space,
  App,
  Spin,
  Empty,
} from "antd";
import { useQuery, useMutation } from "@apollo/client";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import { useAuth } from "../../hooks/useAuth";
import { usePermissions } from "../../hooks/usePermissions";
import { RESERVATIONS, CREATE_RESERVATION, DELETE_RESERVATION } from "../../graphql/operations/reservations";
import { ON_DUTY_EMPLOYEES, MY_CURRENT_SHIFT, PUNCH_IN, PUNCH_OUT, START_BREAK, END_BREAK } from "../../graphql/operations/staff";
import { DELIVERY_ORDERS } from "../../graphql/operations/deliveries";

const { Title, Text } = Typography;
const TABLE_COUNT = 15;

// ─── Punch Clock ────────────────────────────────────────────────────
function PunchClock() {
  const { message } = App.useApp();
  const { data, loading, refetch } = useQuery(MY_CURRENT_SHIFT, { pollInterval: 30000 });
  const [punchIn] = useMutation(PUNCH_IN);
  const [punchOut] = useMutation(PUNCH_OUT);
  const [startBreak] = useMutation(START_BREAK);
  const [endBreak] = useMutation(END_BREAK);
  const [elapsed, setElapsed] = useState("00:00:00");

  const shift = data?.myCurrentShift;
  const activeBreak = shift?.breaks?.find((b: any) => !b.endTime);

  const updateElapsed = useCallback(() => {
    if (!shift?.punchIn) return;
    
    const now = dayjs();
    // Convert string timestamp to number if needed
    const punchInValue = typeof shift.punchIn === 'string' ? Number(shift.punchIn) : shift.punchIn;
    const punchInTime = dayjs(punchInValue);
    const diff = now.diff(punchInTime, "second");
    
    // If diff is negative, reset to 0
    if (diff < 0) {
      setElapsed("00:00:00");
      return;
    }
    
    const h = String(Math.floor(diff / 3600)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600) / 60)).padStart(2, "0");
    const s = String(diff % 60).padStart(2, "0");
    setElapsed(`${h}:${m}:${s}`);
  }, [shift?.punchIn]);

  useEffect(() => {
    if (!shift?.punchIn || shift?.punchOut) return;
    updateElapsed();
    const iv = setInterval(updateElapsed, 1000);
    return () => clearInterval(iv);
  }, [shift?.punchIn, shift?.punchOut, updateElapsed]);

  const handle = async (fn: any, vars?: any) => {
    try {
      await fn({ variables: vars });
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  if (loading) return <Spin size="small" />;

  return (
    <Card
      title={
        <span>
          <Icon icon="mdi:timer-outline" width={20} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Punch Clock
        </span>
      }
      size="small"
    >
      {!shift || shift.punchOut ? (
        <div style={{ textAlign: "center" }}>
          <Text type="secondary">You are not clocked in.</Text>
          <br />
          <Button
            type="primary"
            icon={<Icon icon="mdi:login" />}
            style={{ marginTop: 12 }}
            onClick={() => handle(punchIn)}
          >
            Punch In
          </Button>
        </div>
      ) : (
        <div style={{ textAlign: "center" }}>
          <Statistic title="Working Time" value={elapsed} valueStyle={{ fontFamily: "monospace", fontSize: 28 }} />
          <Text type="secondary">
            Breaks: {shift.breaks?.length || 0} / 5
            {activeBreak && (
              <Tag color="orange" style={{ marginLeft: 8 }}>
                On Break ({activeBreak.isLunch ? "Lunch" : "Regular"})
              </Tag>
            )}
          </Text>
          <div style={{ marginTop: 16, display: "flex", gap: 8, justifyContent: "center" }}>
            {!activeBreak && (
              <>
                <Button size="small" onClick={() => handle(startBreak, { isLunch: false })}>
                  Break
                </Button>
                <Button size="small" onClick={() => handle(startBreak, { isLunch: true })}>
                  Lunch
                </Button>
              </>
            )}
            {activeBreak && (
              <Button size="small" type="primary" onClick={() => handle(endBreak)}>
                End Break
              </Button>
            )}
            <Button danger size="small" onClick={() => handle(punchOut)}>
              Punch Out
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── Reservation Grid ───────────────────────────────────────────────
function ReservationGrid() {
  const today = dayjs().format("YYYY-MM-DD");
  const { data, loading, refetch } = useQuery(RESERVATIONS, { variables: { date: today }, pollInterval: 60000 });
  const { can } = usePermissions();
  const { message } = App.useApp();
  const [createReservation] = useMutation(CREATE_RESERVATION);
  const [deleteReservation] = useMutation(DELETE_RESERVATION);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [form] = Form.useForm();

  const reservations: any[] = data?.reservations || [];
  const now = dayjs().format("HH:mm");

  const getTableReservations = (tableNum: number) =>
    reservations.filter((r: any) => r.table?.number === tableNum);

  const isTableOccupied = (tableNum: number) =>
    getTableReservations(tableNum).some((r: any) => r.startTime <= now && r.endTime > now);

  const handleCreate = async (values: any) => {
    try {
      await createReservation({
        variables: {
          input: {
            tableNumber: selectedTable!,
            customerName: values.customerName,
            customerPhone: values.customerPhone || null,
            date: values.date.format("YYYY-MM-DD"),
            startTime: values.startTime.format("HH:mm"),
            endTime: values.endTime.format("HH:mm"),
            notes: values.notes || null,
          },
        },
      });
      message.success("Reservation created");
      setModalOpen(false);
      form.resetFields();
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteReservation({ variables: { id } });
      message.success("Reservation removed");
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  return (
    <>
      <Card
        title={
          <span>
            <Icon icon="mdi:table-furniture" width={20} style={{ marginRight: 8, verticalAlign: "middle" }} />
            Tables — {dayjs().format("ddd, MMM D")}
          </span>
        }
        size="small"
        loading={loading}
      >
        <Row gutter={[12, 12]}>
          {Array.from({ length: TABLE_COUNT }, (_, i) => i + 1).map((num) => {
            const occupied = isTableOccupied(num);
            const tableRes = getTableReservations(num);
            return (
              <Col key={num} xs={8} sm={6} md={4}>
                <Tooltip
                  title={
                    tableRes.length > 0
                      ? tableRes.map((r: any) => (
                        <div key={r.id}>
                          {r.customerName}: {r.startTime}–{r.endTime}
                        </div>
                      ))
                      : "No reservations"
                  }
                >
                  <Card
                    size="small"
                    hoverable
                    onClick={() => {
                      if (can("reservations:write")) {
                        setSelectedTable(num);
                        setModalOpen(true);
                        form.setFieldsValue({ date: dayjs() });
                      }
                    }}
                    style={{
                      textAlign: "center",
                      background: occupied ? "#fff7e6" : "#ffffff",
                      border: `2px solid ${occupied ? "#fa8c16" : "#e0e0e0"}`,
                      cursor: can("reservations:write") ? "pointer" : "default",
                      boxShadow: occupied ? "0 2px 8px rgba(250, 140, 22, 0.2)" : "0 1px 4px rgba(0, 0, 0, 0.08)",
                    }}
                  >
                    <Text strong style={{ fontSize: 18, color: occupied ? "#fa8c16" : "#000" }}>
                      {num}
                    </Text>
                    <br />
                    <Text style={{ fontSize: 11, color: occupied ? "#d48806" : "#666" }}>
                      {occupied ? "Reserved" : "Free"}
                    </Text>
                  </Card>
                </Tooltip>
              </Col>
            );
          })}
        </Row>

        {/* Today's reservation list */}
        {reservations.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <Title level={5}>Today's Reservations</Title>
            <List
              size="small"
              dataSource={reservations}
              renderItem={(r: any) => (
                <List.Item
                  actions={
                    can("reservations:write")
                      ? [
                        <Button size="small" danger onClick={() => handleDelete(r.id)}>
                          Cancel
                        </Button>,
                      ]
                      : undefined
                  }
                >
                  <List.Item.Meta
                    title={`Table ${r.table?.number} — ${r.customerName}`}
                    description={`${r.startTime} – ${r.endTime}${r.notes ? ` • ${r.notes}` : ""}`}
                  />
                </List.Item>
              )}
            />
          </div>
        )}
      </Card>

      {/* Create Reservation Modal */}
      <Modal
        title={`New Reservation — Table ${selectedTable}`}
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="customerName" label="Customer Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="customerPhone" label="Phone">
            <Input />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="date" label="Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="startTime" label="Start" rules={[{ required: true }]}>
                <TimePicker format="HH:mm" minuteStep={15} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="endTime" label="End" rules={[{ required: true }]}>
                <TimePicker format="HH:mm" minuteStep={15} style={{ width: "100%" }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

// ─── On-Duty List ───────────────────────────────────────────────────
function OnDutyList() {
  const { data, loading } = useQuery(ON_DUTY_EMPLOYEES, { pollInterval: 30000 });
  const employees: any[] = data?.onDutyEmployees || [];

  return (
    <Card
      title={
        <span>
          <Icon icon="mdi:account-check" width={20} style={{ marginRight: 8, verticalAlign: "middle" }} />
          On Duty ({employees.length})
        </span>
      }
      size="small"
      loading={loading}
    >
      {employees.length === 0 ? (
        <Empty description="No one is clocked in" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <List
          size="small"
          dataSource={employees}
          renderItem={(emp: any) => {
            const activeBreak = emp.shift?.breaks?.find((b: any) => !b.endTime);
            return (
              <List.Item>
                <List.Item.Meta
                  avatar={
                    <Badge status={activeBreak ? "warning" : "success"} />
                  }
                  title={`${emp.user.name} ${emp.user.surname}`}
                  description={
                    <Space size={4}>
                      <Tag>{emp.user.role}</Tag>
                      {activeBreak && <Tag color="orange">{activeBreak.isLunch ? "Lunch" : "Break"}</Tag>}
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        In: {dayjs(Number(emp.shift.punchIn)).format("HH:mm")}
                      </Text>
                    </Space>
                  }
                />
              </List.Item>
            );
          }}
        />
      )}
    </Card>
  );
}

// ─── Delivery Overview ──────────────────────────────────────────────
function DeliveryOverview() {
  const { can } = usePermissions();
  const { data, loading } = useQuery(DELIVERY_ORDERS, { skip: !can("deliveries:access"), pollInterval: 30000 });
  const orders: any[] = data?.deliveryOrders || [];
  const pending = orders.filter((o) => o.status === "PENDING");

  if (!can("deliveries:access")) return null;

  return (
    <Card
      title={
        <span>
          <Icon icon="mdi:truck-delivery" width={20} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Deliveries ({pending.length} pending)
        </span>
      }
      size="small"
      loading={loading}
    >
      {pending.length === 0 ? (
        <Empty description="No pending deliveries" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <List
          size="small"
          dataSource={pending.slice(0, 5)}
          renderItem={(o: any) => (
            <List.Item>
              <List.Item.Meta
                title={o.clientName}
                description={
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {o.address} • {dayjs(o.orderedAt).format("HH:mm")}
                  </Text>
                }
              />
              <Tag color="blue">PENDING</Tag>
            </List.Item>
          )}
        />
      )}
    </Card>
  );
}

// ─── Dashboard Page ─────────────────────────────────────────────────
export function DashboardPage() {
  const { user } = useAuth();
  const { can } = usePermissions();

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <Icon icon="mdi:view-dashboard" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
        Dashboard
        <Text type="secondary" style={{ fontSize: 14, marginLeft: 12 }}>
          Welcome back, {user?.name}!
        </Text>
      </Title>

      <Row gutter={[16, 16]}>
        {/* Punch Clock — all roles */}
        <Col xs={24} md={8}>
          <PunchClock />
        </Col>

        {/* On Duty — Owner + Manager */}
        {can("staff:tracker") && (
          <Col xs={24} md={8}>
            <OnDutyList />
          </Col>
        )}

        {/* Delivery quick view */}
        {can("deliveries:access") && (
          <Col xs={24} md={8}>
            <DeliveryOverview />
          </Col>
        )}

        {/* Reservation Grid — Owner, Manager, Worker can see (not Driver) */}
        {can("reservations:read") && (
          <Col xs={24}>
            <ReservationGrid />
          </Col>
        )}
      </Row>
    </div>
  );
}
