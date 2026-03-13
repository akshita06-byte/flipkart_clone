import { Router, type IRouter } from "express";
import { db, wishlistItemsTable, productsTable, categoriesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router: IRouter = Router();

function requireAuth(req: any, res: any, next: any) {
  if (!(req.session as any)?.userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

router.get("/wishlist", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;

    const items = await db
      .select({
        id: wishlistItemsTable.id,
        productId: wishlistItemsTable.productId,
        productName: productsTable.name,
        productDescription: productsTable.description,
        productPrice: productsTable.price,
        productOriginalPrice: productsTable.originalPrice,
        productDiscount: productsTable.discount,
        productRating: productsTable.rating,
        productReviewCount: productsTable.reviewCount,
        productImages: productsTable.images,
        productBrand: productsTable.brand,
        productStock: productsTable.stock,
        productSpecifications: productsTable.specifications,
        productHighlights: productsTable.highlights,
        categoryName: categoriesTable.name,
        categoryId: productsTable.categoryId,
      })
      .from(wishlistItemsTable)
      .leftJoin(productsTable, eq(wishlistItemsTable.productId, productsTable.id))
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(wishlistItemsTable.userId, userId));

    const wishlistItems = items.map(item => ({
      id: item.id,
      productId: item.productId,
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
        inWishlist: true,
      },
    }));

    res.json(wishlistItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/wishlist/:productId", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const productId = parseInt(req.params.productId);

    const [existing] = await db
      .select()
      .from(wishlistItemsTable)
      .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.productId, productId)));

    if (!existing) {
      await db.insert(wishlistItemsTable).values({ userId, productId });
    }

    res.json({ message: "Added to wishlist" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/wishlist/:productId", requireAuth, async (req, res) => {
  try {
    const userId = (req.session as any).userId;
    const productId = parseInt(req.params.productId);

    await db
      .delete(wishlistItemsTable)
      .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.productId, productId)));

    res.json({ message: "Removed from wishlist" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
