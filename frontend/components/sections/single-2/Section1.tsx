// "use client";

// import Link from "next/link";
// import { useEffect, useState } from "react";
// import setting from "../../../setting.json";

// type Props = {
//   slug: string;
//   category: string;
// };

// export default function Section1({ slug, category }: Props) {
//   const [news, setNews] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   const getYouTubeId = (url: string) => {
//     const regExp = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/;
//     const match = url?.match(regExp);
//     return match ? match[1] : "";
//   };

//   useEffect(() => {
//     if (!slug) return;

//     setLoading(true);

//     fetch(`${setting.api}/api/news/slug/${slug}`)
//       .then((res) => res.json())
//       .then((res) => {
//         if (res.status) {
//           setNews(res.data);
//         } else {
//           setNews(null);
//         }
//       })
//       .catch((err) => {
//         console.error("API Error:", err);
//         setNews(null);
//       })
//       .finally(() => setLoading(false));
//   }, [slug]);

//   if (loading) {
//     return <div className="text-center mt-5">Loading...</div>;
//   }

//   if (!news) {
//     return <div className="text-center mt-5">News not found</div>;
//   }

//   const videoId = getYouTubeId(news.youtubeUrl);

//   const currentUrl = typeof window !== "undefined" ? window.location.href : "";

//   return (
//     <section className="sec-1-news pb-70 overflow-hidden mt-10">
//       <div className="container">
//         <div className="row py-4">
//           <div className="col-lg-6 pe-lg-5">
//             {/* <nav>
//               <ul className="breadcrumb d-flex gap-2">
//                 <li>
//                   <Link href="/">Home</Link>
//                 </li>
//               </ul>
//             </nav> */}

//             <h2>{news.title}</h2>

//             <p>{new Date(news.createdAt).toDateString()}</p>

//             <div className="d-flex align-items-center gap-2">
//               <img
//                 src={
//                   news.author?.profileImage
//                     ? `${setting.api}/uploads/images/${news.author.profileImage}`
//                     : "/assets/imgs/template/author/author-1.png"
//                 }
//                 width={40}
//                 height={40}
//                 style={{
//                   borderRadius: "50%",
//                   objectFit: "cover",
//                 }}
//                 alt={news.author?.name || "author"}
//               />

//               <Link href={`/page-author/${news.author?._id}`}>
//                 <span className="cursor-pointer hover:text-red-500">
//                   {news.author?.name || "Admin"}
//                 </span>
//               </Link>

//               <div className="d-flex align-items-center gap-2 ms-3">
//                 <a
//                   href={`https://wa.me/?text=${encodeURIComponent(
//                     `${news.title}\n${currentUrl}`,
//                   )}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="btn btn-dark btn-sm"
//                 >
//                   <i className="ri-whatsapp-line"></i>
//                 </a>

//                 <a
//                   href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
//                     currentUrl,
//                   )}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="btn btn-dark btn-sm"
//                 >
//                   <i className="ri-facebook-fill"></i>
//                 </a>
//                 <a
//                   href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
//                     news.title,
//                   )}&url=${encodeURIComponent(currentUrl)}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="btn btn-dark btn-sm"
//                 >
//                   <i className="ri-twitter-x-line"></i>
//                 </a>

//                 <a
//                   href={`https://t.me/share/url?url=${encodeURIComponent(
//                     currentUrl,
//                   )}&text=${encodeURIComponent(news.title)}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="btn btn-dark btn-sm"
//                 >
//                   <i className="ri-telegram-line"></i>
//                 </a>

//                 <a
//                   href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
//                     currentUrl,
//                   )}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="btn btn-dark btn-sm"
//                 >
//                   <i className="ri-linkedin-fill"></i>
//                 </a>

//                 <button
//                   className="btn btn-dark btn-sm"
//                   onClick={() => {
//                     navigator.clipboard.writeText(currentUrl);
//                     alert("Link copied successfully");
//                   }}
//                 >
//                   <i className="ri-file-copy-line"></i>
//                 </button>

