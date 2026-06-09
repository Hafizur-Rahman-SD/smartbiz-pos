const pool = require('../config/db');

const processSale = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { total_amount, payment_method, items } = req.body;
    const shop_id = req.user.id;

    if (
      total_amount === undefined ||
      !payment_method ||
      !items ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        error:
          'Missing required checkout fields: total_amount, payment_method, and items array',
      });
    }

    const productIds = items.map((item) => item.product_id);
    const placeholders = productIds.map(() => '?').join(', ');

    const [products] = await connection.query(
      `SELECT id, name, stock, shop_id, price
       FROM products
       WHERE id IN (${placeholders})`,
      productIds
    );

    const productMap = {};
    products.forEach((product) => {
      productMap[product.id] = product;
    });

    for (const item of items) {
      const product = productMap[item.product_id];
      if (!product) {
        return res.status(404).json({
          error: `Product ID ${item.product_id} not found`,
        });
      }

      if (product.shop_id !== shop_id) {
        return res.status(403).json({
          error: `Access denied. Product '${product.name}' does not belong to your shop`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for product '${product.name}'. Available: ${product.stock}, Requested: ${item.quantity}`,
        });
      }
    }

    await connection.beginTransaction();

    const [saleResult] = await connection.query(
      `INSERT INTO sales (shop_id, total_amount, payment_method)
       VALUES (?, ?, ?)`,
      [shop_id, total_amount, payment_method]
    );

    const saleId = saleResult.insertId;

    for (const item of items) {
      const product = productMap[item.product_id];
      const unitPrice = item.unit_price ?? product.price ?? 0;

      await connection.query(
        `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`,
        [saleId, item.product_id, item.quantity, unitPrice]
      );

      await connection.query(
        `UPDATE products
         SET stock = stock - ?
         WHERE id = ? AND shop_id = ?`,
        [item.quantity, item.product_id, shop_id]
      );
    }

    await connection.commit();

    const [saleRows] = await connection.query('SELECT * FROM sales WHERE id = ?', [
      saleId,
    ]);

    return res.status(201).json({
      success: true,
      message: 'Sale transaction checked out successfully',
      sale: saleRows[0],
    });
  } catch (error) {
    await connection.rollback();
    return res.status(500).json({
      error: 'Internal server error processing POS checkout',
      details: error.message,
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  processSale,
};
