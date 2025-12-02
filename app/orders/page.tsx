"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { apiFetch } from "../lib/api";
import { User, Order, OrderItem, Product } from "../lib/types";
import { PageLayout, PageHeader, Card, Loading, FilterBar, FilterField, ProductImageModal } from "../components";

const DataGrid = dynamic(() => import("devextreme-react/data-grid").then((mod) => mod.default), { ssr: false });
const Column = dynamic(() => import("devextreme-react/data-grid").then((mod) => mod.Column), { ssr: false });
const DxButton = dynamic(() => import("devextreme-react/data-grid").then((mod) => mod.Button), { ssr: false });
const Editing = dynamic(() => import("devextreme-react/data-grid").then((mod) => mod.Editing), { ssr: false });
const Lookup = dynamic(() => import("devextreme-react/data-grid").then((mod) => mod.Lookup), { ssr: false });
const DateBox = dynamic(() => import("devextreme-react/date-box").then((mod) => mod.default), { ssr: false });
const SelectBox = dynamic(() => import("devextreme-react/select-box").then((mod) => mod.default), { ssr: false });

const STATUS_OPTIONS = ["Pending", "Completed", "Shipped", "Cancelled"];

export default function OrdersPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  // Helpers
  const getNextOrderId = useCallback(() => {
    return orders.reduce((max, o) => Math.max(max, o.id), 0) + 1;
  }, [orders]);

  const getNextOrderItemId = useCallback(async () => {
    try {
      const allItems = await apiFetch<OrderItem[]>("/orderItems");
      return allItems.reduce((max, i) => Math.max(max, i.id), 0) + 1;
    } catch {
      return orderItems.reduce((max, i) => Math.max(max, i.id), 0) + 1;
    }
  }, [orderItems]);

  const calculateLineTotal = (qty: number, price: number, discount: number = 0) => {
    return qty * price * (1 + discount / 100);
  };

  const updateOrderTotal = useCallback(async (orderId: number, items: OrderItem[]) => {
    const total = items.reduce((sum, i) => sum + (i.lineTotal || 0), 0);
    try {
      await apiFetch(`/orders/${orderId}`, { method: "PATCH", body: JSON.stringify({ totalAmount: total }) });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, totalAmount: total } : o)));
    } catch (error) {
      console.error("Failed to update order total:", error);
    }
  }, []);

  // Fetch data
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [ordersData, usersData, productsData] = await Promise.all([
        apiFetch<Order[]>("/orders"),
        apiFetch<User[]>("/users"),
        apiFetch<Product[]>("/products"),
      ]);
      setOrders(ordersData);
      setFilteredOrders(ordersData);
      setUsers(usersData);
      setProducts(productsData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Apply filters
  useEffect(() => {
    let filtered = [...orders];
    if (selectedUserId) filtered = filtered.filter((o) => o.userId === selectedUserId);
    if (startDate) filtered = filtered.filter((o) => new Date(o.orderDate) >= startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((o) => new Date(o.orderDate) <= end);
    }
    setFilteredOrders(filtered);
  }, [orders, startDate, endDate, selectedUserId]);

  const fetchOrderItems = useCallback(async (orderId: number) => {
    try {
      const items = await apiFetch<OrderItem[]>(`/orderItems?orderId=${orderId}`);
      setOrderItems(items);
    } catch {
      setOrderItems([]);
    }
  }, []);

  const handleOrderSelection = (e: any) => {
    const rows = e.selectedRowsData;
    if (rows?.length > 0) {
      setSelectedOrder(rows[0]);
      fetchOrderItems(rows[0].id);
    } else {
      setSelectedOrder(null);
      setOrderItems([]);
    }
  };

  // Order CRUD
  const handleOrderSaved = async (e: any) => {
    const { type, data } = e.changes[0] || {};
    if (!type || !data) return;
    try {
      if (type === "insert") {
        const newOrder = { ...data, id: getNextOrderId(), orderDate: data.orderDate || new Date().toISOString(), totalAmount: 0 };
        const created = await apiFetch<Order>("/orders", { method: "POST", body: JSON.stringify(newOrder) });
        setOrders((prev) => [...prev, { ...created, id: newOrder.id }]);
      } else if (type === "update") {
        await apiFetch(`/orders/${data.id}`, { method: "PATCH", body: JSON.stringify(data) });
        setOrders((prev) => prev.map((o) => (o.id === data.id ? { ...o, ...data } : o)));
      }
    } catch { fetchData(); }
  };

  const handleOrderDeleted = async (e: any) => {
    const id = e.data?.id;
    if (!id) return;
    try {
      await apiFetch(`/orders/${id}`, { method: "DELETE" });
      setOrders((prev) => prev.filter((o) => o.id !== id));
      if (selectedOrder?.id === id) { setSelectedOrder(null); setOrderItems([]); }
    } catch { fetchData(); }
  };

  // Order Item CRUD
  const handleOrderItemSaved = async (e: any) => {
    const { type, data } = e.changes[0] || {};
    if (!type || !data || !selectedOrder) return;
    try {
      const lineTotal = calculateLineTotal(data.quantity || 0, data.unitPrice || 0, data.discountPercent || 0);
      if (type === "insert") {
        const newItem = { ...data, id: await getNextOrderItemId(), orderId: selectedOrder.id, userId: selectedOrder.userId, discountPercent: data.discountPercent || 0, lineTotal };
        await apiFetch("/orderItems", { method: "POST", body: JSON.stringify(newItem) });
      } else if (type === "update") {
        await apiFetch(`/orderItems/${data.id}`, { method: "PATCH", body: JSON.stringify({ ...data, lineTotal }) });
      }
      const fresh = await apiFetch<OrderItem[]>(`/orderItems?orderId=${selectedOrder.id}`);
      setOrderItems(fresh);
      updateOrderTotal(selectedOrder.id, fresh);
    } catch { if (selectedOrder) fetchOrderItems(selectedOrder.id); }
  };

  const handleOrderItemDeleted = async (e: any) => {
    const id = e.data?.id;
    if (!id) return;
    try {
      await apiFetch(`/orderItems/${id}`, { method: "DELETE" });
      const updated = orderItems.filter((i) => i.id !== id);
      setOrderItems(updated);
      if (selectedOrder) updateOrderTotal(selectedOrder.id, updated);
    } catch { if (selectedOrder) fetchOrderItems(selectedOrder.id); }
  };

  const handleViewImage = (e: any) => {
    const product = products.find((p) => p.id === e.row?.data?.productId);
    if (product) setModalProduct(product);
  };

  const handleEditorPreparing = (e: any) => {
    if (e.dataField === "productId" && e.parentType === "dataRow") {
      e.editorOptions.onValueChanged = (args: any) => {
        const product = products.find((p) => p.id === args.value);
        if (product && e.row) {
          e.component.cellValue(e.row.rowIndex, "unitPrice", product.price);
          e.component.cellValue(e.row.rowIndex, "productId", args.value);
          const qty = e.row.data.quantity || 1;
          const discount = e.row.data.discountPercent || 0;
          e.component.cellValue(e.row.rowIndex, "lineTotal", calculateLineTotal(qty, product.price, discount));
        }
      };
    } else if ((e.dataField === "quantity" || e.dataField === "discountPercent") && e.parentType === "dataRow") {
      e.editorOptions.onValueChanged = (args: any) => {
        if (e.row) {
          e.component.cellValue(e.row.rowIndex, e.dataField, args.value || 0);
          const qty = e.dataField === "quantity" ? args.value : e.row.data.quantity || 0;
          const price = e.row.data.unitPrice || 0;
          const discount = e.dataField === "discountPercent" ? args.value : e.row.data.discountPercent || 0;
          e.component.cellValue(e.row.rowIndex, "lineTotal", calculateLineTotal(qty, price, discount));
        }
      };
    }
  };

  const clearFilters = () => { setStartDate(null); setEndDate(null); setSelectedUserId(null); };

  return (
    <PageLayout>
      <PageHeader title="Order Management" subtitle="Manage your orders and order items" />

      {isLoading ? (
        <Loading message="Loading orders..." />
      ) : (
        <>
          <FilterBar onClear={clearFilters}>
            <FilterField label="Start Date">
              <DateBox value={startDate} onValueChanged={(e) => setStartDate(e.value)} placeholder="Select start date" showClearButton width="100%" className="max-w-full" />
            </FilterField>
            <FilterField label="End Date">
              <DateBox value={endDate} onValueChanged={(e) => setEndDate(e.value)} placeholder="Select end date" showClearButton width="100%" className="max-w-full" />
            </FilterField>
            <FilterField label="User">
              <SelectBox dataSource={users} valueExpr="id" displayExpr="fullName" value={selectedUserId} onValueChanged={(e) => setSelectedUserId(e.value)} placeholder="All Users" showClearButton width="100%" className="max-w-full" />
            </FilterField>
          </FilterBar>

          <Card title="Orders" className="mb-4" noPadding>
            <div className="overflow-x-auto">
              <DataGrid 
                dataSource={filteredOrders} 
                keyExpr="id" 
                showBorders 
                rowAlternationEnabled 
                columnAutoWidth 
                selection={{ mode: "single" }} 
                onSelectionChanged={handleOrderSelection} 
                onSaved={handleOrderSaved} 
                onRowRemoved={handleOrderDeleted}
                columnMinWidth={100}
              >
                <Editing mode="row" allowAdding allowUpdating allowDeleting useIcons />
                <Column dataField="id" caption="ID" width={60} allowEditing={false} />
                <Column dataField="userId" caption="User" width={150}><Lookup dataSource={users} valueExpr="id" displayExpr="fullName" /></Column>
                <Column dataField="orderDate" caption="Order Date" dataType="datetime" format="yyyy-MM-dd HH:mm" width={160} />
                <Column dataField="status" caption="Status" width={120}><Lookup dataSource={STATUS_OPTIONS} /></Column>
                <Column dataField="totalAmount" caption="Total" dataType="number" format="#,##0.00" width={120} allowEditing={false} />
                <Column dataField="note" caption="Note" />
              </DataGrid>
            </div>
          </Card>

          {selectedOrder && (
            <Card title={`Order Items - Order #${selectedOrder.id}`} noPadding>
              <div className="overflow-x-auto">
                <DataGrid 
                  dataSource={orderItems} 
                  keyExpr="id" 
                  showBorders 
                  rowAlternationEnabled 
                  columnAutoWidth 
                  onSaved={handleOrderItemSaved} 
                  onRowRemoved={handleOrderItemDeleted} 
                  onEditorPreparing={handleEditorPreparing}
                  columnMinWidth={100}
                >
                  <Editing mode="row" allowAdding allowUpdating allowDeleting useIcons />
                  <Column dataField="id" caption="ID" width={60} allowEditing={false} />
                  <Column dataField="productId" caption="Product"><Lookup dataSource={products} valueExpr="id" displayExpr="name" /></Column>
                  <Column dataField="quantity" caption="Qty" dataType="number" width={80} />
                  <Column dataField="unitPrice" caption="Unit Price" dataType="number" format="#,##0.00" width={120} />
                  <Column dataField="discountPercent" caption="Discount %" dataType="number" format="#,##0.00" width={120} editorOptions={{ showSpinButtons: true, min: -100, max: 100, step: 5 }} />
                  <Column dataField="lineTotal" caption="Line Total" dataType="number" format="#,##0.00" width={120} allowEditing={false} />
                  <Column type="buttons" width={140} caption="Actions">
                    <DxButton name="edit" />
                    <DxButton name="delete" />
                    <DxButton name="save" />
                    <DxButton name="cancel" />
                    <DxButton text="View" icon="image" hint="View product image" onClick={handleViewImage} />
                  </Column>
                </DataGrid>
              </div>
            </Card>
          )}
        </>
      )}

      <ProductImageModal product={modalProduct} onClose={() => setModalProduct(null)} />
    </PageLayout>
  );
}
