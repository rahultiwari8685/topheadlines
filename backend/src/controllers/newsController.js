import mongoose from "mongoose";
import News from "../models/News.js";
import Category from "../models/Category.js";



const getPagination = (query, defaultLimit = 10) => {
  const requestedPage = Number(query.page);
  const requestedLimit = Number(query.limit);

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage > 0
      ? Math.min(requestedPage, 10000)
      : 1;

  const limit =
    Number.isSafeInteger(requestedLimit) &&
    requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : defaultLimit;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

export const createNews = async (req, res) => {
  try {
    const {
      title,
      sub_title,
      video_type,
      youtube_url,
      content,
      type,
      scheduledAt,
    } = req.body;

    let categories = [];

    try {
      categories = JSON.parse(req.body.categories || "[]");
    } catch (err) {
      categories = [];
    }

    categories = categories.map((id) => new mongoose.Types.ObjectId(id));

    // Convert schedule date
    let scheduledDate = null;

    // if (scheduledAt) {
    //   scheduledDate = new Date(new Date(scheduledAt).getTime() - 19800000);
    // }

    if (scheduledAt) {
      scheduledDate = new Date(scheduledAt);
    }

    const existingNews = await News.findOne({
      title: title.trim(),
      author: req.body.author,
      type: 1,
    });

    if (existingNews) {
      return res.status(400).json({
        status: false,
        message: "News already exists",
      });
    }

    const createdNews = await News.create({
      title,
      subtitle: sub_title,
      author: req.body.author,
      categories,
      videoType: video_type,
      youtubeUrl: youtube_url || "",
      content: content || "",
      type: Number(type),

      scheduledAt: scheduledDate,

      // Save actual publication date only for immediately published news
      publishedAt: Number(type) === 1 ? new Date() : null,

      isScheduled: Number(type) === 3,
      thumbnail: req.file?.filename || "",
    });

    // populate author after create
    const news = await News.findById(createdNews._id)
      .populate("author", "name email")
      .populate("categories", "name slug");

    return res.status(201).json({
      status: true,
      message: "News created successfully",
      data: news,
    });
  } catch (error) {
    console.error("Create News Error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        status: false,
        message: "News already exists",
      });
    }

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};


export const getNews = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(
      req.query,
      30
    );

    // All news listing must be restricted
    // to authorized admin users at route level.
    const filter = {};

    const [news, total] = await Promise.all([
      News.find(filter)
        .populate("author", "name email profileImage bio")
        .populate("categories", "name slug")
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),

      News.countDocuments(filter),
    ]);

    return res.status(200).json({
      status: true,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: news,
    });

  } catch (error) {
    console.error("Get News Error:", error.message);

    return res.status(500).json({
      status: false,
      message: "Unable to fetch news",
    });
  }
};


// export const getTrendingNews = async (req, res) => {
//   try {
//     const { limit = 10, days = 7 } = req.query;

//     const fromDate = new Date();
//     fromDate.setDate(fromDate.getDate() - Number(days));

//     const news = await News.find({
//       type: 1,
//       createdAt: { $gte: fromDate },
//     })
//       // .select("title slug thumbnail views createdAt")
//       .select("title slug thumbnail views createdAt categories")
//       .populate("categories", "name slug")
//       .sort({
//         views: -1,
//         createdAt: -1,
//       })
//       .limit(Number(limit));

//     res.json({
//       status: true,
//       data: news,
//     });
//   } catch (err) {
//     res.status(500).json({
//       status: false,
//       message: err.message,
//     });
//   }
// };


export const getTrendingNews = async (req, res) => {
  try {
    const { limit } = getPagination(req.query, 10);

    const safeLimit = Math.min(limit, 50);

    const requestedDays = Number(req.query.days);

    const days =
      Number.isSafeInteger(requestedDays) &&
      requestedDays > 0
        ? Math.min(requestedDays, 30)
        : 7;

    const fromDate = new Date();

    fromDate.setDate(fromDate.getDate() - days);

    const news = await News.find({
      type: 1,
      createdAt: { $gte: fromDate },
    })
      .select("title slug thumbnail views createdAt categories")
      .populate("categories", "name slug")
      .sort({
        views: -1,
        createdAt: -1,
      })
      .limit(safeLimit)
      .lean();

    return res.json({
      status: true,
      data: news,
    });

  } catch (error) {
    console.error("Trending News Error:", error.message);

    return res.status(500).json({
      status: false,
      message: "Unable to fetch trending news",
    });
  }
};

