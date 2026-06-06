const { validateEmail, validateName, validateAddress, validatePassword } = require('../validators/rules');

const validateRegister = (req, res, next) => {
  const { name, email, address, password } = req.body;
  const errors = {};

  const nameErr = validateName(name);
  if (nameErr) errors.name = nameErr;

  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;

  const addrErr = validateAddress(address);
  if (addrErr) errors.address = addrErr;

  const passErr = validatePassword(password);
  if (passErr) errors.password = passErr;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateUserCreate = (req, res, next) => {
  const { name, email, address, password, role } = req.body;
  const errors = {};

  const nameErr = validateName(name);
  if (nameErr) errors.name = nameErr;

  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;

  const addrErr = validateAddress(address);
  if (addrErr) errors.address = addrErr;

  const passErr = validatePassword(password);
  if (passErr) errors.password = passErr;

  if (!role || !['ADMIN', 'USER', 'STORE_OWNER'].includes(role)) {
    errors.role = 'Role must be ADMIN, USER, or STORE_OWNER';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateUserUpdate = (req, res, next) => {
  const { name, email, address, role, password } = req.body;
  const errors = {};

  const nameErr = validateName(name);
  if (nameErr) errors.name = nameErr;

  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;

  const addrErr = validateAddress(address);
  if (addrErr) errors.address = addrErr;

  if (role && !['ADMIN', 'USER', 'STORE_OWNER'].includes(role)) {
    errors.role = 'Role must be ADMIN, USER, or STORE_OWNER';
  }

  if (password) {
    const passErr = validatePassword(password);
    if (passErr) errors.password = passErr;
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

const validateChangePassword = (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
  const errors = {};

  if (!oldPassword) {
    errors.oldPassword = 'Old password is required';
  }

  const passErr = validatePassword(newPassword);
  if (passErr) {
    errors.newPassword = passErr;
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

module.exports = {
  validateRegister,
  validateUserCreate,
  validateUserUpdate,
  validateChangePassword,
};
