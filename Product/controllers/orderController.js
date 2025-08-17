const db = require('../config/db');

// Create new order with items
exports.createOrder = async (req, res) => {
  try {
    const { customer_name, items } = req.body;
    await db.executeProcedure('create_order_with_items', [customer_name, JSON.stringify(items)]);
    res.status(201).json({ message: 'Order created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get order with items
exports.getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT get_order_with_items($1) AS order_data', [id]);
    res.json(result.rows[0].order_data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update order with items
exports.updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { customer_name, items } = req.body;
    await db.executeProcedure('update_order_with_items', [id, customer_name, JSON.stringify(items)]);
    res.json({ message: 'Order updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete order
exports.deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    await db.executeProcedure('delete_order', [id]);
    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// List all orders
exports.listOrders = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT o.*, 
        (SELECT json_agg(json_build_object(
          'item_id', oi.item_id,
          'product_name', oi.product_name,
          'quantity', oi.quantity,
          'unit_price', oi.unit_price,
          'line_total', oi.line_total
        )) 
        FROM order_items oi 
        WHERE oi.order_id = o.order_id) AS items
      FROM orders o
      ORDER BY o.order_date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