//                 {/* Native Share Mobile */}
//                 <button
//                   className="btn btn-dark btn-sm"
//                   onClick={async () => {
//                     if (navigator.share) {
//                       await navigator.share({
//                         title: news.title,
//                         text: news.subtitle,
//                         url: currentUrl,
//                       });
//                     }
//                   }}
//                 >
//                   <i className="ri-share-forward-line"></i>
//                 </button>
//               </div>
//             </div>
//           </div>

//           <div className="col-lg-6 mt-2 mt-lg-0">
//             {news.thumbnail ? (
//               <img
//                 src={
//                   news.thumbnail?.startsWith("http")
//                     ? news.thumbnail
//                     : `${setting.api}/uploads/images/${news.thumbnail}`
//                 }
//                 className="img-fluid"
//                 alt="news"
//                 style={{
//                   width: "100%",
//                   borderRadius: "10px",
//                 }}
//               />
//             ) : videoId ? (
//               <div
//                 style={{
//                   position: "relative",
//                   paddingBottom: "56.25%",
//                   height: 0,
//                 }}
//               >
//                 <iframe
//                   src={`https://www.youtube.com/embed/${videoId}`}
//                   title="YouTube video"
//                   allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
//                   allowFullScreen
//                   style={{
//                     position: "absolute",
//                     top: 0,
//                     left: 0,
//                     width: "100%",
//                     height: "100%",
//                     borderRadius: "10px",
//                   }}
//                 ></iframe>
//               </div>
//             ) : (
//               <img
//                 src="/assets/imgs/page/img-28.png"
//                 className="img-fluid"
//                 alt="default"
//                 style={{ width: "100%", borderRadius: "10px" }}
//               />
//             )}
//           </div>
//         </div>
//       </div>

//       <div className="container mt-4">
//         <div className="col-lg-9 offset-lg-1">
//           <div>
//             {(() => {
//               try {
//                 const parsedContent =
//                   typeof news.content === "string"
//                     ? JSON.parse(news.content)
//                     : news.content;

//                 if (parsedContent?.blocks) {
//                   return parsedContent.blocks.map((block: any, idx: number) => {
//                     switch (block.type) {
//                       case "paragraph":
//                         return (
//                           <p
//                             key={idx}
//                             dangerouslySetInnerHTML={{
//                               __html: block.data.text,
//                             }}
//                           />
//                         );

//                       case "header":
//                         return (
//                           <h2
//                             key={idx}
//                             dangerouslySetInnerHTML={{
//                               __html: block.data.text,
//                             }}
//                           />
//                         );

//                       case "image":
//                         return (
//                           <img
//                             key={idx}
//                             src={block.data.file.url}
//                             className="img-fluid rounded mb-3"
//                             alt=""
//                           />
//                         );

//                       default:
//                         return null;
//                     }
//                   });
//                 }

//                 return (
//                   <div
//                     dangerouslySetInnerHTML={{
//                       __html: news.content || "",
//                     }}
//                   />
//                 );
//               } catch (err) {
//                 return (
//                   <div
//                     dangerouslySetInnerHTML={{
//                       __html: news.content || "",
//                     }}
//                   />
//                 );
//               }
//             })()}
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }


"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import setting from "../../../setting.json";

type Props = {
  slug: string;
  category: string;
};

