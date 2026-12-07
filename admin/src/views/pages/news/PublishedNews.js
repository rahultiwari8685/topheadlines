import React, { useEffect, useState } from 'react'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CFormInput,
  CFormLabel,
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
  const [newsList, setNewsList] = useState([])
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [userList, setUserList] = useState([])


  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(false)

  const [totalPages, setTotalPages] = useState(0)
  const [totalNews, setTotalNews] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)

  const itemsPerPage = 30

  const getPublishedDate = (news) => {
    return news.publishedAt || news.createdAt;
  };

  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedAuthor, setSelectedAuthor] = useState('')

  const [categoryList, setCategoryList] = useState([])


  useEffect(() => {
    const controller = new AbortController()

    const fetchNews = async () => {
      try {
        setLoading(true)

        const loginInfo = JSON.parse(
          secureLocalStorage.getItem('logininfo')
        )

        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(itemsPerPage),
          listOnly: 'true',
          recentMonths: '3',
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
          `${setting.api}/api/news/getAllTextNews?${params.toString()}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${loginInfo.token}`,
            },
            signal: controller.signal,
          }
        )

        const data = await res.json()

        if (controller.signal.aborted) return

        if (!res.ok || !data.status) {
          throw new Error(
            data.message || 'Unable to fetch news'
          )
        }

        setNewsList(data.data || [])
        setTotalNews(data.total || 0)
        setTotalPages(data.totalPages || 0)

        if (
          currentPage > Math.max(1, data.totalPages || 0)
        ) {
          setCurrentPage(
            Math.max(1, data.totalPages || 0)
          )
        }

      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching news:', error)
          toast.error('Unable to fetch news')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    // Debounce search and filter requests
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

  const fetchCategories = async () => {
    const res = await fetch(setting.api + '/api/categories/getAllCategory')
    const data = await res.json()

    if (data.success) {
      setCategoryList(data.data)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const allUserList = async () => {
    await fetch(setting.api + '/api/users/getAllUser', {
      method: 'GET',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + JSON.parse(secureLocalStorage.getItem('logininfo')).token,
      },
    })
      .then((response) => response.json())
      .then((u) => {
        if (u.status == false) {
          // secureLocalStorage.clear();
          navigate('/login')
        } else {
          setUserList(u.data)
        }
      })
  }

  useEffect(() => {
    allUserList()
  }, [])

  const getUserName = (id) => {
    console.log(id)
    const user = userList.find((c) => String(c.id) === String(id))
    return user ? user.name : 'N/A'
  }

  const handleEdit = (news) => {
    navigate(`/UpdateNews/${news._id}`)
  }

  function handleDelete(id) {
    const ans = window.confirm('Are you sure you want to delete this news?')
    console.log(ans)

    if (ans == true) {
      deleteNews(id)
    }
  }

  // const deleteNews = async (id) => {
  //   try {
  //     const response = await fetch(`${setting.api}/api/news/deleteNews/${id}`, {
  //       method: 'DELETE',
  //     })

  //     const data = await response.json()

  //     if (data.status === true) {
  //       setNewsList((prev) => prev.filter((item) => item._id !== id))

  //       toast.success('News deleted successfully')
  //     } else {
  //       toast.error(data.message || 'Delete failed')
  //     }
  //   } catch (error) {
  //     console.error('Delete Error:', error)

  //     toast.error('Something went wrong')
  //   }
  // }

  // useEffect(() => {
  //   setCurrentPage(1)
  // }, [searchText, selectedAuthor, selectedCategory, fromDate, toDate])

  // const filteredNews = newsList.filter((news) => {
  //   const titleMatch = news.title?.toLowerCase().includes(searchText.toLowerCase())

  //   const authorMatch = !selectedAuthor || news.author?._id === selectedAuthor

  //   const categoryMatch =
  //     !selectedCategory || news.categories?.some((cat) => cat._id === selectedCategory)

  //   const newsDate = new Date(getPublishedDate(news));

  //   const fromMatch = !fromDate || newsDate >= new Date(fromDate)

  //   const toMatch = !toDate || newsDate <= new Date(new Date(toDate).setHours(23, 59, 59))

  //   return titleMatch && authorMatch && categoryMatch && fromMatch && toMatch
  // })

  const deleteNews = async (id) => {
    try {
      const loginInfo = JSON.parse(
        secureLocalStorage.getItem('logininfo')
      )

      const response = await fetch(
        `${setting.api}/api/news/deleteNews/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${loginInfo.token}`,
          },
        }
      )

      const data = await response.json()

      if (response.ok && data.status === true) {
        toast.success('News deleted successfully')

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

  const paginatedItems = newsList

  return (
    <CCard className="shadow-sm border-0 rounded-4">
      <CCardHeader className="bg-dark text-white fw-bold px-4 py-3 shadow-sm">
        <div className="d-flex justify-content-between align-items-center">
          <h5 className="mb-0">
            <i className="bi bi-play-circle-fill me-2 text-danger"></i>
            Published News ({totalNews})
          </h5>
        </div>
      </CCardHeader>

      <CCardBody>
        <CForm className="mb-4">
          <CRow className="g-3">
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

            <CCol md={3}>
              <select
                className="form-select"
                value={selectedCategory}
             onChange={(e) => {
  setCurrentPage(1)
  setSelectedCategory(e.target.value)
}}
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
        onChange={(e) => {
  setCurrentPage(1)
  setSelectedAuthor(e.target.value)
}}
              >
                <option value="">All Authors</option>

                {userList.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </CCol>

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

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : (
          <>
            <CTable align="middle" hover responsive bordered>
              <CTableHead color="light">
                <CTableRow>
                  <CTableHeaderCell scope="col">#</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Title</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Category</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Author</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Published At</CTableHeaderCell>
                  <CTableHeaderCell scope="col">Action</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {paginatedItems.map((news, index) => {
                  const actualIndex = (currentPage - 1) * itemsPerPage + index
                  return (
                    <CTableRow key={news._id}>
                      <CTableDataCell>{actualIndex + 1}</CTableDataCell>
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
                      {/* <CTableDataCell>{news.title}</CTableDataCell> */}

                      <CTableDataCell>
                        {news.categories && news.categories.length > 0
                          ? news.categories.map((cat) => cat.name).join(', ')
                          : '-'}
                      </CTableDataCell>

                      <CTableDataCell> {news.author?.name || 'N/A'}</CTableDataCell>

                      <CTableDataCell>
                        {getPublishedDate(news)
                          ? new Date(getPublishedDate(news)).toLocaleString('en-IN', {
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
                          onClick={() => handleDelete(news._id)}
                        >
                          <CIcon icon={cilTrash} /> Delete
                        </CButton>
                      </CTableDataCell>
                    </CTableRow>
                  )
                })}
              </CTableBody>
            </CTable>

            <div className="d-flex justify-content-center mt-4">
              <CPagination align="center">
                {/* Previous Button */}
                <CPaginationItem
                  disabled={currentPage <= 1 || loading}
                  onClick={() => {
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }}
                >
                  Previous
                </CPaginationItem>

                {/* Dynamic Page Numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (page) =>
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 2 && page <= currentPage + 2),
                  )
                  .map((page, idx, arr) => (
                    <React.Fragment key={page}>
                      {idx > 0 && page - arr[idx - 1] > 1 && (
                        <CPaginationItem disabled>...</CPaginationItem>
                      )}

                      <CPaginationItem
                        active={currentPage === page}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </CPaginationItem>
                    </React.Fragment>
                  ))}

                {/* Next Button */}
                <CPaginationItem
                  disabled={
                    currentPage >= totalPages ||
                    totalPages === 0 ||
                    loading
                  }
                  onClick={() => {
                    setCurrentPage((prev) =>
                      Math.min(totalPages, prev + 1)
                    )
                  }}
                >
                  Next
                </CPaginationItem>
              </CPagination>
            </div>
          </>
        )}
      </CCardBody>
    </CCard>
  )
}

export default PublishedNews
