const { db } = require("../config/firebase.js");

const COLLECTION_NAME = "products";
const productsCollection = db.collection(COLLECTION_NAME);

const normalizeProductPayload = (payload, { isPartial = false } = {}) => {
  const data = {};

  if (!isPartial || payload.sku !== undefined) {
    if (typeof payload.sku !== "string" || !payload.sku.trim()) {
      throw new Error("Invalid sku");
    }
    data.sku = payload.sku.trim().toUpperCase();
  }

  if (!isPartial || payload.name !== undefined) {
    if (typeof payload.name !== "string" || !payload.name.trim()) {
      throw new Error("Invalid name");
    }
    data.name = payload.name.trim();
  }

  if (!isPartial || payload.category !== undefined) {
    if (typeof payload.category !== "string" || !payload.category.trim()) {
      throw new Error("Invalid category");
    }
    data.category = payload.category.trim().toLowerCase();
  }

  if (!isPartial || payload.stock !== undefined) {
    // [CORREGIDO] Evita que null o "" se conviertan silenciosamente en 0 vía Number()
    if (payload.stock === null || payload.stock === "") {
      throw new Error("Invalid stock");
    }
    const stock = Number(payload.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error("Invalid stock");
    }
    data.stock = stock;
  }

  if (!isPartial || payload.minStock !== undefined) {
    if (payload.minStock === null || payload.minStock === "") {
      throw new Error("Invalid minStock");
    }
    const minStock =
      payload.minStock === undefined ? 0 : Number(payload.minStock);
    if (!Number.isInteger(minStock) || minStock < 0) {
      throw new Error("Invalid minStock");
    }
    data.minStock = minStock;
  }

  if (!isPartial || payload.price !== undefined) {
    if (payload.price === null || payload.price === "") {
      throw new Error("Invalid price");
    }
    const price = Number(payload.price);
    // [CORREGIDO] Mensaje unificado en minúscula ("Invalid price")
    if (!Number.isFinite(price) || price < 0) {
      throw new Error("Invalid price");
    }
    data.price = price;
  }

  if (!isPartial || payload.isActive !== undefined) {
    data.isActive =
      payload.isActive === undefined ? true : Boolean(payload.isActive);
  }

  return data;
};

async function getAllProducts() {
  const snapshot = await productsCollection.orderBy("createdAt", "desc").get();
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

async function getProductById(id) {
  const doc = await productsCollection.doc(id).get();
  if (!doc.exists) {
    return null;
  }
  return {
    id: doc.id,
    ...doc.data(),
  };
}

async function createProduct(payload) {
  const normalized = normalizeProductPayload(payload, { isPartial: false });

  // Prevent duplicate SKU across products
  const existingSku = await productsCollection
    .where("sku", "==", normalized.sku)
    .limit(1)
    .get();

  if (!existingSku.empty) {
    const error = new Error("SKU already exists");
    error.statusCode = 409;
    throw error;
  }

  const now = new Date().toISOString();
  const newProduct = {
    ...normalized,
    createdAt: now,
    updatedAt: now,
  };

  const docRef = await productsCollection.add(newProduct);
  return {
    id: docRef.id,
    ...newProduct,
  };
}

async function updateProduct(id, payload) {
  const docRef = productsCollection.doc(id);
  const currentSnap = await docRef.get();

  if (!currentSnap.exists) {
    return null;
  }

  const normalized = normalizeProductPayload(payload, { isPartial: true });

  if (normalized.sku && normalized.sku !== currentSnap.data().sku) {
    const existingSku = await productsCollection
      .where("sku", "==", normalized.sku)
      .limit(1)
      .get();

    if (!existingSku.empty) {
      const error = new Error("SKU already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  const updatedFields = {
    ...normalized,
    updatedAt: new Date().toISOString(),
  };

  await docRef.update(updatedFields);
  const updatedSnap = await docRef.get();

  return {
    id: updatedSnap.id,
    ...updatedSnap.data(),
  };
}

async function deleteProduct(id) {
  const docRef = productsCollection.doc(id);
  const doc = await docRef.get();

  if (!doc.exists) {
    return false;
  }

  await docRef.delete();
  return true;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
