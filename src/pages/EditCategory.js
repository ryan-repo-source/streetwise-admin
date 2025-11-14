import React, { useEffect, useState } from 'react';
import api from '../helpers/api';
import { useParams, useNavigate, Link } from 'react-router-dom';

const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [imgPreview, setImgPreview] = useState('');
  const [countries, setCountries] = useState([]);
  const [parentCategories, setParentCategories] = useState([]);

  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingParents, setLoadingParents] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fetchCountries = async () => {
    try {
      const response = await api.get('/countries', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      setCountries(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching countries:', error);
    } finally {
      setLoadingCountries(false);
    }
  };

  const fetchParentCategories = async () => {
    try {
      const response = await api.get('/parent-categories', {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      setParentCategories(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching parent categories:', error);
    } finally {
      setLoadingParents(false);
    }
  };

  const fetchCategoryDetails = async () => {
    try {
      const response = await api.get(`/categories/get/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      const data = response.data?.data;
      setCategory(data);
      if (data?.image_path) {
        setImgPreview(`${process.env.REACT_APP_SITE_URI}/uploads/categories/${data.image_path}`);
      }
    } catch (error) {
      setErrorMessage('Failed to fetch category details. Please try again.');
    }
  };

  useEffect(() => {
    fetchCategoryDetails();
    fetchCountries();
    fetchParentCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCategory((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCategory((prev) => ({ ...prev, image_path: file }));
      setImgPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateCategory = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.set('name', category.name || '');
      formData.set('description', category.description || '');
      formData.set('type', category.type || 'normal');
      formData.set('country_id', category.country_id || '');
      // parent_category_id might be populated object or id string
      formData.set(
        'parent_category_id',
        category.parent_category_id?._id || category.parent_category_id || ''
      );
      if (category.image_path instanceof File) {
        formData.set('image_path', category.image_path);
      }

      const response = await api.put(`/categories/${id}`, formData, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });

      if (response.status === 200) {
        setSuccessMessage('Category updated successfully!');
        setTimeout(() => navigate(`/admin/categories/${category.type || 'normal'}`), 1200);
      } else {
        setErrorMessage(response.data?.message || 'Failed to update category.');
      }
    } catch (error) {
      setErrorMessage('An error occurred while updating the category.');
    }
  };

  if (!category) return <div className="Loading">Loading...</div>;

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 className="mb-sm-0 font-size-18">Edit Category</h4>
          </div>
        </div>
      </div>

      <Link to="/admin/categories/normal" className="back-btn">
        <img
          alt="Back"
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC"
        />{' '}
        Back
      </Link>

      <form onSubmit={handleUpdateCategory}>
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-4">Category Content</h4>

                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                {successMessage && <div className="msg-box green">{successMessage}</div>}

                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={category.name || ''}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="Enter category name"
                  />
                </div>

                {/* <div className="mb-3">
                  <label className="form-label">Country</label>
                  <select
                    name="country_id"
                    className="form-select"
                    value={category.country_id || ''}
                    onChange={handleInputChange}
                    disabled={loadingCountries}
                  >
                    {countries.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div> */}

                <div className="mb-3">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    value={category.description || ''}
                    onChange={handleInputChange}
                    className="form-control"
                    rows="4"
                    placeholder="Enter category description"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Category Type</label>
                  <select
                    name="type"
                    className="form-select"
                    value={category.type || 'normal'}
                    onChange={handleInputChange}
                  >
                    <option value="normal">Normal</option>
                    <option value="adult">Adult</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label">Parent Category</label>
                  <select
                    name="parent_category_id"
                    className="form-select"
                    value={category.parent_category_id?._id || category.parent_category_id || ''}
                    onChange={handleInputChange}
                    disabled={loadingParents}
                  >
                    {parentCategories.map((pc) => (
                      <option key={pc._id} value={pc._id}>{pc.name}</option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="btn btn-primary w-md">
                  Update Category
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-4">Category Image</h4>
                {imgPreview && (
                  <img
                    src={imgPreview}
                    alt="Preview"
                    className="img-fluid mb-3"
                    style={{ maxHeight: '300px' }}
                    onError={(e) => {
                      e.currentTarget.src = `${process.env.REACT_APP_SITE_URI}/uploads/placeholder.png`;
                    }}
                  />
                )}
                <input
                  type="file"
                  name="image_path"
                  onChange={handleFileChange}
                  className="form-control"
                  accept="image/*"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditCategory;
