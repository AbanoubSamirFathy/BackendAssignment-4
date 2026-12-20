const { connectDB } = require("./db");

async function bootstrap(app, express) {
  let db = undefined;
  db = await connectDB(db);

  // Create Suppliers Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS suppliers (
      supplier_id INT PRIMARY KEY AUTO_INCREMENT,
      supplier_name VARCHAR(50) NOT NULL,
      contact_number VARCHAR(50) NOT NULL
    );
  `);

  // Create Products Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS products (
      product_id INT PRIMARY KEY AUTO_INCREMENT,
      product_name VARCHAR(50),
      price DECIMAL(10,2) NOT NULL,
      stock_quantity INT NOT NULL,
      supplier_id INT NOT NULL,
      FOREIGN KEY (supplier_id) REFERENCES suppliers(supplier_id)
    );
  `);

  // Create Sales Table
  await db.query(`
    CREATE TABLE IF NOT EXISTS sales (
      sale_id INT PRIMARY KEY AUTO_INCREMENT,
      product_id INT NOT NULL,
      quantity_sold INT NOT NULL,
      sale_date DATE NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(product_id)
    );
  `);

  console.log("Database tables created successfully");

  app.get("/", async (req, res, next) => {
    return res.status(200).json({ sucess: true, message: "Hello World!" });
  });

  // Create a supplier Endpoint
  app.post("/suppliers", async (req, res) => {
    try {
      const { supplier_name, contact_number } = req.body;
      if (!supplier_name || !contact_number) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }
      const [result] = await db.query(
        `INSERT INTO suppliers (supplier_name, contact_number)
       VALUES (?, ?);`,
        [supplier_name, contact_number],
      );
      return res.status(201).json({
        success: true,
        message: "Supplier created successfully",
        data: {
          supplier_id: result.insertId,
          supplier_name,
          contact_number,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Retrieve all suppliers Endpoint
  app.get("/suppliers", async (req, res) => {
    try {
      const [result] = await db.query("SELECT * FROM suppliers;");
      return res.status(200).json({
        success: true,
        message: "Suppliers retrieved successfully",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Update supplier information Endpoint
  app.put("/suppliers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { supplier_name, contact_number } = req.body;
      if (!supplier_name || !contact_number) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }
      const [result] = await db.query(
        `UPDATE suppliers
       SET supplier_name = ?, contact_number = ?
       WHERE supplier_id = ?;`,
        [supplier_name, contact_number, id],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Supplier not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Supplier updated successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Delete a supplier Endpoint
  app.delete("/suppliers/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await db.query(
        "DELETE FROM suppliers WHERE supplier_id = ?;",
        [id],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Supplier not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Supplier deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Create a product Endpoint
  app.post("/products", async (req, res, next) => {
    try {
      const { product_name, price, stock_quantity } = req.body;
      const [[result]] = await db.query(
        "SELECT * FROM products WHERE product_name = ?;",
        [product_name],
      );
      if (result) {
        return res.status(409).json({
          success: false,
          message: "Product already exists",
        });
      }
      const [insertResult] = await db.query(
        "INSERT INTO products(product_name, price, stock_quantity) VALUES (?, ?, ?);",
        [product_name, price, stock_quantity],
      );
      return res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: {
          product_id: insertResult.insertId,
          product_name,
          price,
          stock_quantity,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Retrieve all products Endpoint
  app.get("/products", async (req, res, next) => {
    try {
      db = await connectDB();
      const [result] = await db.query("SELECT * from products;");
      if (!result.length)
        return res
          .status(404)
          .json({ sucess: false, message: "No products found" });
      return res
        .status(200)
        .json({ sucess: true, message: "Products found", data: result });
    } catch (error) {
      return res.status(500).json({ sucess: false, message: error.message });
    }
  });

  // Retrieve a product by id Endpoint
  app.get("/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [[result]] = await db.query(
        "SELECT * FROM products WHERE product_id = ?;",
        [id],
      );
      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Product found",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Update a product Endpoint
  app.put("/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { product_name, price, stock_quantity } = req.body;
      const [[product]] = await db.query(
        "SELECT * FROM products WHERE product_id = ?;",
        [id],
      );
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }
      await db.query(
        `UPDATE products
       SET product_name = ?, price = ?, stock_quantity = ?, 
       WHERE product_id = ?;`,
        [product_name, price, stock_quantity, id],
      );
      return res.status(200).json({
        success: true,
        message: "Product updated successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Delete a product Endpoint
  app.delete("/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await db.query(
        "DELETE FROM products WHERE product_id = ?;",
        [id],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Product deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Record a sale Endpoint
  app.post("/sales", async (req, res) => {
    try {
      const { product_id, quantity_sold, sale_date } = req.body;
      if (product_id == null || quantity_sold == null || !sale_date) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }
      const [result] = await db.query(
        `INSERT INTO sales (product_id, quantity_sold, sale_date)
       VALUES (?, ?, ?);`,
        [product_id, quantity_sold, sale_date],
      );
      return res.status(201).json({
        success: true,
        message: "Sale recorded successfully",
        data: {
          sale_id: result.insertId,
          product_id,
          quantity_sold,
          sale_date,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Retrieve all sales Endpoint
  app.get("/sales", async (req, res) => {
    try {
      const [result] = await db.query("SELECT * FROM sales;");

      return res.status(200).json({
        success: true,
        message: "Sales retrieved successfully",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Retrieve sales for a specific product Endpoint
  app.get("/sales/product/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await db.query(
        "SELECT * FROM sales WHERE product_id = ?;",
        [id],
      );
      if (!result.length) {
        return res.status(404).json({
          success: false,
          message: "No sales found for this product",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Sales retrieved successfully",
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Add a Category column to the Products table Endpoint
  app.post("/database/add-category", async (req, res) => {
    try {
      await db.query("ALTER TABLE products ADD COLUMN category VARCHAR(100);");
      return res.status(200).json({
        success: true,
        message: "Category column added successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Remove the Category column Endpoint
  app.delete("/database/remove-category", async (req, res) => {
    try {
      await db.query("ALTER TABLE products DROP COLUMN category;");
      return res.status(200).json({
        success: true,
        message: "Category column removed successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Change ContactNumber to VARCHAR(15) Endpoint
  app.put("/database/change-contact-number", async (req, res) => {
    try {
      await db.query(
        "ALTER TABLE suppliers MODIFY contact_number VARCHAR(15);",
      );
      return res.status(200).json({
        success: true,
        message: "Contact number modified successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Add a NOT NULL constraint to ProductName Endpoint
  app.put("/database/product-name-not-null", async (req, res) => {
    try {
      await db.query(
        "ALTER TABLE products MODIFY product_name VARCHAR(255) NOT NULL;",
      );
      return res.status(200).json({
        success: true,
        message: "Product name is now NOT NULL",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q6
  app.post("/initialize-data", async (req, res) => {
    try {
      // 1. Add Supplier
      const [supplierResult] = await db.query(
        `INSERT INTO suppliers (supplier_name, contact_number)
       VALUES (?, ?);`,
        ["FreshFoods", "01001234567"],
      );

      const supplierId = supplierResult.insertId;

      // 2. Add Products
      const products = [
        ["Milk", 15.0, 50, supplierId],
        ["Bread", 10.0, 30, supplierId],
        ["Eggs", 20.0, 40, supplierId],
      ];

      const [productResult] = await db.query(
        `INSERT INTO products
       (product_name, price, stock_quantity, supplier_id)
       VALUES ?;`,
        [products],
      );

      // 3. Get Milk ID
      const [[milk]] = await db.query(
        `SELECT product_id FROM products
       WHERE product_name = ? AND supplier_id = ?;`,
        ["Milk", supplierId],
      );

      // 4. Record Sale
      await db.query(
        `INSERT INTO sales
       (product_id, quantity_sold, sale_date)
       VALUES (?, ?, ?);`,
        [milk.product_id, 2, "2025-05-20"],
      );
      return res.status(201).json({
        success: true,
        message: "Initialization completed successfully",
        data: {
          supplier_id: supplierId,
          products_inserted: productResult.affectedRows,
          milk_product_id: milk.product_id,
          quantity_sold: 2,
          sale_date: "2025-05-20",
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q7
  app.put("/products/bread/price", async (req, res) => {
    try {
      const [result] = await db.query(
        "UPDATE products SET price = ? WHERE product_name = ?",
        [25.0, "Bread"],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Bread not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Bread price updated to 25.00",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q8
  app.delete("/products/eggs", async (req, res) => {
    try {
      const [result] = await db.query(
        "DELETE FROM products WHERE product_name = ?",
        ["Eggs"],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Eggs not found",
        });
      }
      return res.status(200).json({
        success: true,
        message: "Eggs deleted successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q9
  app.get("/reports/total-quantity-sold", async (req, res) => {
    try {
      const [result] = await db.query(`
      SELECT
        p.product_id,
        p.product_name,
        COALESCE(SUM(s.quantity_sold), 0) AS total_quantity_sold
      FROM products p
      LEFT JOIN sales s ON p.product_id = s.product_id
      GROUP BY p.product_id, p.product_name
    `);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q10
  app.get("/reports/highest-stock", async (req, res) => {
    try {
      const [result] = await db.query(`
      SELECT *
      FROM products
      ORDER BY stock_quantity DESC
      LIMIT 1
    `);
      if (result.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No products found",
        });
      }
      return res.status(200).json({
        success: true,
        data: result[0],
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q11
  app.get("/reports/suppliers-starting-with-f", async (req, res) => {
    try {
      const [result] = await db.query(`
      SELECT *
      FROM suppliers
      WHERE supplier_name LIKE 'F%'
    `);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q12
  app.get("/reports/never-sold", async (req, res) => {
    try {
      const [result] = await db.query(`
      SELECT p.*
      FROM products p
      LEFT JOIN sales s ON p.product_id = s.product_id
      WHERE s.sale_id IS NULL
    `);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q13
  app.get("/reports/all-sales", async (req, res) => {
    try {
      const [result] = await db.query(`
      SELECT
        p.product_name,
        s.quantity_sold,
        s.sale_date
      FROM sales s
      INNER JOIN products p
      ON s.product_id = p.product_id
    `);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q14
  app.post("/database/create-store-manager", async (req, res) => {
    try {
      await db.query(`
      CREATE USER 'store_manager'@'localhost'
      IDENTIFIED BY 'Store@12345';
    `);
      await db.query(`
      GRANT SELECT, INSERT, UPDATE
      ON store.*
      TO 'store_manager'@'localhost';
    `);
      return res.status(201).json({
        success: true,
        message: "store_manager created successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q15
  app.delete("/database/revoke-update", async (req, res) => {
    try {
      await db.query(`
      REVOKE UPDATE
      ON store.*
      FROM 'store_manager'@'localhost';
    `);
      return res.status(200).json({
        success: true,
        message: "UPDATE permission revoked successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });

  // Q16
  app.post("/database/grant-sales-delete", async (req, res) => {
    try {
      await db.query(`
      GRANT DELETE
      ON store.sales
      TO 'store_manager'@'localhost';
    `);
      return res.status(200).json({
        success: true,
        message: "DELETE permission granted on sales table",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  });
}

module.exports = bootstrap;