export const getTextNews = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(
      req.query,
      10
    );

    const {
      search,
      author,
      category,
      fromDate,
      toDate,
      listOnly,
      recentMonths,
    } = req.query;

    const filter = {
      type: 1,
      videoType: 2,
    };

    // Search by title
    if (typeof search === "string" && search.trim()) {
      const escapedSearch = search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.title = {
        $regex: escapedSearch,
        $options: "i",
      };
    }

    // Filter by author
    if (author) {
      if (!mongoose.Types.ObjectId.isValid(author)) {
        return res.status(400).json({
          status: false,
          message: "Invalid author ID",
        });
      }

      filter.author = author;
    }

    // Filter by category
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          status: false,
          message: "Invalid category ID",
        });
      }

      filter.categories = category;
    }

    // Preserve the admin page's recent news filter
    if (recentMonths === "3") {
      const threeMonthsAgo = new Date();

      threeMonthsAgo.setMonth(
        threeMonthsAgo.getMonth() - 3
      );

      filter.createdAt = {
        $gte: threeMonthsAgo,
      };
    }

    // Publication date filter with createdAt fallback
    const dateFilter = {};

    if (fromDate) {
      const start = new Date(
        `${fromDate}T00:00:00+05:30`
      );

      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({
          status: false,
          message: "Invalid start date",
        });
      }

      dateFilter.$gte = start;
    }

    if (toDate) {
      const end = new Date(
        `${toDate}T23:59:59.999+05:30`
      );

      if (Number.isNaN(end.getTime())) {
        return res.status(400).json({
          status: false,
          message: "Invalid end date",
        });
      }

      dateFilter.$lte = end;
    }

    if (Object.keys(dateFilter).length > 0) {
      filter.$or = [
        { publishedAt: dateFilter },
        {
          publishedAt: null,
          createdAt: {
            ...filter.createdAt,
            ...dateFilter,
          },
        },
      ];
    }

    let newsQuery = News.find(filter)
      .sort({
        publishedAt: -1,
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit);

    // Lightweight response for admin listing
    if (listOnly === "true") {
      newsQuery = newsQuery
        .select(
          "title slug subtitle thumbnail " +
          "author categories type videoType " +
          "publishedAt createdAt updatedAt"
        )
        .populate("author", "name")
        .populate("categories", "name slug")
        .lean();
    } else {
      // Preserve existing website API fields
      newsQuery = newsQuery
        .populate(
          "author",
          "name email profileImage bio"
        )
        .populate("categories", "name slug");
    }

    const [news, total] = await Promise.all([
      newsQuery.exec(),
      News.countDocuments(filter),
    ]);

    return res.status(200).json({
      status: true,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      data: news,
    });

  } catch (error) {
    console.error(
      "Get Text News Error:",
      error.message
    );

    return res.status(500).json({
      status: false,
      message: "Unable to fetch news",
    });
  }
};