export default function Section1({ slug, category }: Props) {
  const [news, setNews] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Extract YouTube video ID
  const getYouTubeId = (url: string) => {
    const regExp =
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([^&?/]+)/;

    const match = url?.match(regExp);
    return match ? match[1] : "";
  };

  // Format publication date in Indian timezone
  const formatNewsDate = (date: string) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });
  };

  // Fetch news
  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchNews = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${setting.api}/api/news/slug/${slug}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (result.status) {
          setNews(result.data);
        } else {
          setNews(null);
        }
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("API Error:", error);
          setNews(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchNews();

    return () => controller.abort();
  }, [slug]);

  // Loading
  if (loading) {
    return (
      <div className="article-loading">
        <div className="article-spinner" />
        <p>Loading news...</p>
      </div>
    );
  }

  // News not found
  if (!news) {
    return (
      <div className="article-not-found">
        <h2>News Not Found</h2>
        <p>The news article you are looking for is unavailable.</p>
        <Link href="/">Back to Home</Link>
      </div>
    );
  }

  const videoId = getYouTubeId(news.youtubeUrl || "");

  const currentUrl =
    typeof window !== "undefined" ? window.location.href : "";

  const publishedDate = news.publishedAt || news.createdAt;

  // Parse Editor.js or HTML content
  const renderArticleContent = () => {
    try {
      const parsedContent =
        typeof news.content === "string"
          ? JSON.parse(news.content)
          : news.content;

      if (parsedContent?.blocks) {
        return parsedContent.blocks.map((block: any, idx: number) => {
          switch (block.type) {
            case "paragraph":
              return (
                <p
                  key={idx}
                  dangerouslySetInnerHTML={{
                    __html: block.data.text || "",
                  }}
                />
              );

            case "header": {
              const level = Math.min(
                Math.max(Number(block.data.level) || 2, 2),
                4
              );

              const HeadingTag = `h${level}` as
                | "h2"
                | "h3"
                | "h4";

              return (
                <HeadingTag
                  key={idx}
                  dangerouslySetInnerHTML={{
                    __html: block.data.text || "",
                  }}
                />
              );
            }

            case "image": {
              const imageUrl =
                block.data.file?.url || block.data.url || "";

              if (!imageUrl) return null;

              return (
                <figure key={idx} className="article-figure">
                  <img
                    src={imageUrl}
                    alt={block.data.caption || news.title}
                    loading="lazy"
                  />

                  {block.data.caption && (
                    <figcaption>{block.data.caption}</figcaption>
                  )}
                </figure>
              );
            }

            case "list": {
              const ListTag =
                block.data.style === "ordered" ? "ol" : "ul";

              return (
                <ListTag key={idx}>
                  {(block.data.items || []).map(
                    (item: any, itemIndex: number) => (
                      <li
                        key={itemIndex}
                        dangerouslySetInnerHTML={{
                          __html:
                            typeof item === "string"
                              ? item
                              : item.content || "",
                        }}
                      />
                    )
                  )}
                </ListTag>
              );
            }

            case "quote":
              return (
                <blockquote key={idx}>
                  <p>{block.data.text}</p>
                  {block.data.caption && (
                    <cite>{block.data.caption}</cite>
                  )}
                </blockquote>
              );

            case "delimiter":
              return <hr key={idx} />;

            default:
              return null;
          }
        });
      }

      return (
        <div
          dangerouslySetInnerHTML={{
            __html:
              typeof news.content === "string"
                ? news.content
                : "",
          }}
        />
      );
    } catch (error) {
      return (
        <div
          dangerouslySetInnerHTML={{
            __html: news.content || "",
          }}
        />
      );
    }
  };

  // Social share links
  const shareText = `${news.title}\n${currentUrl}`;

  const shareLinks = [
    {
      name: "WhatsApp",
      icon: "ri-whatsapp-line",
      url: `https://wa.me/?text=${encodeURIComponent(shareText)}`,
    },
    {
      name: "Facebook",
      icon: "ri-facebook-fill",
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        currentUrl
      )}`,
    },
    {
      name: "X",
      icon: "ri-twitter-x-line",
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        news.title
      )}&url=${encodeURIComponent(currentUrl)}`,
    },
    {
      name: "Telegram",
      icon: "ri-telegram-line",
      url: `https://t.me/share/url?url=${encodeURIComponent(
        currentUrl
      )}&text=${encodeURIComponent(news.title)}`,
    },
    {
      name: "LinkedIn",
      icon: "ri-linkedin-fill",
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        currentUrl
      )}`,
    },
  ];

  return (
    <section className="professional-news-page">
      <div className="container">

        {/* ARTICLE TOP SECTION */}
        <div className="article-top-grid">

          {/* LEFT: TITLE AND AUTHOR */}
          <div className="article-heading-section">

            <div className="article-breadcrumb">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>News</span>
            </div>

            <h1 className="article-main-title">
              {news.title}
            </h1>

            {news.subtitle && (
              <p className="article-subtitle">
                {news.subtitle}
              </p>
            )}

            <div className="article-date">
              <i className="ri-calendar-line" />
              <span>{formatNewsDate(publishedDate)}</span>
            </div>

            <div className="article-meta">

              {/* AUTHOR */}
              <div className="article-author">
                <img
                  src={
                    news.author?.profileImage
                      ? `${setting.api}/uploads/images/${news.author.profileImage}`
                      : "/assets/imgs/template/author/author-1.png"
                  }
                  width={46}
                  height={46}
                  alt={news.author?.name || "Author"}
                />

                <div className="article-author-info">
                  <span>Written by</span>

                  {news.author?._id ? (
                    <Link
                      href={`/page-author/${news.author._id}`}
                    >
                      {news.author.name || "Admin"}
                    </Link>
                  ) : (
                    <strong>{news.author?.name || "Admin"}</strong>
                  )}
                </div>
              </div>

              {/* SOCIAL SHARING */}
              <div className="article-share">

                {shareLinks.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share on ${item.name}`}
                    title={item.name}
                  >
                    <i className={item.icon} />
                  </a>
                ))}

                <button
                  type="button"
                  aria-label="Copy article link"
                  title="Copy link"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(currentUrl);
                      alert("Link copied successfully");
                    } catch {
                      alert("Unable to copy link");
                    }
                  }}
                >
                  <i className="ri-file-copy-line" />
                </button>

                <button
                  type="button"
                  aria-label="Share article"
                  title="Share"
                  onClick={async () => {
                    try {
                      if (navigator.share) {
                        await navigator.share({
                          title: news.title,
                          text: news.subtitle || news.title,
                          url: currentUrl,
                        });
                      } else {
                        await navigator.clipboard.writeText(currentUrl);
                        alert("Link copied successfully");
                      }
                    } catch (error: any) {
                      if (error.name !== "AbortError") {
                        console.error("Share error:", error);
                      }
                    }
                  }}
                >
                  <i className="ri-share-forward-line" />
                </button>

              </div>
            </div>
          </div>

          {/* RIGHT: FEATURED IMAGE OR VIDEO */}
          <div className="article-featured-media">

            {news.thumbnail ? (
              <img
                src={
                  news.thumbnail.startsWith("http")
                    ? news.thumbnail
                    : `${setting.api}/uploads/images/${news.thumbnail}`
                }
                className="article-featured-image"
                alt={news.title}
                fetchPriority="high"
              />
            ) : videoId ? (
              <div className="article-video-wrapper">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title={news.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src="/assets/imgs/page/img-28.png"
                className="article-featured-image"
                alt={news.title}
              />
            )}

          </div>
        </div>

        {/* ARTICLE CONTENT */}
        <div className="article-reading-container">
          <article className="article-content">
            <div className="article-body">
              {renderArticleContent()}
            </div>

            {/* BOTTOM SHARE SECTION */}
            <div className="article-bottom-share">
              <span>Share this story</span>

              <div className="article-share">
                {shareLinks.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share on ${item.name}`}
                    title={item.name}
                  >
                    <i className={item.icon} />
                  </a>
                ))}
              </div>
            </div>

          </article>
        </div>
      </div>

      {/* PROFESSIONAL NEWS STYLES */}
      <style jsx global>{`
        .professional-news-page {
          background: #ffffff;
          color: #252525;
          padding: 25px 0 75px;
          overflow: hidden;
        }

        .professional-news-page .article-top-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: center;
          gap: 35px;
          padding: 15px 0 35px;
          border-bottom: 1px solid #eeeeee;
        }

        .professional-news-page .article-heading-section {
          min-width: 0;
        }

        .professional-news-page .article-breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 20px;
          font-size: 13px;
          color: #888888;
        }

        .professional-news-page .article-breadcrumb a {
          color: #c4161c;
          text-decoration: none;
        }

        .professional-news-page .article-main-title {
          color: #171717;
          font-size: clamp(27px, 3vw, 39px);
          line-height: 1.45;
          font-weight: 800;
          letter-spacing: -0.5px;
          margin: 0 0 15px;
          overflow-wrap: anywhere;
        }

        .professional-news-page .article-subtitle {
          color: #666666;
          font-size: 17px;
          line-height: 1.8;
          margin: 0 0 18px;
        }

        .professional-news-page .article-date {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #777777;
          font-size: 14px;
          margin: 15px 0 20px;
        }

        .professional-news-page .article-date i {
          font-size: 17px;
        }

        .professional-news-page .article-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
          margin-top: 22px;
        }

        .professional-news-page .article-author {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .professional-news-page .article-author img {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #eeeeee;
        }

        .professional-news-page .article-author-info {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .professional-news-page .article-author-info span {
          font-size: 12px;
          color: #888888;
        }

        .professional-news-page .article-author-info a,
        .professional-news-page .article-author-info strong {
          font-size: 15px;
          font-weight: 700;
          color: #222222;
          text-decoration: none;
        }

        .professional-news-page .article-author-info a:hover {
          color: #c4161c;
        }

        .professional-news-page .article-share {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 7px;
        }

        .professional-news-page .article-share a,
        .professional-news-page .article-share button {
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f5f5f5;
          border: 1px solid #eeeeee;
          border-radius: 7px;
          color: #222222;
          font-size: 17px;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .professional-news-page .article-share a:hover,
        .professional-news-page .article-share button:hover {
          background: #171717;
          border-color: #171717;
          color: #ffffff;
        }

        .professional-news-page .article-featured-media {
          width: 100%;
          min-width: 0;
        }

        .professional-news-page .article-featured-image {
          display: block;
          width: 100%;
          aspect-ratio: 16 / 10;
          max-height: 430px;
          object-fit: cover;
          border-radius: 12px;
          background: #f4f4f4;
        }

        .professional-news-page .article-video-wrapper {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          border-radius: 12px;
          background: #111111;
        }

        .professional-news-page .article-video-wrapper iframe {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          border: 0;
        }

        /* ARTICLE READING AREA */

        .professional-news-page .article-reading-container {
          width: 100%;
          margin: 42px auto 0;
        }

        .professional-news-page .article-content {
          max-width: 850px;
          width: 100%;
          margin: 0 auto;
        }

        .professional-news-page .article-body {
          color: #292929;
          font-family: "Noto Sans Devanagari", "Mangal", sans-serif;
          font-size: 19px;
          font-weight: 400;
          line-height: 2;
          letter-spacing: 0;
          overflow-wrap: break-word;
          word-break: normal;
        }

        .professional-news-page .article-body p {
          color: #292929;
          font-size: 19px;
          line-height: 2;
          font-weight: 400;
          margin: 0 0 25px;
          text-align: left;
        }

        .professional-news-page .article-body h2,
        .professional-news-page .article-body h3,
        .professional-news-page .article-body h4 {
          color: #171717;
          font-weight: 800;
          line-height: 1.55;
          margin: 38px 0 20px;
        }

        .professional-news-page .article-body h2 {
          font-size: 26px;
          padding-left: 15px;
          border-left: 4px solid #c4161c;
        }

        .professional-news-page .article-body h3 {
          font-size: 23px;
        }

        .professional-news-page .article-body h4 {
          font-size: 20px;
        }

        .professional-news-page .article-body ul,
        .professional-news-page .article-body ol {
          padding-left: 30px;
          margin: 0 0 26px;
        }

        .professional-news-page .article-body li {
          font-size: 19px;
          line-height: 1.9;
          margin-bottom: 10px;
        }

        .professional-news-page .article-body a {
          color: #c4161c;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .professional-news-page .article-body blockquote {
          margin: 30px 0;
          padding: 20px 24px;
          background: #f7f7f7;
          border-left: 4px solid #c4161c;
          color: #444444;
          font-size: 20px;
          line-height: 1.9;
        }

        .professional-news-page .article-body blockquote p {
          margin-bottom: 8px;
        }

        .professional-news-page .article-body blockquote cite {
          color: #777777;
          font-size: 14px;
        }

        .professional-news-page .article-body figure {
          margin: 32px 0;
        }

        .professional-news-page .article-body figure img,
        .professional-news-page .article-body img {
          display: block;
          max-width: 100%;
          height: auto;
          margin: 25px auto;
          border-radius: 10px;
        }

        .professional-news-page .article-body figcaption {
          color: #777777;
          font-size: 14px;
          text-align: center;
          margin-top: -15px;
        }

        .professional-news-page .article-body hr {
          border: 0;
          border-top: 1px solid #e5e5e5;
          margin: 35px 0;
        }

        /* BOTTOM SHARE */

        .professional-news-page .article-bottom-share {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          margin-top: 45px;
          padding: 22px 0;
          border-top: 1px solid #eeeeee;
          border-bottom: 1px solid #eeeeee;
        }

        .professional-news-page .article-bottom-share > span {
          font-size: 16px;
          font-weight: 700;
          color: #222222;
        }

        /* LOADING */

        .article-loading {
          min-height: 300px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 12px;
          color: #777777;
        }

        .article-spinner {
          width: 35px;
          height: 35px;
          border: 3px solid #eeeeee;
          border-top-color: #c4161c;
          border-radius: 50%;
          animation: article-spin 0.8s linear infinite;
        }

        @keyframes article-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .article-not-found {
          text-align: center;
          padding: 100px 20px;
        }

        .article-not-found h2 {
          font-size: 28px;
          color: #222222;
        }

        .article-not-found a {
          display: inline-block;
          margin-top: 15px;
          color: #c4161c;
        }

        /* TABLET */

        @media (max-width: 991px) {
          .professional-news-page .article-top-grid {
            grid-template-columns: 1fr;
            gap: 25px;
          }

          .professional-news-page .article-featured-media {
            order: -1;
          }

          .professional-news-page .article-featured-image {
            max-height: 400px;
          }

          .professional-news-page .article-heading-section {
            width: 100%;
          }
        }

        /* MOBILE */

        @media (max-width: 767px) {
          .professional-news-page {
            padding-top: 10px;
            padding-bottom: 45px;
          }

          .professional-news-page .article-top-grid {
            padding-top: 10px;
            padding-bottom: 25px;
            gap: 20px;
          }

          .professional-news-page .article-featured-image {
            aspect-ratio: 16 / 10;
            border-radius: 8px;
          }

          .professional-news-page .article-main-title {
            font-size: 26px;
            line-height: 1.5;
            letter-spacing: 0;
          }

          .professional-news-page .article-subtitle {
            font-size: 15px;
            line-height: 1.8;
          }

          .professional-news-page .article-meta {
            align-items: flex-start;
            flex-direction: column;
          }

          .professional-news-page .article-share {
            gap: 6px;
          }

          .professional-news-page .article-reading-container {
            margin-top: 25px;
            padding-left: 18px;
            padding-right: 18px;
          }

          .professional-news-page .article-body {
            font-size: 17px;
            line-height: 1.9;
          }

          .professional-news-page .article-body p {
            font-size: 17px;
            line-height: 1.9;
            margin-bottom: 21px;
          }

          .professional-news-page .article-body h2 {
            font-size: 22px;
            margin-top: 30px;
          }

          .professional-news-page .article-body h3 {
            font-size: 20px;
          }

          .professional-news-page .article-body li {
            font-size: 17px;
          }

          .professional-news-page .article-bottom-share {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </section>
  );
}

