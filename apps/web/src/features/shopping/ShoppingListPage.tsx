import { useState } from "react";
import {
  Typography,
  List,
  Checkbox,
  Button,
  Input,
  Popconfirm,
  App,
  Empty,
  Tooltip,
} from "antd";
import { useQuery, useMutation } from "@apollo/client";
import { Icon } from "@iconify/react";
import {
  SHOPPING_ITEMS,
  CREATE_SHOPPING_ITEM,
  UPDATE_SHOPPING_ITEM,
  DELETE_SHOPPING_ITEM,
  RESET_SHOPPING_ITEM,
  RESET_ALL_SHOPPING,
} from "../../graphql/operations/shopping";
import { usePermissions } from "../../hooks/usePermissions";

const { Title, Text } = Typography;

export function ShoppingListPage() {
  const { message } = App.useApp();
  const [newItem, setNewItem] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const { data, loading, refetch } = useQuery(SHOPPING_ITEMS);
  const [createItem] = useMutation(CREATE_SHOPPING_ITEM);
  const [updateItem] = useMutation(UPDATE_SHOPPING_ITEM);
  const [deleteItem] = useMutation(DELETE_SHOPPING_ITEM);
  const [resetItem] = useMutation(RESET_SHOPPING_ITEM);
  const [resetAll] = useMutation(RESET_ALL_SHOPPING);

  const items: any[] = data?.shoppingItems || [];
  const checkedCount = items.filter((i) => i.isChecked).length;

  const handleAdd = async () => {
    const name = newItem.trim();
    if (!name) return;
    try {
      await createItem({ variables: { name } });
      setNewItem("");
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleToggle = async (item: any) => {
    try {
      await updateItem({ variables: { id: item.id, isChecked: !item.isChecked } });
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleSaveEdit = async (id: string) => {
    try {
      await updateItem({ variables: { id, name: editingName } });
      setEditingId(null);
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteItem({ variables: { id } });
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleReset = async (id: string) => {
    try {
      await resetItem({ variables: { id } });
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleResetAll = async () => {
    try {
      await resetAll();
      message.success("All items unchecked");
      refetch();
    } catch (e: any) {
      message.error(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>
          <Icon icon="mdi:cart" width={28} style={{ marginRight: 8, verticalAlign: "middle" }} />
          Shopping List
          <Text type="secondary" style={{ fontSize: 14, marginLeft: 12 }}>
            {checkedCount}/{items.length} done
          </Text>
        </Title>
        <Popconfirm title="Uncheck all items?" onConfirm={handleResetAll}>
          <Button icon={<Icon icon="mdi:refresh" />}>Reset All</Button>
        </Popconfirm>
      </div>

      {/* Add new item */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <Input
          placeholder="Add new item…"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onPressEnter={handleAdd}
          size="large"
        />
        <Button type="primary" size="large" icon={<Icon icon="mdi:plus" />} onClick={handleAdd}>
          Add
        </Button>
      </div>

      {items.length === 0 && !loading ? (
        <Empty description="Shopping list is empty. Add items above." />
      ) : (
        <List
          loading={loading}
          dataSource={items}
          renderItem={(item: any) => (
            <List.Item
              style={{
                opacity: item.isChecked ? 0.5 : 1,
                background: "#ffffff",
                padding: "12px 16px",
                marginBottom: 4,
                borderRadius: 8,
                boxShadow: "0 1px 4px rgba(0, 0, 0, 0.08)",
              }}
              actions={[
                <Tooltip title="Uncheck this item">
                  <Button
                    size="small"
                    type="text"
                    icon={<Icon icon="mdi:undo" />}
                    onClick={() => handleReset(item.id)}
                    disabled={!item.isChecked}
                  />
                </Tooltip>,
                <Tooltip title="Edit">
                  <Button
                    size="small"
                    type="text"
                    icon={<Icon icon="mdi:pencil" />}
                    onClick={() => {
                      setEditingId(item.id);
                      setEditingName(item.name);
                    }}
                  />
                </Tooltip>,
                <Popconfirm title="Delete this item?" onConfirm={() => handleDelete(item.id)}>
                  <Button size="small" type="text" danger icon={<Icon icon="mdi:delete" />} />
                </Popconfirm>,
              ]}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
                <Checkbox checked={item.isChecked} onChange={() => handleToggle(item)} />
                {editingId === item.id ? (
                  <Input
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onPressEnter={() => handleSaveEdit(item.id)}
                    onBlur={() => handleSaveEdit(item.id)}
                    autoFocus
                    size="small"
                    style={{ flex: 1 }}
                  />
                ) : (
                  <Text
                    delete={item.isChecked}
                    style={{ fontSize: 16, cursor: "pointer" }}
                    onClick={() => handleToggle(item)}
                  >
                    {item.name}
                  </Text>
                )}
              </div>
            </List.Item>
          )}
        />
      )}
    </div>
  );
}