export const getVideoNews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const news = await News.find({
      type: 1, // Published
      videoType: 1, // Video News
    })
      .populate("author", "name email profileImage bio")
      .populate("categories", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await News.countDocuments({
      type: 1,
      videoType: 1,
    });

    return res.status(200).json({
      status: true,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      data: news,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getAllNewsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { page = 1, limit = 6 } = req.query;

    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        status: false,
        message: "Invalid category ID",
      });
    }

    const skip = (page - 1) * limit;

    const news = await News.find({
      categories: { $in: [categoryId] },
    })
      // .populate("categories", "name slug")
      .populate("categories", "name slug _id")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await News.countDocuments({
      categories: { $in: [categoryId] },
    });

    return res.status(200).json({
      status: true,
      totalPages: Math.ceil(total / limit),
      total,
      data: news,
    });
  } catch (error) {
    console.error("Get News By Category Error:", error);
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getNewsBySlug = async (req, res) => {
  try {
    const news = await News.findOneAndUpdate(
      { slug: req.params.slug },
      { $inc: { views: 1 } },
      { new: true },
    )
      .populate("author", "name email profileImage bio")
      .populate("categories", "name slug");

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    res.json({
      status: true,
      data: news,
    });
  } catch (err) {
    res.status(500).json({
      status: false,
      message: err.message,
    });
  }
};

export const getNewsById = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findById(id).populate("categories", "name slug");

    if (!news) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    return res.status(200).json({
      status: true,
      data: news,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const updateNews = async (req, res) => {
  try {
    const {
      id,
      title,
      sub_title,
      video_type,
      youtube_url,
      content,
      type,
      scheduledAt,
    } = req.body;

    // ✅ SAFE PARSE
    let categories = [];
    try {
      categories = JSON.parse(req.body.categories || "[]");
    } catch (err) {
      categories = [];
    }

    // ✅ CONVERT TO OBJECTID
    categories = categories.map((id) => new mongoose.Types.ObjectId(id));

    const existingNews = await News.findOne({
      title: title.trim(),
      author: req.body.author,
      _id: { $ne: id },
      type: 1,
    });

    if (existingNews) {
      return res.status(400).json({
        status: false,
        message: "News already exists",
      });
    }

    // Find current news record
    const currentNews = await News.findById(id);

    if (!currentNews) {
      return res.status(404).json({
        status: false,
        message: "News not found",
      });
    }

    // Preserve original publication date when editing published news
    const publishedAt =
      Number(type) === 1
        ? currentNews.publishedAt || new Date()
        : currentNews.publishedAt;

    const updateData = {
      title,
      subtitle: sub_title,
      categories,
      videoType: video_type,
      youtubeUrl: youtube_url || "",
      content: content || "",

      scheduledAt: scheduledAt
        ? new Date(scheduledAt)
        : null,

      // Actual publication date
      publishedAt,

      isScheduled: Number(type) === 3,

      type: Number(type),
    };

    if (req.file) {
      updateData.thumbnail = req.file.filename;
    }

    const updated = await News.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    return res.status(200).json({
      status: true,
      message: "News updated successfully",
      data: updated,
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const deleteNews = async (req, res) => {
  try {
    await News.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      status: true,
      message: "News deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getAllNewsByAuthorId = async (req, res) => {
  try {
    const { authorId } = req.params;

    const { page = 1, limit = 10 } = req.query;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(authorId)) {
      return res.status(400).json({
        status: false,
        message: "Invalid author ID",
      });
    }

    const skip = (page - 1) * limit;

    // Get News
    const news = await News.find({
      author: authorId,
    })
      .populate("author", "name email profileImage")
      .populate("categories", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Total Count
    const total = await News.countDocuments({
      author: authorId,
    });

    return res.status(200).json({
      status: true,
      totalPages: Math.ceil(total / limit),
      total,
      data: news,
    });
  } catch (error) {
    console.error("Get News By Author Error:", error);

    return res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const autoSaveNews = async (req, res) => {
  try {
    const { title, subtitle, categories, videoType, content, type } = req.body;

    if (!title || !title.trim()) {
      return res.json({
        status: true,
        message: "Auto save skipped. Title is empty.",
      });
    }

    // if (Number(type) === 2) {
    //   console.log("Draft auto-save: translation skipped");
    // }

    let parsedCategories = [];

    try {
      parsedCategories = JSON.parse(categories || "[]");
    } catch (err) {
      parsedCategories = [];
    }

    parsedCategories = parsedCategories.map(
      (id) => new mongoose.Types.ObjectId(id),
    );

    let draft = await News.findOne({
      author: req.body.author,
      type: 2,
    }).sort({ updatedAt: -1 });

    if (draft) {
      draft.title = title;
      draft.subtitle = subtitle;
      draft.categories = parsedCategories;
      draft.videoType = videoType;

      draft.content =
        typeof content === "string" ? content : JSON.stringify(content);

      if (req.file) {
        draft.thumbnail = req.file.filename;
      }

      // Keep existing thumbnail & youtube url
     if (draft.isModified()) {
  await draft.save();
}
    } else {
      draft = await News.create({
        title,
        subtitle,
        categories: parsedCategories,
        videoType,

        content:
          typeof content === "string" ? content : JSON.stringify(content),

        type: 2,
        author: req.body.author,

        thumbnail: req.file?.filename || "",
        youtubeUrl: "",
      });
    }

    res.json({
      status: true,
      message: "Draft auto-saved",
      data: draft,
    });
  } catch (error) {
    console.error("AUTO SAVE ERROR:", error);

    res.status(500).json({
      status: false,
      message: "Auto save failed",
      error: error.message,
    });
  }
};

export const getLatestNewsForSitemap = async (req, res) => {
  try {
    // Last 48 hours
    const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

    const news = await News.find({
      type: 1, // Published News
      publishedAt: { $gte: twoDaysAgo },
    })
      .select("title slug publishedAt createdAt updatedAt")
      .sort({ publishedAt: -1, createdAt: -1 });

    res.status(200).json({
      status: true,
      data: news,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getAllNewsForSitemap = async (req, res) => {
  try {
    const news = await News.find({
      type: 1,
    })
      .select("slug updatedAt categories")
      .populate("categories", "slug")
      .sort({ updatedAt: -1 });

    res.json({
      status: true,
      data: news,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: error.message,
    });
  }
};

export const getCategorySitemap = async (req, res) => {
  const categories = await Category.find().select("slug");

  res.json({
    status: true,
    data: categories,
  });
};
