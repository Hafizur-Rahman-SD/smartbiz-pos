const pool = require('../config/db');

const getProducts = async (req, res) => {
  try {
    const shopId = req.user.id;

    const [products] = await pool.query(
      `SELECT id, shop_id, name, barcode, buying_cost, price, stock,
              low_stock_trigger, description, created_at, updated_at
       FROM products
       WHERE shop_id = ?
       ORDER BY created_at DESC`,
      [shopId]
    );

    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to fetch products',
      details: error.message,
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const shopId = req.user.id;
    const {
      name,
      barcode,
      buying_cost,
      price,
      stock,
      low_stock_trigger,
      description,
    } = req.body;

    if (!name || price === undefined || stock === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: name, price, and stock',
      });
    }

    const [result] = await pool.query(
      `INSERT INTO products
         (shop_id, name, barcode, buying_cost, price, stock, low_stock_trigger, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shopId,
        name,
        barcode || null,
        buying_cost ?? 0,
        price,
        stock,
        low_stock_trigger ?? 5,
        description || null,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [
      result.insertId,
    ]);

    return res.status(201).json(rows[0]);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to create product',
      details: error.message,
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const shopId = req.user.id;
    const productId = req.params.id;
    const {
      name,
      barcode,
      buying_cost,
      price,
      stock,
      low_stock_trigger,
      description,
    } = req.body;

    const [existing] = await pool.query(
      'SELECT id FROM products WHERE id = ? AND shop_id = ? LIMIT 1',
      [productId, shopId]
    );

    if (!existing.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [result] = await pool.query(
      `UPDATE products
       SET name = COALESCE(?, name),
           barcode = COALESCE(?, barcode),
           buying_cost = COALESCE(?, buying_cost),
           price = COALESCE(?, price),
           stock = COALESCE(?, stock),
           low_stock_trigger = COALESCE(?, low_stock_trigger),
           description = COALESCE(?, description)
       WHERE id = ? AND shop_id = ?`,
      [
        name ?? null,
        barcode ?? null,
        buying_cost ?? null,
        price ?? null,
        stock ?? null,
        low_stock_trigger ?? null,
        description ?? null,
        productId,
        shopId,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [
      productId,
    ]);

    return res.status(200).json(rows[0]);
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to update product',
      details: error.message,
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const shopId = req.user.id;
    const productId = req.params.id;

    const [result] = await pool.query(
      'DELETE FROM products WHERE id = ? AND shop_id = ?',
      [productId, shopId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
      id: Number(productId),
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Failed to delete product',
      details: error.message,
    });
  }
};

module.exports = {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
