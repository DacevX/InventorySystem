const productService = require("../services/productServices.js");

function handleError(res, error, fallbackMessage) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({
      ok: false,
      message: error.message,
    });
  }

  if (error.message && error.message.startsWith("Invalid")) {
    return res.status(400).json({
      ok: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    ok: false,
    message: fallbackMessage,
    detail: error.message,
  });
}

async function getProducts(req, res) {
  try {
    const products = await productService.getAllProducts();
    return res.status(200).json({
      ok: true,
      data: products,
    });
  } catch (error) {
    return handleError(res, error, "Failed to fetch products");
  }
}

async function getProduct(req, res) {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({
        ok: false,
        message: "Product not found",
      });
    }
    return res.status(200).json({
      ok: true,
      data: product,
    });
  } catch (error) {
    return handleError(res, error, "Failed to fetch product");
  }
}

async function createProduct(req, res) {
  try {
    // [CORREGIDO] Antes guardaba en 'products' y respondía con 'created' (ReferenceError)
    const created = await productService.createProduct(req.body);
    return res.status(201).json({
      ok: true,
      data: created,
    });
  } catch (error) {
    return handleError(res, error, "Failed to create product");
  }
}

async function updateProduct(req, res) {
  try {
    // [CORREGIDO] Renombrado de 'update' a 'updated' para mayor claridad
    const updated = await productService.updateProduct(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({
        ok: false,
        message: "Product not found",
      });
    }
    return res.status(200).json({
      ok: true,
      data: updated,
    });
  } catch (error) {
    return handleError(res, error, "Failed to update product");
  }
}

async function deleteProduct(req, res) {
  try {
    const deleted = await productService.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        ok: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Product deleted",
    });
  } catch (error) {
    return handleError(res, error, "Failed to delete product");
  }
}

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
