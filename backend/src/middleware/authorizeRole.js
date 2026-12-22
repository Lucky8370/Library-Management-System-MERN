function authorizeRole(...roles) {
  return (req, res, next) => {
    try {
      const userRole = req.user.role;
      if (roles.includes(userRole)) {
        return next();
      } else {
        return res.status(403).json({ message: "not authorized" });
      }
    } catch (error) {
      console.error("error in authorizeRole: ", error);
      return res.status(500).json({ message: "internal server error" });
    }
  };
}

module.exports = authorizeRole;
