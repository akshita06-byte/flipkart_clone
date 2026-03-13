import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any)?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

async function getCartData(userId: number) {
  const items = await db
    .select({
      id: cartItemsTable.id,
      productId: cartItemsTable.productId,
      quantity: cartItemsTable.quantity,
      productName: productsTable.name,
      productPrice: productsTable.price,
      productOriginalPrice: productsTable.originalPrice,
      productDiscount: productsTable.discount,
      productRating: productsTable.rating,
      productReviewCount: productsTable.reviewCount,
      productImages: productsTable.images,
      productBrand: productsTable.brand,
      productStock: productsTable.stock,
      productDescription: productsTable.description,
      productSpecifications: productsTable.specifications,
      productHighlights: productsTable.highlights,
      categoryName: categoriesTable.name,
      categoryId: productsTable.categoryId,
    })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
    .where(eq(cartItemsTable.userId, userId));

  const cartItems = items.map(item => ({
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    product: {
      id: item.productId,
      name: item.productName || "",
      description: item.productDescription,
      price: parseFloat(item.productPrice as string) || 0,
      originalPrice: item.productOriginalPrice ? parseFloat(item.productOriginalPrice as string) : undefined,
      discount: item.productDiscount || 0,
      rating: item.productRating ? parseFloat(item.productRating as string) : 4.0,
      reviewCount: item.productReviewCount || 0,
      images: item.productImages || [],
      category: item.categoryName || "General",
      categoryId: item.categoryId,
      brand: item.productBrand,
      stock: item.productStock || 0,
      specifications: item.productSpecifications,
      highlights: item.productHighlights,
    },
  }));

  const subtotal = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const total = subtotal; // Could add delivery charges here
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return { items: cartItems, subtotal, total, itemCount };
}

router.get("/cart", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const cartData = await getCartData(userId);
    res.json(cartData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/cart", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const { productId, quantity = 1 } = req.body;

    if (!productId) return res.status(400).json({ error: "Product ID required" });

    const [existing] = await db
      .select()
      .from(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));

    if (existing) {
      await db
        .update(cartItemsTable)
        .set({ quantity: existing.quantity + quantity })
        .where(eq(cartItemsTable.id, existing.id));
    } else {
      await db.insert(cartItemsTable).values({ userId, productId, quantity });
    }

    const cartData = await getCartData(userId);
    res.json(cartData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/cart/:productId", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const productId = parseInt(req.params.productId);
    const { quantity } = req.body;

    if (quantity <= 0) {
      await db
        .delete(cartItemsTable)
        .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));
    } else {
      await db
        .update(cartItemsTable)
        .set({ quantity })
        .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));
    }

    const cartData = await getCartData(userId);
    res.json(cartData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/cart/:productId", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const productId = parseInt(req.params.productId);

    await db
      .delete(cartItemsTable)
      .where(and(eq(cartItemsTable.userId, userId), eq(cartItemsTable.productId, productId)));

    const cartData = await getCartData(userId);
    res.json(cartData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
