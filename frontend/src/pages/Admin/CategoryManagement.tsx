/**
 * Category Management Page
 * 
 * Admin page to manage problem categories
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import AdminLayout from '@/components/AdminLayout';
import Button from '@/components/common/Button';
import { problemService } from '@/services/problemService';
import { ProblemCategory } from '@/types/problems';
import toast from 'react-hot-toast';
import './AdminCategoryManagement.css';

const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProblemCategory | null>(null);
  const [formData, setFormData] = useState({
    categoryName: '',
    categorySlug: '',
    description: '',
    iconUrl: '',
    displayOrder: 0,
    isActive: true,
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await problemService.getAllCategories();
      if (response.success && response.data) {
        setCategories(response.data);
      }
    } catch (error: any) {
      toast.error('Failed to load categories');
      console.error('Load categories error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setFormData({
      categoryName: '',
      categorySlug: '',
      description: '',
      iconUrl: '',
      displayOrder: categories.length,
      isActive: true,
    });
    setEditingCategory(null);
    setShowAddModal(true);
  };

  const handleEdit = (category: ProblemCategory) => {
    setFormData({
      categoryName: category.categoryName,
      categorySlug: category.categorySlug,
      description: category.description || '',
      iconUrl: category.iconUrl || '',
      displayOrder: category.displayOrder,
      isActive: category.isActive,
    });
    setEditingCategory(category);
    setShowAddModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }

    try {
      const response = await problemService.deleteCategory(id);
      if (response.success) {
        toast.success('Category deleted successfully');
        loadCategories();
      } else {
        toast.error(response.message || 'Failed to delete category');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to delete category');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        // Update
        const response = await problemService.updateCategory(editingCategory.id, formData);
        if (response.success && response.data) {
          toast.success('Category updated successfully');
          setShowAddModal(false);
          loadCategories();
        } else {
          toast.error(response.message || 'Failed to update category');
        }
      } else {
        // Create
        const response = await problemService.createCategory(formData);
        if (response.success && response.data) {
          toast.success('Category created successfully');
          setShowAddModal(false);
          loadCategories();
        } else {
          toast.error(response.message || 'Failed to create category');
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to save category');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? parseFloat(value) || 0 : 
              value,
    }));
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Category Management - Admin Panel - LeetCode</title>
        <meta name="description" content="Manage problem categories" />
      </Helmet>

      <div className="admin-category-management">
        <div className="admin-category-header">
          <h1>Category Management</h1>
          <Button variant="primary" onClick={handleAdd}>
            + Add Category
          </Button>
        </div>

        {loading ? (
          <div className="admin-category-loading">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="admin-category-empty">
            <p>No categories found. Create your first category!</p>
          </div>
        ) : (
          <div className="admin-category-list">
            <table className="admin-category-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Display Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>
                      {category.iconUrl && (
                        <img src={category.iconUrl} alt="" className="category-icon" />
                      )}
                      {category.categoryName}
                    </td>
                    <td>{category.categorySlug}</td>
                    <td className="category-description">
                      {category.description || '-'}
                    </td>
                    <td>{category.displayOrder}</td>
                    <td>
                      <span className={`status-badge ${category.isActive ? 'active' : 'inactive'}`}>
                        {category.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="category-actions">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(category)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="danger"
                          onClick={() => handleDelete(category.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="admin-modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <h2>{editingCategory ? 'Edit Category' : 'Add New Category'}</h2>
              <form onSubmit={handleSubmit} className="admin-category-form">
                <div className="admin-form-group">
                  <label htmlFor="categoryName">Category Name *</label>
                  <input
                    type="text"
                    id="categoryName"
                    name="categoryName"
                    value={formData.categoryName}
                    onChange={handleChange}
                    required
                    placeholder="e.g., Arrays"
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="categorySlug">Category Slug</label>
                  <input
                    type="text"
                    id="categorySlug"
                    name="categorySlug"
                    value={formData.categorySlug}
                    onChange={handleChange}
                    placeholder="Auto-generated if empty"
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Category description..."
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="iconUrl">Icon URL</label>
                  <input
                    type="url"
                    id="iconUrl"
                    name="iconUrl"
                    value={formData.iconUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label htmlFor="displayOrder">Display Order</label>
                    <input
                      type="number"
                      id="displayOrder"
                      name="displayOrder"
                      value={formData.displayOrder}
                      onChange={handleChange}
                      min="0"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        name="isActive"
                        checked={formData.isActive}
                        onChange={handleChange}
                      />
                      Active
                    </label>
                  </div>
                </div>

                <div className="admin-modal-actions">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary">
                    {editingCategory ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default CategoryManagement;

