const alphaAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'alphaadmin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Alpha admins only.' });
  }
};

export default alphaAdminOnly;
