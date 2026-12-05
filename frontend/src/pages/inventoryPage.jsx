import { useCallback, useEffect, useState } from "react";
import { productService } from "../services/productsService";
import ProductForm from "../components/ProductForm";
import ProductTable from "../components/ProductTable";

import "./inventoryPage.css";

/**
- Vista principal del inventario para la barbería.
- Coordina el estado de conexión con la API, la carga de productos
- y las acciones de creación, ajuste rápido de stock y eliminación.
 */
export default function InventoryPage() {
  // Estado de disponibilidad y diagnóstico del backend intermediario
  const [apiStatus, setApiStatus] = useState({
    checking: true,
    online: false,
    message: "Consultando estado de la API...",
  });

  // Lista de productos cargados desde el backend y estados de interfaz
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Verifica el estado de la API y, si está activa, obtiene los productos
  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError("");
    setApiStatus((prev) => ({
      ...prev,
      checking: true,
      message: "Consultando estado de la API...",
    }));

    const status = await productService.checkApiStatus();
    setApiStatus({
      checking: false,
      online: status.online,
      message: status.message,
    });

    // Si la API no responde, limpiamos productos y mostramos el motivo
    if (!status.online) {
      setProducts([]);
      setError(status.message);
      setLoading(false);
      return;
    }

    try {
      const items = await productService.getProducts();
      setProducts(items);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los productos");
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga inicial del inventario al montar la página
  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  // Envía el nuevo stock al backend y refresca la lista para mantener sincronía
  async function handleAdjustStock(product, nextStock) {
    setError("");
    try {
      await productService.updateProduct(product.id, { stock: nextStock });
      await loadInventory();
    } catch (err) {
      setError(err.message || "No se pudo actualizar el stock");
    }
  }

  // Elimina un producto en el backend y refresca el inventario
  async function handleDeleteProduct(product) {
    setError("");
    try {
      await productService.deleteProduct(product.id);
      await loadInventory();
    } catch (err) {
      setError(err.message || "No se pudo eliminar el producto");
    }
  }

  // Cantidad de productos cuyo stock actual está en o por debajo de su mínimo
  const lowStockCount = products.filter(
    (item) => Number(item.stock) <= Number(item.minStock ?? 0),
  ).length;

  return (
    <main className="inventory-page">
      {/* Encabezado con resumen operativo del inventario y botón de recarga manual */}
      <header className="inventory-header">
        <div>
          <h1 className="inventory-title">Sistema de inventario</h1>
          <p className="inventory-status">
            {apiStatus.checking
              ? "Verificando conexión..."
              : apiStatus.online
                ? `API activa · ${products.length} producto(s) · ${lowStockCount} con stock bajo`
                : `API sin conexión · ${apiStatus.message}`}
          </p>
        </div>

        <button
          type="button"
          className="btn-flat btn-flat-refresh"
          onClick={loadInventory}
          disabled={loading}
          aria-label="Actualizar inventario"
          title="Actualizar inventario"
        >
          {loading ? (
            <span className="btn-refresh-label is-visible">Consultando...</span>
          ) : (
            <>
              <span className="btn-refresh-icon" aria-hidden="true">
                ↻
              </span>
              <span className="btn-refresh-label">Actualizar</span>
            </>
          )}
        </button>
      </header>

      {/* Mensaje de error general de conexión u operación */}
      {error && (
        <div role="alert" className="inventory-alert">
          {error}
        </div>
      )}

      {/* Formulario para registrar nuevos productos de barbería */}
      <ProductForm
        onCreated={loadInventory}
        disabled={!apiStatus.online || loading}
      />

      {/* Tabla de productos con skeleton mientras carga y controles de stock/eliminación */}
      <ProductTable
        products={products}
        loading={loading}
        onAdjustStock={handleAdjustStock}
        onDelete={handleDeleteProduct}
        disabled={!apiStatus.online || loading}
      />
    </main>
  );
}
