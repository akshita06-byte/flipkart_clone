import { Router, type IRouter } from "express";
import { db, ordersTable, cartItemsTable, productsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any)?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

function generateOrderId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `OD${timestamp}${random}`;
}

function formatOrder(order: any) {
  return {
    id: order.id,
    orderId: order.orderId,
    status: order.status,
    items: order.items,
    shippingAddress: order.shippingAddress,
    subtotal: parseFloat(order.subtotal),
    total: parseFloat(order.total),
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt?.toISOString(),
  };
}

router.get("/orders", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.userId, userId))
      .orderBy(ordersTable.createdAt);

    res.json(orders.map(formatOrder).reverse());
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/orders", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const { shippingAddress, paymentMethod = "COD" } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ error: "Shipping address is required" });
    }

    // Get cart items
    const cartItems = await db
      .select({
        id: cartItemsTable.id,
        productId: cartItemsTable.productId,
        quantity: cartItemsTable.quantity,
        productName: productsTable.name,
        productImages: productsTable.images,
        productPrice: productsTable.price,
      })
      .from(cartItemsTable)
      .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
      .where(eq(cartItemsTable.userId, userId));

    if (cartItems.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const orderItems = cartItems.map((item, idx) => ({
      id: idx + 1,
      productId: item.productId,
      productName: item.productName || "",
      productImage: (item.productImages as string[])?.[0] || "",
      price: parseFloat(item.productPrice as string) || 0,
      quantity: item.quantity,
    }));

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal;

    const [order] = await db.insert(ordersTable).values({
      orderId: generateOrderId(),
      userId,
      status: "confirmed",
      items: orderItems,
      shippingAddress,
      subtotal: subtotal.toFixed(2),
      total: total.toFixed(2),
      paymentMethod,
    }).returning();

    // Clear cart
    await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, userId));

    res.status(201).json(formatOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/orders/:id", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const id = parseInt(req.params.id);

    const [order] = await db
      .select()
      .from(ordersTable)
      .where(and(eq(ordersTable.id, id), eq(ordersTable.userId, userId)));

    if (!order) return res.status(404).json({ error: "Order not found" });

    res.json(formatOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
