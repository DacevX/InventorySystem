import { useState } from "react";
import "./ProductTable.css";

// Formateador nativo para Pesos Colombianos sin decimales (ej: $ 25.000)
const formatCOP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const SKELETON_ROWS = 4;

/**
- Tabla de inventario para la barbería.
- Permite ajustar el stock rápidamente (+/-) y eliminar productos existentes.
 */
export default function ProductTable({
  products = [],
  loading = false,
  onAdjustStock,
  onDelete,
  disabled = false,
}) {
  // Guarda el ID del producto que tiene una operación en curso para evitar dobles clics
  const [busyId, setBusyId] = useState(null);

  // Calcula el nuevo stock (nunca menor a 0) y delega la actualización al padre
  async function handleStep(product, delta) {
    const nextStock = Number(product.stock) + delta;
    if (nextStock < 0 || !onAdjustStock) return;

    setBusyId(product.id);
    try {
      await onAdjustStock(product, nextStock);
    } finally {
      setBusyId(null);
    }
  }

  // Solicita confirmación antes de eliminar el producto para evitar borrados accidentales
  async function handleDelete(product) {
    if (!onDelete) return;

    const confirmed = window.confirm(
      `¿Eliminar "${product.name}" (Código: ${product.sku}) del inventario?`,
    );
    if (!confirmed) return;

    setBusyId(product.id);
    try {
      await onDelete(product);
    } finally {
      setBusyId(null);
    }
  }

  const showSkeleton = loading && products.length === 0;

  if (!showSkeleton && products.length === 0) {
    return (
      <p className="inventory-status">No hay productos registrados todavía.</p>
    );
  }

  return (
    <div className="product-table-wrap">
      <table className="product-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Stock</th>
            <th>Mín.</th>
            <th>Precio (COP)</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {showSkeleton
            ? Array.from({ length: SKELETON_ROWS }).map((_, index) => (
                <tr key={`skeleton-row-${index}`} aria-hidden="true">
                  <td>
                    <span className="skeleton-bar skeleton-bar--sm" />
                  </td>
                  <td>
                    <span className="skeleton-bar skeleton-bar--lg" />
                  </td>
                  <td>
                    <span className="skeleton-bar skeleton-bar--md" />
                  </td>
                  <td>
                    <div className="stock-controls">
                      <span className="skeleton-box skeleton-box--btn" />
                      <span className="skeleton-bar skeleton-bar--xs" />
                      <span className="skeleton-box skeleton-box--btn" />
                    </div>
                  </td>
                  <td>
                    <span className="skeleton-bar skeleton-bar--xs" />
                  </td>
                  <td>
                    <span className="skeleton-bar skeleton-bar--md" />
                  </td>
                  <td>
                    <span className="skeleton-box skeleton-box--badge" />
                  </td>
                  <td>
                    <div className="row-actions">
                      <span className="skeleton-box skeleton-box--action" />
                    </div>
                  </td>
                </tr>
              ))
            : products.map((product) => {
                const currentStock = Number(product.stock);
                const minStock = Number(product.minStock ?? 0);
                const isLowStock = currentStock <= minStock;
                const isRowBusy = busyId === product.id;

                return (
                  <tr
                    key={product.id ?? product.sku}
                    className={isLowStock ? "is-low-stock" : ""}
                  >
                    <td>{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>
                      <div className="stock-controls">
                        <button
                          type="button"
                          className="stock-btn"
                          aria-label={`Restar 1 a ${product.name}`}
                          onClick={() => handleStep(product, -1)}
                          disabled={disabled || isRowBusy || currentStock <= 0}
                        >
                          −
                        </button>
                        <span className="stock-value">{currentStock}</span>
                        <button
                          type="button"
                          className="stock-btn"
                          aria-label={`Sumar 1 a ${product.name}`}
                          onClick={() => handleStep(product, 1)}
                          disabled={disabled || isRowBusy}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>{minStock}</td>
                    <td>{formatCOP.format(Number(product.price) || 0)}</td>
                    <td>
                      <span
                        className={`stock-badge ${isLowStock ? "low" : ""}`}
                      >
                        {isLowStock
                          ? "Stock bajo"
                          : product.isActive
                            ? "Activo"
                            : "Inactivo"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-delete-flat"
                          onClick={() => handleDelete(product)}
                          disabled={disabled || isRowBusy}
                        >
                          {isRowBusy ? "Eliminando..." : "Eliminar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
        </tbody>
      </table>
    </div>
  );
}
