import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable, wishlistItemsTable } from "@workspace/db";
import { eq, ilike, and, gte, lte, or, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/products", async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sortBy, page = "1", limit = "20" } = req.query as Record<string, string>;
    const pageNum = parseInt(page) || 1;
    const limitNum = Math.min(parseInt(limit) || 20, 100);
    const offset = (pageNum - 1) * limitNum;

    const userId = (req.session as any)?.userId;

    let query = db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        discount: productsTable.discount,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        images: productsTable.images,
        categoryId: productsTable.categoryId,
        brand: productsTable.brand,
        stock: productsTable.stock,
        specifications: productsTable.specifications,
        highlights: productsTable.highlights,
        categoryName: categoriesTable.name,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

    const conditions: any[] = [];

    if (search) {
      conditions.push(
        or(
          ilike(productsTable.name, `%${search}%`),
          ilike(productsTable.brand, `%${search}%`)
        )
      );
    }

    if (category) {
      conditions.push(ilike(categoriesTable.slug, category));
    }

    if (minPrice) {
      conditions.push(gte(productsTable.price, minPrice));
    }

    if (maxPrice) {
      conditions.push(lte(productsTable.price, maxPrice));
    }

    const baseQuery = conditions.length > 0 ? query.where(and(...conditions)) : query;
    const allProducts = await baseQuery;
    const total = allProducts.length;

    // Get wishlisted product IDs if user is logged in
    let wishlistedIds = new Set<number>();
    if (userId) {
      const wishlistItems = await db
        .select({ productId: wishlistItemsTable.productId })
        .from(wishlistItemsTable)
        .where(eq(wishlistItemsTable.userId, userId));
      wishlistedIds = new Set(wishlistItems.map(w => w.productId));
    }

    const paginatedProducts = allProducts.slice(offset, offset + limitNum).map(p => ({
      ...p,
      price: parseFloat(p.price as string),
      originalPrice: p.originalPrice ? parseFloat(p.originalPrice as string) : undefined,
      rating: p.rating ? parseFloat(p.rating as string) : 4.0,
      category: p.categoryName || "General",
      inWishlist: wishlistedIds.has(p.id),
    }));

    res.json({
      products: paginatedProducts,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/products/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid product ID" });

    const userId = (req.session as any)?.userId;

    const [product] = await db
      .select({
        id: productsTable.id,
        name: productsTable.name,
        description: productsTable.description,
        price: productsTable.price,
        originalPrice: productsTable.originalPrice,
        discount: productsTable.discount,
        rating: productsTable.rating,
        reviewCount: productsTable.reviewCount,
        images: productsTable.images,
        categoryId: productsTable.categoryId,
        brand: productsTable.brand,
        stock: productsTable.stock,
        specifications: productsTable.specifications,
        highlights: productsTable.highlights,
        categoryName: categoriesTable.name,
      })
      .from(productsTable)
      .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
      .where(eq(productsTable.id, id));

    if (!product) return res.status(404).json({ error: "Product not found" });

    let inWishlist = false;
    if (userId) {
      const [wishlistItem] = await db
        .select()
        .from(wishlistItemsTable)
        .where(and(eq(wishlistItemsTable.userId, userId), eq(wishlistItemsTable.productId, id)));
      inWishlist = !!wishlistItem;
    }

    res.json({
      ...product,
      price: parseFloat(product.price as string),
      originalPrice: product.originalPrice ? parseFloat(product.originalPrice as string) : undefined,
      rating: product.rating ? parseFloat(product.rating as string) : 4.0,
      category: product.categoryName || "General",
      inWishlist,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/categories", async (_req, res) => {
  try {
    const categories = await db.select().from(categoriesTable);
    res.json(categories);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
