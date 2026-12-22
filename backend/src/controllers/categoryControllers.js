// | Method | Endpoint | Function |
// |---|---|---|
// | GET | `/api/categories` | Get all categories ✅ |
// | GET | `/api/categories/:id` | Get one category |
// | POST | `/api/categories` | Create category |
// | PUT | `/api/categories/:id` | Update category |
// | DELETE | `/api/categories/:id` | Delete category |

const categoryModel = require("../models/Category");

async function getAllCategories(req, res) {
  try {
    const categories = await categoryModel.find({});
    res.status(200).json(categories);
  } catch (error) {
    console.error("Error fetching categories: ", error);
    res.status(500).json({
      message: "error in fetching categories",
    });
  }
}

async function getCategoryById(req, res) {
  try {
    const category = await categoryModel.findById(req.params.id);
    if (!category) {
      res.status(404).json({
        message: "particular category not found",
      });
    } else {
      res.status(200).json(category);
    }
  } catch (error) {
    console.error("Error fetching category: ", error);
    res.status(404).json({
      message: "particular category not found",
    });
  }
}

async function createCategory(req, res) {
  try {
    if (!req.body.name) {
      return res.status(400).json({
        message: "category name is required",
      });
    }
    const category = await categoryModel.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    console.error("Error creating category: ", error);
    res.status(500).json({
      message: "error in creating category",
    });
  }
}
async function updateCategory(req, res) {
  try {
    const id = req.params.id
    const updatedData = req.body
    const category = await categoryModel.findByIdAndUpdate(id, updatedData , { new: true , runValidators: true});

    if (!category) {
        res.status(404).json({
            message: 'error in updating '
        })
        return;

    }
    else {
    res.status(200).json(category); }

  

} catch (error) {
    console.error("Error updating category: ", error);
    res.status(500).json({
      message: "error in updating category",
    });
  }
}

async function deleteCategory(req, res) {
  try {
    const id = req.params.id
    const updatedData = req.body
    const category = await categoryModel.findByIdAndDelete(id, { new: true , runValidators: true});

    if (!category) {
        res.status(404).json({
            message: 'error in deleting '
        })
        return;

    }
    else {
    res.status(200).json(category); }

  

} catch (error) {
    console.error("Error deleting category: ", error);
    res.status(500).json({
      message: "error in deleting category",
    });
  }
}



const categoryController = {
  getAllCategories,
  createCategory,
  getCategoryById,
  updateCategory,
  deleteCategory
};

module.exports = categoryController;
