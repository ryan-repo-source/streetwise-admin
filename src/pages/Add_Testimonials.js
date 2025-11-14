import React, { useState } from 'react';
import axios from 'axios';

const Add_Testimonials = () => {
  const [data, setData] = useState({
    name: '',
    profession: '',
    message: '',
    rating: 1,
    is_active: 1,
    image: null, // optional if backend supports upload
  });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const setVal = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFile = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.files[0] }));
  };

  const setRadio = (e) => {
    setData((prev) => ({ ...prev, is_active: e.target.checked ? 1 : 0 }));
  };

  const AddTestimonial = async (e) => {
    e.preventDefault();

    if (!data.name || !data.profession || !data.message || !data.rating) {
      setMsg({ text: 'Some fields are empty', type: 'error' });
      return;
    }

    try {
      const formData = new FormData();
      Object.keys(data).forEach((key) => {
        formData.append(key, data[key]);
      });

      const res = await axios.post('/api/testimonials', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Auth: localStorage.getItem('accessToken'),
        },
      });

      if (res.data.success) {
        setMsg({ text: 'Testimonial added successfully!', type: 'success' });
        setData({
          name: '',
          profession: '',
          message: '',
          rating: 1,
          is_active: 1,
          image: null,
        });
      } else {
        setMsg({ text: res.data.message || 'Failed to add testimonial', type: 'error' });
      }
    } catch (err) {
      console.error(err);
      setMsg({ text: 'Server error, please try again later.', type: 'error' });
    }
  };

  return (
    <div className="container-fluid">
      {/* start page title */}
      <div className="row">
        <div className="col-12">
          <div className="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 className="mb-sm-0 font-size-18">Add Testimonial</h4>
          </div>
        </div>
      </div>

      {/* form */}
      <form onSubmit={AddTestimonial} id="add-cat">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">
                {msg.text && (
                  <div className={`msg-box ${msg.type === 'success' ? 'green' : 'red'}`}>
                    {msg.text}
                  </div>
                )}

                <h4 className="card-title mb-4">Add Testimonial</h4>

                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={data.name}
                    onChange={setVal}
                    className="form-control"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Profession</label>
                  <input
                    type="text"
                    name="profession"
                    value={data.profession}
                    onChange={setVal}
                    className="form-control"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Message</label>
                  <textarea
                    name="message"
                    value={data.message}
                    onChange={setVal}
                    className="form-control"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Image (optional)</label>
                  <input
                    type="file"
                    name="image"
                    onChange={handleFile}
                    className="form-control"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Rating</label>
                  <select
                    name="rating"
                    value={data.rating}
                    onChange={setVal}
                    className="form-control"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                    <option value={5}>5</option>
                  </select>
                </div>

                <div className="col-lg-12">
                  <div className="form-check form-switch form-switch-lg mb-3" dir="ltr">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="SwitchCheckSizelg"
                      onChange={setRadio}
                      checked={data.is_active === 1}
                    />
                    <label className="form-check-label" htmlFor="SwitchCheckSizelg">
                      Publish
                    </label>
                  </div>
                </div>

                <div>
                  <button type="submit" className="btn btn-primary w-md">
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Add_Testimonials;
