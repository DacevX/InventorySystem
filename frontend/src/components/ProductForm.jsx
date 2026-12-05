import { useState } from "react";
import { productService } from "../services/productsService";
import "./ProductForm.css";

const INITIAL_FORM = {
  sku: "",
  name: "",
  category: "",
  stock: "",
  minStock: "1",
  price: "",
  isActive: true,
};

export default function ProductForm({ onCreated, disabled = false }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback("");

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      category: form.category.trim(),
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      price: Number(form.price),
      isActive: form.isActive,
    };

    if (!payload.sku || !payload.name || !payload.category) {
      setFeedback("Completa el código, nombre y categoría del producto.");
      return;
    }

    if (
      Number.isNaN(payload.stock) ||
      payload.stock < 0 ||
      Number.isNaN(payload.minStock) ||
      payload.minStock < 0 ||
      Number.isNaN(payload.price) ||
      payload.price < 0
    ) {
      setFeedback(
        "Stock, stock mínimo y precio deben ser números válidos (0 o mayor).",
      );
      return;
    }

    setSubmitting(true);
    try {
      await productService.createProduct(payload);
      setForm(INITIAL_FORM);
      setFeedback("Producto agregado al inventario.");
      if (onCreated) {
        await onCreated();
      }
    } catch (err) {
      setFeedback(err.message || "No se pudo crear el producto.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setFeedback("");
  }

  return (
    <section
      className="product-form-card"
      aria-label="Registrar nuevo producto"
    >
      <h2 className="product-form-title">Nuevo producto de barbería</h2>

      <form onSubmit={handleSubmit}>
        <div className="product-form-grid">
          <div className="form-field">
            <label htmlFor="sku">Código de producto / Ref</label>
            <input
              id="sku"
              name="sku"
              type="text"
              placeholder="Ej. BAR-002"
              value={form.sku}
              onChange={handleChange}
              disabled={disabled || submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="name">Nombre</label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Ej. Cera mate 100g"
              value={form.name}
              onChange={handleChange}
              disabled={disabled || submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="category">Categoría</label>
            <input
              id="category"
              name="category"
              type="text"
              placeholder="Ej. Ceras, Barba, Insumos"
              value={form.category}
              onChange={handleChange}
              disabled={disabled || submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="stock">Cantidad inicial</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              placeholder="Ej. 10"
              value={form.stock}
              onChange={handleChange}
              disabled={disabled || submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="minStock">Cantidad minima</label>
            <input
              id="minStock"
              name="minStock"
              type="number"
              min="0"
              step="1"
              value={form.minStock}
              onChange={handleChange}
              disabled={disabled || submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="price">Precio (COP)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="100"
              placeholder="Ej. 25000"
              value={form.price}
              onChange={handleChange}
              disabled={disabled || submitting}
              required
            />
          </div>

          <label className="form-checkbox">
            <input
              name="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={handleChange}
              disabled={disabled || submitting}
            />
            Producto activo
          </label>
        </div>

        {feedback && <p className="product-form-feedback">{feedback}</p>}

        <div className="product-form-actions">
          <button
            type="button"
            className="btn-secondary-flat"
            onClick={handleReset}
            disabled={disabled || submitting}
          >
            Limpiar
          </button>
          <button
            type="submit"
            className="btn-flat"
            disabled={disabled || submitting}
          >
            {submitting ? "Guardando..." : "Agregar producto"}
          </button>
        </div>
      </form>
    </section>
  );
}
