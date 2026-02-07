import {
  Typography,
  Table,
  Tag,
  Card,
  Row,
  Col,
  Statistic,
  Collapse,
  Space,
} from "antd";
import { useQuery } from "@apollo/client";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import duration from "dayjs/plugin/duration";
import { EMPLOYEE_TRACKER } from "../../graphql/operations/staff";

dayjs.extend(duration);

const { Title, Text } = Typography;

const roleColors: Record<string, string> = {
  OWNER: "gold",
  MANAGER: "blue",
  DRIVER: "green",
  WORKER: "default",
};

function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

export function EmployeeTrackerPage() {
  const { data, loading } = useQuery(EMPLOYEE_TRACKER, { pollInterval: 30000 });
  const employees: any[] = data?.employeeTracker || [];

  const totalHours = employees.reduce((s, e) => s + e.totalHoursWorked, 0);
  const totalBreaks = employees.reduce((s, e) => s + e.totalBreaksTaken, 0);

  const columns = [
    {
      title: "Employee",
      render: (_: any, r: any) => (
        <Space>
          <Text strong>{r.user.name} {r.user.surname}</Text>
          <Tag color={roleColors[r.user.role]}>{r.user.role}</Tag>
        </Space>
      ),
      sorter: (a: any, b: any) => a.user.name.localeCompare(b.user.name),
    },
    {
      title: "Total Hours",
      dataIndex: "totalHoursWorked",
      width: 150,
      render: (v: number) => (
        <Text strong style={{ color: "#fa8c16" }}>{formatHours(v)}</Text>
      ),
      sorter: (a: any, b: any) => a.totalHoursWorked - b.totalHoursWorked,
    },
    {
      title: "Total Breaks",
      dataIndex: "totalBreaksTaken",
      width: 120,
      sorter: (a: any, b: any) => a.totalBreaksTaken - b.totalBreaksTaken,
    },
    {
      title: "Shifts",
      render: (_: any, r: any) => r.shifts?.length || 0,
      width: 80,
    },
  ];

  const expandedRowRender = (record: any) => {
    const shiftColumns = [
      {
        title: "Date",
        dataIndex: "date",
        render: (d: string) => dayjs(Number(d)).format("ddd, MMM D"),
      },
      {
        title: "Punch In",
        dataIndex: "punchIn",
        render: (d: string) => dayjs(Number(d)).format("HH:mm"),
      },
      {
        title: "Punch Out",
        dataIndex: "punchOut",
        render: (d: string) => d ? dayjs(Number(d)).format("HH:mm") : <Tag color="green">Active</Tag>,
      },
      {
        title: "Duration",
        render: (_: any, s: any) => {
          if (!s.punchOut) return <Text type="secondary">In progress</Text>;
          const diff = dayjs(Number(s.punchOut)).diff(dayjs(Number(s.punchIn)), "minute");
          return formatHours(diff / 60);
        },
      },
      {
        title: "Breaks",
        render: (_: any, s: any) => {
          const breaks = s.breaks || [];
          if (breaks.length === 0) return <Text type="secondary">None</Text>;
          return (
            <Space direction="vertical" size={2}>
              {breaks.map((b: any, i: number) => {
                const start = dayjs(Number(b.startTime)).format("HH:mm");
                const end = b.endTime ? dayjs(Number(b.endTime)).format("HH:mm") : "…";
                return (
                  <Tag key={b.id || i} color={b.isLunch ? "orange" : "default"}>
                    {b.isLunch ? "🍽️" : "☕"} {start} – {end}
                  </Tag>
                );
              })}
            </Space>
          );
        },
      },
    ];

    return (
      <Table
        dataSource={record.shifts || []}
        columns={shiftColumns}
        rowKey="id"
        size="small"
        pagination={false}
        style={{ margin: "0 24px" }}
      />
    );
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <Icon icon="mdi:account-clock" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
        Employee Tracker
      </Title>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card size="small">
            <Statistic title="Active Employees" value={employees.length} prefix={<Icon icon="mdi:account-group" />} />
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <Statistic
              title="Total Hours Worked"
              value={formatHours(totalHours)}
              valueStyle={{ color: "#fa8c16" }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card size="small">
            <Statistic title="Total Breaks Taken" value={totalBreaks} />
          </Card>
        </Col>
      </Row>

      <Table
        dataSource={employees}
        columns={columns}
        rowKey={(r) => r.user.id}
        loading={loading}
        size="small"
        expandable={{
          expandedRowRender,
          rowExpandable: (r) => (r.shifts?.length || 0) > 0,
        }}
        pagination={false}
      />
    </div>
  );
}
