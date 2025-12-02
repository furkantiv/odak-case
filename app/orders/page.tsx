"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { isAuthenticated } from "../lib/auth";
import { apiFetch } from "../lib/api";
import Header from "../components/Header";

const DataGrid = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.default),
  { ssr: false }
);

const Column = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Column),
  { ssr: false }
);

const Button = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Button),
  { ssr: false }
);

const Editing = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Editing),
  { ssr: false }
);

const Toolbar = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Toolbar),
  { ssr: false }
);

const Item = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Item),
  { ssr: false }
);

const Lookup = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Lookup),
  { ssr: false }
);

const DateBox = dynamic(
  () => import("devextreme-react/date-box").then((mod) => mod.default),
  { ssr: false }
);

const SelectBox = dynamic(
  () => import("devextreme-react/select-box").then((mod) => mod.default),
  { ssr: false }
);

interface User {
  id: number;
  email: string;
  fullName: string;
}

interface Order {
  id: number;
  userId: number;
  orderDate: string;
  status: string;
  note: string;
  totalAmount: number;
}

interface OrderItem {
  id: number;
  orderId: number;
  userId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  lineTotal: number;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  imageUrl: string;
  isActive: boolean;
}

export default function OrdersPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Data
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);

  // Filters
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  // Selection
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Modal
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  // Helper to get next sequential ID for orders
  const getNextOrderId = useCallback(() => {
    const maxId = orders.reduce((max, order) => {
      const id = typeof order.id === 'number' ? order.id : 0;
      return Math.max(max, id);
    }, 0);
    return maxId + 1;
  }, [orders]);

  // Helper to get next sequential ID for order items
  const getNextOrderItemId = useCallback(async () => {
    try {
      const allItems = await apiFetch<OrderItem[]>("/orderItems");
      const maxId = allItems.reduce((max, item) => {
        const id = typeof item.id === 'number' ? item.id : 0;
        return Math.max(max, id);
      }, 0);
      return maxId + 1;
    } catch {
      return orderItems.reduce((max, item) => {
        const id = typeof item.id === 'number' ? item.id : 0;
        return Math.max(max, id);
      }, 0) + 1;
    }
  }, [orderItems]);

  // Calculate line total with discount
  const calculateLineTotal = (quantity: number, unitPrice: number, discountPercent: number = 0) => {
    const baseTotal = quantity * unitPrice;
    return baseTotal * (1 + discountPercent / 100);
  };

  // Update order total from order items
  const updateOrderTotal = useCallback(async (orderId: number, items: OrderItem[]) => {
    const total = items.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
    try {
      await apiFetch(`/orders/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify({ totalAmount: total }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, totalAmount: total } : o))
      );
    } catch (error) {
      console.error("Failed to update order total:", error);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setIsReady(true);
    }
  }, [router]);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      let ordersData: Order[] = [];
      let usersData: User[] = [];
      let productsData: Product[] = [];
      
      try {
        ordersData = await apiFetch<Order[]>("/orders");
      } catch (err: any) {
        console.error("Failed to fetch orders:", err?.message || err?.status || err);
        throw new Error(`Failed to fetch orders: ${err?.message || err?.status || "Unknown error"}`);
      }
      
      try {
        usersData = await apiFetch<User[]>("/users");
      } catch (err: any) {
        console.error("Failed to fetch users:", err?.message || err?.status || err);
        throw new Error(`Failed to fetch users: ${err?.message || err?.status || "Unknown error"}`);
      }
      
      try {
        productsData = await apiFetch<Product[]>("/products");
      } catch (err: any) {
        console.error("Failed to fetch products:", err?.message || err?.status || err);
        throw new Error(`Failed to fetch products: ${err?.message || err?.status || "Unknown error"}`);
      }
      
      setOrders(ordersData);
      setFilteredOrders(ordersData);
      setUsers(usersData);
      setProducts(productsData);
    } catch (error: any) {
      const errorMessage = error?.message || error?.status || JSON.stringify(error);
      console.error("Failed to fetch data:", {
        message: errorMessage,
        status: error?.status,
        fullError: error
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      fetchData();
    }
  }, [isReady, fetchData]);

  // Apply filters
  useEffect(() => {
    let filtered = [...orders];

    if (selectedUserId) {
      filtered = filtered.filter((o) => o.userId === selectedUserId);
    }

    if (startDate) {
      filtered = filtered.filter(
        (o) => new Date(o.orderDate) >= startDate
      );
    }

    if (endDate) {
      const endOfDay = new Date(endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filtered = filtered.filter(
        (o) => new Date(o.orderDate) <= endOfDay
      );
    }

    setFilteredOrders(filtered);
  }, [orders, startDate, endDate, selectedUserId]);

  const fetchOrderItems = useCallback(async (orderId: number) => {
    try {
      const items = await apiFetch<OrderItem[]>(`/orderItems?orderId=${orderId}`);
      setOrderItems(items);
    } catch (error) {
      console.error("Failed to fetch order items:", error);
      setOrderItems([]);
    }
  }, []);

  const handleOrderSelection = (e: any) => {
    const selectedRows = e.selectedRowsData;
    if (selectedRows && selectedRows.length > 0) {
      const order = selectedRows[0] as Order;
      setSelectedOrder(order);
      fetchOrderItems(order.id);
    } else {
      setSelectedOrder(null);
      setOrderItems([]);
    }
  };

  // Order CRUD handlers
  const handleOrderSaved = async (e: any) => {
    const { type, data } = e.changes[0] || {};
    if (!type || !data) return;

    try {
      if (type === "insert") {
        const nextId = getNextOrderId();
        const newOrderData = {
          ...data,
          id: nextId,
          orderDate: data.orderDate || new Date().toISOString(),
          totalAmount: 0, // Will be calculated from order items
        };
        const newOrder = await apiFetch<Order>("/orders", {
          method: "POST",
          body: JSON.stringify(newOrderData),
        });
        setOrders((prev) => [...prev, { ...newOrder, id: nextId }]);
      } else if (type === "update") {
        await apiFetch(`/orders/${data.id}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        });
        setOrders((prev) =>
          prev.map((o) => (o.id === data.id ? { ...o, ...data } : o))
        );
      }
    } catch (error) {
      console.error("Failed to save order:", error);
      fetchData();
    }
  };

  const handleOrderDeleted = async (e: any) => {
    const orderId = e.data?.id;
    if (!orderId) return;

    try {
      await apiFetch(`/orders/${orderId}`, { method: "DELETE" });
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null);
        setOrderItems([]);
      }
    } catch (error) {
      console.error("Failed to delete order:", error);
      fetchData();
    }
  };

  // Order Item CRUD handlers
  const handleOrderItemSaved = async (e: any) => {
    const { type, data } = e.changes[0] || {};
    if (!type || !data || !selectedOrder) return;

    try {
      if (type === "insert") {
        const nextId = await getNextOrderItemId();
        const lineTotal = calculateLineTotal(
          data.quantity || 0,
          data.unitPrice || 0,
          data.discountPercent || 0
        );
        const newItemData = {
          ...data,
          id: nextId,
          orderId: selectedOrder.id,
          userId: selectedOrder.userId,
          discountPercent: data.discountPercent || 0,
          lineTotal,
        };
        await apiFetch<OrderItem>("/orderItems", {
          method: "POST",
          body: JSON.stringify(newItemData),
        });
        // Re-fetch items to avoid duplicates (DataGrid also updates internally)
        const freshItems = await apiFetch<OrderItem[]>(`/orderItems?orderId=${selectedOrder.id}`);
        setOrderItems(freshItems);
        // Update order total
        updateOrderTotal(selectedOrder.id, freshItems);
      } else if (type === "update") {
        const lineTotal = calculateLineTotal(
          data.quantity || 0,
          data.unitPrice || 0,
          data.discountPercent || 0
        );
        const updatedData = {
          ...data,
          discountPercent: data.discountPercent || 0,
          lineTotal,
        };
        await apiFetch(`/orderItems/${data.id}`, {
          method: "PATCH",
          body: JSON.stringify(updatedData),
        });
        // Re-fetch items to ensure consistency
        const freshItems = await apiFetch<OrderItem[]>(`/orderItems?orderId=${selectedOrder.id}`);
        setOrderItems(freshItems);
        // Update order total
        updateOrderTotal(selectedOrder.id, freshItems);
      }
    } catch (error) {
      console.error("Failed to save order item:", error);
      if (selectedOrder) fetchOrderItems(selectedOrder.id);
    }
  };

  const handleOrderItemDeleted = async (e: any) => {
    const itemId = e.data?.id;
    if (!itemId) return;

    try {
      await apiFetch(`/orderItems/${itemId}`, { method: "DELETE" });
      const updatedItems = orderItems.filter((item) => item.id !== itemId);
      setOrderItems(updatedItems);
      // Update order total
      if (selectedOrder) {
        updateOrderTotal(selectedOrder.id, updatedItems);
      }
    } catch (error) {
      console.error("Failed to delete order item:", error);
      if (selectedOrder) fetchOrderItems(selectedOrder.id);
    }
  };

  const handleViewImage = (e: any) => {
    const productId = e.row?.data?.productId;
    if (productId) {
      const product = products.find((p) => p.id === productId);
      if (product) {
        setModalProduct(product);
      }
    }
  };

  const clearFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setSelectedUserId(null);
  };

  // Products with display name including inactive status
  const productsWithStatus = products.map((p) => ({
    ...p,
    displayName: p.isActive ? p.name : `${p.name} (Inactive)`,
    disabled: !p.isActive,
  }));

  // Handle editor value changes for order items (auto-fill unit price when product changes)
  const handleOrderItemEditorPreparing = (e: any) => {
    if (e.dataField === "productId" && e.parentType === "dataRow") {
      const currentProductId = e.row?.data?.productId;
      
      // Show all products but disable inactive ones (except the currently selected one)
      e.editorOptions.dataSource = productsWithStatus.map((p) => ({
        ...p,
        disabled: !p.isActive && p.id !== currentProductId,
      }));
      e.editorOptions.displayExpr = "displayName";
      e.editorOptions.valueExpr = "id";
      
      // Custom item template to style disabled items
      e.editorOptions.itemTemplate = (itemData: any) => {
        if (itemData.disabled) {
          return `<span style="color: #9ca3af; cursor: not-allowed;">${itemData.displayName}</span>`;
        }
        return `<span>${itemData.displayName}</span>`;
      };
      
      e.editorOptions.onValueChanged = (args: any) => {
        const productId = args.value;
        const product = products.find((p) => p.id === productId);
        
        // Prevent selecting inactive products (unless it's already the current value)
        if (product && !product.isActive && productId !== currentProductId) {
          // Revert to previous value
          args.component.option("value", currentProductId);
          return;
        }
        
        if (product && e.row) {
          e.component.cellValue(e.row.rowIndex, "unitPrice", product.price);
          e.component.cellValue(e.row.rowIndex, "productId", productId);
          // Recalculate line total
          const qty = e.row.data.quantity || 1;
          const discount = e.row.data.discountPercent || 0;
          const lineTotal = calculateLineTotal(qty, product.price, discount);
          e.component.cellValue(e.row.rowIndex, "lineTotal", lineTotal);
        }
      };
    } else if ((e.dataField === "quantity" || e.dataField === "discountPercent") && e.parentType === "dataRow") {
      e.editorOptions.onValueChanged = (args: any) => {
        const newValue = args.value || 0;
        if (e.row) {
          e.component.cellValue(e.row.rowIndex, e.dataField, newValue);
          const qty = e.dataField === "quantity" ? newValue : (e.row.data.quantity || 0);
          const unitPrice = e.row.data.unitPrice || 0;
          const discount = e.dataField === "discountPercent" ? newValue : (e.row.data.discountPercent || 0);
          const lineTotal = calculateLineTotal(qty, unitPrice, discount);
          e.component.cellValue(e.row.rowIndex, "lineTotal", lineTotal);
        }
      };
    }
  };

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const statusOptions = ["Pending", "Completed", "Shipped", "Cancelled"];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Order Management</h2>

        {isLoading ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            Loading orders...
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="bg-white rounded-lg shadow p-4 mb-4">
              <div className="flex flex-wrap items-end gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <DateBox
                    value={startDate}
                    onValueChanged={(e) => setStartDate(e.value)}
                    placeholder="Select start date"
                    showClearButton={true}
                    width={180}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date
                  </label>
                  <DateBox
                    value={endDate}
                    onValueChanged={(e) => setEndDate(e.value)}
                    placeholder="Select end date"
                    showClearButton={true}
                    width={180}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    User
                  </label>
                  <SelectBox
                    dataSource={users}
                    valueExpr="id"
                    displayExpr="fullName"
                    value={selectedUserId}
                    onValueChanged={(e) => setSelectedUserId(e.value)}
                    placeholder="All Users"
                    showClearButton={true}
                    width={200}
                  />
                </div>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Clear Filters
                </button>
              </div>
            </div>

            {/* Orders Grid */}
            <div className="bg-white rounded-lg shadow mb-4">
              <div className="p-4 border-b">
                <h3 className="text-lg font-medium text-gray-900">Orders</h3>
              </div>
              <DataGrid
                dataSource={filteredOrders}
                keyExpr="id"
                showBorders={true}
                rowAlternationEnabled={true}
                columnAutoWidth={true}
                selection={{ mode: "single" }}
                onSelectionChanged={handleOrderSelection}
                onSaved={handleOrderSaved}
                onRowRemoved={handleOrderDeleted}
              >
                <Editing mode="row" allowAdding={true} allowUpdating={true} allowDeleting={true} useIcons={true} />
                <Column dataField="id" caption="ID" width={60} allowEditing={false} />
                <Column dataField="userId" caption="User" width={150}>
                  <Lookup dataSource={users} valueExpr="id" displayExpr="fullName" />
                </Column>
                <Column
                  dataField="orderDate"
                  caption="Order Date"
                  dataType="datetime"
                  format="yyyy-MM-dd HH:mm"
                  width={160}
                />
                <Column dataField="status" caption="Status" width={120}>
                  <Lookup dataSource={statusOptions} />
                </Column>
                <Column dataField="totalAmount" caption="Total" dataType="number" format="#,##0.00" width={120} allowEditing={false} />
                <Column dataField="note" caption="Note" />
              </DataGrid>
            </div>

            {/* Order Items Grid (shown when order is selected) */}
            {selectedOrder && (
              <div className="bg-white rounded-lg shadow">
                <div className="p-4 border-b">
                  <h3 className="text-lg font-medium text-gray-900">
                    Order Items - Order #{selectedOrder.id}
                  </h3>
                </div>
                <DataGrid
                  dataSource={orderItems}
                  keyExpr="id"
                  showBorders={true}
                  rowAlternationEnabled={true}
                  columnAutoWidth={true}
                  onSaved={handleOrderItemSaved}
                  onRowRemoved={handleOrderItemDeleted}
                  onEditorPreparing={handleOrderItemEditorPreparing}
                >
                  <Editing mode="row" allowAdding={true} allowUpdating={true} allowDeleting={true} useIcons={true} />
                  <Column dataField="id" caption="ID" width={60} allowEditing={false} />
                  <Column 
                    dataField="productId" 
                    caption="Product"
                    cellRender={(cellData: any) => {
                      const product = products.find((p) => p.id === cellData.value);
                      if (!product) return <span>-</span>;
                      return <span>{product.name}</span>;
                    }}
                  >
                    <Lookup dataSource={productsWithStatus} valueExpr="id" displayExpr="displayName" />
                  </Column>
                  <Column dataField="quantity" caption="Qty" dataType="number" width={80} />
                  <Column dataField="unitPrice" caption="Unit Price" dataType="number" format="#,##0.00" width={120} />
                  <Column 
                    dataField="discountPercent" 
                    caption="Discount/Increase %" 
                    dataType="number" 
                    format="#,##0.00" 
                    width={140}
                    editorOptions={{ showSpinButtons: true, min: -100, max: 100, step: 5 }}
                  />
                  <Column dataField="lineTotal" caption="Line Total" dataType="number" format="#,##0.00" width={120} allowEditing={false} />
                  <Column type="buttons" width={180} caption="Actions">
                    <Button name="edit" />
                    <Button name="delete" />
                    <Button name="save" />
                    <Button name="cancel" />
                    <Button text="View" icon="image" hint="View product image" onClick={handleViewImage} />
                  </Column>
                </DataGrid>
              </div>
            )}
          </>
        )}
      </main>

      {/* Product Image Modal */}
      {modalProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">{modalProduct.name}</h3>
              <button
                onClick={() => setModalProduct(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <img
                src={modalProduct.imageUrl}
                alt={modalProduct.name}
                className="w-full h-auto rounded-md"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x250?text=No+Image";
                }}
              />
              <div className="mt-4 text-sm text-gray-600">
                <p><strong>SKU:</strong> {modalProduct.sku}</p>
                <p><strong>Price:</strong> {modalProduct.price.toLocaleString()} TRY</p>
              </div>
            </div>
            <div className="p-4 border-t">
              <button
                onClick={() => setModalProduct(null)}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

