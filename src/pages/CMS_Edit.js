import React, { useEffect, useState } from 'react';
import $ from 'jquery';
import { Editor } from '@tinymce/tinymce-react';
import api from '../helpers/api'
import { Link, useParams } from 'react-router-dom';

const isString = (value) => typeof value === 'string';

const CMS_Edit = () => {
    const { id } = useParams();
    const [cont, setCont] = useState({});

    // Update state for input fields
    const handleChange = (e) => {
        const { name, value } = e.target;
        setCont((prev) => ({ ...prev, [name]: value }));
    };

    // Update state for editor fields
    const handleEditorChange = (content, editor) => {
        const { id } = editor;
        setCont((prev) => ({ ...prev, [id]: content }));
    };

    // Handle file uploads
    const handleFileChange = (e) => {
        const { name, files } = e.target;
        console.log(name, files)
        setCont((prev) => ({ ...prev, [name]: files[0] }));
    };

    // Fetch initial content data
    const fetchContent = async () => {
        try {
            const { data } = await api.get(
                `/cms/get-cms/${id}`,
                { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }, }
            );
            setCont(data.data);
        } catch (error) {
            console.error("Error fetching content:", error);
        }
    };

    useEffect(() => {
        fetchContent();
    }, [id]);

    // Update content
    const updateContent = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            Object.keys(cont).forEach((key) => {
                formData.append(key, cont[key]);
            });

            const res = await api.put(
                `/cms/update-content/${id}`,
                formData,
                { headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
            );

            $('.msg-box')
                .removeClass('red green')
                .addClass(res.status === 200 ? 'green' : 'red')
                .text(res.data.message);

            if (res.status === 200) fetchContent();
        } catch (error) {
            console.error("Error updating content:", error);
        }
    };

    // Render form field
    const renderInputField = (label, name, value) => (
        <div className="mb-3">
            <label className="form-label">{label}</label>
            <input
                type="text"
                name={name}
                value={value || ""}
                onChange={handleChange}
                className="form-control"
                placeholder={`Enter ${label}`}
            />
        </div>
    );

    // Render file input field with preview
    const renderFileField = (label, name, imagePath) => (
        <div className="mb-3">
            {imagePath && <img src={imagePath} className="w-100 file-img" alt={label} />}
            <label className="form-label">{label}</label>
            <input
                type="file"
                name={name}
                onChange={handleFileChange}
                className="form-control"
            />
        </div>
    );

    // Render TinyMCE editor
    const renderEditor = (id, initialValue) => (
        <div className="mb-3">
            <Editor
                id={id}
                apiKey="jjoezv7zjhdqr8rlsyfxlcrfp36kxt1fx0aaeboyoucksasy"
                initialValue={initialValue || ""}
                init={{
                    plugins: "link image code",
                    toolbar: "undo redo | bold italic | alignleft aligncenter alignright | code",
                }}
                onBlur={(e, editor) => handleEditorChange(editor.getContent(), editor)}
            />
        </div>
    );

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">CMS</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/cms/home_page" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <form onSubmit={updateContent}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                <div className="msg-box"></div>
                                <h4 className="card-title mb-4">Section Content</h4>

                                {cont.title !== undefined && renderInputField("Title", "title", cont.title)}
                                {cont.subtitle !== undefined && renderInputField("Subtitle", "subtitle", cont.subtitle)}
                                {cont.title1 !== undefined && renderInputField("Title 1", "title1", cont.title1)}
                                {cont.text1 !== undefined && renderInputField("Short Description 1", "text1", cont.text1)}
                                {cont.title2 !== undefined && renderInputField("Title 2", "title2", cont.title2)}
                                {cont.text2 !== undefined && renderInputField("Short Description 2", "text2", cont.text2)}
                                {cont.button1 !== undefined && renderInputField("Button", "button1", cont.button1)}
                                {cont.button1link !== undefined && renderInputField("Button Link", "button1link", cont.button1link)}
                                {cont.button2 !== undefined && renderInputField("Button 2", "button2", cont.button2)}
                                {cont.button2link !== undefined && renderInputField("Button Link 2", "button2link", cont.button2link)}
                                {cont.description !== undefined && renderEditor("description", cont.description)}
                                {cont.description2 !== undefined && renderEditor("description2", cont.description2)}


                                <button type="submit" className="btn btn-primary w-md">Submit</button>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-4">
                        {cont.image1 && renderFileField("Image 1", "image1", isString(cont.image1) ? `${process.env.REACT_APP_SITE_URI}uploads/cms/${cont.image1}` : URL.createObjectURL(cont.image1))}

                        {cont.image2 && renderFileField("Image 1", "image2", isString(cont.image2) ? `${process.env.REACT_APP_SITE_URI}uploads/cms/${cont.image2}` : URL.createObjectURL(cont.image2))}

                        {cont.image3 && renderFileField("Image 1", "image3", isString(cont.image3) ? `${process.env.REACT_APP_SITE_URI}uploads/cms/${cont.image3}` : URL.createObjectURL(cont.image3))}

                        {cont.image4 && renderFileField("Image 1", "image4", isString(cont.image4) ? `${process.env.REACT_APP_SITE_URI}uploads/cms/${cont.image4}` : URL.createObjectURL(cont.image4))}

                        {cont.image5 && renderFileField("Image 1", "image5", isString(cont.image5) ? `${process.env.REACT_APP_SITE_URI}uploads/cms/${cont.image5}` : URL.createObjectURL(cont.image5))}

                        {cont.image6 && renderFileField("Image 1", "image6", isString(cont.image6) ? `${process.env.REACT_APP_SITE_URI}uploads/cms/${cont.image6}` : URL.createObjectURL(cont.image6))}
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CMS_Edit;
