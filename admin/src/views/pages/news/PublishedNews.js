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

const PublishedNews = () => {
  const navigate = useNavigate()

  const [newsList, setNewsList] = useState([])
  const [userList, setUserList] = useState([])
  const [categoryList, setCategoryList] = useState([])

  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [totalPages, setTotalPages] = useState(0)
  const [totalNews, setTotalNews] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)

  const [searchText, setSearchText] = useState('')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')

  const itemsPerPage = 30

  const getPublishedDate = (news) => {
    return news.publishedAt || news.createdAt
  }

  // ================= FETCH PUBLISHED NEWS =================

  useEffect(() => {
    const controller = new AbortController()

    const fetchNews = async () => {
      try {
        setLoading(true)

        const storedLogin = secureLocalStorage.getItem('logininfo')

        const loginInfo =
          typeof storedLogin === 'string'
            ? JSON.parse(storedLogin)
            : storedLogin

        if (!loginInfo?.token) {
          toast.error('Please log in again')
          return
        }

        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(itemsPerPage),
          listOnly: 'true',
        })

        // Search all published news, without any month restriction.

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
          `${setting.api}/api/news/getAllTextNews?${params.toString()}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${loginInfo.token}`,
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

        if (!res.ok || !data.status) {
          throw new Error(
            data.message || 'Unable to fetch news',
          )
        }

        setNewsList(
          Array.isArray(data.data) ? data.data : [],
        )

        setTotalNews(data.total || 0)
        setTotalPages(data.totalPages || 0)

        if (
          currentPage > Math.max(1, data.totalPages || 0)
        ) {
          setCurrentPage(
            Math.max(1, data.totalPages || 0),
          )
        }
      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          console.error('Error fetching news:', error)
          toast.error(error.message || 'Unable to fetch news')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    const timeout = setTimeout(fetchNews, 400)

    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [
    currentPage,
    searchText,
    selectedAuthor,
    selectedCategory,
    fromDate,
    toDate,
    refreshKey,
  ])

  // ================= FETCH CATEGORIES =================

  const fetchCategories = async () => {
    try {
      const res = await fetch(
        `${setting.api}/api/categories/getAllCategory`,
      )

      const data = await res.json()

      if (res.ok && Array.isArray(data.data)) {
        setCategoryList(data.data)
      }
    } catch (error) {
      console.error('Category error:', error)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  // ================= FETCH AUTHORS =================

  const allUserList = async () => {
    try {
      const storedLogin = secureLocalStorage.getItem('logininfo')

      const loginInfo =
        typeof storedLogin === 'string'
          ? JSON.parse(storedLogin)
          : storedLogin

      if (!loginInfo?.token) return

      const res = await fetch(
        `${setting.api}/api/users/getAllUser`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${loginInfo.token}`,
          },
        },
      )

      const data = await res.json()

      if (res.status === 401) {
        navigate('/login')
        return
      }

      if (res.ok && Array.isArray(data.data)) {
        setUserList(data.data)
      }
    } catch (error) {
      console.error('Author error:', error)
    }
  }

  useEffect(() => {
    allUserList()
  }, [])

  // ================= EDIT NEWS =================

  const handleEdit = (news) => {
    navigate(`/UpdateNews/${news._id}`)
  }

  // ================= DELETE NEWS =================

  const handleDelete = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this news?',
    )

    if (confirmed) {
      deleteNews(id)
    }
  }

  const deleteNews = async (id) => {
    try {
      const storedLogin = secureLocalStorage.getItem('logininfo')

      const loginInfo =
        typeof storedLogin === 'string'
          ? JSON.parse(storedLogin)
          : storedLogin

      if (!loginInfo?.token) {
        toast.error('Please log in again')
        return
      }

      const response = await fetch(
        `${setting.api}/api/news/deleteNews/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${loginInfo.token}`,
          },
        },
      )

      const data = await response.json()

      if (response.ok && data.status === true) {
        toast.success('News deleted successfully')

        // Refresh the current list without reloading the browser.
        if (newsList.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1)
        } else {
          setRefreshKey((prev) => prev + 1)
        }
      } else {
        toast.error(data.message || 'Delete failed')
      }
    } catch (error) {
      console.error('Delete Error:', error)
      toast.error('Something went wrong')
    }
  }

  // ================= PAGINATION =================

  const paginatedItems = newsList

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

      {/* HEADER */}

      <CCardHeader className="bg-dark text-white fw-bold px-4 py-3 shadow-sm">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-play-circle-fill me-2 text-danger" />
            Published News ({totalNews})
          </h5>
        </div>
      </CCardHeader>

      <CCardBody>

        {/* FILTERS */}

        <CForm
          className="mb-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <CRow className="g-3">

            {/* FROM DATE */}

            <CCol md={3}>
              <CFormInput
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setCurrentPage(1)
                  setFromDate(e.target.value)
                }}
              />
            </CCol>

            {/* TO DATE */}

            <CCol md={3}>
              <CFormInput
                type="date"
                value={toDate}
                onChange={(e) => {
                  setCurrentPage(1)
                  setToDate(e.target.value)
                }}
              />
            </CCol>

            {/* CATEGORY */}

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => {
                  setCurrentPage(1)
                  setSelectedCategory(e.target.value)
                }}
              >
                <option value="">
                  All Categories
                </option>

                {categoryList.map((cat) => (
                  <option
                    key={cat._id}
                    value={cat._id}
                  >
                    {cat.name}
                  </option>
                ))}
              </select>
            </CCol>

            {/* AUTHOR */}

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedAuthor}
                onChange={(e) => {
                  setCurrentPage(1)
                  setSelectedAuthor(e.target.value)
                }}
              >
                <option value="">
                  All Authors
                </option>

                {userList.map((user) => (
                  <option
                    key={user._id}
                    value={user._id}
                  >
                    {user.name}
                  </option>
                ))}
              </select>
            </CCol>

            {/* SEARCH */}

            <CCol md={12}>
              <CFormInput
                placeholder="Search by Title"
                value={searchText}
                onChange={(e) => {
                  setCurrentPage(1)
                  setSearchText(e.target.value)
                }}
              />
            </CCol>

          </CRow>
        </CForm>

        {/* LOADING */}

        {loading ? (
          <div className="text-center py-5">
            <div
              className="spinner-border text-primary"
              role="status"
            />
          </div>
        ) : (
          <>
            {/* NEWS TABLE */}

            <CTable align="middle" hover responsive bordered>

              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>Title</CTableHeaderCell>
                  <CTableHeaderCell>Category</CTableHeaderCell>
                  <CTableHeaderCell>Author</CTableHeaderCell>
                  <CTableHeaderCell>Published At</CTableHeaderCell>
                  <CTableHeaderCell>Action</CTableHeaderCell>
                </CTableRow>
              </CTableHead>

              <CTableBody>

                {paginatedItems.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell
                      colSpan={6}
                      className="text-center py-4"
                    >
                      No published news found
                    </CTableDataCell>
                  </CTableRow>
                ) : (
                  paginatedItems.map((news, index) => {
                    const actualIndex =
                      (currentPage - 1) * itemsPerPage + index

                    return (
                      <CTableRow key={news._id}>

                        <CTableDataCell>
                          {actualIndex + 1}
                        </CTableDataCell>

                        <CTableDataCell>
                          <a
                            href={`https://topheadlinesnews.com/${news.categories?.[0]?.slug}/${news.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              textDecoration: 'none',
                              color: '#0d6efd',
                              fontWeight: '500',
                              cursor: 'pointer',
                            }}
                          >
                            {news.title}
                          </a>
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
                          {getPublishedDate(news)
                            ? new Date(
                                getPublishedDate(news),
                              ).toLocaleString('en-IN', {
                                timeZone: 'Asia/Kolkata',
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: true,
                              })
                            : '-'}
                        </CTableDataCell>

                        <CTableDataCell>

                          <CButton
                            size="sm"
                            color="primary"
                            className="rounded-pill px-3 shadow-sm fw-semibold"
                            onClick={() => handleEdit(news)}
                          >
                            <CIcon icon={cilPencil} /> Edit
                          </CButton>{' '}

                          <CButton
                            size="sm"
                            color="danger"
                            className="rounded-pill px-3 shadow-sm fw-semibold"
                            onClick={() =>
                              handleDelete(news._id)
                            }
                          >
                            <CIcon icon={cilTrash} /> Delete
                          </CButton>

                        </CTableDataCell>

                      </CTableRow>
                    )
                  })
                )}

              </CTableBody>

            </CTable>

            {/* PAGINATION SUMMARY */}

            {totalNews > 0 && (
              <div className="text-center text-muted mt-3">
                Showing{' '}
                {(currentPage - 1) * itemsPerPage + 1}
                {' - '}
                {Math.min(
                  (currentPage - 1) * itemsPerPage +
                    newsList.length,
                  totalNews,
                )}
                {' of '}
                {totalNews} published articles
              </div>
            )}

            {/* PAGINATION BUTTONS */}

            {totalPages > 1 && (
              <div className="d-flex justify-content-center mt-4">

                <CPagination align="center">

                  <CPaginationItem
                    disabled={currentPage <= 1 || loading}
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.max(1, prev - 1),
                      )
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
                    disabled={
                      currentPage >= totalPages || loading
                    }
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

export default PublishedNews