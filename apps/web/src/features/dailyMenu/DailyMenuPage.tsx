import { useState, useMemo } from "react";
import {
  Typography,
  Card,
  Row,
  Col,
  Button,
  Form,
  Input,
  Select,
  Space,
  Tag,
  List,
  App,
  Empty,
  Popconfirm,
  DatePicker,
} from "antd";
import { useQuery, useMutation } from "@apollo/client";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
import { WEEKLY_MENU, UPSERT_DAILY_MENU, UPDATE_DAILY_MENU_ITEM, DELETE_DAILY_MENU } from "../../graphql/operations/dailyMenu";

dayjs.extend(isoWeek);

const { Title, Text } = Typography;

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"] as const;
const DAY_LABELS: Record<string, string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
};

function getWeekStart(date: dayjs.Dayjs) {
  return date.isoWeekday(1).format("YYYY-MM-DD");
}

export function DailyMenuPage() {
  const { message } = App.useApp();
  const [selectedWeek, setSelectedWeek] = useState(dayjs());
  const weekStart = getWeekStart(selectedWeek);
  const [editDay, setEditDay] = useState<string | null>(null);
  const [form] = Form.useForm();

  const { data, loading, refetch } = useQuery(WEEKLY_MENU, {
    variables: { weekStart },
  });

  const [upsertMenu, { loading: saving }] = useMutation(UPSERT_DAILY_MENU);
  const [updateItem] = useMutation(UPDATE_DAILY_MENU_ITEM);
  const [deleteMenu] = useMutation(DELETE_DAILY_MENU);

  const menusByDay = useMemo(() => {
    const map: Record<string, any> = {};
    (data?.weeklyMenu || []).forEach((m: any) => {
      map[m.dayOfWeek] = m;
    });
    return map;
  }, [data]);

  const handleOpenEdit = (day: string) => {
    const existing = menusByDay[day];
    if (existing) {
      const soup = existing.items.find((i: any) => i.type === "SOUP");
      const meals = existing.items.filter((i: any) => i.type === "MEAL").sort((a: any, b: any) => a.position - b.position);
      form.setFieldsValue({
        soup: soup?.name || "",
        meal1: meals[0]?.name || "",
        meal2: meals[1]?.name || "",
        meal3: meals[2]?.name || "",
      });
    } else {
      form.resetFields();
    }
    setEditDay(day);
  };

  const handleSave = async (values: any) => {
    if (!editDay) return;
    const items = [
      { type: "SOUP", name: values.soup, position: 0 },
      { type: "MEAL", name: values.meal1, position: 1 },
      { type: "MEAL", name: values.meal2, position: 2 },
      { type: "MEAL", name: values.meal3, position: 3 },
    ];
    try {
      await upsertMenu({ variables: { dayOfWeek: editDay, weekStart, items } });
      message.success("Menu saved");
      setEditDay(null);
      form.resetFields();
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleCrossOut = async (itemId: string, current: boolean) => {
    try {
      await updateItem({ variables: { id: itemId, input: { isCrossedOut: !current } } });
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleDeleteMenu = async (menuId: string) => {
    try {
      await deleteMenu({ variables: { id: menuId } });
      message.success("Menu deleted");
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>
          <Icon icon="mdi:food-variant" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Daily Menu
        </Title>
        <Space>
          <Button icon={<Icon icon="mdi:chevron-left" />} onClick={() => setSelectedWeek(selectedWeek.subtract(1, "week"))} />
          <DatePicker
            picker="week"
            value={selectedWeek}
            onChange={(d) => d && setSelectedWeek(d)}
            style={{ width: 200 }}
          />
          <Button icon={<Icon icon="mdi:chevron-right" />} onClick={() => setSelectedWeek(selectedWeek.add(1, "week"))} />
        </Space>
      </div>

      <Text type="secondary" style={{ display: "block", marginBottom: 16 }}>
        Week of {dayjs(weekStart).format("MMM D, YYYY")}. Click on a crossed-out item to bring it back.
      </Text>

      <Row gutter={[16, 16]}>
        {DAYS.map((day) => {
          const menu = menusByDay[day];
          const isToday = dayjs().isoWeekday() === DAYS.indexOf(day) + 1 &&
            getWeekStart(dayjs()) === weekStart;

          return (
            <Col key={day} xs={24} sm={12} md={8} lg={4.8} style={{ flex: "1 1 20%" }}>
              <Card
                size="small"
                title={
                  <span style={{ color: isToday ? "#fa8c16" : undefined }}>
                    {DAY_LABELS[day]}
                    {isToday && <Tag color="orange" style={{ marginLeft: 8 }}>Today</Tag>}
                  </span>
                }
                extra={
                  <Space size={0}>
                    <Button
                      type="text"
                      size="small"
                      icon={<Icon icon={menu ? "mdi:pencil" : "mdi:plus"} />}
                      onClick={() => handleOpenEdit(day)}
                    />
                    {menu && (
                      <Popconfirm
                        title="Delete this day's menu?"
                        onConfirm={() => handleDeleteMenu(menu.id)}
                      >
                        <Button type="text" size="small" danger icon={<Icon icon="mdi:delete" />} />
                      </Popconfirm>
                    )}
                  </Space>
                }
                style={{ borderTop: isToday ? "3px solid #fa8c16" : undefined }}
                loading={loading}
              >
                {!menu ? (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description="No menu set"
                    style={{ margin: "8px 0" }}
                  >
                    <Button size="small" onClick={() => handleOpenEdit(day)}>
                      Set Menu
                    </Button>
                  </Empty>
                ) : (
                  <List
                    size="small"
                    dataSource={[...menu.items].sort((a: any, b: any) => a.position - b.position)}
                    renderItem={(item: any) => (
                      <List.Item
                        style={{ cursor: "pointer", padding: "4px 0" }}
                        onClick={() => handleCrossOut(item.id, item.isCrossedOut)}
                      >
                        <Space>
                          <Tag
                            color={item.type === "SOUP" ? "blue" : "green"}
                            style={{ width: 48, textAlign: "center" }}
                          >
                            {item.type === "SOUP" ? "🍲" : "🍽️"}
                          </Tag>
                          <Text
                            delete={item.isCrossedOut}
                            type={item.isCrossedOut ? "secondary" : undefined}
                          >
                            {item.name}
                          </Text>
                          {item.isCrossedOut && (
                            <Tag color="red" style={{ fontSize: 10 }}>OUT</Tag>
                          )}
                        </Space>
                      </List.Item>
                    )}
                  />
                )}
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Edit/Create Modal */}
      <Card
        title={editDay ? `${DAY_LABELS[editDay]} Menu` : ""}
        style={{
          display: editDay ? "block" : "none",
          marginTop: 24,
          maxWidth: 500,
        }}
        extra={<Button type="text" onClick={() => setEditDay(null)}>✕</Button>}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="soup" label="🍲 Soup" rules={[{ required: true }]}>
            <Input placeholder="e.g., Tomato Basil Soup" />
          </Form.Item>
          <Form.Item name="meal1" label="🍽️ Meal 1" rules={[{ required: true }]}>
            <Input placeholder="e.g., Margherita Pizza" />
          </Form.Item>
          <Form.Item name="meal2" label="🍽️ Meal 2" rules={[{ required: true }]}>
            <Input placeholder="e.g., Pasta Carbonara" />
          </Form.Item>
          <Form.Item name="meal3" label="🍽️ Meal 3" rules={[{ required: true }]}>
            <Input placeholder="e.g., Caesar Salad" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={saving}>
            Save Menu
          </Button>
        </Form>
      </Card>
    </div>
  );
}
