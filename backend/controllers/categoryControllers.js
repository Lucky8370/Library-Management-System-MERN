const categoryModel = require("../models/Category");

async function getAllCategories(req, res) {
    try {
        const categories = await categoryModel.find({});
        res.status(200).json(categories);

    } catch (error) {
        console.error("Error fetching categories: ", error);
        res.status(500).json({
            message: 'error in fetching categories'
        })
    }
}

const categoryController = {
    getAllCategories
}

module.exports = categoryController;