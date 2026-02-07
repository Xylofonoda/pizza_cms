import { useState } from "react";
import { Table, Tag, Space, Typography, Input, Select } from "antd";
import { useQuery } from "@apollo/client";
import dayjs from "dayjs";
import { AUDIT_LOGS } from "../graphql/operations/audit";

const { Text } = Typography;

const actionColors: Record<string, string> = {
  CREATE: "green",
  UPDATE: "blue",
  DELETE: "red",
};

interface Props {
  entity?: string;
  entityId?: string;
  limit?: number;
}

export function AuditLogViewer({ entity, entityId, limit = 50 }: Props) {
  const [entityFilter, setEntityFilter] = useState(entity || "");
  const [entityIdFilter, setEntityIdFilter] = useState(entityId || "");

  const { data, loading } = useQuery(AUDIT_LOGS, {
    variables: {
      entity: entityFilter || undefined,
      entityId: entityIdFilter || undefined,
      limit,
    },
    pollInterval: 30000,
  });

  const logs: any[] = data?.auditLogs || [];

  const columns = [
    {
      title: "Time",
      dataIndex: "createdAt",
      width: 160,
      render: (d: string) => dayjs(d).format("MMM D, HH:mm:ss"),
    },
    {
      title: "Action",
      dataIndex: "action",
      width: 100,
      render: (a: string) => <Tag color={actionColors[a]}>{a}</Tag>,
    },
    {
      title: "Entity",
      dataIndex: "entity",
      width: 140,
    },
    {
      title: "User",
      render: (_: any, r: any) =>
        r.user ? `${r.user.name} ${r.user.surname}` : r.userId,
    },
    {
      title: "Changes",
      dataIndex: "changes",
      ellipsis: true,
      render: (c: string) => {
        if (!c) return <Text type="secondary">—</Text>;
        try {
          const parsed = JSON.parse(c);
          return (
            <Text code style={{ fontSize: 11 }}>
              {JSON.stringify(parsed, null, 0).slice(0, 200)}
            </Text>
          );
        } catch {
          return <Text type="secondary">{c}</Text>;
        }
      },
    },
  ];

  return (
    <div>
      {!entity && (
        <Space style={{ marginBottom: 12 }}>
          <Select
            placeholder="Filter entity"
            allowClear
            style={{ width: 180 }}
            value={entityFilter || undefined}
            onChange={(v) => setEntityFilter(v || "")}
            options={[
              { value: "User", label: "User" },
              { value: "Reservation", label: "Reservation" },
              { value: "Shift", label: "Shift" },
              { value: "Break", label: "Break" },
              { value: "InHouseOrder", label: "InHouseOrder" },
              { value: "ShoppingItem", label: "ShoppingItem" },
              { value: "DailyMenu", label: "DailyMenu" },
              { value: "Spending", label: "Spending" },
              { value: "Earning", label: "Earning" },
              { value: "DeliveryOrder", label: "DeliveryOrder" },
              { value: "InviteLink", label: "InviteLink" },
            ]}
          />
          <Input
            placeholder="Entity ID"
            value={entityIdFilter}
            onChange={(e) => setEntityIdFilter(e.target.value)}
            allowClear
            style={{ width: 200 }}
          />
        </Space>
      )}

      <Table
        dataSource={logs}
        columns={columns}
        rowKey="id"
        loading={loading}
        size="small"
        pagination={{ pageSize: 20, showSizeChanger: true }}
      />
    </div>
  );
}
