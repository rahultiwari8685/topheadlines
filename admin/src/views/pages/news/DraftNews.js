import React, { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CFormInput,
  CForm,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
  CButton,
  CPagination,
  CPaginationItem,
} from '@coreui/react'

import { cilTrash, cilPencil } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import setting from '../../../setting.json'
import secureLocalStorage from 'react-secure-storage'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const ITEMS_PER_PAGE = 30

const getToken = () => {
  try {
    const stored = secureLocalStorage.getItem('logininfo')

    const loginInfo =
      typeof stored === 'string'
        ? JSON.parse(stored)
        : stored

    return loginInfo?.token || ''
  } catch {
    return ''
  }
}

const DraftNews = () => {
  const navigate = useNavigate()

  const [newsList, setNewsList] = useState([])
  const [totalNews, setTotalNews] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const [deletingId, setDeletingId] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const [searchText, setSearchText] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')

  const [categoryList, setCategoryList] = useState([])
  const [userList, setUserList] = useState([])

  const totalPages = Math.max(
    1,
    Math.min(10000, Math.ceil(totalNews / ITEMS_PER_PAGE)),
  )

  const changeFilter = (setter, value) => {
    setCurrentPage(1)
    setter(value)
  }

  // Fetch only the selected page.
  useEffect(() => {
    const controller = new AbortController()

    setLoading(true)
    setErrorMessage('')

    const fetchNews = async () => {
      try {
        const token = getToken()

        if (!token) {
          throw new Error('Please log in again')
        }

        if (fromDate && toDate && fromDate > toDate) {
          throw new Error('Invalid date range')
        }

        const params = new URLSearchParams({
          draftOnly: 'true',
          page: String(currentPage),
          limit: String(ITEMS_PER_PAGE),
        })

        if (searchText.trim()) {
          params.set('search', searchText.trim())
        }

        if (selectedAuthor) {
          params.set('author', selectedAuthor)
        }

        if (selectedCategory) {
          params.set('category', selectedCategory)
        }

        if (fromDate) {
          params.set('fromDate', fromDate)
        }

        if (toDate) {
          params.set('toDate', toDate)
        }

        const res = await fetch(
          `${setting.api}/api/news/getAllNews?${params.toString()}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: 'no-store',
            signal: controller.signal,
          },
        )

        const data = await res.json()

        if (controller.signal.aborted) return

        if (res.status === 401) {
          throw new Error('Session expired. Please log in again.')
        }

        if (res.status === 403) {
          throw new Error('Draft access denied')
        }

        if (!res.ok || data.status !== true) {
          throw new Error(data.message || 'Unable to fetch drafts')
        }

        const drafts = Array.isArray(data.data)
          ? data.data
          : []

        if (drafts.some((item) => Number(item.type) !== 2)) {
          throw new Error('Backend draft filter is not active')
        }

        const total = Number(data.total)

        if (!Number.isSafeInteger(total) || total < 0) {
          throw new Error('Invalid pagination response')
        }

        setTotalNews(total)

        const lastPage = Math.max(
          1,
          Math.min(10000, Math.ceil(total / ITEMS_PER_PAGE)),
        )

        if (currentPage > lastPage) {
          setNewsList([])
          setCurrentPage(lastPage)
          return
        }

        setNewsList(drafts)

      } catch (error) {
        if (
          controller.signal.aborted ||
          error.name === 'AbortError'
        ) {
          return
        }

        setNewsList([])
        setTotalNews(0)
        setErrorMessage(error.message || 'Failed to fetch drafts')

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    const timer = setTimeout(fetchNews, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }

  }, [
    currentPage,
    searchText,
    selectedAuthor,
    selectedCategory,
    fromDate,
    toDate,
    refreshVersion,
  ])

  // Load categories and authors once.
  useEffect(() => {
    const controller = new AbortController()

    const fetchCategories = async () => {
      try {
        const res = await fetch(
          `${setting.api}/api/categories/getAllCategory`,
          {
            signal: controller.signal,
          },
        )

        const data = await res.json()

        if (
          !controller.signal.aborted &&
          res.ok &&
          Array.isArray(data.data)
        ) {
          setCategoryList(data.data)
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error)
        }
      }
    }

    const fetchAuthors = async () => {
      try {
        const token = getToken()

        if (!token) return

        const res = await fetch(
          `${setting.api}/api/users/getAllUser`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          },
        )

        const data = await res.json()

        if (
          !controller.signal.aborted &&
          res.ok &&
          Array.isArray(data.data)
        ) {
          setUserList(data.data)
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error)
        }
      }
    }

    fetchCategories()
    fetchAuthors()

    return () => controller.abort()
  }, [])

  const handleEdit = (news) => {
    navigate(`/UpdateNews/${news._id}`)
  }

  const handleDelete = async (id) => {
    if (deletingId) return

    if (!window.confirm('Are you sure you want to delete this draft?')) {
      return
    }

    try {
      setDeletingId(id)

      const token = getToken()

      if (!token) {
        throw new Error('Please log in again')
      }

      const res = await fetch(
        `${setting.api}/api/news/deleteNews/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )

      const data = await res.json()

      if (!res.ok || data.status !== true) {
        throw new Error(data.message || 'Delete failed')
      }

      toast.success('Draft deleted successfully')

      // Refresh the selected page, not the browser.
      setRefreshVersion((prev) => prev + 1)

    } catch (error) {
      toast.error(error.message || 'Something went wrong')
    } finally {
      setDeletingId(null)
    }
  }

  const visiblePages = [
    ...new Set([
      1,
      currentPage - 2,
      currentPage - 1,
      currentPage,
      currentPage + 1,
      currentPage + 2,
      totalPages,
    ]),
  ]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b)

  return (
    <CCard className="shadow-sm border-0 rounded-4">

      <CCardHeader className="bg-dark text-white fw-bold px-4 py-3">
        <h5 className="mb-0">
          <i className="bi bi-file-earmark-text-fill me-2 text-warning" />
          Draft News ({totalNews})
        </h5>
      </CCardHeader>

      <CCardBody>
        <CForm
          className="mb-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <CRow className="g-3">

            <CCol md={3}>
              <CFormInput
                type="date"
                value={fromDate}
                onChange={(e) =>
                  changeFilter(setFromDate, e.target.value)
                }
              />
            </CCol>

            <CCol md={3}>
              <CFormInput
                type="date"
                value={toDate}
                onChange={(e) =>
                  changeFilter(setToDate, e.target.value)
                }
              />
            </CCol>

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) =>
                  changeFilter(setSelectedCategory, e.target.value)
                }
              >
                <option value="">All Categories</option>

                {categoryList.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </CCol>

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedAuthor}
                onChange={(e) =>
                  changeFilter(setSelectedAuthor, e.target.value)
                }
              >
                <option value="">All Authors</option>

                {userList.map((user) => (
                  <option
                    key={user._id || user.id}
                    value={user._id || user.id}
                  >
                    {user.name}
                  </option>
                ))}
              </select>
            </CCol>

            <CCol md={12}>
              <CFormInput
                placeholder="Search by Title"
                value={searchText}
                onChange={(e) =>
                  changeFilter(setSearchText, e.target.value)
                }
              />
            </CCol>

          </CRow>
        </CForm>

        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            />
          </div>
        ) : errorMessage ? (
          <div className="alert alert-warning">
            {errorMessage}

            <CButton
              size="sm"
              color="secondary"
              className="ms-3"
              onClick={() =>
                setRefreshVersion((prev) => prev + 1)
              }
            >
              Retry
            </CButton>
          </div>
        ) : (
          <>
            <CTable align="middle" hover responsive bordered>

              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>Title</CTableHeaderCell>
                  <CTableHeaderCell>Category</CTableHeaderCell>
                  <CTableHeaderCell>Author</CTableHeaderCell>
                  <CTableHeaderCell>Created At</CTableHeaderCell>
                  <CTableHeaderCell>Action</CTableHeaderCell>
                </CTableRow>
              </CTableHead>

              <CTableBody>
                {newsList.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell
                      colSpan={6}
                      className="text-center py-4"
                    >
                      No drafts found
                    </CTableDataCell>
                  </CTableRow>
                ) : (
                  newsList.map((news, index) => (
                    <CTableRow key={news._id}>

                      <CTableDataCell>
                        {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </CTableDataCell>

                      <CTableDataCell>
                        {news.title}
                      </CTableDataCell>

                      <CTableDataCell>
                        {news.categories?.length
                          ? news.categories
                              .map((cat) => cat.name)
                              .join(', ')
                          : '-'}
                      </CTableDataCell>

                      <CTableDataCell>
                        {news.author?.name || 'N/A'}
                      </CTableDataCell>

                      <CTableDataCell>
                        {new Date(news.createdAt).toLocaleString(
                          'en-IN',
                          {
                            timeZone: 'Asia/Kolkata',
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          },
                        )}
                      </CTableDataCell>

                      <CTableDataCell>
                        <CButton
                          size="sm"
                          color="primary"
                          className="rounded-pill px-3 me-2"
                          onClick={() => handleEdit(news)}
                        >
                          <CIcon icon={cilPencil} /> Edit
                        </CButton>

                        <CButton
                          size="sm"
                          color="danger"
                          className="rounded-pill px-3"
                          disabled={Boolean(deletingId)}
                          onClick={() => handleDelete(news._id)}
                        >
                          <CIcon icon={cilTrash} /> Delete
                        </CButton>
                      </CTableDataCell>

                    </CTableRow>
                  ))
                )}
              </CTableBody>
            </CTable>

            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <CPagination align="center">

                  <CPaginationItem
                    disabled={currentPage <= 1}
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                  >
                    Previous
                  </CPaginationItem>

                  {visiblePages.map((page, index) => (
                    <React.Fragment key={page}>

                      {index > 0 &&
                        page - visiblePages[index - 1] > 1 && (
                          <CPaginationItem disabled>
                            ...
                          </CPaginationItem>
                        )}

                      <CPaginationItem
                        active={currentPage === page}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </CPaginationItem>

                    </React.Fragment>
                  ))}

                  <CPaginationItem
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(totalPages, prev + 1),
                      )
                    }
                  >
                    Next
                  </CPaginationItem>

                </CPagination>
              </div>
            )}
          </>
        )}
      </CCardBody>
    </CCard>
  )
}

export default DraftNews