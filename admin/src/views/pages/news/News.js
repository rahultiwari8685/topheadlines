import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import setting from '../../../setting.json'
import toast from 'react-hot-toast'

import {
  CCard,
  CCardBody,
  CForm,
  CFormInput,
  CFormSelect,
  CButton,
  CRow,
  CCol,
  CCardHeader,
  CFormCheck,
  CDropdown,
  CDropdownToggle,
  CDropdownMenu,
  CDropdownItem,
} from '@coreui/react'
import secureLocalStorage from 'react-secure-storage'
import EditorJSComponent from '../../../components/EditorJSComponent'
import { useNavigate } from 'react-router-dom'
const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  subtitle: yup.string().required('Subtitle is required'),
  videoType: yup.string().required('Video source is required'),
  type: yup.string().required('Video source is required'),
  thumbnail: yup.mixed().when('videoType', {
    is: '2',
    then: (schema) =>
      schema
        .test('required', 'Thumbnail is required', (value) => value && value.length > 0)
        .test('fileSize', 'Image size must be less than 1 MB', (value) => {
          if (!value || value.length === 0) return true
          return value[0].size <= 1024 * 1024
        }),
    otherwise: (schema) => schema.notRequired(),
  }),
})

const News = () => {
  // const [slugEdited, setSlugEdited] = useState(false)
  const [editingNews, setEditingNews] = useState(null)
  const [newsList, setNewsList] = useState([])
  const [categoriesList, setCategoryList] = useState([])

  const [content, setContent] = useState({})

  const [draftSaved, setDraftSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      subtitle: '',
      categories: [],
      videoType: '',
      type: '2',
      youtubeUrl: '',
      videoFile: null,
      thumbnail: null,
      scheduledAt: '',
    },
  })

  const formDataValues = watch()

  const [thumbnailPreview, setThumbnailPreview] = useState(null)
  const [videoPreview, setVideoPreview] = useState(null)

  useEffect(() => {
    if (!formDataValues.thumbnail?.[0]) {
      setThumbnailPreview(null)
      return
    }

    const objectUrl = URL.createObjectURL(formDataValues.thumbnail[0])

    setThumbnailPreview(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [formDataValues.thumbnail])

  useEffect(() => {
    if (!formDataValues.videoFile?.[0]) {
      setVideoPreview(null)
      return
    }

    const objectUrl = URL.createObjectURL(formDataValues.videoFile[0])

    setVideoPreview(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [formDataValues.videoFile])

  useEffect(() => {
    if (formDataValues.type !== '2') return

    if (!formDataValues.title && !formDataValues.subtitle) {
      return
    }

    const timeout = setTimeout(async () => {
      try {
        const formData = new FormData()

        formData.append('title', formDataValues.title || '')
        formData.append('subtitle', formDataValues.subtitle || '')
        formData.append('videoType', formDataValues.videoType || '')
        formData.append('type', '2')
        formData.append('author', author)

        formData.append('categories', JSON.stringify(formDataValues.categories || []))

        formData.append('content', typeof content === 'string' ? content : JSON.stringify(content))

        // ✅ Auto-save thumbnail
        if (formDataValues.thumbnail?.[0]) {
          formData.append('thumbnail', formDataValues.thumbnail[0])
        }

        const storedLogin = secureLocalStorage.getItem('logininfo')

        const activeLogin =
          typeof storedLogin === 'string'
            ? JSON.parse(storedLogin)
            : storedLogin

        if (!activeLogin?.token) {
          toast.error('Session expired. Please log in again.', {
            id: 'autosave-auth',
          })
          return
        }

        const res = await fetch(`${setting.api}/api/news/auto-save`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeLogin.token}`,
          },
          body: formData,
        })

        const result = await res.json()

        if (res.status === 401) {
          toast.error('Session expired. Your article has not been auto-saved.', {
            id: 'autosave-auth',
          })
          return
        }

        if (res.status === 403) {
          toast.error('You do not have permission to auto-save this article.', {
            id: 'autosave-permission',
          })
          return
        }

        if (!res.ok || !result.status) {
          toast.error(result.message || 'Auto-save failed', {
            id: 'autosave-error',
          })
          return
        }

        if (result.status) {
          if (result.data?._id) {
            setEditingNews(result.data)
          }

          setDraftSaved(true)

          setTimeout(() => {
            setDraftSaved(false)
          }, 2000)

          console.log('Draft auto-saved')
        }
      } catch (error) {
        console.error('Auto save failed', error)
      }
    }, 10000)

    return () => clearTimeout(timeout)
  }, [formDataValues, content])

  const toggleCategory = (id) => {
    const alreadySelected = formDataValues.categories.includes(id)
    const newCategories = alreadySelected
      ? formDataValues.categories.filter((c) => c !== id)
      : [...formDataValues.categories, id]
    setValue('categories', newCategories)
  }

  const getAllCategory = async () => {
    try {
      const response = await fetch(setting.api + '/api/categories/getAllCategory', {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + loginInfo?.token,
        },
      })

      const u = await response.json()

      if (u.status === false) {
        secureLocalStorage.clear()
        navigate('/login')
      } else {
        setCategoryList(u.data || [])
      }
    } catch (error) {
      console.error('Category fetch failed', error)
    }
  }

  useEffect(() => {
    getAllCategory()
  }, [])

  const getYouTubeId = (url) => {
    try {
      const parsedUrl = new URL(url)
      if (parsedUrl.hostname === 'youtu.be') {
        return parsedUrl.pathname.slice(1)
      }
      if (parsedUrl.searchParams.has('v')) {
        return parsedUrl.searchParams.get('v')
      }
      if (parsedUrl.pathname.includes('/embed/')) {
        return parsedUrl.pathname.split('/embed/')[1]
      }
    } catch (e) {
      return null
    }
    return null
  }

  let loginInfo = null

  try {
    const storedLogin = secureLocalStorage.getItem('logininfo')

    if (storedLogin) {
      loginInfo = typeof storedLogin === 'string' ? JSON.parse(storedLogin) : storedLogin
    }
  } catch (error) {
    console.error('Invalid logininfo in storage', error)
  }

  const author = loginInfo?.user?.id

  const saveNews = async (data) => {
    if (loading) return

    setLoading(true)

    if (data.type === '3' && !data.scheduledAt) {
      toast.error('Please select schedule date & time')
      setLoading(false)
      return
    }

    const formData = new FormData()
    formData.append('title', data.title)
    formData.append('sub_title', data.subtitle)
    formData.append('video_type', data.videoType)
    formData.append('type', data.type)
    formData.append('author', author)

    formData.append('scheduledAt', data.scheduledAt || '')

    formData.append('categories', JSON.stringify(data.categories))

    if (data.videoType === '1') {
      formData.append('youtube_url', data.youtubeUrl)
    } else if (data.videoType === '2') {
      formData.append('content', JSON.stringify(content))

      if (data.thumbnail?.[0]) formData.append('thumbnail', data.thumbnail[0])
    }

    let endpoint = '/api/news/saveNews'

    // ✅ If auto draft exists then update it
    if (editingNews?._id) {
      endpoint = '/api/news/updateNews'
      formData.append('id', editingNews._id)
    }

    try {
      const res = await fetch(setting.api + endpoint, {
        method: 'POST',
        body: formData,
        headers: {
          Authorization: 'Bearer ' + loginInfo?.token,
          // Authorization: 'Bearer ' + JSON.parse(secureLocalStorage.getItem('logininfo')).token,
        },
      })

      const result = await res.json()
      console.log('News API response:', result)

      if (result.status) {
        // ✅ store draft id
        if (result.data?._id) {
          setEditingNews(result.data)
        }

        secureLocalStorage.removeItem('newsDraft')
        localStorage.removeItem('newsDraft')
        toast.success(
          data.type === '3'
            ? 'News Scheduled Successfully!'
            : data.type === '2'
              ? 'Draft Saved Successfully!'
              : 'News Published Successfully!',
        )
        reset({
          title: '',
          slug: '',
          subtitle: '',
          categories: [],
          videoType: '2',
          type: '2',

          youtubeUrl: '',
          thumbnail: null,
        })
        setEditingNews(null)
        navigate('/PublishedNews')
      } else {
        toast.error(result.message || 'Failed to save news')
      }
    } catch (error) {
      console.error('Error saving news:', error)

      toast.error(error.message || 'Something went wrong while saving news')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="d-flex flex-column flex-lg-row gap-4">
      <CCol lg={8}>
        <CCard className="shadow border-0 rounded-4">
          <CCardHeader className="bg-dark text-white fw-bold px-4 py-3 shadow-sm">
            <h5 className="mb-0">Create News</h5>
          </CCardHeader>

          <CCardBody>
            <CForm onSubmit={handleSubmit(saveNews)}>
              <CRow className="mb-3">
                <CCol md={12}>
                  <CFormInput
                    type="text"
                    label="Title"
                    placeholder="Enter Title"
                    {...register('title')}
                    onChange={(e) => {
                      setValue('title', e.target.value)
                      // setSlugEdited(false)
                    }}
                  />
                  {errors.title && <small className="text-danger">{errors.title.message}</small>}
                </CCol>
              </CRow>

              <CRow className="mb-3">
                {/* <CCol md={6}>
                  <CFormInput
                    type="text"
                    label="Slug"
                    placeholder="Auto Generate"
                    {...register('slug')}
                    onChange={(e) => {
                      setValue('slug', e.target.value)
                      setSlugEdited(true)
                    }}
                  />
                  {errors.slug && <small className="text-danger">{errors.slug.message}</small>}
                </CCol> */}
                <CCol md={12}>
                  <CFormInput
                    type="text"
                    label="Subtitle"
                    placeholder="Enter SubTitle"
                    {...register('subtitle')}
                  />
                  {errors.subtitle && (
                    <small className="text-danger">{errors.subtitle.message}</small>
                  )}
                </CCol>
              </CRow>

              <CRow>
                <CCol md={12}>
                  <p className="mb-2 ">Select Categories</p>
                  <CDropdown>
                    <CDropdownToggle color="secondary">
                      {formDataValues.categories.length > 0
                        ? categoriesList
                          .filter((cat) => formDataValues.categories.includes(cat._id))
                          .map((cat) => cat.name)
                          .join(', ')
                        : 'Select Categories'}
                    </CDropdownToggle>
                    <CDropdownMenu>
                      {categoriesList.map((cat) => {
                        const isSelected = formDataValues.categories.includes(cat._id)
                        return (
                          <CDropdownItem key={cat._id}>
                            <CFormCheck
                              id={`cat-${cat._id}`}
                              label={cat.name}
                              checked={isSelected}
                              onChange={() => toggleCategory(cat._id)}
                            />
                          </CDropdownItem>
                        )
                      })}
                    </CDropdownMenu>
                  </CDropdown>
                </CCol>
              </CRow>

              <CRow className="mb-3 mt-2">
                {/* <CCol md={6}>
                  <CFormSelect
                    label="Type"
                    {...register('type')}
                    value={formDataValues.type}
                    onChange={(e) => setValue('type', e.target.value)}
                  >
                    <option value="">Select Type</option>
                    <option value="1">Published</option>
                    <option value="2">Draft</option>
                  </CFormSelect>
                  {errors.type && <small className="text-danger">{errors.type.message}</small>}
                </CCol> */}

                <CCol md={6}>
                  <CFormSelect
                    label="News Type"
                    {...register('videoType')}
                    value={formDataValues.videoType}
                    onChange={(e) => setValue('videoType', e.target.value)}
                  >
                    <option value="">Select Type</option>
                    <option value="1">Video</option>
                    <option value="2">Text</option>
                  </CFormSelect>
                  {errors.videoType && (
                    <small className="text-danger">{errors.videoType.message}</small>
                  )}
                </CCol>

                <CCol md={6}>
                  <CFormInput
                    type="datetime-local"
                    label="Schedule Publish"
                    {...register('scheduledAt')}
                  />
                </CCol>
              </CRow>

              {formDataValues.videoType === '1' && (
                <CFormInput
                  type="url"
                  label="YouTube URL"
                  {...register('youtubeUrl')}
                  placeholder="https://youtube.com/..."
                />
              )}

              {formDataValues.videoType === '2' && (
                <>
                  <CCol md={12} className="mb-2">
                    {formDataValues.videoType === '2' && (
                      <>
                        <div
                          style={{
                            width: '100%',
                            height: '250px',
                            margin: '0 auto',

                            padding: '10px',
                            borderRadius: '8px',
                            overflowY: 'auto',
                          }}
                        >
                          <label className="fw-semibold mb-2">Description</label>
                          <EditorJSComponent data={content} onChange={setContent} />
                        </div>

                        <CCol md={12} className="mb-3">
                          <CFormInput
                            type="file"
                            label="Thumbnail"
                            accept="image/*"
                            {...register('thumbnail')}
                          />

                          {errors.thumbnail && (
                            <small className="text-danger">{errors.thumbnail.message}</small>
                          )}
                        </CCol>
                      </>
                    )}
                  </CCol>
                </>
              )}

              {draftSaved && (
                <div className="alert alert-success py-2 mt-3">✅ Draft Auto Saved</div>
              )}

              <div className="d-flex justify-content-end mt-4">
                {/* <CButton
                  color="primary"
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setValue('type', '1')
                    handleSubmit(saveNews)()
                  }}
                >
                  {loading ? 'Saving...' : 'Publish'}
                </CButton> */}

                <div className="d-flex gap-2 justify-content-end">
                  {/* <CButton
                    color="warning"
                    type="button"
                    onClick={() => {
                      setValue('type', '2')
                      handleSubmit(saveNews)()
                    }}
                  >
                    Save Draft
                  </CButton> */}

                  <CButton
                    color="warning"
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setValue('type', '2')
                      handleSubmit(saveNews)()
                    }}
                  >
                    {loading ? 'Saving...' : 'Save Draft'}
                  </CButton>
                  <CButton
                    color="info"
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setValue('type', '3')
                      handleSubmit(saveNews)()
                    }}
                  >
                    {loading ? 'Scheduling...' : 'Schedule'}
                  </CButton>

                  <CButton
                    color="primary"
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setValue('type', '1')
                      handleSubmit(saveNews)()
                    }}
                  >
                    {loading ? 'Publishing...' : 'Publish Now'}
                  </CButton>
                </div>
              </div>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>

      <CCol lg={4}>
        <CCard className="shadow border-0 rounded-4 text-dark">
          <CCardHeader className="bg-dark text-white fw-bold px-4 py-3 shadow-sm">
            <h5 className="mb-0">Live Preview</h5>
          </CCardHeader>

          <CCardBody>
            {formDataValues.title && (
              <p>
                <strong>Title:</strong> {formDataValues.title}
              </p>
            )}
            {formDataValues.categories?.length > 0 && (
              <p>
                <strong>Categories:</strong>{' '}
                {categoriesList
                  .filter((cat) => formDataValues.categories.includes(cat._id))
                  .map((cat) => cat.name)
                  .join(', ')}
              </p>
            )}

            {formDataValues.videoType === '1' &&
              formDataValues.youtubeUrl &&
              (() => {
                const videoId = getYouTubeId(formDataValues.youtubeUrl)
                return videoId ? (
                  <iframe
                    width="100%"
                    height="250"
                    className="rounded mb-3"
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title="YouTube Preview"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <p className="text-danger">Invalid YouTube URL</p>
                )
              })()}

            {formDataValues.videoType === '2' && formDataValues.videoFile?.[0] && (
              <video width="100%" height="auto" className="rounded" controls>
                <source src={videoPreview} />
                {/* <source src={URL.createObjectURL(formDataValues.videoFile[0])} /> */}
              </video>
            )}

            {formDataValues.videoType === '2' && formDataValues.thumbnail?.[0] && (
              <div className="mt-3">
                <strong>Thumbnail:</strong>
                <img
                  src={thumbnailPreview}
                  alt="Thumbnail"
                  className="img-fluid rounded mt-2"
                  style={{ maxHeight: '150px', objectFit: 'cover' }}
                />
              </div>
            )}
          </CCardBody>
        </CCard>
      </CCol>
    </div>
  )
}

export default News
