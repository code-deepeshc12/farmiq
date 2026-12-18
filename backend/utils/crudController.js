const { ApiError, asyncHandler } = require("./errorHandler");

function createCrudController(Model, resourceName, singularName) {
  const getAll = asyncHandler(async (req, res) => {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;
    const filter = { user: req.user._id };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    const [items, total] = await Promise.all([
      Model.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Model.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: items,
    });
  });

  const getOne = asyncHandler(async (req, res) => {
    const item = await Model.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) throw new ApiError(404, `${singularName} not found`);
    res.status(200).json({ success: true, data: item });
  });

  const create = asyncHandler(async (req, res) => {
    const item = await Model.create({ ...req.body, user: req.user._id });
    res.status(201).json({
      success: true,
      message: `${singularName} created successfully`,
      data: item,
    });
  });

  const update = asyncHandler(async (req, res) => {
    const item = await Model.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { ...req.body, user: req.user._id },
      { new: true, runValidators: true }
    );
    if (!item) throw new ApiError(404, `${singularName} not found`);
    res.status(200).json({
      success: true,
      message: `${singularName} updated successfully`,
      data: item,
    });
  });

  const remove = asyncHandler(async (req, res) => {
    const item = await Model.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!item) throw new ApiError(404, `${singularName} not found`);
    res.status(200).json({
      success: true,
      message: `${singularName} deleted successfully`,
    });
  });

  return { getAll, getOne, create, update, remove };
}

module.exports = createCrudController;
